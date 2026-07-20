import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { payments as allPayments, tenants } from "@/lib/seed";
import type { RentStatus } from "@/lib/seed";
import type { UnitRow } from "@/lib/filters";
import { canDraftReminder, type Role } from "@/lib/rbac";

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

const TENANTS_BY_ID = Object.fromEntries(tenants.map((tenant) => [tenant.id, tenant]));

export function TenantDetailPanel({
  row,
  open,
  onClose,
  role,
  byokPresent,
  sent,
  onDraftReminder,
}: {
  row: UnitRow;
  open: boolean;
  onClose: () => void;
  role: Role;
  byokPresent: boolean;
  sent: boolean;
  onDraftReminder: () => void;
}) {
  const tenant = row.tenantId ? TENANTS_BY_ID[row.tenantId] : null;
  const history = row.tenantId
    ? allPayments.filter((payment) => payment.tenantId === row.tenantId).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    : [];

  const showReminderAction = canDraftReminder(role) && row.rentStatus === "overdue";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent panel data-testid="tenant-detail-panel" className="p-6">
        <DialogHeader>
          <DialogTitle>
            Unit {row.unitNumber} · {row.propertyName}
          </DialogTitle>
          <DialogDescription>
            {row.bedrooms}-bedroom · ${row.monthlyRent.toLocaleString()}/mo
          </DialogDescription>
        </DialogHeader>

        {!tenant ? (
          <p className="text-sm text-slate-500">This unit is currently vacant — no tenant on file.</p>
        ) : (
          <div className="flex flex-col gap-6">
            <section>
              <h4 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Tenant</h4>
              <p className="text-sm font-medium text-slate-900">{tenant.name}</p>
              <p className="text-sm text-slate-600">{tenant.email}</p>
              <p className="text-sm text-slate-600">{tenant.phone}</p>
            </section>

            <section>
              <h4 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Lease Terms</h4>
              <dl className="grid grid-cols-2 gap-y-1 text-sm">
                <dt className="text-slate-500">Start</dt>
                <dd className="text-slate-900">{tenant.leaseStart}</dd>
                <dt className="text-slate-500">End</dt>
                <dd className="text-slate-900">{tenant.leaseEnd}</dd>
                <dt className="text-slate-500">Deposit</dt>
                <dd className="text-slate-900">${tenant.deposit.toLocaleString()}</dd>
              </dl>
            </section>

            <section>
              <h4 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Payment History</h4>
              <ul data-testid="payment-history" className="flex flex-col gap-1.5">
                {history.map((payment, index) => (
                  <li
                    key={payment.id}
                    data-testid={`payment-row-${index}`}
                    className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
                  >
                    <span className="text-slate-600">{payment.dueDate}</span>
                    <span className="font-medium text-slate-900">${payment.amount.toLocaleString()}</span>
                    <Badge variant={RENT_VARIANT[payment.status]}>{RENT_LABEL[payment.status]}</Badge>
                  </li>
                ))}
              </ul>
            </section>

            {showReminderAction && (
              <section className="rounded-md border border-slate-200 bg-slate-50 p-3">
                {sent ? (
                  <p data-testid="reminder-sent-indicator" className="text-sm font-medium text-emerald-700">
                    Reminder sent for this billing period.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {!byokPresent && (
                      <p data-testid="ai-hint" className="text-xs text-slate-500">
                        Choose a provider and paste your API key in Settings to enable live AI drafting.
                      </p>
                    )}
                    <Button data-testid="draft-reminder-button" size="sm" onClick={onDraftReminder}>
                      Draft reminder
                    </Button>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
