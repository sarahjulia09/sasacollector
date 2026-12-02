import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, X, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMediaUrl } from "@/lib/media";
import { supabase } from "@/integrations/supabase/client";
import { DOUBLE_TAP_MS, WISH_STATUSES, isDoubleTap, markerPosition, wishProgress, type WishStatus } from "@/lib/wishlist-pins";
import type { Tables } from "@/integrations/supabase/types";

type Pin = Tables<"wishlist_pins">;

const tones: Record<string, string> = {
  WTB: "bg-wish-wtb text-wish-wtb-foreground",
  OTW: "bg-wish-otw text-wish-otw-foreground",
  HAVE: "bg-wish-have text-wish-have-foreground",
};

export function WishlistTemplate({ userId, wish }: { userId: string; wish: Tables<"group_wishlists"> }) {
  const image = useMediaUrl(wish.image_path);
  const client = useQueryClient();
  const [filter, setFilter] = useState<WishStatus | "Todos">("Todos");
  const [newStatus, setNewStatus] = useState<WishStatus>("WTB");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const selectionTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (selectionTimer.current !== null) window.clearTimeout(selectionTimer.current);
  }, []);
  const pins = useQuery({
    queryKey: ["wishlist-pins", userId, wish.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wishlist_pins")
        .select("*")
        .eq("wishlist_id", wish.id)
        .eq("user_id", userId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const change = useMutation({
    mutationFn: async (
      action:
        | { kind: "add"; x: number; y: number; status: WishStatus }
        | { kind: "update"; id: string; status: WishStatus }
        | { kind: "delete"; id: string },
    ) => {
      const result =
        action.kind === "add"
          ? await supabase.from("wishlist_pins").insert({
              wishlist_id: wish.id,
              user_id: userId,
              x: action.x,
              y: action.y,
              status: action.status,
            })
          : action.kind === "update"
            ? await supabase
                .from("wishlist_pins")
                .update({ status: action.status })
                .eq("id", action.id)
                .eq("user_id", userId)
            : await supabase.from("wishlist_pins").delete().eq("id", action.id).eq("user_id", userId);
      if (result.error) throw result.error;
    },
    onSuccess: async (_data, action) => {
      if (action.kind === "delete") setSelectedId(null);
      await client.invalidateQueries({ queryKey: ["wishlist-pins", userId, wish.id] });
    },
  });

  const all = pins.data ?? [];
  const visible = all.filter((p) => filter === "Todos" || p.status === filter);
  const selected = all.find((p) => p.id === selectedId);
  const progress = wishProgress(all);

  function addAt(x: number, y: number) {
    if (!change.isPending && pins.isSuccess) change.mutate({ kind: "add", x, y, status: newStatus });
  }

  /** Um toque abre o editor do marcador; dois toques seguidos no mesmo marcador o excluem. */
  function tapPin(id: string) {
    if (selectionTimer.current !== null) {
      window.clearTimeout(selectionTimer.current);
      selectionTimer.current = null;
    }
    const tap = { id, at: Date.now() };
    const prev = lastTap.current;
    lastTap.current = tap;
    if (isDoubleTap(prev, tap)) {
      lastTap.current = null;
      if (!change.isPending) change.mutate({ kind: "delete", id });
      return;
    }
    // Espera a janela do segundo toque para o editor não deslocar a imagem entre os toques.
    selectionTimer.current = window.setTimeout(() => {
      setSelectedId(id);
      selectionTimer.current = null;
    }, DOUBLE_TAP_MS);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-xs font-medium">
          <Plus className="size-4 text-primary" /> Novo marcador
          <select
            aria-label="Status do novo marcador"
            value={newStatus}
            onChange={(e) => {
              const value = e.target.value;
              if (WISH_STATUSES.some((s) => s === value)) setNewStatus(value as WishStatus);
            }}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            {WISH_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="ml-auto flex items-center gap-2 text-xs">
          <ZoomIn className="size-4" />
          <input
            aria-label="Zoom do template"
            type="range"
            min={100}
            max={250}
            step={25}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-20 accent-primary"
          />
          <span className="w-10">{zoom}%</span>
        </label>
      </div>
      <p className="text-xs text-muted-foreground">Toque diretamente no photocard para adicionar um marcador. Toque duas vezes em um marcador para excluí-lo.</p>
      <div className="flex flex-wrap gap-2" aria-label="Filtrar marcadores">
        {(["Todos", ...WISH_STATUSES] as const).map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s}{s !== "Todos" && ` (${all.filter((p) => p.status === s).length})`}
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-3 text-xs">
        <span>{progress.have} de {progress.total} na coleção</span>
        <progress aria-label="Progresso da wishlist" max={100} value={progress.percent} className="h-2 flex-1 accent-primary" />
        <strong>{progress.percent}%</strong>
      </div>
      {pins.isError && (
        <p role="alert" className="text-sm text-destructive">
          Não foi possível carregar as marcações. <Button size="sm" variant="link" onClick={() => pins.refetch()}>Tentar novamente</Button>
        </p>
      )}
      {change.isError && <p role="alert" className="text-sm text-destructive">Não foi possível salvar a marcação. Tente novamente.</p>}
      {selected && (
        <div className="flex flex-wrap items-center gap-2 border-y border-border py-2" aria-label="Editar marcador">
          {WISH_STATUSES.map((s) => (
            <Button key={s} size="sm" variant={selected.status === s ? "default" : "outline"} disabled={change.isPending} onClick={() => change.mutate({ kind: "update", id: selected.id, status: s })}>{s}</Button>
          ))}
          <Button size="sm" variant="destructive" disabled={change.isPending} aria-label="Excluir marcador" onClick={() => change.mutate({ kind: "delete", id: selected.id })}><Trash2 /> Excluir</Button>
          <Button size="icon" variant="ghost" aria-label="Fechar marcador" onClick={() => setSelectedId(null)}><X /></Button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto rounded-md bg-secondary">
        {image.data ? (
          <div className="relative mx-auto" style={{ width: `${zoom}%` }}>
            <img
              src={image.data}
              alt={wish.title}
              draggable={false}
              className="block h-auto w-full cursor-crosshair touch-manipulation"
              onClick={(e) => {
                const pos = markerPosition(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
                if (selectionTimer.current !== null) {
                  window.clearTimeout(selectionTimer.current);
                  selectionTimer.current = null;
                }
                lastTap.current = null;
                setSelectedId(null);
                addAt(pos.x, pos.y);
              }}
            />
            <Button variant="ghost" className="sr-only" onClick={() => addAt(0.5, 0.5)}>Adicionar marcador no centro</Button>
            {visible.map((pin: Pin, index) => (
              <Button
                key={pin.id}
                size="icon"
                aria-label={`Marcador ${index + 1}: ${pin.status}. Toque duas vezes para excluir.`}
                aria-pressed={selectedId === pin.id}
                disabled={change.isPending}
                onClick={() => tapPin(pin.id)}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-transparent p-0 shadow-none hover:bg-transparent active:bg-transparent focus-visible:ring-0 focus-visible:[&>span]:scale-125"
                style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
              >
                <span className={`grid size-7 place-items-center rounded-full text-[9px] font-semibold shadow-sm ${tones[pin.status] ?? ""} ${selectedId === pin.id ? "scale-110" : ""}`}>
                  {pin.status === "HAVE" ? "✓" : pin.status}
                </span>
              </Button>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">{image.isError ? "Não foi possível carregar a imagem." : "Carregando imagem…"}</p>
        )}
      </div>
    </div>
  );
}
