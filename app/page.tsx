import { buildUnitRows } from "@/lib/filters";
import { Dashboard } from "@/components/Dashboard";

export default function Page() {
  const rows = buildUnitRows();
  return <Dashboard rows={rows} />;
}
