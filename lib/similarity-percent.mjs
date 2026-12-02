/**
 * similarity-percent.mjs
 * Match percentage between two counts (e.g. total vs differing pixels):
 *
 *   similarityPercent(1000, 1) -> 99.9
 */

export function similarityPercent(total, differing) {
  if (!total || total <= 0) return 100;
  const d = Math.max(0, Math.min(differing, total));
  return Math.round((1 - d / total) * 10000) / 100;
}
