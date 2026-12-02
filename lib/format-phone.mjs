/**
 * format-phone.mjs
 * Normalises the phone numbers used in the site footers.
 *
 *   formatPhone("051 2604904-6") -> "051-2604904-6"
 *   formatPhone("055-3884500")   -> "055-3884500"
 *   formatPhone("n/a")           -> "n/a"   (anything else is returned as-is)
 */

export function formatPhone(raw) {
  const value = String(raw).trim();
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) {
    return digits.slice(0, 3) + "-" + digits.slice(3, 10) + "-" + digits.slice(10);
  }
  if (digits.length === 10) {
    return digits.slice(0, 3) + "-" + digits.slice(3);
  }
  return value;
}
