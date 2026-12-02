#!/usr/bin/env node
/**
 * html2jsx.mjs
 * ------------
 * Converts a *browser normalised* HTML document (produced with
 * `msedge --headless --dump-dom`) into JSX that renders the exact same DOM.
 *
 * Fidelity rules applied here:
 *  - the input is the DOM the browser actually produced (all error recovery,
 *    stray end tags and auto-closed elements already applied)
 *  - multi-line / entity / brace text nodes are emitted as JS string
 *    literals with the ORIGINAL whitespace and decoded entities, so React
 *    renders exactly the characters the browser rendered (JSX would trim
 *    newline adjacent whitespace and that can remove meaningful spaces)
 *  - whitespace-only nodes become {" "} (the browser collapses them to a
 *    single space; between flex/grid children they are ignored anyway)
 *  - void elements are self-closed, class/style/for/crossorigin... are
 *    mapped to their React attribute/property names
 *
 * usage: node tools/html2jsx.mjs <input.html> <output.jsx-fragment>
 */
import fs from "fs";

const [, , inFile, outFile] = process.argv;
if (!inFile || !outFile) {
  console.error("usage: node html2jsx.mjs <input.html> <output>");
  process.exit(1);
}

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

const ATTR_MAP = {
  class: "className",
  for: "htmlFor",
  crossorigin: "crossOrigin",
  srcset: "srcSet",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  contenteditable: "contentEditable",
  enctype: "encType",
  novalidate: "noValidate",
  spellcheck: "spellCheck",
  frameborder: "frameBorder",
  allowfullscreen: "allowFullScreen",
  playsinline: "playsInline",
  "accept-charset": "acceptCharset",
  "http-equiv": "httpEquiv",
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => cp(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => cp(parseInt(d, 10)))
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "\u2019")
    .replace(/&lsquo;/g, "\u2018")
    .replace(/&rdquo;/g, "\u201d")
    .replace(/&ldquo;/g, "\u201c")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&ndash;/g, "\u2013")
    .replace(/&hellip;/g, "\u2026")
    .replace(/&copy;/g, "\u00a9")
    .replace(/&trade;/g, "\u2122")
    .replace(/&amp;/g, "&");
}

function cp(code) {
  try {
    return String.fromCodePoint(code);
  } catch {
    return "\uFFFD";
  }
}

function jsString(s) {
  return (
    '"' +
    s
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\r/g, "\\r")
      .replace(/\n/g, "\\n")
      .replace(/\t/g, "\\t")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029") +
    '"'
  );
}

/** Template literal keeping the exact characters the browser had in the DOM. */
function jsTemplate(s) {
  return (
    "`" +
    s
      .replace(/\\/g, "\\\\")
      .replace(/`/g, "\\`")
      .replace(/\$\{/g, "\\${")
      .replace(/\r/g, "\\r")
      .replace(/\n/g, "\\n") +
    "`"
  );
}

function styleToObject(value) {
  const decls = [];
  for (const raw of value.split(";")) {
    const part = raw.trim();
    if (!part) continue;
    const idx = part.indexOf(":");
    if (idx === -1) continue;
    const prop = part.slice(0, idx).trim();
    let val = part.slice(idx + 1).trim();
    if (!prop || !val) continue;
    // React style keys: keep custom properties (--x), camelCase the rest
    const key = prop.startsWith("--")
      ? prop
      : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    decls.push(`${key}: ${jsString(val)}`);
  }
  return decls.join(", ");
}

function convertTag(tag) {
  let t = tag;

  // style="..." -> style={{ ... }}   (JSX expression containing an object)
  t = t.replace(/\sstyle="([^"]*)"/g, (_, v) => ` style={{ ${styleToObject(v)} }}`);

  // malformed markup can leave an attribute NAME containing a quote
  // (the dump has `mx-auto"=""`); inert, drop exactly those so JSX parses.
  // Valid attributes whose VALUE ends in a quote must NOT be touched.
  t = t.replace(/\s[^"'\s=<>]*"[^"'\s<>"]*="[^"]*"/g, "");

  // boolean attributes serialised as attr="" – JSX needs the bare form
  // (React drops required="" as falsy, which would lose the attribute)
  const BOOL_ATTRS = new Set([
    "allowfullscreen", "autofocus", "autoplay", "checked", "controls", "default",
    "defer", "disabled", "formnovalidate", "hidden", "inert", "ismap",
    "itemscope", "loop", "multiple", "muted", "nomodule", "novalidate", "open",
    "playsinline", "readonly", "required", "reversed", "selected",
  ]);
  t = t.replace(/\s([a-zA-Z-]+)=""(?=[\s/>])/g, (m, name) =>
    BOOL_ATTRS.has(name.toLowerCase()) ? ` ${name}` : m
  );

  // attribute renames
  t = t.replace(/\s([a-zA-Z-]+)="/g, (m, name) => {
    const mapped = ATTR_MAP[name.toLowerCase()];
    return mapped ? ` ${mapped}="` : m;
  });

  // boolean-ish attributes serialised as attr="" stay valid JSX

  // void elements -> self closing
  if (t.startsWith("</")) return t;
  const m = t.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/);
  if (m && VOID.has(m[1].toLowerCase()) && !/\/>$/.test(t)) {
    t = `${t.slice(0, -1)} />`;
  }
  return t;
}

function convertText(text) {
  if (!text) return "";
  const decoded = decodeEntities(text);

  const whitespaceOnly = !/[^\s]/.test(text);

  if (whitespaceOnly) {
    // The dump contains the real DOM text node - always keep it as {" "}:
    // the browser collapses it to a single space in inline contexts and
    // ignores it between block/flex children, exactly like the original
    // page does (dropping it shifts inline siblings, e.g. the footer
    // policy links, by one space width).
    // A trailing newline is kept purely as JSX formatting (JSX strips
    // whitespace-only lines, so it adds no extra text node).
    return `{" "}` + (/[\r\n]/.test(text) ? "\n" : "");
  }

  // multi line text -> keep the exact characters the browser kept
  if (/[\r\n]/.test(text)) return `{${jsTemplate(decoded)}}`;
  // braces / markup chars / entities would be mis-read as JSX
  if (/[{}<>&]/.test(text)) return `{${jsString(decoded)}}`;
  return text;
}

let html = fs.readFileSync(inFile, "utf8").replace(/^\uFEFF/, "");
const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
if (!bodyMatch) {
  console.error("no <body> found in " + inFile);
  process.exit(1);
}

// drop comments (they have no DOM/rendering effect)
let body = bodyMatch[1].replace(/<!--[\s\S]*?-->/g, "");

// drop <style> blocks: in the originals they are injected at runtime by the
// Font Awesome kit (the kit script itself is kept and re-injects them)
body = body.replace(/<style[\s\S]*?<\/style>/gi, "");

// drop the malformed no-op scripts of the originals (`<script https://...>`
// written without src=). The browser parses them as script elements with junk
// attributes and no src, so they never execute; they only break JSX parsing.
body = body.replace(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi, (m, inner) =>
  inner.trim() ? m : ""
);

const parts = body.split(/(<[^>]*>)/g);
const converted = parts.map((p) => (p.startsWith("<") ? convertTag(p) : convertText(p)));

// sanity check: any entity we did not know about? (attributes are decoded by JSX)
const textOnly = converted.filter((c, i) => !parts[i].startsWith("<")).join("");
const unknown = textOnly.match(/&[a-zA-Z]{2,10};/g);
if (unknown) console.warn("⚠ unknown entities:", [...new Set(unknown)].join(" "));

fs.writeFileSync(outFile, converted.join(""), "utf8");
console.log(`wrote ${outFile} (${fs.statSync(outFile).size} bytes)`);
