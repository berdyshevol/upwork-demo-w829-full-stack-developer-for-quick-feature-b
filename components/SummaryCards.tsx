import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { Summary } from "@/lib/filters";

function formatCurrency(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

export function SummaryCards({ summary }: { summary: Summary }) {
  const cards = [
    { label: "Total Units", value: summary.totalUnits.toString(), testId: "summary-total-units" },
    { label: "Occupied Units", value: summary.occupiedUnits.toString(), testId: "summary-occupied-units" },
    { label: "Occupancy Rate", value: `${summary.occupancyRatePct}%`, testId: "summary-occupancy-rate" },
    { label: "Rent Collected (This Month)", value: formatCurrency(summary.rentCollected), testId: "summary-rent-collected" },
    { label: "Overdue Balance", value: formatCurrency(summary.overdueBalance), testId: "summary-overdue-balance" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.testId}>
          <CardHeader>
            <CardTitle>{card.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p data-testid={card.testId} className="text-2xl font-semibold text-slate-900">
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
