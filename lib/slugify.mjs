/**
 * slugify.mjs
 * Turns a heading or page name into a URL-safe slug.
 *
 *   slugify("Get a Franchise!") -> "get-a-franchise"
 */

export function slugify(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
