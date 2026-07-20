export type OccupancyStatus = "occupied" | "vacant" | "notice";
export type RentStatus = "paid" | "upcoming" | "overdue";

export interface Property {
  id: string;
  name: string;
  address: string;
  managerId: string;
}

export interface Unit {
  id: string;
  propertyId: string;
  unitNumber: string;
  bedrooms: number;
  monthlyRent: number;
  status: OccupancyStatus;
}

export interface Tenant {
  id: string;
  unitId: string;
  name: string;
  email: string;
  phone: string;
  leaseStart: string;
  leaseEnd: string;
  deposit: number;
}

export interface Payment {
  id: string;
  tenantId: string;
  dueDate: string;
  amount: number;
  paidDate: string | null;
  status: RentStatus;
}

export const properties: Property[] = [
  { id: "p1", name: "Maple Court Apartments", address: "120 Maple St, Springfield, IL", managerId: "mgr-1" },
  { id: "p2", name: "Riverside Lofts", address: "45 Riverside Ave, Springfield, IL", managerId: "mgr-2" },
  { id: "p3", name: "Cedar Grove Townhomes", address: "8 Cedar Grove Rd, Springfield, IL", managerId: "mgr-3" },
];

export const units: Unit[] = [
  { id: "u1", propertyId: "p1", unitNumber: "1A", bedrooms: 1, monthlyRent: 1250, status: "occupied" },
  { id: "u2", propertyId: "p1", unitNumber: "1B", bedrooms: 2, monthlyRent: 1300, status: "occupied" },
  { id: "u3", propertyId: "p1", unitNumber: "1C", bedrooms: 1, monthlyRent: 1275, status: "vacant" },
  { id: "u4", propertyId: "p1", unitNumber: "1D", bedrooms: 2, monthlyRent: 1350, status: "occupied" },
  { id: "u5", propertyId: "p2", unitNumber: "2A", bedrooms: 2, monthlyRent: 1600, status: "occupied" },
  { id: "u6", propertyId: "p2", unitNumber: "2B", bedrooms: 3, monthlyRent: 1650, status: "notice" },
  { id: "u7", propertyId: "p2", unitNumber: "2C", bedrooms: 2, monthlyRent: 1550, status: "occupied" },
  { id: "u8", propertyId: "p2", unitNumber: "2D", bedrooms: 1, monthlyRent: 1450, status: "vacant" },
  { id: "u9", propertyId: "p3", unitNumber: "3A", bedrooms: 2, monthlyRent: 1400, status: "occupied" },
  { id: "u10", propertyId: "p3", unitNumber: "3B", bedrooms: 3, monthlyRent: 1450, status: "occupied" },
  { id: "u11", propertyId: "p3", unitNumber: "3C", bedrooms: 2, monthlyRent: 1425, status: "occupied" },
  { id: "u12", propertyId: "p3", unitNumber: "3D", bedrooms: 1, monthlyRent: 1500, status: "occupied" },
];

export const tenants: Tenant[] = [
  { id: "t1", unitId: "u1", name: "Daniel Kim", email: "daniel.kim@example.com", phone: "555-0101", leaseStart: "2025-09-01", leaseEnd: "2026-08-31", deposit: 1250 },
  { id: "t2", unitId: "u2", name: "Priya Anand", email: "priya.anand@example.com", phone: "555-0102", leaseStart: "2025-11-01", leaseEnd: "2026-10-31", deposit: 1300 },
  { id: "t3", unitId: "u4", name: "Sofia Mercer", email: "sofia.mercer@example.com", phone: "555-0104", leaseStart: "2025-06-01", leaseEnd: "2026-05-31", deposit: 1350 },
  { id: "t4", unitId: "u5", name: "Jordan Alvarez", email: "jordan.alvarez@example.com", phone: "555-0105", leaseStart: "2025-08-01", leaseEnd: "2026-07-31", deposit: 1600 },
  { id: "t5", unitId: "u6", name: "Maria Rivera", email: "maria.rivera@example.com", phone: "555-0106", leaseStart: "2024-12-01", leaseEnd: "2026-08-15", deposit: 1650 },
  { id: "t6", unitId: "u7", name: "Wesley Chan", email: "wesley.chan@example.com", phone: "555-0107", leaseStart: "2025-10-01", leaseEnd: "2026-09-30", deposit: 1550 },
  { id: "t7", unitId: "u9", name: "Grace Okafor", email: "grace.okafor@example.com", phone: "555-0109", leaseStart: "2025-07-01", leaseEnd: "2026-06-30", deposit: 1400 },
  { id: "t8", unitId: "u10", name: "Ben Sutherland", email: "ben.sutherland@example.com", phone: "555-0110", leaseStart: "2025-05-01", leaseEnd: "2026-04-30", deposit: 1450 },
  { id: "t9", unitId: "u11", name: "Ana Rivera", email: "ana.rivera@example.com", phone: "555-0111", leaseStart: "2025-09-15", leaseEnd: "2026-09-14", deposit: 1425 },
  { id: "t10", unitId: "u12", name: "Marcus Webb", email: "marcus.webb@example.com", phone: "555-0112", leaseStart: "2025-04-01", leaseEnd: "2026-03-31", deposit: 1500 },
];

const PAYMENT_MONTHS = ["2026-04-01", "2026-05-01", "2026-06-01", "2026-07-01"];

/** Current (latest seeded month) rent status per tenant — earlier months are always paid on time. */
const currentStatusByTenant: Record<string, RentStatus> = {
  t1: "paid",
  t2: "upcoming",
  t3: "paid",
  t4: "overdue",
  t5: "overdue",
  t6: "paid",
  t7: "upcoming",
  t8: "overdue",
  t9: "paid",
  t10: "paid",
};

function buildPayments(): Payment[] {
  const rentByTenant = new Map(tenants.map((t) => [t.id, units.find((u) => u.id === t.unitId)!.monthlyRent]));
  const payments: Payment[] = [];

  for (const tenant of tenants) {
    const amount = rentByTenant.get(tenant.id)!;
    const currentStatus = currentStatusByTenant[tenant.id];

    PAYMENT_MONTHS.forEach((dueDate, index) => {
      const isCurrentMonth = index === PAYMENT_MONTHS.length - 1;
      const status: RentStatus = isCurrentMonth ? currentStatus : "paid";
      payments.push({
        id: `pay-${tenant.id}-${index}`,
        tenantId: tenant.id,
        dueDate,
        amount,
        paidDate: status === "paid" ? dueDate : null,
        status,
      });
    });
  }

  return payments;
}

export const payments: Payment[] = buildPayments();

export const CURRENT_MONTH = PAYMENT_MONTHS[PAYMENT_MONTHS.length - 1];
