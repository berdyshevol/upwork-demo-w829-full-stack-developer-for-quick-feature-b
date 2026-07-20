import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { UnitRow } from "@/lib/filters";
import type { OccupancyStatus, RentStatus } from "@/lib/seed";

const OCCUPANCY_VARIANT: Record<OccupancyStatus, "success" | "outline" | "warning"> = {
  occupied: "success",
  vacant: "outline",
  notice: "warning",
};

const OCCUPANCY_LABEL: Record<OccupancyStatus, string> = {
  occupied: "Occupied",
  vacant: "Vacant",
  notice: "Notice",
};

const RENT_VARIANT: Record<RentStatus, "success" | "default" | "destructive"> = {
  paid: "success",
  upcoming: "default",
  overdue: "destructive",
};

const RENT_LABEL: Record<RentStatus, string> = {
  paid: "Paid",
  upcoming: "Upcoming",
  overdue: "Overdue",
};

export function UnitsTable({
  rows,
  sentReminders,
  onRowClick,
}: {
  rows: UnitRow[];
  sentReminders: Set<string>;
  onRowClick: (unitId: string) => void;
}) {
  return (
    <div data-testid="units-table" className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Unit</TableHead>
            <TableHead>Property</TableHead>
            <TableHead>Tenant</TableHead>
            <TableHead>Lease End</TableHead>
            <TableHead>Occupancy</TableHead>
            <TableHead>Rent Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-slate-400">
                No units match the current filters.
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => (
            <TableRow
              key={row.unitId}
              data-testid={`unit-row-${row.unitNumber}`}
              data-status={row.occupancyStatus}
              onClick={() => onRowClick(row.unitId)}
              className="cursor-pointer"
            >
              <TableCell className="font-medium text-slate-900">{row.unitNumber}</TableCell>
              <TableCell className="text-slate-600">{row.propertyName}</TableCell>
              <TableCell className="text-slate-600">{row.tenantName ?? "—"}</TableCell>
              <TableCell className="text-slate-600">{row.leaseEnd ?? "—"}</TableCell>
              <TableCell>
                <Badge variant={OCCUPANCY_VARIANT[row.occupancyStatus]}>{OCCUPANCY_LABEL[row.occupancyStatus]}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {row.rentStatus ? (
                    <Badge variant={RENT_VARIANT[row.rentStatus]}>{RENT_LABEL[row.rentStatus]}</Badge>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                  {sentReminders.has(row.unitId) && (
                    <Badge variant="outline" data-testid={`reminder-sent-badge-${row.unitNumber}`}>
                      Reminder sent
                    </Badge>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
