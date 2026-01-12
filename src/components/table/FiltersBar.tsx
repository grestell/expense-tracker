import * as React from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import { Button } from "../ui/button";
import type { ExpenseFilters } from "../../hooks/useExpenses";

export function FiltersBar({
  categories,
  filters,
  onChange,
  onReset
}: {
  categories: string[];
  filters: ExpenseFilters;
  onChange: (next: ExpenseFilters) => void;
  onReset: () => void;
}) {
  const allCategories = React.useMemo(() => ["ALL", ...categories] as const, [categories]);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="grid gap-1">
        <Label htmlFor="filterCategory">Categoria</Label>
        <Select
          id="filterCategory"
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value as ExpenseFilters["category"] })}
        >
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "Tutte" : c}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-1">
        <Label htmlFor="filterQuery">Cerca (descrizione)</Label>
        <Input
          id="filterQuery"
          placeholder="Es. supermercato"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
        />
      </div>

      <div className="grid gap-1">
        <Label htmlFor="filterFrom">Da</Label>
        <Input
          id="filterFrom"
          type="date"
          value={filters.from}
          onChange={(e) => onChange({ ...filters, from: e.target.value })}
        />
      </div>

      <div className="grid gap-1">
        <Label htmlFor="filterTo">A</Label>
        <div className="flex gap-2">
          <Input
            id="filterTo"
            type="date"
            value={filters.to}
            onChange={(e) => onChange({ ...filters, to: e.target.value })}
          />
          <Button type="button" variant="outline" onClick={onReset} className="shrink-0">
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
