#!/usr/bin/env node
/**
 * tagseq.mjs — prints the first divergence between the tag sequences of two
 * HTML bodies (tag name + attributes normalised), to locate structural diffs.
 * usage: node tools/tagseq.mjs <a.html> <b.html>
 */
import fs from "fs";

const [, , aFile, bFile] = process.argv;

function tags(file) {
  const html = fs.readFileSync(file, "utf8");
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  let body = m ? m[1] : html;
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  return (body.match(/<\/?[a-zA-Z][^>]*>/g) || []).map((t) => {
    // keep only tag name + class/id/src/href for readability
    const name = (t.match(/^<\/?([a-zA-Z][a-zA-Z0-9-]*)/) || [])[1];
    const cls = (t.match(/class="([^"]*)"/) || [])[1];
    const id = (t.match(/ id="([^"]*)"/) || [])[1];
    const close = t.startsWith("</") ? "/" : "";
    return `${close}${name}${id ? "#" + id : ""}${cls ? "." + cls.split(/\s+/).join(".") : ""}`;
  });
}

const a = tags(aFile);
const b = tags(bFile);
console.log(`counts: a=${a.length} b=${b.length}`);
let i = 0;
while (i < a.length && i < b.length && a[i] === b[i]) i++;
if (i === a.length && i === b.length) {
  console.log("tag sequences identical");
  process.exit(0);
}
console.log(`first divergence at #${i}`);
console.log("a:", a.slice(Math.max(0, i - 3), i + 6).join(" | "));
console.log("b:", b.slice(Math.max(0, i - 3), i + 6).join(" | "));

// find elements in b not in a (simple multiset check)
const count = (arr) => arr.reduce((m, t) => (m.set(t, (m.get(t) || 0) + 1), m), new Map());
const ca = count(a);
const cb = count(b);
const extra = [];
const missing = [];
for (const [t, n] of cb) if ((ca.get(t) || 0) < n) extra.push(`${t} x${n - (ca.get(t) || 0)}`);
for (const [t, n] of ca) if ((cb.get(t) || 0) < n) missing.push(`${t} x${n - (cb.get(t) || 0)}`);
console.log("extra in b:", extra.join(", ") || "none");
console.log("missing from b:", missing.join(", ") || "none");
