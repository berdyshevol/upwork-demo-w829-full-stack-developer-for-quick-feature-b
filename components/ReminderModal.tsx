"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { ReminderDraft } from "@/lib/llm";

export function ReminderModal({
  open,
  onOpenChange,
  loading,
  draft,
  source,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading: boolean;
  draft: ReminderDraft | null;
  source: "ai" | "fallback" | null;
  onConfirm: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!draft) return;
    await navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="reminder-modal">
        <DialogHeader>
          <DialogTitle>Rent Reminder Draft</DialogTitle>
          <DialogDescription>Review the draft, then copy it or confirm to mark it sent.</DialogDescription>
        </DialogHeader>

        {loading || !draft ? (
          <p data-testid="reminder-loading" className="text-sm text-slate-500">
            Drafting reminder…
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {source === "fallback" && (
              <p data-testid="reminder-sample-notice" className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Sample draft — add your API key in Settings to enable live AI drafting.
              </p>
            )}

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Subject</p>
              <p data-testid="reminder-subject" className="text-sm font-medium text-slate-900">
                {draft.subject}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Body</p>
              <p data-testid="reminder-body" className="whitespace-pre-wrap text-sm text-slate-700">
                {draft.body}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button data-testid="reminder-copy-button" variant="outline" size="sm" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy to clipboard"}
              </Button>
              <Button data-testid="reminder-confirm-button" size="sm" onClick={onConfirm}>
                Confirm send
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
