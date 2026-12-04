/** Preserve the collection's existing order while laying out four-pocket 2×2 sheets. */
export function binderPages<T>(items: readonly T[]): T[][] {
  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += 4) {
    pages.push(items.slice(index, index + 4));
  }
  return pages;
}
