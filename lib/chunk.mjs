/**
 * chunk.mjs
 * Splits an array into consecutive groups of `size`
 * (e.g. brand cards or form fields -> rows).
 */

export function chunk(array, size) {
  const step = size > 0 ? Math.floor(size) : 1;
  const out = [];
  for (let i = 0; i < array.length; i += step) {
    out.push(array.slice(i, i + step));
  }
  return out;
}
