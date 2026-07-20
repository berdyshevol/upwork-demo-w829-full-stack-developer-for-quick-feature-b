import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { z } from "zod";
import { resolveModel, fallbackReminder, mockAiReminder, type Provider } from "@/lib/llm";

export const runtime = "nodejs";

const ReminderSchema = z.object({
  subject: z.string(),
  body: z.string(),
});

interface ReminderRequestBody {
  tenantName: string;
  unitNumber: string;
  propertyName: string;
  amountDue: number;
  dueDate: string;
  provider?: Provider;
  apiKey?: string;
  model?: string;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ReminderRequestBody;
  const ctx = {
    tenantName: body.tenantName,
    unitNumber: body.unitNumber,
    propertyName: body.propertyName,
    amountDue: body.amountDue,
    dueDate: body.dueDate,
  };

  if (!body.provider || !body.apiKey) {
    return NextResponse.json({ ...fallbackReminder(ctx), source: "fallback" });
  }

  if (body.provider === "mock") {
    return NextResponse.json({ ...mockAiReminder(ctx), source: "ai" });
  }

  try {
    const model = await resolveModel({ provider: body.provider, apiKey: body.apiKey, model: body.model ?? "" });
    const { object } = await generateObject({
      model,
      schema: ReminderSchema,
      prompt: `Write a short, courteous rent payment reminder email for a property manager to send to an overdue tenant.
Tenant: ${ctx.tenantName}
Unit: ${ctx.unitNumber} at ${ctx.propertyName}
Amount due: $${ctx.amountDue}
Original due date: ${ctx.dueDate}

Return a concise subject line and a 3-5 sentence body.`,
    });
    return NextResponse.json({ ...object, source: "ai" });
  } catch {
    return NextResponse.json({ ...fallbackReminder(ctx), source: "fallback" });
  }
}
