/**
 * clamp.mjs
 * Keeps a numeric value inside [min, max] - used for motion values such as
 * opacity, y-offset and scroll amounts.
 */

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
