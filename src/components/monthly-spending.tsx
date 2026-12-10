import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Pencil, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { monthlyLimitsOptions } from "@/lib/monthly-limits";
import { monthlySpending, monthKey, shiftMonth, type SpendingItem } from "@/lib/monthly-spending";
import { formatBRL, formatDateParts, parseAmount } from "@/lib/parse-expense";
import { STAGE_LABELS } from "@/lib/payment-stages";

export function MonthlySpending({ userId, items, loading, failed }: { userId: string; items: readonly SpendingItem[]; loading: boolean; failed: boolean }) {
  const [month, setMonth] = useState(() => monthKey());
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const queryClient = useQueryClient();
  const limits = useSuspenseQuery(monthlyLimitsOptions(userId));
  const limit = limits.data.find(row => row.month === month)?.amount ?? null;
  const summary = monthlySpending(items, month, limit);
  const [year, number] = month.split("-").map(Number);
  const label = new Date(year ?? 2000, (number ?? 1) - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const save = useMutation({
    mutationFn: async (amount: number | null) => {
      const result = amount === null
        ? await supabase.from("monthly_spending_limits").delete().eq("user_id", userId).eq("month", month)
        : await supabase.from("monthly_spending_limits").upsert({ user_id: userId, month, amount }, { onConflict: "user_id,month" });
      if (result.error) throw result.error;
    },
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["monthly-limits", userId] }); setEditing(false); },
  });
  const [validation, setValidation] = useState("");
  function openEditor() { setValue(limit === null ? "" : String(limit).replace(".", ",")); setValidation(""); save.reset(); setEditing(true); }
  function submit(event: FormEvent) { event.preventDefault(); const amount = parseAmount(value); if (amount === null || amount <= 0 || amount > 9999999999.99) { setValidation("Informe um valor maior que zero e até R$ 9.999.999.999,99."); return; } setValidation(""); save.mutate(amount); }
  const ready = !loading && !failed;
  return <section className="border-b border-border py-4" aria-label="Gastos do mês">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-display text-xl font-semibold">Gastos do mês</h2>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Mês anterior" onClick={() => { setMonth(shiftMonth(month, -1)); setExpanded(false); }}><ChevronLeft /></Button>
        <span className="w-36 text-center text-sm font-medium capitalize" aria-live="polite">{label}</span>
        <Button variant="ghost" size="icon" aria-label="Próximo mês" onClick={() => { setMonth(shiftMonth(month, 1)); setExpanded(false); }}><ChevronRight /></Button>
        {month !== monthKey() && <Button variant="link" size="sm" onClick={() => setMonth(monthKey())}>Hoje</Button>}
      </div>
    </div>
    <div className="mt-2 flex items-center justify-between gap-2">
      <span className="text-sm font-medium">Limite do mês</span>
      <Button variant="ghost" size="sm" onClick={openEditor} aria-label="Editar limite do mês"><Pencil /><span>{limit === null ? "Definir limite" : formatBRL(limit)}</span></Button>
    </div>
    {loading ? <p className="py-4 text-sm text-muted-foreground">Carregando gastos…</p> : failed ? <p role="alert" className="py-4 text-sm text-destructive">Não foi possível carregar os gastos.</p> : <>
      {limit !== null && <div className="relative my-3 h-2 overflow-hidden rounded-full bg-secondary" role="meter" aria-label="Gastos comprometidos em relação ao limite" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(summary.total, limit)} aria-valuetext={`${formatBRL(summary.total)} de ${formatBRL(limit)}`}>
        <progress className="monthly-progress monthly-committed absolute inset-0 h-2 w-full" value={Math.min(summary.total, limit)} max={limit} />
        <progress className={`monthly-progress absolute inset-0 h-2 w-full ${summary.total > limit ? "monthly-exceeded" : "monthly-paid"}`} value={Math.min(summary.paid, limit)} max={limit} />
      </div>}
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div><p className="text-xs text-muted-foreground">Pago</p><p className="break-words text-base font-semibold text-primary">{formatBRL(summary.paid)}</p></div>
        <div><p className="text-xs text-muted-foreground">A pagar</p><p className="break-words text-base font-semibold">{formatBRL(summary.pending)}</p></div>
        <div className="col-span-2 sm:col-span-1"><p className="text-xs text-muted-foreground">{summary.available === null ? "Total do mês" : summary.available < 0 ? "Acima do limite" : "Disponível"}</p><p className={`break-words text-base font-semibold ${summary.available !== null && summary.available < 0 ? "text-destructive" : "text-primary"}`}>{formatBRL(summary.available === null ? summary.total : Math.abs(summary.available))}</p></div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Por prazo de pagamento · valores pagos até agora{summary.undated > 0 ? ` · ${summary.undated} cobrança${summary.undated === 1 ? "" : "s"} sem prazo fora do histórico` : ""}</p>
      {(summary.overdue > 0 || summary.soon > 0) && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3 text-xs">
        {summary.overdue > 0 && <span className="flex items-center gap-1.5 text-destructive"><AlertCircle className="size-3.5 shrink-0" />{formatBRL(summary.overdue)} em atraso</span>}
        {summary.soon > 0 && <span className="flex items-center gap-1.5 text-warning-foreground"><Clock className="size-3.5 shrink-0" />{formatBRL(summary.soon)} nos próximos 7 dias</span>}
      </div>}
      <Button className="mt-2 h-auto min-h-9 w-full justify-start whitespace-normal px-0 text-left" variant="link" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronUp /> : <ChevronDown />}Ver extrato de {label} ({summary.charges.length})</Button>
      {expanded && <div className="mt-1 border-t border-border">
        {summary.charges.length === 0 ? <p className="py-4 text-sm text-muted-foreground">Nenhuma cobrança com prazo neste mês.</p> : summary.charges.map(charge => <div key={charge.id} className="flex items-start justify-between gap-3 border-b border-border py-3 text-sm">
          <div className="min-w-0"><p className="break-words font-medium">{charge.description}</p><p className="mt-1 text-xs text-muted-foreground">{STAGE_LABELS[charge.kind]} · {formatDateParts(charge.due_date).full}</p></div>
          <div className="shrink-0 text-right"><p className="font-semibold">{formatBRL(charge.amount)}</p><p className={`mt-1 text-xs ${charge.paid ? "text-primary" : "text-muted-foreground"}`}>{charge.paid ? "Pago" : "A pagar"}</p></div>
        </div>)}
      </div>}
    </>}
    <Dialog open={editing} onOpenChange={open => { if (!save.isPending) setEditing(open); }}>
      <DialogContent className="w-[calc(100%_-_2rem)] max-w-sm rounded-lg">
        <DialogTitle>Limite do mês</DialogTitle><DialogDescription className="capitalize">{label}</DialogDescription>
        <form onSubmit={submit} className="space-y-4">
          <div><label htmlFor="monthly-limit" className="mb-2 block text-sm font-medium">Valor do limite (R$)</label><Input id="monthly-limit" inputMode="decimal" autoFocus value={value} onChange={e => setValue(e.target.value)} placeholder="300,00" disabled={save.isPending} /></div>
          {(validation || save.isError) && <p role="alert" className="text-sm text-destructive">{validation || "Não foi possível salvar. Tente novamente."}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            {limit !== null && <Button type="button" variant="ghost" disabled={save.isPending} onClick={() => save.mutate(null)}>Desativar limite</Button>}
            <Button type="submit" disabled={save.isPending || !ready}>{save.isPending ? "Salvando…" : "Salvar limite"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </section>;
}
