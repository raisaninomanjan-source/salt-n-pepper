#!/usr/bin/env node
/**
 * build-pages.mjs
 * ---------------
 * Assembles the four Next.js App Router pages from the JSX fragments that
 * html2jsx.mjs produced out of the browser normalised HTML.
 *
 * Every page keeps its own stylesheet set exactly like the original <head>
 * of that document (the four original pages loaded different CSS/CDN files,
 * so the CSS is linked per page and not merged globally).
 *
 * usage: node tools/build-pages.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { wrapReveal } from "./wrap-reveal.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const BOOTSTRAP_CSS = `      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/css/bootstrap.min.css"
        integrity="sha384-LN+7fdVzj6u52u30Kp6M/trliBMCMKTyK833zpbD+pXdCLuTusPj697FH4R/5mcr"
        crossOrigin="anonymous"
      />
`;
const FLATICON_UICONS = `      <link rel="stylesheet" href="https://cdn-uicons.flaticon.com/uicons-solid-rounded/css/uicons-solid-rounded.css" />
`;
const FONTAWESOME = `      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
`;
const css = (href) => `      <link rel="stylesheet" href="${href}" />\n`;

// the originals link to .html files that don't exist in this Next app – point
// the internal navigation at the real routes (external URLs are untouched)
const HREF_MAP = [
  ['href="index.html"', 'href="/"'],
  ['href="about.html"', 'href="/about"'],
  ['href="publication.html"', 'href="/publication"'],
  ['href="getfranchises.html"', 'href="/getfranchises"'],
  ['href="about-us.html"', 'href="/about"'],
  ['href="publications.html"', 'href="/publication"'],
  ['href="get-frinchise.html"', 'href="/getfranchises"'],
  ['href="/about-us"', 'href="/about"'],
  ['href="/publications"', 'href="/publication"'],
  ['href="/franchise"', 'href="/getfranchises"'],
];

const PAGES = [
  {
    fragment: "index",
    out: "app/page.jsx",
    title: "Document",
    component: "HomePage",
    head: [BOOTSTRAP_CSS, FLATICON_UICONS, FONTAWESOME, css("/style.css")],
  },
  {
    fragment: "about",
    out: "app/about/page.jsx",
    title: "Document",
    component: "AboutPage",
    head: [BOOTSTRAP_CSS, FONTAWESOME, css("/about.css")],
  },
  {
    fragment: "publication",
    out: "app/publication/page.jsx",
    title: "publications",
    component: "PublicationsPage",
    head: [css("/publication.css")],
  },
  {
    fragment: "getfranchises",
    out: "app/getfranchises/page.jsx",
    title: "Get a Franchise",
    component: "GetFranchisesPage",
    head: [css("/get.css")],
  },
];

for (const page of PAGES) {
  let raw = read(`tools/fragments/${page.fragment}.jsx`);
  for (const [from, to] of HREF_MAP) raw = raw.split(from).join(to);
  // entrance / hover animations: replace configured elements with <Reveal>
  const wrapped = wrapReveal(raw, page.fragment);
  raw = wrapped.src;
  console.log(`  ${page.out}: ${wrapped.summary.join(", ")}`);
  // indent the fragment (safe: every line is a complete tag or a single line
  // expression, multi line text has been escaped into one line expressions)
  const indented = raw
    .split(/\r?\n/)
    .map((line) => (line.length ? "      " + line : ""))
    .join("\n");

  // import path is relative to the page file (app/page.jsx -> ../, app/x/page.jsx -> ../../)
  const depth = page.out.split("/").length - 1; // app/page.jsx = 1, app/about/page.jsx = 2
  const rel = "../".repeat(depth) + "components/Reveal";

  const jsx = `import Reveal from "${rel}";

export const metadata = { title: "${page.title}" };

/* ------------------------------------------------------------------ */
/*  ${page.out.padEnd(46)} */
/*  Generated from the original ${page.fragment}.html – markup is a 1:1   */
/*  copy of the DOM the browser produced for that document.            */
/* ------------------------------------------------------------------ */

export default function ${page.component}() {
  return (
    <>
${page.head.join("")}${indented}
    </>
  );
}
`;
  fs.mkdirSync(path.dirname(path.join(root, page.out)), { recursive: true });
  fs.writeFileSync(path.join(root, page.out), jsx, "utf8");
  console.log(`wrote ${page.out} (${jsx.length} bytes)`);
}
