import { useState } from "react";
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowLeft, ArrowRight, GripVertical, ImageIcon, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Item } from "@/lib/collection";
import { useMediaUrl } from "@/lib/media";
import { moveBinderCard } from "@/lib/binder-pages";

function SortableCard({ item, index, count, move }: { item: Item; index: number; count: number; move: (from: number, to: number) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const scan = useMediaUrl(item.image_path);
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`relative min-w-0 rounded-md border border-border bg-card p-2 ${isDragging ? "z-10 shadow-lg opacity-80" : ""}`}>
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs text-muted-foreground">{index + 1}</span>
        <Button {...attributes} {...listeners} variant="ghost" size="icon" className="touch-none" aria-label={`Mover ${item.description}`} title="Mover card"><GripVertical /></Button>
      </div>
      <div className="flex aspect-[5/7] items-center justify-center overflow-hidden bg-secondary/40">
        {scan.data ? <img src={scan.data} alt={item.description} className="h-full w-full object-contain" /> : <ImageIcon className="text-muted-foreground" />}
      </div>
      <p className="mt-2 line-clamp-2 h-8 break-words text-xs font-medium">{item.description}</p>
      <div className="mt-1 flex justify-between">
        <Button variant="ghost" size="icon" disabled={index === 0} aria-label={`Antecipar ${item.description}`} title="Antecipar card" onClick={() => move(index, index - 1)}><ArrowLeft /></Button>
        <Button variant="ghost" size="icon" disabled={index === count - 1} aria-label={`Adiar ${item.description}`} title="Adiar card" onClick={() => move(index, index + 1)}><ArrowRight /></Button>
      </div>
    </div>
  );
}

export function BinderOrganizer({ items, baseline, customized, saving, failed, onSave, onClose }: { items: Item[]; baseline: Item[]; customized: boolean; saving: boolean; failed: boolean; onSave: (order: string[] | null) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(items);
  const [automatic, setAutomatic] = useState(!customized);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const move = (from: number, to: number) => { setDraft((current) => moveBinderCard(current, from, to)); setAutomatic(false); };
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent className="inset-0 left-0 top-0 flex h-dvh max-w-none translate-x-0 translate-y-0 items-center justify-center border-0 bg-transparent p-3 shadow-none [&>button]:hidden">
        <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col rounded-md bg-card p-4 sm:p-6">
          <DialogTitle className="font-display text-xl">Reorganizar fichário</DialogTitle>
          <DialogDescription className="mt-1">{draft.length} cards · {automatic ? "Por era" : "Personalizado"}</DialogDescription>
          <div className="my-3 flex flex-wrap justify-between gap-2">
            <Button variant="outline" size="sm" disabled={saving} onClick={() => { setDraft(baseline); setAutomatic(true); }}><RotateCcw /> Restaurar por era</Button>
            <Button variant="ghost" size="sm" disabled={saving} onClick={onClose}>Cancelar</Button>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain p-1">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
              if (over && active.id !== over.id) move(draft.findIndex((item) => item.id === active.id), draft.findIndex((item) => item.id === over.id));
            }}>
              <SortableContext items={draft.map((item) => item.id)} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {draft.map((item, index) => <SortableCard key={item.id} item={item} index={index} count={draft.length} move={move} />)}
                </div>
              </SortableContext>
            </DndContext>
          </div>
          {failed && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível salvar a ordem. Tente novamente.</p>}
          <Button className="mt-4 shrink-0" disabled={saving} onClick={() => onSave(automatic ? null : draft.map((item) => item.id))}><Save /> {saving ? "Salvando…" : "Salvar ordem"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}