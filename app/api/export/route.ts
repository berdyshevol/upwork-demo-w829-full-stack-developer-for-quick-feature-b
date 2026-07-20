import { NextRequest, NextResponse } from "next/server";
import { buildUnitRows, getVisibleRows, applyFilters, rowsToCsv } from "@/lib/filters";
import { canExport, type Role } from "@/lib/rbac";
import type { RentStatus } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const role = (searchParams.get("role") ?? "admin") as Role;
  const search = searchParams.get("search") ?? "";
  const status = (searchParams.get("status") ?? "all") as RentStatus | "all";

  if (!canExport(role)) {
    return NextResponse.json({ error: "Export is only available to the Admin role." }, { status: 403 });
  }

  const rows = applyFilters(getVisibleRows(role, buildUnitRows()), { search, status });
  const csv = rowsToCsv(rows);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rentboard-units.csv"',
    },
  });
}
