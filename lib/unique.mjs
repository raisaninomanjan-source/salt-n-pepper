/**
 * unique.mjs
 * Removes duplicate values while preserving the original order.
 */

export function unique(array) {
  return Array.from(new Set(array));
}
