import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase, type Expense } from "../lib/supabase";

export type ExpenseInput = {
  amount: number;
  category: string;
  description?: string;
  occurred_on: string; // YYYY-MM-DD
};

export type ExpenseFilters = {
  category: string | "ALL";
  query: string;
  from: string;
  to: string;
};

const DEFAULT_FILTERS: ExpenseFilters = {
  category: "ALL",
  query: "",
  from: "",
  to: ""
};

export function useExpenses(userId: string | null) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);

  const fetchExpenses = useCallback(async () => {
    if (!userId) {
      setExpenses([]);
      return;
    }
    setLoading(true);
    setError(null);

    const { data, error: qErr } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", userId)
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false });

    if (qErr) {
      setError(qErr.message);
      setExpenses([]);
      setLoading(false);
      return;
    }

    setExpenses((data ?? []) as Expense[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = useCallback(
    async (input: ExpenseInput) => {
      if (!userId) return { ok: false as const, error: "Not authenticated" };

      setError(null);
      const payload = {
        user_id: userId,
        amount: input.amount,
        category: input.category,
        description: input.description ?? null,
        occurred_on: input.occurred_on
      };

      const { data, error: insErr } = await supabase
        .from("expenses")
        .insert(payload)
        .select("*")
        .single();

      if (insErr) {
        setError(insErr.message);
        return { ok: false as const, error: insErr.message };
      }

      setExpenses((prev) => [data as Expense, ...prev]);
      return { ok: true as const };
    },
    [userId]
  );

  const deleteExpense = useCallback(
    async (expenseId: string) => {
      if (!userId) return { ok: false as const, error: "Not authenticated" };

      setError(null);
      const { error: delErr } = await supabase
        .from("expenses")
        .delete()
        .eq("id", expenseId)
        .eq("user_id", userId);

      if (delErr) {
        setError(delErr.message);
        return { ok: false as const, error: delErr.message };
      }

      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      return { ok: true as const };
    },
    [userId]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const e of expenses) set.add(e.category);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    let items = [...expenses];

    if (filters.category !== "ALL") {
      items = items.filter((e) => e.category === filters.category);
    }
    if (filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      items = items.filter((e) => (e.description ?? "").toLowerCase().includes(q));
    }
    if (filters.from) {
      items = items.filter((e) => e.occurred_on >= filters.from);
    }
    if (filters.to) {
      items = items.filter((e) => e.occurred_on <= filters.to);
    }

    return items;
  }, [expenses, filters]);

  const totals = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const byCategory: Record<string, number> = {};
    for (const e of filteredExpenses) {
      byCategory[e.category] = (byCategory[e.category] ?? 0) + Number(e.amount || 0);
    }
    return { total, byCategory };
  }, [filteredExpenses]);

  return {
    expenses,
    filteredExpenses,
    categories,
    totals,
    loading,
    error,
    filters,
    setFilters,
    refetch: fetchExpenses,
    addExpense,
    deleteExpense
  };
}
