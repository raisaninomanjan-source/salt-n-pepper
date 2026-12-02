/**
 * hex-to-rgb.mjs
 * Converts a 3- or 6-digit hex colour to its {r, g, b} components.
 *
 *   hexToRgb("#ff0000") -> { r: 255, g: 0, b: 0 }
 *   hexToRgb("nope")    -> null
 */

export function hexToRgb(hex) {
  const m = String(hex).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
