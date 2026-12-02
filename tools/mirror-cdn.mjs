/**
 * mirror-cdn.mjs
 * --------------
 * One-shot (re-runnable) tool: download every external stylesheet / script /
 * webfont the 4 original pages reference, into tools/cdn-cache/, and write
 * a manifest (url -> file + content-type).
 *
 * Why: this machine's internet hangs intermittently (requests stall for
 * minutes). A pixel comparison of orig vs next then captures one side
 * before its icon fonts arrive -> tofu glyphs / shifted line boxes -> a
 * spurious difference. shots.mjs serves these files from disk instead, so
 * both sides always render the exact same, complete asset state.
 *
 * usage: node tools/mirror-cdn.mjs
 */
import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = path.join(root, "tools", "cdn-cache");
const manifestPath = path.join(cacheDir, "manifest.json");
fs.mkdirSync(cacheDir, { recursive: true });

const PAGES = [
  "file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main/index.html",
  "file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main/about.html",
  "file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main/publication.html",
  "file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main/getfranchises.html",
];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const key = (u) => u.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 150);
const looksGzip = (b) => b.length > 2 && b[0] === 0x1f && b[1] === 0x8b;

const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-quic"],
});

const captured = new Set();
const failed = [];

for (const url of PAGES) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on("response", async (res) => {
    const u = res.url();
    if (!/^https:\/\//.test(u)) return; // file:// + localhost stay live/local
    if (/tossdown\.com/.test(u)) return; // aborted everywhere anyway
    try {
      const status = res.status();
      if (status !== 200) return;
      let buf = Buffer.from(await res.buffer());
      if (looksGzip(buf)) buf = zlib.gunzipSync(buf); // serve decoded bytes
      const k = key(u);
      const file = path.join(cacheDir, k);
      if (!fs.existsSync(file) || fs.readFileSync(file).length !== buf.length)
        fs.writeFileSync(file, buf);
      manifest[u] = {
        file: k,
        type: (res.headers()["content-type"] || "application/octet-stream").split(";")[0].trim(),
        bytes: buf.length,
      };
      captured.add(u);
    } catch (e) {
      failed.push(`${u} :: ${e.message}`);
    }
  });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  await wait(4000); // let fonts/styles/scripts settle
  await page.close();
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// sanity: the essentials must be present and non-empty
const must = [
  ["bootstrap css", /cdn\.jsdelivr\.net\/npm\/bootstrap@5\.3\.7\/dist\/css\/bootstrap\.min\.css/],
  ["flaticon css", /cdn-uicons\.flaticon\.com\/uicons-solid-rounded\/css/],
  ["fa css", /cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/6\.5\.0\/css\/all\.min\.css/],
  ["fa solid woff2", /cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome\/6\.5\.0\/webfonts\/fa-solid-900\.woff2/],
  ["google fonts css", /fonts\.googleapis\.com/],
];
console.log(`manifest entries: ${Object.keys(manifest).length}`);
for (const [label, re] of must) {
  const hit = Object.keys(manifest).find((u) => re.test(u));
  console.log(`  ${hit ? "OK  " : "MISS"} ${label}${hit ? ` (${manifest[hit].bytes} bytes)` : ""}`);
}
// print what the woff2/css files actually start with (garbage check)
for (const [u, m] of Object.entries(manifest)) {
  if (/\.woff2(\?|$)/.test(u)) {
    const head = fs.readFileSync(path.join(cacheDir, m.file)).subarray(0, 4).toString("latin1");
    if (head !== "wOF2") console.log(`  !! suspicious woff2 ${u} starts with ${JSON.stringify(head)}`);
  }
}
if (failed.length) console.log("capture failures:", failed.slice(0, 5));
await browser.close();
console.log("done ->", manifestPath);
