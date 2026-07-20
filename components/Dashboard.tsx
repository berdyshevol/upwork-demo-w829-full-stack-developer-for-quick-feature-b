"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { SummaryCards } from "@/components/SummaryCards";
import { Filters } from "@/components/Filters";
import { UnitsTable } from "@/components/UnitsTable";
import { TenantDetailPanel } from "@/components/TenantDetailPanel";
import { ReminderModal } from "@/components/ReminderModal";
import { SettingsDialog } from "@/components/SettingsDialog";
import { getVisibleRows, applyFilters, computeSummary, type UnitRow } from "@/lib/filters";
import { canExport, type Role } from "@/lib/rbac";
import type { RentStatus } from "@/lib/seed";
import { CURRENT_MONTH } from "@/lib/seed";
import { loadByok, type ReminderDraft } from "@/lib/llm";

export function Dashboard({ rows }: { rows: UnitRow[] }) {
  const [role, setRole] = useState<Role>("admin");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<RentStatus | "all">("all");
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [sentReminders, setSentReminders] = useState<Set<string>>(new Set());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [byokPresent, setByokPresent] = useState(false);

  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderLoading, setReminderLoading] = useState(false);
  const [reminderDraft, setReminderDraft] = useState<ReminderDraft | null>(null);
  const [reminderSource, setReminderSource] = useState<"ai" | "fallback" | null>(null);
  const [reminderUnitId, setReminderUnitId] = useState<string | null>(null);

  const refreshByok = useCallback(() => setByokPresent(!!loadByok()), []);
  useEffect(() => {
    refreshByok();
  }, [refreshByok]);

  const visibleRows = getVisibleRows(role, rows);
  const summary = computeSummary(visibleRows);
  const filteredRows = applyFilters(visibleRows, { search, status });
  const selectedRow = rows.find((row) => row.unitId === selectedUnitId) ?? null;
  const exportHref = `/api/export?role=${role}&search=${encodeURIComponent(search)}&status=${status}`;

  function handleRoleChange(next: Role) {
    setRole(next);
    setSelectedUnitId(null);
  }

  function handleRowClick(unitId: string) {
    setSelectedUnitId(unitId);
    refreshByok();
  }

  async function handleDraftReminder(row: UnitRow) {
    setReminderUnitId(row.unitId);
    setReminderOpen(true);
    setReminderLoading(true);
    setReminderDraft(null);
    setReminderSource(null);

    const byok = loadByok();
    try {
      const res = await fetch("/api/reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantName: row.tenantName,
          unitNumber: row.unitNumber,
          propertyName: row.propertyName,
          amountDue: row.monthlyRent,
          dueDate: CURRENT_MONTH,
          provider: byok?.provider,
          apiKey: byok?.apiKey,
          model: byok?.model,
        }),
      });
      const data = await res.json();
      setReminderDraft({ subject: data.subject, body: data.body });
      setReminderSource(data.source);
    } finally {
      setReminderLoading(false);
    }
  }

  function handleConfirmReminder() {
    if (reminderUnitId) {
      setSentReminders((prev) => new Set(prev).add(reminderUnitId));
    }
    setReminderOpen(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">RentBoard</h1>
          <p className="text-sm text-slate-500">Property & rent tracking dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <RoleSwitcher role={role} onChange={handleRoleChange} />
          <Button data-testid="settings-button" variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            Settings
          </Button>
        </div>
      </header>

      <div className="flex flex-col gap-4">
        <SummaryCards summary={summary} />
        <Filters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          showExport={canExport(role)}
          exportHref={exportHref}
        />
        <UnitsTable rows={filteredRows} sentReminders={sentReminders} onRowClick={handleRowClick} />
      </div>

      {selectedRow && (
        <TenantDetailPanel
          row={selectedRow}
          open
          onClose={() => setSelectedUnitId(null)}
          role={role}
          byokPresent={byokPresent}
          sent={sentReminders.has(selectedRow.unitId)}
          onDraftReminder={() => handleDraftReminder(selectedRow)}
        />
      )}

      <ReminderModal
        open={reminderOpen}
        onOpenChange={setReminderOpen}
        loading={reminderLoading}
        draft={reminderDraft}
        source={reminderSource}
        onConfirm={handleConfirmReminder}
      />

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} onChange={refreshByok} />
    </div>
  );
}
