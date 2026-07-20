import { ROLE_LABELS, type Role } from "@/lib/rbac";

const ROLE_ORDER: Role[] = ["admin", "manager", "tenant"];

export function RoleSwitcher({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span className="hidden sm:inline">Viewing as</span>
      <select
        data-testid="role-switcher"
        value={role}
        onChange={(event) => onChange(event.target.value as Role)}
        className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        {ROLE_ORDER.map((value) => (
          <option key={value} value={value}>
            {ROLE_LABELS[value]}
          </option>
        ))}
      </select>
    </label>
  );
}
