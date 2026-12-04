import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CollectionItem } from "@/components/collection-item";
import { type Item } from "@/lib/collection";
import { binderPages } from "@/lib/binder-pages";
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

export function CollectionBinder({ items, userId, eraName }: { items: Item[]; userId: string; eraName: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);
  const pages = binderPages(items);

  return (
    <>
      <div className="space-y-7 py-5">
        {pages.map((page, pageIndex) => (
          <div key={pageIndex}>
            {pages.length > 1 && <p className="mb-2 text-right text-[11px] text-muted-foreground">Folha {pageIndex + 1} / {pages.length}</p>}
            <div className="relative rounded-lg border border-border bg-secondary/35 py-4 pl-8 pr-3 shadow-sm sm:pl-10 sm:pr-5">
              <BinderHoles />
              <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-3 sm:gap-4" aria-label={`Fichário de ${eraName}, folha ${pageIndex + 1}, quatro bolsos`}>
                {page.map((item) => <BinderPocket key={item.id} item={item} onOpen={() => setSelectedId(item.id)} />)}
                {Array.from({ length: 4 - page.length }, (_, index) => (
                  <div key={`empty-${index}`} aria-hidden className="aspect-[5/7] rounded-sm border border-dashed border-primary/20 bg-background/50" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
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
