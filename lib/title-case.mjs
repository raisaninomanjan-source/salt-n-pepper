/**
 * title-case.mjs
 * Capitalises every word of a label.
 *
 *   titleCase("privacy policy") -> "Privacy Policy"
 */

export function titleCase(text) {
  const words = String(text).toLowerCase().split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1);
  }
  return words.join(" ");
}
