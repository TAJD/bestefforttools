/**
 * URL-safe slug for a taxonomy label (category/tag): lowercase, spaces and
 * punctuation collapsed to single dashes, no leading/trailing dashes.
 *
 * Client-safe (no Node APIs) so it can be imported from client components,
 * unlike lib/blog.ts which pulls in fs.
 */
export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
