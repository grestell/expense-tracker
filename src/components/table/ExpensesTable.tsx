import * as React from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, Tbody, Td, Th, Thead, Tr } from "../ui/table";
import type { Expense } from "../../lib/supabase";
import { formatCurrencyEUR, formatDateIT } from "../../lib/utils";

export function ExpensesTable({
  expenses,
  onDelete,
  deletingId
}: {
  expenses: Expense[];
  onDelete: (id: string) => Promise<void>;
  deletingId: string | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Spese</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="text-sm text-zinc-600">
          {expenses.length} {expenses.length === 1 ? "voce" : "voci"}
        </div>

        <Table>
          <Thead>
            <Tr>
              <Th>Data</Th>
              <Th>Categoria</Th>
              <Th>Descrizione</Th>
              <Th className="text-right">Importo</Th>
              <Th className="text-right">Azioni</Th>
            </Tr>
          </Thead>
          <Tbody>
            {expenses.length ? (
              expenses.map((e) => (
                <Tr key={e.id}>
                  <Td>{formatDateIT(e.occurred_on)}</Td>
                  <Td>
                    <Badge>{e.category}</Badge>
                  </Td>
                  <Td className="max-w-[260px] whitespace-normal">
                    {e.description ?? <span className="text-zinc-400">—</span>}
                  </Td>
                  <Td className="text-right font-medium">{formatCurrencyEUR(Number(e.amount || 0))}</Td>
                  <Td className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Elimina"
                      onClick={() => onDelete(e.id)}
                      disabled={deletingId === e.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={5} className="py-8 text-center text-zinc-500 whitespace-normal">
                  Nessuna spesa da mostrare.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>

        <p className="text-xs text-zinc-500">
          Suggerimento: su mobile puoi scorrere orizzontalmente la tabella.
        </p>
      </CardContent>
    </Card>
  );
}
