/**
 * resolve-route.mjs
 * Maps the original static-site hrefs onto the real Next.js routes.
 * Single source of truth for every original spelling of the 4 pages
 * (index.html, about.html, about-us, publications, franchise, ...).
 */

const ROUTES = {
  "index.html": "/",
  "about.html": "/about",
  "about-us.html": "/about",
  "publication.html": "/publication",
  "publications.html": "/publication",
  "getfranchises.html": "/getfranchises",
  "get-frinchise.html": "/getfranchises",
  "/": "/",
  "/about": "/about",
  "/about-us": "/about",
  "/publication": "/publication",
  "/publications": "/publication",
  "/getfranchises": "/getfranchises",
  "/franchise": "/getfranchises",
};

export function resolveRoute(href) {
  const key = String(href).replace(/^\.\//, "");
  return ROUTES[key] !== undefined ? ROUTES[key] : href;
}
