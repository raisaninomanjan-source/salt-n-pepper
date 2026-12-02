/**
 * truncate.mjs
 * Shortens text to `max` characters, marking the cut with an ellipsis.
 *
 *   truncate("abcdefghij", 5) -> "abcd…"
 */

export function truncate(text, max) {
  const s = String(text);
  if (max < 1) return "";
  return s.length <= max ? s : s.slice(0, max - 1) + "\u2026";
}
