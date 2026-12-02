/**
 * fetch-menu-images-retry2.mjs
 * ----------------------------
 * Third pass - finishes the last missing menu photos:
 *   - chicken-wings, margherita-pizza: candidates already harvested,
 *     only the download failed (transient network) -> download again.
 *   - tikka-pizza, grilled-fish: no candidates yet -> re-query, then
 *     download.
 * Node fetch is retried; if it keeps failing, PowerShell is used as a
 * fallback downloader.
 */
import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images", "menu");
const candPath = path.join(root, "tools", "unsplash-candidates.json");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const NEED_QUERY = {
  "tikka-pizza": ["chicken-pizza", "pizza", "thin-crust-pizza"],
  "grilled-fish": ["grilled-fish", "grilled-salmon", "fish-dish"],
};
const DOWNLOAD_ONLY = ["chicken-wings", "margherita-pizza"];

const candidates = JSON.parse(fs.readFileSync(candPath, "utf8"));

const downloadOne = async (slug, url) => {
  const dest = path.join(outDir, `${slug}.jpg`);
  const full = `${url}?w=900&q=75&fm=jpg&fit=crop`;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(full, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 15000) {
          fs.writeFileSync(dest, buf);
          console.log(`  saved ${slug}.jpg (${buf.length} bytes) via fetch`);
          return true;
        }
      } else console.log(`  HTTP ${res.status}`);
    } catch (err) {
      console.log(`  fetch failed: ${err.message}`);
    }
    await wait(2000);
  }
  // fallback: PowerShell downloader
  try {
    console.log(`  trying PowerShell download for ${slug}...`);
    execFileSync(
      "powershell",
      [
        "-NoProfile",
        "-Command",
        `$ProgressPreference='SilentlyContinue'; Invoke-WebRequest -Uri '${full}' -OutFile '${dest}' -TimeoutSec 45 -UseBasicParsing`,
      ],
      { stdio: "pipe", timeout: 60000 }
    );
    const size = fs.statSync(dest).size;
    if (size > 15000) {
      console.log(`  saved ${slug}.jpg (${size} bytes) via PowerShell`);
      return true;
    }
  } catch (err) {
    console.log(`  PowerShell failed: ${err.message}`);
  }
  return false;
};

// --- 1. download-only items (candidates already known) ---
for (const slug of DOWNLOAD_ONLY) {
  if (fs.existsSync(path.join(outDir, `${slug}.jpg`))) {
    console.log(`${slug}: already saved`);
    continue;
  }
  const urls = candidates[slug] || [];
  console.log(`${slug}: ${urls.length} candidate(s) on file`);
  let ok = false;
  for (const u of urls) {
    if (await downloadOne(slug, u)) {
      ok = true;
      break;
    }
  }
  if (!ok) console.log(`  FAILED ${slug}`);
}

// --- 2. items that still need a search ---
const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1400, height: 1000 });
await page.setUserAgent(
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
);

const harvest = async (query) => {
  await page.goto(`https://unsplash.com/s/photos/${query}`, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  await page
    .waitForSelector('img[src*="images.unsplash.com/photo-"]', { timeout: 20000 })
    .catch(() => {});
  await wait(2500);
  return page.evaluate(() => {
    const out = [];
    for (const img of document.querySelectorAll("img")) {
      const src = img.currentSrc || img.src || "";
      const m = src.match(/^https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+/);
      if (m && !out.includes(m[0])) out.push(m[0]);
      if (out.length >= 4) break;
    }
    return out;
  });
};

for (const [slug, queries] of Object.entries(NEED_QUERY)) {
  if (fs.existsSync(path.join(outDir, `${slug}.jpg`))) {
    console.log(`${slug}: already saved`);
    continue;
  }
  let urls = candidates[slug]?.length ? candidates[slug] : [];
  for (const q of queries) {
    if (urls.length) break;
    for (let attempt = 1; attempt <= 2 && !urls.length; attempt++) {
      try {
        urls = await harvest(q);
        console.log(`${slug} [${q} try ${attempt}]: ${urls.length} candidate(s)`);
      } catch (err) {
        console.log(`${slug} [${q} try ${attempt}] ERROR: ${err.message}`);
      }
      if (!urls.length) await wait(4000);
    }
  }
  if (urls.length) {
    candidates[slug] = urls;
    fs.writeFileSync(candPath, JSON.stringify(candidates, null, 2));
    for (const u of urls) {
      if (await downloadOne(slug, u)) break;
    }
  } else {
    console.log(`${slug}: NO candidates found`);
  }
  await wait(1500);
}

await browser.close();

const all = [
  "zinger-burger", "beef-burger", "chicken-wings", "margherita-pizza",
  "tikka-pizza", "grilled-fish", "chicken-pasta-alfredo", "french-fries",
  "lava-cake", "ice-cream", "cold-coffee", "lime-soda", "chicken-karahi",
  "chicken-biryani", "chicken-tikka", "club-sandwich",
];
const missing = all.filter((s) => !fs.existsSync(path.join(outDir, `${s}.jpg`)));
console.log(`\nmissing: ${missing.join(", ") || "NONE - all 16 saved"}`);
