#!/usr/bin/env node
/**
 * diff-dom.mjs
 * ------------
 * Compares the <body> of an original browser-normalised dump with the body
 * rendered by the Next.js app, ignoring the differences we introduced on
 * purpose (internal href rewrites, FA-kit <style>/<script> injections,
 * React's <link>/whitespace normalisation).
 *
 * usage: node tools/diff-dom.mjs <original.html> <next.html>
 */
import fs from "fs";

const [, , aFile, bFile] = process.argv;
if (!aFile || !bFile) {
  console.error("usage: node tools/diff-dom.mjs <original.html> <next.html>");
  process.exit(1);
}

function bodyOf(file) {
  const html = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return m ? m[1] : html;
}

function normalise(s) {
  return s
    // React/Next injects scripts + preloads we don't compare
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<link[^>]*>/gi, "")
    // Font Awesome kit injects <style> at runtime (original + ours)
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    // HTML comments have no rendering effect
    .replace(/<!--[\s\S]*?-->/g, "")
    // React 19 streaming preamble + hidden div (no visual effect)
    .replace(/<div hidden=""><\/div>/g, "")
    // Next.js route announcer (a11y only, position:absolute, no visual effect)
    .replace(/<next-route-announcer[^>]*><\/next-route-announcer>/g, "")
    // the original has an inert junk attribute `mx-auto"=""` (from malformed
    // markup) that cannot be expressed in JSX and renders nothing anywhere
    .replace(/\s+mx-auto"=""(?=[\s>])/g, "")
    // internal href rewrites (all original spellings of the 4 real routes)
    .replace(/href="\/?((index|about-us|about|publications|publication|get-frinchise|getfranchises)(\.html)?)?"/g, 'href="X"')
    .replace(/href="\/(about-us|publications|franchise)"/g, 'href="X"')
    // React style objects serialise without spaces / trailing semicolons.
    // Framer Motion additionally writes transient entrance/hover styles
    // (opacity/transform/...) - the originals never carry inline
    // opacity/transform, so strip those declarations before comparing.
    // If nothing is left the whole style attribute disappears (motion adds
    // it to elements that originally had no style attribute at all).
    .replace(/(\s*)style="([^"]*)"/g, (m, sp, decls) => {
      const kept = decls
        .split(";")
        .map((d) => d.trim().replace(/\s+/g, ""))
        .filter(Boolean)
        .filter(
          (d) =>
            !/^(opacity|transform|-webkit-transform|will-change|transition|translate|rotate|scale):/.test(d)
        );
      return kept.length ? sp + 'style="' + kept.join(";") + '"' : "";
    })
    // attribute order / quoting differences
    .replace(/\s+/g, " ")
    .replace(/> </g, "><")
    .trim();
}

const a = normalise(bodyOf(aFile));
const b = normalise(bodyOf(bFile));

if (a === b) {
  console.log("IDENTICAL (" + a.length + " chars normalised)");
  process.exit(0);
}

// first divergence point
let i = 0;
while (i < a.length && i < b.length && a[i] === b[i]) i++;

const ctx = 200;
console.log(`DIFFERENT: original=${a.length} next=${b.length} first divergence at ${i}`);
console.log("--- original ---");
console.log(a.slice(Math.max(0, i - 60), i + ctx));
console.log("--- next ---");
console.log(b.slice(Math.max(0, i - 60), i + ctx));

// count rough structural differences
const tags = (s) => (s.match(/<[a-zA-Z][^>]*>/g) || []).length;
console.log(`tag count: original=${tags(a)} next=${tags(b)}`);
