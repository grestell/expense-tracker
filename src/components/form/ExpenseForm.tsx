import * as React from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import type { ExpenseInput } from "../../hooks/useExpenses";

const DEFAULT_CATEGORIES = ["Casa", "Cibo", "Trasporti", "Salute", "Svago", "Altro"];

function todayYYYYMMDD() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function ExpenseForm({
  categories,
  onAdd,
  disabled
}: {
  categories: string[];
  onAdd: (input: ExpenseInput) => Promise<{ ok: boolean; error?: string }>;
  disabled?: boolean;
}) {
  const mergedCategories = React.useMemo(() => {
    const set = new Set([...DEFAULT_CATEGORIES, ...categories]);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [categories]);

  const [amount, setAmount] = React.useState<string>("");
  const [category, setCategory] = React.useState<string>(mergedCategories[0] ?? "Altro");
  const [description, setDescription] = React.useState<string>("");
  const [occurredOn, setOccurredOn] = React.useState<string>(todayYYYYMMDD());
  const [submitting, setSubmitting] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!mergedCategories.includes(category)) setCategory(mergedCategories[0] ?? "Altro");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergedCategories.join("|")]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    const parsed = Number(String(amount).replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setLocalError("Inserisci un importo valido (> 0).");
      return;
    }
    if (!category.trim()) {
      setLocalError("Seleziona una categoria.");
      return;
    }
    if (!occurredOn) {
      setLocalError("Seleziona la data.");
      return;
    }

    setSubmitting(true);
    const res = await onAdd({
      amount: Math.round(parsed * 100) / 100,
      category: category.trim(),
      description: description.trim() || undefined,
      occurred_on: occurredOn
    });
    setSubmitting(false);

    if (!res.ok) {
      setLocalError(res.error ?? "Errore durante il salvataggio.");
      return;
    }

    setAmount("");
    setDescription("");
    setOccurredOn(todayYYYYMMDD());
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aggiungi spesa</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="amount">Importo (€)</Label>
            <Input
              id="amount"
              inputMode="decimal"
              placeholder="Es. 12,50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={disabled || submitting}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">Categoria</Label>
            <Select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={disabled || submitting}
            >
              {mergedCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="occurredOn">Data</Label>
            <Input
              id="occurredOn"
              type="date"
              value={occurredOn}
              onChange={(e) => setOccurredOn(e.target.value)}
              disabled={disabled || submitting}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Descrizione (opzionale)</Label>
            <Input
              id="description"
              placeholder="Es. Spesa supermercato"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={disabled || submitting}
            />
          </div>

          {localError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {localError}
            </div>
          ) : null}

          <Button type="submit" disabled={disabled || submitting}>
            {submitting ? "Salvataggio..." : "Salva spesa"}
          </Button>

          <p className="text-xs text-zinc-500">
            Nota: questa app presuppone una tabella Supabase chiamata <code className="font-mono">expenses</code>.
            Vedi istruzioni in basso nella pagina (sezione “Setup Supabase”).
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
