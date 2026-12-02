/**
 * fetch-menu-images-retry.mjs
 * ---------------------------
 * Second pass for the menu photos the first run could not get
 * (Unsplash navigation flakiness / rate limiting). Up to 3 attempts per
 * item with alternate search terms, then download with retries.
 *
 * usage: node tools/fetch-menu-images-retry.mjs
 */
import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images", "menu");
const candPath = path.join(root, "tools", "unsplash-candidates.json");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// slug -> alternate queries tried in order until candidates appear
const RETRY = {
  "zinger-burger": ["fried-chicken-burger", "chicken-burger", "crispy-chicken-sandwich"],
  "beef-burger": ["beef-burger", "burger", "cheeseburger"],
  "chicken-wings": ["chicken-wings", "buffalo-wings", "fried-chicken"],
  "margherita-pizza": ["margherita-pizza", "pizza", "italian-pizza"],
  "tikka-pizza": ["chicken-pizza", "pizza", "pepperoni-pizza"],
  "grilled-fish": ["grilled-fish", "grilled-salmon", "fish-food"],
  "chicken-pasta-alfredo": ["alfredo-pasta", "pasta", "creamy-pasta"],
};

const candidates = fs.existsSync(candPath) ? JSON.parse(fs.readFileSync(candPath, "utf8")) : {};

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
  await page.waitForSelector('img[src*="images.unsplash.com/photo-"]', { timeout: 20000 }).catch(() => {});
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

const download = async (slug, url) => {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`${url}?w=900&q=75&fm=jpg&fit=crop`, {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 15000) {
          fs.writeFileSync(path.join(outDir, `${slug}.jpg`), buf);
          console.log(`  saved ${slug}.jpg (${buf.length} bytes)`);
          return true;
        }
        console.log(`  too small (${buf.length}B), retrying...`);
      } else {
        console.log(`  HTTP ${res.status}, retrying...`);
      }
    } catch (err) {
      console.log(`  download error: ${err.message}`);
    }
    await wait(2500);
  }
  return false;
};

for (const [slug, queries] of Object.entries(RETRY)) {
  if (candidates[slug]?.length) {
    console.log(`${slug}: already has candidates, skipping query`);
  } else {
    let urls = [];
    for (const q of queries) {
      for (let attempt = 1; attempt <= 2 && !urls.length; attempt++) {
        try {
          urls = await harvest(q);
          console.log(`${slug} [${q} try ${attempt}]: ${urls.length} candidate(s)`);
        } catch (err) {
          console.log(`${slug} [${q} try ${attempt}] ERROR: ${err.message}`);
        }
        if (!urls.length) await wait(3000);
      }
      if (urls.length) break;
    }
    candidates[slug] = urls;
    fs.writeFileSync(candPath, JSON.stringify(candidates, null, 2));
  }

  if (candidates[slug]?.length && !fs.existsSync(path.join(outDir, `${slug}.jpg`))) {
    const ok = await download(slug, candidates[slug][0]);
    if (!ok) console.log(`  FAILED to download ${slug}`);
  }
  await wait(1500);
}

await browser.close();

const missing = Object.keys(RETRY).filter(
  (s) => !fs.existsSync(path.join(outDir, `${s}.jpg`))
);
console.log(`\nstill missing: ${missing.join(", ") || "none"}`);
