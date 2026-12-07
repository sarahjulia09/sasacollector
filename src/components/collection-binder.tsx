import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ImageIcon, Palette, Save, Shuffle, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CollectionItem } from "@/components/collection-item";
import { type Group, type Item } from "@/lib/collection";
import { binderPages, binderOrder } from "@/lib/binder-pages";
import { BinderOrganizer } from "@/components/binder-organizer";
import { supabase } from "@/integrations/supabase/client";
import { useMediaUrl } from "@/lib/media";
import { pendingPayments } from "@/lib/payment-stages";
import { transportStatus } from "@/lib/transport-status";

function BinderPocket({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const scan = useMediaUrl(item.image_path);
  const [imageFailed, setImageFailed] = useState(false);
  const pending = pendingPayments(item).length > 0;
  const status = transportStatus(item.stages, item.received_at);
  const statusColor = pending ? "bg-wish-otw" : status === "Em casa" ? "bg-wish-have" : "bg-muted-foreground";
  const statusLabel = pending ? `${status} · Pagamento pendente` : status;

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onOpen}
      aria-label={`Ver detalhes de ${item.description}`}
      className="relative aspect-[5/7] h-auto w-full min-w-0 overflow-hidden whitespace-normal rounded-sm border border-border bg-background p-2 shadow-sm ring-1 ring-background hover:border-primary/60 hover:bg-secondary focus-visible:ring-2"
    >
      {scan.data && !imageFailed ? (
        <img src={scan.data} alt={item.description} onError={() => setImageFailed(true)} className="h-full w-full rounded-sm object-contain" />
      ) : (
        <span className="flex h-full w-full min-w-0 flex-col items-center justify-center gap-2 px-1 py-5 text-center">
          <ImageIcon aria-hidden className="text-muted-foreground/60" />
          <span className="w-full break-words text-xs font-semibold leading-snug text-foreground sm:text-sm">{item.description}</span>
          {item.item_detail && <span className="line-clamp-3 w-full break-words text-[10px] leading-snug text-muted-foreground sm:text-xs">{item.item_detail}</span>}
        </span>
      )}
      <span title={statusLabel} aria-label={statusLabel} className={`absolute right-2 top-2 size-2.5 rounded-full ring-2 ring-background ${statusColor}`} />
    </Button>
  );
}

function BinderHoles() {
  return (
    <div aria-hidden className="absolute bottom-6 left-2 top-6 flex w-3 flex-col justify-around sm:left-3">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="size-2.5 rounded-full border border-border bg-background shadow-inner" />
      ))}
    </div>
  );
}

const COVER_COLORS = [
  { id: "burgundy", label: "Bordô" },
  { id: "charcoal", label: "Preto" },
  { id: "lavender", label: "Lavanda" },
  { id: "sky", label: "Azul" },
  { id: "butter", label: "Manteiga" },
  { id: "sage", label: "Verde" },
] as const;

export function CollectionBinder({ items: baseline, userId, group, eraNames }: { items: Item[]; userId: string; group: Group; eraNames: Record<string, string> }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [editingCover, setEditingCover] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [name, setName] = useState(group.binder_name ?? group.name);
  const [color, setColor] = useState(group.binder_color);
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: async (values: { binder_name?: string; binder_color?: string; binder_order?: string[] | null }) => {
      const { error } = await supabase.from("collection_groups").update(values).eq("id", group.id).eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["collection", userId] });
      setEditingCover(false);
      setOrganizing(false);
    },
  });
  const items = binderOrder(baseline, group.binder_order);
  const selected = items.find((item) => item.id === selectedId);
  const pages = binderPages(items);
  const current = Math.min(pageIndex, pages.length);
  const page = current > 0 ? pages[current - 1] : null;
  const eraName = selected?.era_id ? eraNames[selected.era_id] ?? "Sem álbum / evento / kit" : "Sem álbum / evento / kit";
  const coverColor = COVER_COLORS.some((entry) => entry.id === group.binder_color) ? group.binder_color : "burgundy";

  return (
    <>
      <div className="py-2">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">{group.binder_order ? "Personalizado" : "Por era"} · {items.length} cards</span>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => { setName(group.binder_name ?? group.name); setColor(coverColor); save.reset(); setEditingCover(true); }}><Palette /> Capa</Button>
            <Button variant="outline" size="sm" disabled={items.length < 2} onClick={() => { save.reset(); setOrganizing(true); }}><Shuffle /> Reorganizar</Button>
          </div>
        </div>
        {current === 0 ? (
          <Button variant="ghost" aria-label="Abrir fichário" disabled={!pages.length} onClick={() => setPageIndex(1)} data-color={coverColor} className="binder-cover relative mx-auto flex aspect-[5/7] h-auto w-full max-w-sm flex-col overflow-hidden rounded-md border py-10 pl-12 pr-7 whitespace-normal">
            <span aria-hidden className="binder-spine absolute bottom-0 left-0 top-0 w-7 border-r" />
            <BookOpen aria-hidden className="mb-8 size-7 opacity-70" />
            <span className="w-full break-words font-display text-3xl font-semibold leading-snug">{group.binder_name || group.name}</span>
            <span className="mt-5 text-xs uppercase">{group.name}</span>
            <span className="mt-auto pt-10 text-[11px] opacity-70">sasa collector · {pages.length} {pages.length === 1 ? "folha" : "folhas"}</span>
          </Button>
        ) : page && (
            <div key={current} className="binder-sheet relative mx-auto w-full max-w-lg rounded-md border border-border bg-secondary/35 py-4 pl-8 pr-3 shadow-sm sm:pl-10 sm:pr-5">
              <BinderHoles />
              <div className="grid w-full grid-cols-2 gap-3 sm:gap-4" aria-label={`Fichário de ${group.name}, folha ${current}, quatro bolsos`}>
                {page.map((item) => (
                  <div key={item.id} className="min-w-0">
                    <BinderPocket item={item} onOpen={() => setSelectedId(item.id)} />
                    <p className="mt-1 truncate text-center text-[10px] text-muted-foreground" title={item.era_id ? eraNames[item.era_id] : undefined}>{item.era_id ? eraNames[item.era_id] : "Sem era"}</p>
                  </div>
                ))}
                {Array.from({ length: 4 - page.length }, (_, index) => (
                  <div key={`empty-${index}`} aria-hidden className="aspect-[5/7] rounded-sm border border-dashed border-primary/20 bg-background/50" />
                ))}
              </div>
            </div>
        )}
        <nav aria-label="Folhas do fichário" className="mx-auto mt-5 flex w-full max-w-lg items-center justify-between gap-2">
          <Button variant="outline" size="icon" title="Folha anterior" aria-label="Folha anterior" disabled={current === 0} onClick={() => setPageIndex(current - 1)}><ArrowLeft /></Button>
          <span aria-live="polite" className="text-center text-xs text-muted-foreground">{current === 0 ? "Capa" : `Folha ${current} de ${pages.length}`}</span>
          <Button variant="outline" size="icon" title="Próxima folha" aria-label="Próxima folha" disabled={current === pages.length} onClick={() => setPageIndex(current + 1)}><ArrowRight /></Button>
        </nav>
        {save.isError && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível salvar. Tente novamente.</p>}
      </div>
      {organizing && <BinderOrganizer items={items} baseline={baseline} customized={group.binder_order !== null} saving={save.isPending} failed={save.isError} onClose={() => setOrganizing(false)} onSave={(order) => save.mutate({ binder_order: order })} />}
      <Dialog open={editingCover} onOpenChange={(open) => { if (!save.isPending) setEditingCover(open); }}>
        <DialogContent className="w-[calc(100%_-_2rem)] max-w-md rounded-md">
          <DialogTitle className="font-display text-xl">Capa do fichário</DialogTitle>
          <DialogDescription>{group.name}</DialogDescription>
          <form onSubmit={(event) => { event.preventDefault(); save.mutate({ binder_name: name.trim() || group.name, binder_color: color }); }} className="space-y-5">
            <label className="block text-sm font-medium">Nome do fichário<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" /></label>
            <fieldset><legend className="mb-2 text-sm font-medium">Cor da capa</legend>
              <div className="flex flex-wrap gap-3">
                {COVER_COLORS.map((entry) => <Button key={entry.id} type="button" variant="ghost" size="icon" data-color={entry.id} aria-label={entry.label} title={entry.label} aria-pressed={color === entry.id} onClick={() => setColor(entry.id)} className={`binder-swatch size-10 rounded-full border ${color === entry.id ? "ring-2 ring-ring ring-offset-2 ring-offset-background" : ""}`} />)}
              </div>
            </fieldset>
            {save.isError && <p role="alert" className="text-sm text-destructive">Não foi possível salvar a capa. Tente novamente.</p>}
            <Button type="submit" disabled={save.isPending} className="w-full"><Save /> {save.isPending ? "Salvando…" : "Salvar capa"}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
        {selected && (
          <DialogContent className="inset-0 left-0 top-0 flex h-dvh max-w-none translate-x-0 translate-y-0 items-center justify-center border-0 bg-transparent p-4 shadow-none [&>button]:hidden">
            <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-md bg-card p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <DialogTitle className="min-w-0 break-words font-display text-xl">Detalhes do item</DialogTitle>
                <DialogClose asChild><Button variant="ghost" size="icon" aria-label="Fechar detalhes"><X /></Button></DialogClose>
              </div>
              <DialogDescription className="mt-1 break-words">{eraName}</DialogDescription>
              <CollectionItem item={selected} userId={userId} eraName={eraName} />
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
