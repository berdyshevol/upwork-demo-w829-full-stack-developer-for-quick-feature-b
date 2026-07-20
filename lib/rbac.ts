export type Role = "admin" | "manager" | "tenant";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  manager: "Property Manager",
  tenant: "Tenant",
};

/** Demo RBAC is simulated (no real auth) — fixed assignments so role switching is deterministic. */
export const MANAGER_PROPERTY_ID = "p1";
export const TENANT_UNIT_ID = "u10";

export function canExport(role: Role): boolean {
  return role === "admin";
}

export function canDraftReminder(role: Role): boolean {
  return role === "admin" || role === "manager";
}
