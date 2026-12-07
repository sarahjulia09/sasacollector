/** Preserve the collection's existing order while laying out four-pocket 2×2 sheets. */
export function binderPages<T>(items: readonly T[]): T[][] {
  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += 4) {
    pages.push(items.slice(index, index + 4));
  }
  return pages;
}

/** Saved IDs never introduce cards from another group; new cards follow the era baseline. */
export function binderOrder<T extends { id: string }>(items: readonly T[], saved: readonly string[] | null): T[] {
  if (!saved) return [...items];
  const remaining = new Map(items.map((item) => [item.id, item]));
  const ordered: T[] = [];
  for (const id of saved) {
    const item = remaining.get(id);
    if (item) {
      ordered.push(item);
      remaining.delete(id);
    }
  }
  return [...ordered, ...remaining.values()];
}

export function moveBinderCard<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || to < 0 || from >= next.length || to >= next.length || from === to) return next;
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}
