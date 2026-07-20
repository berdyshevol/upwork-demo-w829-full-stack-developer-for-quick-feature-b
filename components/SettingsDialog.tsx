"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectValue, SelectTrigger, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PROVIDER_LABELS, PROVIDER_MODELS, loadByok, saveByok, clearByok } from "@/lib/llm";

type LiveProvider = "anthropic" | "openai" | "google";

const PROVIDER_ORDER: LiveProvider[] = ["anthropic", "openai", "google"];

export function SettingsDialog({
  open,
  onOpenChange,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: () => void;
}) {
  const [provider, setProvider] = useState<LiveProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);

  useEffect(() => {
    if (!open) return;
    const saved = loadByok();
    if (saved && saved.provider !== "mock") {
      setProvider(saved.provider as LiveProvider);
      setApiKey(saved.apiKey);
      setModel(saved.model);
    }
  }, [open]);

  function handleProviderChange(next: LiveProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
  }

  function handleSave() {
    saveByok({ provider, apiKey, model });
    onChange();
    onOpenChange(false);
  }

  function handleClear() {
    clearByok();
    setApiKey("");
    setProvider("anthropic");
    setModel(PROVIDER_MODELS.anthropic[0]);
    onChange();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="settings-dialog">
        <DialogHeader>
          <DialogTitle>AI Settings (Bring Your Own Key)</DialogTitle>
          <DialogDescription>
            Used only for drafting rent reminder emails. Your key stays in this browser&apos;s localStorage and is sent
            directly with your own drafting requests — never logged, never billed to us.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Provider</span>
            <Select value={provider} onValueChange={(value) => handleProviderChange(value as LiveProvider)}>
              <SelectTrigger data-testid="byok-provider-trigger">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDER_ORDER.map((value) => (
                  <SelectItem key={value} value={value}>
                    {PROVIDER_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span data-testid="byok-key-label" className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {PROVIDER_LABELS[provider]} API key
            </span>
            <Input
              data-testid="byok-api-key-input"
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Paste your API key"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Model</span>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger data-testid="byok-model-trigger">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDER_MODELS[provider].map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button data-testid="byok-clear-button" variant="outline" size="sm" onClick={handleClear}>
              Clear
            </Button>
            <Button data-testid="byok-save-button" size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
