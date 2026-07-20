import { properties, units, tenants, payments, CURRENT_MONTH } from "./seed";
import type { OccupancyStatus, RentStatus } from "./seed";
import { MANAGER_PROPERTY_ID, TENANT_UNIT_ID, type Role } from "./rbac";

export interface UnitRow {
  unitId: string;
  unitNumber: string;
  propertyId: string;
  propertyName: string;
  bedrooms: number;
  monthlyRent: number;
  occupancyStatus: OccupancyStatus;
  tenantId: string | null;
  tenantName: string | null;
  leaseEnd: string | null;
  rentStatus: RentStatus | null;
}

export function buildUnitRows(): UnitRow[] {
  return units.map((unit) => {
    const property = properties.find((p) => p.id === unit.propertyId)!;
    const tenant = tenants.find((t) => t.unitId === unit.id) ?? null;
    const currentPayment = tenant
      ? payments.find((p) => p.tenantId === tenant.id && p.dueDate === CURRENT_MONTH) ?? null
      : null;

    return {
      unitId: unit.id,
      unitNumber: unit.unitNumber,
      propertyId: unit.propertyId,
      propertyName: property.name,
      bedrooms: unit.bedrooms,
      monthlyRent: unit.monthlyRent,
      occupancyStatus: unit.status,
      tenantId: tenant?.id ?? null,
      tenantName: tenant?.name ?? null,
      leaseEnd: tenant?.leaseEnd ?? null,
      rentStatus: currentPayment?.status ?? null,
    };
  });
}

export function getVisibleRows(role: Role, rows: UnitRow[]): UnitRow[] {
  if (role === "admin") return rows;
  if (role === "manager") return rows.filter((row) => row.propertyId === MANAGER_PROPERTY_ID);
  return rows.filter((row) => row.unitId === TENANT_UNIT_ID);
}

export interface RowFilters {
  search: string;
  status: RentStatus | "all";
}

export function applyFilters(rows: UnitRow[], filters: RowFilters): UnitRow[] {
  const search = filters.search.trim().toLowerCase();
  return rows.filter((row) => {
    if (filters.status !== "all" && row.rentStatus !== filters.status) return false;
    if (!search) return true;
    return (
      row.unitNumber.toLowerCase().includes(search) || (row.tenantName ?? "").toLowerCase().includes(search)
    );
  });
}

export interface Summary {
  totalUnits: number;
  occupiedUnits: number;
  occupancyRatePct: number;
  rentCollected: number;
  overdueBalance: number;
}

export function computeSummary(rows: UnitRow[]): Summary {
  const totalUnits = rows.length;
  const occupiedUnits = rows.filter((row) => row.occupancyStatus === "occupied").length;
  const occupancyRatePct = totalUnits === 0 ? 0 : Math.round((occupiedUnits / totalUnits) * 100);
  const rentCollected = rows
    .filter((row) => row.rentStatus === "paid")
    .reduce((sum, row) => sum + row.monthlyRent, 0);
  const overdueBalance = rows
    .filter((row) => row.rentStatus === "overdue")
    .reduce((sum, row) => sum + row.monthlyRent, 0);

  return { totalUnits, occupiedUnits, occupancyRatePct, rentCollected, overdueBalance };
}

export function rowsToCsv(rows: UnitRow[]): string {
  const header = ["Unit", "Property", "Tenant", "Lease End", "Occupancy", "Rent Status", "Monthly Rent"];
  const lines = rows.map((row) =>
    [
      row.unitNumber,
      row.propertyName,
      row.tenantName ?? "Vacant",
      row.leaseEnd ?? "",
      row.occupancyStatus,
      row.rentStatus ?? "",
      row.monthlyRent.toString(),
    ]
      .map(csvEscape)
      .join(",")
  );
  return [header.join(","), ...lines].join("\n");
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
