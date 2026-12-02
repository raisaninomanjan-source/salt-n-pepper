/**
 * omit.mjs
 * Shallow copy of an object without the listed keys - useful for stripping
 * helper props before spreading the rest onto a DOM element.
 *
 *   omit({ a: 1, b: 2 }, ["a"]) -> { b: 2 }
 */

export function omit(object, keys) {
  const drop = new Set(Array.isArray(keys) ? keys : [keys]);
  const out = {};
  for (const k of Object.keys(object)) {
    if (!drop.has(k)) out[k] = object[k];
  }
  return out;
}
