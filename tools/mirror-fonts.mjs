/**
 * mirror-fonts.mjs - complete the cdn-cache: extract every url(...) font
 * reference from the already-mirrored CSS files, download those webfonts
 * (Node fetch with retries + PowerShell fallback) and add them to the
 * manifest. The CDP response buffer discards woff2 bodies, so they are
 * fetched directly instead.
 *
 * usage: node tools/mirror-fonts.mjs
 */
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = path.join(root, "tools", "cdn-cache");
const manifestPath = path.join(cacheDir, "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const key = (u) => u.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 150);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const looksGzip = (b) => b.length > 2 && b[0] === 0x1f && b[1] === 0x8b;

// 1. collect font URLs from every mirrored stylesheet
const fonts = new Set();
for (const [u, m] of Object.entries(manifest)) {
  if (!/text\/css/.test(m.type)) continue;
  const css = fs.readFileSync(path.join(cacheDir, m.file), "utf8");
  for (const re of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const ref = re[1];
    if (/\.(woff2|woff|ttf|eot|svg)(\?|#|$)/i.test(ref)) {
      try {
        fonts.add(new URL(ref, u).href.split("#")[0]);
      } catch {}
    }
  }
}
console.log(`fonts referenced by mirrored CSS: ${fonts.size}`);

// 2. download with retries, then PowerShell as fallback
const fetchBytes = async (url) => {
  let lastErr;
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (res.ok) {
        let buf = Buffer.from(await res.arrayBuffer());
        if (looksGzip(buf)) buf = zlib.gunzipSync(buf);
        return buf;
      }
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (e) {
      lastErr = e;
    }
    await wait(1200 * (i + 1));
  }
  // PowerShell fallback
  const tmp = path.join(cacheDir, "_dl.tmp");
  try {
    execFileSync("powershell", [
      "-NoProfile",
      "-Command",
      `Invoke-WebRequest -Uri '${url}' -OutFile '${tmp}' -TimeoutSec 30`,
    ], { stdio: "ignore" });
    let buf = fs.readFileSync(tmp);
    fs.rmSync(tmp, { force: true });
    if (looksGzip(buf)) buf = zlib.gunzipSync(buf);
    return buf;
  } catch (e2) {
    throw new Error(`${lastErr.message} / ps: ${e2.message.split("\n")[0]}`);
  }
};

let ok = 0,
  bad = 0;
for (const url of fonts) {
  if (manifest[url] && fs.existsSync(path.join(cacheDir, manifest[url].file))) {
    ok++;
    continue;
  }
  try {
    const buf = await fetchBytes(url);
    const isFont = /\.(woff2|woff|ttf)(\?|#|$)/i.test(url);
    if (isFont && url.endsWith(".woff2") && buf.subarray(0, 4).toString("latin1") !== "wOF2")
      throw new Error(`not a woff2 (starts ${JSON.stringify(buf.subarray(0, 4).toString("latin1"))})`);
    if (buf.length < 100) throw new Error(`suspiciously small (${buf.length} bytes)`);
    const file = key(url);
    fs.writeFileSync(path.join(cacheDir, file), buf);
    manifest[url] = { file, type: url.includes("woff2") ? "font/woff2" : "font/woff", bytes: buf.length };
    ok++;
    console.log(`  OK  ${buf.length.toString().padStart(7)}  ${url.slice(0, 110)}`);
  } catch (e) {
    bad++;
    console.log(`  FAIL ${url.slice(0, 110)}\n       ${e.message}`);
  }
  await wait(300);
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`manifest now ${Object.keys(manifest).length} entries; fonts ok=${ok} bad=${bad}`);
