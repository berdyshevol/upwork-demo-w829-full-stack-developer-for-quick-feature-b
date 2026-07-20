export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDER_LABELS: Record<"anthropic" | "openai" | "google", string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

export const PROVIDER_MODELS: Record<"anthropic" | "openai" | "google", string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

const STORAGE_KEY = "byok";

export function loadByok(): ByokConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.provider || !parsed?.apiKey || !parsed?.model) return null;
    return parsed as ByokConfig;
  } catch {
    return null;
  }
}

export function saveByok(config: ByokConfig): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function clearByok(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * Server-side model resolution. Never reads env vars — the key always comes from
 * the visitor's own request, sourced from their own localStorage, and is used once
 * for this call only (never logged or persisted).
 */
export async function resolveModel(config: Pick<ByokConfig, "provider" | "apiKey" | "model">) {
  switch (config.provider) {
    case "anthropic": {
      const { createAnthropic } = await import("@ai-sdk/anthropic");
      return createAnthropic({ apiKey: config.apiKey })(config.model);
    }
    case "openai": {
      const { createOpenAI } = await import("@ai-sdk/openai");
      return createOpenAI({ apiKey: config.apiKey })(config.model);
    }
    case "google": {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
      return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
    }
    default:
      throw new Error("mock provider has no live model");
  }
}

export interface ReminderContext {
  tenantName: string;
  unitNumber: string;
  propertyName: string;
  amountDue: number;
  dueDate: string;
}

export interface ReminderDraft {
  subject: string;
  body: string;
}

/** Seeded template used when no key is configured, or a live call fails. */
export function fallbackReminder(ctx: ReminderContext): ReminderDraft {
  return {
    subject: `Rent reminder — Unit ${ctx.unitNumber}`,
    body: `Hi ${ctx.tenantName},\n\nThis is a friendly reminder that your rent payment of $${ctx.amountDue.toLocaleString()} for Unit ${ctx.unitNumber} at ${ctx.propertyName} was due on ${ctx.dueDate} and is now overdue. Please arrange payment as soon as possible, or reply to this email if you'd like to discuss a payment plan.\n\nThank you,\nProperty Management`,
  };
}

/** Deterministic stand-in for a live LLM response, used by the "mock" BYOK provider in tests. */
export function mockAiReminder(ctx: ReminderContext): ReminderDraft {
  return {
    subject: `Action needed: rent for Unit ${ctx.unitNumber} is overdue`,
    body: `Hello ${ctx.tenantName},\n\nOur records show the rent payment of $${ctx.amountDue.toLocaleString()} for Unit ${ctx.unitNumber} at ${ctx.propertyName} (originally due ${ctx.dueDate}) hasn't been received yet. Could you let us know when we can expect payment, or reach out if something has come up? We're happy to work with you on a plan.\n\nBest,\nProperty Management`,
  };
}
