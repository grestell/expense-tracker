import * as React from "react";
import { supabase } from "./lib/supabase";
import { useExpenses } from "./hooks/useExpenses";
import { AuthCard } from "./components/AuthCard";
import { ExpenseForm } from "./components/form/ExpenseForm";
import { ExpensesTable } from "./components/table/ExpensesTable";
import { FiltersBar } from "./components/table/FiltersBar";
import { TotalsCard } from "./components/table/TotalsCard";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Separator } from "./components/ui/separator";

type SessionUser = { id: string; email?: string | null };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-6xl p-4 sm:p-6">{children}</div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const u = data.user;
      setUser(u ? { id: u.id, email: u.email } : null);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u ? { id: u.id, email: u.email } : null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const { filteredExpenses, categories, totals, loading, error, filters, setFilters, addExpense, deleteExpense } =
    useExpenses(user?.id ?? null);

  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  async function handleDelete(id: string) {
    setDeletingId(id);
    await deleteExpense(id);
    setDeletingId(null);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <Shell>
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Expense Tracker</h1>
          <p className="text-sm text-zinc-600">Traccia le tue spese, filtra e controlla i totali.</p>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-sm text-zinc-700">
              <span className="hidden sm:inline">Loggato come: </span>
              <span className="font-medium">{user.email ?? "utente"}</span>
            </div>
            <Button variant="outline" onClick={signOut}>
              Esci
            </Button>
          </div>
        ) : null}
      </header>

      {authLoading ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700">Caricamento…</div>
      ) : user ? (
        <main className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-1">
            <ExpenseForm categories={categories} onAdd={addExpense} disabled={loading} />
            <TotalsCard total={totals.total} byCategory={totals.byCategory} />
          </div>

          <div className="grid gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Filtri</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <FiltersBar
                  categories={categories}
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => setFilters({ category: "ALL", query: "", from: "", to: "" })}
                />
                {error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
                ) : null}
                <div className="text-xs text-zinc-500">{loading ? "Aggiornamento…" : " "}</div>
              </CardContent>
            </Card>

            <ExpensesTable expenses={filteredExpenses} onDelete={handleDelete} deletingId={deletingId} />

            <Card>
              <CardHeader>
                <CardTitle>Setup Supabase</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-zinc-700">
                <p>
                  Crea una tabella <span className="font-mono">expenses</span> nel tuo progetto Supabase (SQL Editor)
                  con questo schema:
                </p>

                <pre className="overflow-x-auto rounded-xl bg-zinc-900 p-4 text-xs text-zinc-50">{`create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  category text not null,
  description text,
  occurred_on date not null,
  created_at timestamptz not null default now()
);

alter table public.expenses enable row level security;

create policy "expenses_select_own"
on public.expenses for select
using (auth.uid() = user_id);

create policy "expenses_insert_own"
on public.expenses for insert
with check (auth.uid() = user_id);

create policy "expenses_delete_own"
on public.expenses for delete
using (auth.uid() = user_id);

create index if not exists expenses_user_date_idx
on public.expenses (user_id, occurred_on desc, created_at desc);`}</pre>

                <Separator />

                <ol className="list-decimal pl-5 grid gap-2">
                  <li>
                    Crea un file <span className="font-mono">.env</span> (parti da{" "}
                    <span className="font-mono">.env.example</span>).
                  </li>
                  <li>
                    Incolla <span className="font-mono">VITE_SUPABASE_URL</span> e{" "}
                    <span className="font-mono">VITE_SUPABASE_ANON_KEY</span>.
                  </li>
                  <li>In Supabase → Authentication → Providers: abilita Email.</li>
                  <li>
                    Esegui <span className="font-mono">npm install</span> e poi{" "}
                    <span className="font-mono">npm run dev</span>.
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </main>
      ) : (
        <div className="flex justify-center">
          <AuthCard />
        </div>
      )}

      <footer className="mt-10 text-center text-xs text-zinc-500">Built with React + TypeScript + Supabase + Tailwind.</footer>
    </Shell>
  );
}
