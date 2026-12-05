export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Returns a slug that is not used yet. `exists` checks the database.
 * `ignoreId` lets a record keep its own slug when it is updated.
 */
export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<{ id: number } | null>,
  ignoreId?: number,
): Promise<string> {
  const root = slugify(base) || 'item';
  let slug = root;
  for (let n = 2; ; n++) {
    const found = await exists(slug);
    if (!found || found.id === ignoreId) return slug;
    slug = `${root}-${n}`;
  }
}
