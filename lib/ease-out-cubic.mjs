/**
 * ease-out-cubic.mjs
 * Classic ease-out curve - starts fast, settles gently (t in [0, 1]).
 *
 *   easeOutCubic(0.5) -> 0.875
 */

export function easeOutCubic(t) {
  const p = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - p, 3);
}
