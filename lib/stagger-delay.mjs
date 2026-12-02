/**
 * stagger-delay.mjs
 * Animation delay for the i-th item of a staggered entrance sequence,
 * rounded to 2 decimals (same math the motion pipeline uses).
 *
 *   staggerDelay(0, 0.25, 0.12) -> 0.25
 *   staggerDelay(3, 0.25, 0.12) -> 0.61
 */

export function staggerDelay(index, start = 0, step = 0.1) {
  return Math.round((start + index * step) * 100) / 100;
}
