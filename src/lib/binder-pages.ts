/** Preserve the collection's existing order while laying out nine-pocket sheets. */
export function binderPages<T>(items: readonly T[]): T[][] {
  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += 9) {
    pages.push(items.slice(index, index + 9));
  }
  return pages;
}