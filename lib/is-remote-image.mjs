/**
 * is-remote-image.mjs
 * True for http(s) image URLs - the same rule the verification tools use to
 * abort tossdown CDN requests for deterministic screenshots.
 */

export function isRemoteImage(url) {
  const u = String(url);
  return (
    /^https?:\/\//i.test(u) && /\.(webp|png|jpe?g|gif|svg|avif)([?#]|$)/i.test(u)
  );
}
