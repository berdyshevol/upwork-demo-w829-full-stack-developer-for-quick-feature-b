import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RentStatus } from "@/lib/seed";

const STATUS_OPTIONS: { value: RentStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "upcoming", label: "Upcoming" },
  { value: "overdue", label: "Overdue" },
];

export function Filters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  showExport,
  exportHref,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  status: RentStatus | "all";
  onStatusChange: (value: RentStatus | "all") => void;
  showExport: boolean;
  exportHref: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        data-testid="search-input"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search unit number or tenant name…"
        className="max-w-xs"
      />
      <select
        data-testid="status-filter"
        value={status}
        onChange={(event) => onStatusChange(event.target.value as RentStatus | "all")}
        className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {showExport && (
        <a
          data-testid="export-csv-button"
          href={exportHref}
          download
          className={cn(buttonVariants({ variant: "outline", size: "default" }), "ml-auto")}
        >
          Export CSV
        </a>
      )}
    </div>
  );
}
