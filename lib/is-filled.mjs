/**
 * is-filled.mjs
 * Required-field check for the franchise form (8 `required` inputs).
 * Blank/whitespace-only strings and empty arrays count as empty.
 */

export function isFilled(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}
