import { daysUntil } from "./parse-expense";
import { parseStages, type StageKind } from "./payment-stages";

export type SpendingItem = { id: string; description: string; amount: number; item_paid: boolean; due_date: string | null; stages: unknown };
export type MonthlyCharge = { id: string; description: string; kind: "item" | StageKind; amount: number; paid: boolean; due_date: string | null };
export function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
}
export function shiftMonth(month: string, offset: number) {
  const [year, number] = month.split("-").map(Number);
  return monthKey(new Date(year ?? 2000, (number ?? 1) - 1 + offset, 1));
}
export function spendingCharges(items: readonly SpendingItem[]): MonthlyCharge[] {
  return items.flatMap(item => [
    { id: `${item.id}:item`, description: item.description, kind: "item" as const, amount: item.amount, paid: item.item_paid, due_date: item.due_date },
    ...parseStages(item.stages).map(stage => ({ ...stage, id: `${item.id}:${stage.kind}`, description: item.description })),
  ]);
}
export function monthlySpending(items: readonly SpendingItem[], month: string, limit: number | null, today = new Date()) {
  const all = spendingCharges(items);
  const charges = all.filter(c => c.due_date?.slice(0, 7) === month.slice(0, 7)).sort((a,b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""));
  const sum = (rows: MonthlyCharge[]) => Math.round(rows.reduce((n,c) => n + c.amount, 0) * 100) / 100;
  const paid = sum(charges.filter(c => c.paid));
  const pending = sum(charges.filter(c => !c.paid));
  const total = Math.round((paid + pending) * 100) / 100;
  // Urgency is global so browsing a different month never hides today's deadlines.
  const overdue = sum(all.filter(c => !c.paid && c.due_date && daysUntil(c.due_date, today) < 0));
  const soon = sum(all.filter(c => !c.paid && c.due_date && daysUntil(c.due_date, today) >= 0 && daysUntil(c.due_date, today) <= 7));
  return { charges, paid, pending, total, overdue, soon, available: limit === null ? null : Math.round((limit - total) * 100) / 100, undated: all.filter(c => !c.due_date).length };
}
