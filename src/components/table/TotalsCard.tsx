import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { formatCurrencyEUR } from "../../lib/utils";

export function TotalsCard({
  total,
  byCategory
}: {
  total: number;
  byCategory: Record<string, number>;
}) {
  const categories = Object.keys(byCategory).sort((a, b) => a.localeCompare(b));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Totali</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <div className="text-sm text-zinc-600">Totale filtrato</div>
          <div className="text-xl font-semibold">{formatCurrencyEUR(total)}</div>
        </div>

        {categories.length ? (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Badge key={c}>
                {c}: {formatCurrencyEUR(byCategory[c] ?? 0)}
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-sm text-zinc-500">Nessuna spesa nei filtri selezionati.</div>
        )}
      </CardContent>
    </Card>
  );
}
