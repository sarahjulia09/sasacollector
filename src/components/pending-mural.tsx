import { useState } from "react";
import { CalendarClock, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollectionItem } from "@/components/collection-item";
import { pendingMuralItems } from "@/lib/pending-items";
import { pendingCost, parseStages } from "@/lib/payment-stages";
import { formatBRL } from "@/lib/parse-expense";
import type { Item, Group, Era } from "@/lib/collection";

export function PendingMural({ userId, items, groups, eras, loading, failed }: { userId: string; items: Item[]; groups: Group[]; eras: Era[]; loading: boolean; failed: boolean }) {
  const [groupId, setGroupId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const all = pendingMuralItems(items, groupId, true);
  const visible = pendingMuralItems(items, groupId, expanded);
  const relevant = groups.filter((g) => items.some((i) => !i.paid && i.group_id === g.id));

  return (
    <section aria-labelledby="pending-title" className="mt-6 rounded-lg bg-primary p-3 text-primary-foreground sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pending-title" className="flex items-center gap-2 font-display text-lg font-semibold">
          <CalendarClock className="size-4" /> Mural de pendências
        </h2>
        <span className="text-[11px] text-primary-foreground/80">
          {all.length} pendentes · <strong className="text-primary-foreground">{formatBRL(all.reduce((n, i) => n + pendingCost(i.amount, i.item_paid, parseStages(i.stages)), 0))}</strong>
        </span>
      </div>
      <div className="my-3 flex flex-wrap gap-1.5" aria-label="Filtrar pendências por grupo">
        <Button size="sm" variant={groupId === null ? "secondary" : "ghost"} className={groupId === null ? "h-7 text-xs" : "h-7 text-xs text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"} aria-pressed={groupId === null} onClick={() => { setGroupId(null); setExpanded(false); }}>Todos</Button>
        {relevant.map((g) => (
          <Button size="sm" key={g.id} variant={groupId === g.id ? "secondary" : "ghost"} className={groupId === g.id ? "h-7 text-xs" : "h-7 text-xs text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"} aria-pressed={groupId === g.id} onClick={() => { setGroupId(g.id); setExpanded(false); }}>{g.name}</Button>
        ))}
      </div>
      {loading ? (
        <p className="py-4 text-xs text-primary-foreground/80">Carregando pendências…</p>
      ) : failed ? (
        <p role="alert" className="py-4 text-xs text-primary-foreground">Não foi possível carregar as pendências.</p>
      ) : visible.length ? (
        <div className="rounded-md bg-card px-3 text-sm text-card-foreground [&_article]:py-3 [&_h4]:text-sm">
          {visible.map((item) => <CollectionItem key={item.id} item={item} userId={userId} eraName={eras.find((e) => e.id === item.era_id)?.name ?? "Sem álbum / evento / kit"} />)}
        </div>
      ) : (
        <p className="py-4 text-xs text-primary-foreground/80">Nenhum pagamento pendente! O bolso descansa até o próximo frete surpresa (ou taxa da receita).</p>
      )}
      {all.length > 5 && (
        <Button variant="secondary" size="sm" className="mt-3 w-full text-xs" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ChevronUp /> : <ChevronDown />}{expanded ? "Mostrar só 5" : `Ver todos (${all.length})`}
        </Button>
      )}
    </section>
  );
}
