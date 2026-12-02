/**
 * check-modules.mjs
 * ------------------
 * Verifies the lib/ deliverable: exactly 15 ES modules exporting exactly 15
 * functions, each exercised against known-good expected results, plus the
 * build-pipeline wiring (tools/wrap-reveal.mjs uses staggerDelay).
 *
 * usage: node tools/check-modules.mjs   (or: npm.cmd run check:modules)
 */
import fs from "fs";
import path from "path";
import { pathToFileURL, fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = path.join(root, "lib");

/* ---- 1. structure: 15 modules, 15 exported functions ---- */
const files = fs.readdirSync(libDir).filter((f) => f.endsWith(".mjs")).sort();
let exportCount = 0;
for (const f of files) {
  const src = fs.readFileSync(path.join(libDir, f), "utf8");
  exportCount += (src.match(/^export function /gm) || []).length;
}
const structural = [
  ["module files in lib/", files.length, 15],
  ["exported functions", exportCount, 15],
];

/* ---- 2. behaviour: exercise every function ---- */
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const CASES = [];
const t = (file, fnName, call, expected) => CASES.push({ file, fnName, call, expected });

const M = {};
for (const f of files) M[f] = await import(pathToFileURL(path.join(libDir, f)));

t("resolve-route.mjs", "resolveRoute", M["resolve-route.mjs"].resolveRoute("about.html"), "/about");
t("resolve-route.mjs", "resolveRoute", M["resolve-route.mjs"].resolveRoute("./index.html"), "/");
t("resolve-route.mjs", "resolveRoute", M["resolve-route.mjs"].resolveRoute("/franchise"), "/getfranchises");
t("resolve-route.mjs", "resolveRoute", M["resolve-route.mjs"].resolveRoute("https://x.dev/a"), "https://x.dev/a");

t("stagger-delay.mjs", "staggerDelay", M["stagger-delay.mjs"].staggerDelay(0, 0.25, 0.12), 0.25);
t("stagger-delay.mjs", "staggerDelay", M["stagger-delay.mjs"].staggerDelay(1, 0.25, 0.12), 0.37);
t("stagger-delay.mjs", "staggerDelay", M["stagger-delay.mjs"].staggerDelay(3, 0.25, 0.12), 0.61);
t("stagger-delay.mjs", "staggerDelay", M["stagger-delay.mjs"].staggerDelay(4, 0.15, 0.08), 0.47);

t("clamp.mjs", "clamp", M["clamp.mjs"].clamp(5, 0, 10), 5);
t("clamp.mjs", "clamp", M["clamp.mjs"].clamp(-3, 0, 10), 0);
t("clamp.mjs", "clamp", M["clamp.mjs"].clamp(99, 0, 10), 10);

t("chunk.mjs", "chunk", M["chunk.mjs"].chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
t("chunk.mjs", "chunk", M["chunk.mjs"].chunk([1, 2, 3], 10), [[1, 2, 3]]);

t("unique.mjs", "unique", M["unique.mjs"].unique([1, 1, 2, 3, 3]), [1, 2, 3]);
t("unique.mjs", "unique", M["unique.mjs"].unique(["a", "b", "a"]), ["a", "b"]);

t("slugify.mjs", "slugify", M["slugify.mjs"].slugify("Get a Franchise!"), "get-a-franchise");
t("slugify.mjs", "slugify", M["slugify.mjs"].slugify("  Blue-Area  "), "blue-area");

t("truncate.mjs", "truncate", M["truncate.mjs"].truncate("abcdefghij", 5), "abcd\u2026");
t("truncate.mjs", "truncate", M["truncate.mjs"].truncate("abc", 10), "abc");

t("title-case.mjs", "titleCase", M["title-case.mjs"].titleCase("privacy policy"), "Privacy Policy");
t("title-case.mjs", "titleCase", M["title-case.mjs"].titleCase("get a franchise"), "Get A Franchise");

t("format-phone.mjs", "formatPhone", M["format-phone.mjs"].formatPhone("051 2604904-6"), "051-2604904-6");
t("format-phone.mjs", "formatPhone", M["format-phone.mjs"].formatPhone("055-3884500"), "055-3884500");
t("format-phone.mjs", "formatPhone", M["format-phone.mjs"].formatPhone("n/a"), "n/a");

t("is-remote-image.mjs", "isRemoteImage", M["is-remote-image.mjs"].isRemoteImage("https://static.tossdown.com/a.webp"), true);
t("is-remote-image.mjs", "isRemoteImage", M["is-remote-image.mjs"].isRemoteImage("/assets/logo.png"), false);
t("is-remote-image.mjs", "isRemoteImage", M["is-remote-image.mjs"].isRemoteImage("https://cdn.x/f.woff2"), false);

t("hex-to-rgb.mjs", "hexToRgb", M["hex-to-rgb.mjs"].hexToRgb("#ff0000"), { r: 255, g: 0, b: 0 });
t("hex-to-rgb.mjs", "hexToRgb", M["hex-to-rgb.mjs"].hexToRgb("#0f0"), { r: 0, g: 255, b: 0 });
t("hex-to-rgb.mjs", "hexToRgb", M["hex-to-rgb.mjs"].hexToRgb("nope"), null);

t("ease-out-cubic.mjs", "easeOutCubic", M["ease-out-cubic.mjs"].easeOutCubic(0), 0);
t("ease-out-cubic.mjs", "easeOutCubic", M["ease-out-cubic.mjs"].easeOutCubic(0.5), 0.875);
t("ease-out-cubic.mjs", "easeOutCubic", M["ease-out-cubic.mjs"].easeOutCubic(1), 1);

t("similarity-percent.mjs", "similarityPercent", M["similarity-percent.mjs"].similarityPercent(1000, 0), 100);
t("similarity-percent.mjs", "similarityPercent", M["similarity-percent.mjs"].similarityPercent(1000, 1), 99.9);
t("similarity-percent.mjs", "similarityPercent", M["similarity-percent.mjs"].similarityPercent(1000, 1000), 0);

t("omit.mjs", "omit", M["omit.mjs"].omit({ a: 1, b: 2 }, ["a"]), { b: 2 });
t("omit.mjs", "omit", M["omit.mjs"].omit({ x: 1, y: 2, z: 3 }, ["x", "z"]), { y: 2 });

t("is-filled.mjs", "isFilled", M["is-filled.mjs"].isFilled(""), false);
t("is-filled.mjs", "isFilled", M["is-filled.mjs"].isFilled(" Salt "), true);
t("is-filled.mjs", "isFilled", M["is-filled.mjs"].isFilled(null), false);
t("is-filled.mjs", "isFilled", M["is-filled.mjs"].isFilled([]), false);

/* ---- 3. wiring: the motion pipeline uses staggerDelay ---- */
const wrapSrc = fs.readFileSync(path.join(root, "tools", "wrap-reveal.mjs"), "utf8");
const wiring = wrapSrc.includes('from "../lib/stagger-delay.mjs"') && wrapSrc.includes("staggerDelay(idx");

/* ---- report ---- */
let failed = 0;
const usedFns = new Set();
for (const c of CASES) {
  const ok = eq(c.call, c.expected);
  usedFns.add(c.fnName);
  if (!ok) {
    failed++;
    console.log(`  FAIL  ${c.file} :: ${c.fnName}() -> ${JSON.stringify(c.call)} expected ${JSON.stringify(c.expected)}`);
  }
}

console.log("structure:");
for (const [label, actual, expected] of structural) {
  const ok = actual === expected;
  if (!ok) failed++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}: ${actual} (expected ${expected})`);
}
console.log(`behaviour: ${CASES.length} assertions, ${new Set(CASES.map((c) => c.file)).size} modules, ${usedFns.size} distinct functions called`);
console.log(`  ${failed === 0 ? "PASS" : "FAIL"}  all function results match expected values`);
console.log(`wiring: ${wiring ? "PASS" : "FAIL"}  tools/wrap-reveal.mjs imports and uses staggerDelay()`);

if (failed || !wiring) {
  console.log(`\nRESULT: ${failed} failed assertion(s), wiring ${wiring ? "ok" : "missing"}`);
  process.exit(1);
}
console.log("\nRESULT: OK - 15 modules / 15 functions all verified");
