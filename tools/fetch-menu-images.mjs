/**
 * fetch-menu-images.mjs
 * ---------------------
 * Harvests real food photos from Unsplash for every Order-page menu item
 * and downloads them into public/images/menu/<slug>.jpg (local, no runtime
 * dependency on any CDN).
 *
 * Unsplash rejects plain HTTP clients (401), so the search pages are opened
 * in headless Edge (puppeteer-core) and the first few photo URLs per query
 * are collected from the rendered DOM. The first candidate is downloaded;
 * alternates are kept in tools/unsplash-candidates.json so a mismatched
 * photo can be swapped without re-querying.
 *
 * usage: node tools/fetch-menu-images.mjs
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

// slug -> Unsplash search query (best-effort match to the dish)
const ITEMS = [
  ["zinger-burger", "fried-chicken-burger"],
  ["beef-burger", "beef-burger"],
  ["chicken-wings", "chicken-wings"],
  ["margherita-pizza", "margherita-pizza"],
  ["tikka-pizza", "chicken-pizza"],
  ["grilled-fish", "grilled-fish"],
  ["chicken-pasta-alfredo", "alfredo-pasta"],
  ["french-fries", "french-fries"],
  ["lava-cake", "chocolate-lava-cake"],
  ["ice-cream", "ice-cream-sundae"],
  ["cold-coffee", "iced-coffee"],
  ["lime-soda", "lime-lemonade"],
  ["chicken-karahi", "chicken-curry"],
  ["chicken-biryani", "biryani"],
  ["chicken-tikka", "chicken-tikka"],
  ["club-sandwich", "club-sandwich"],
];

fs.mkdirSync(outDir, { recursive: true });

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

const candidates = {};
const PHOTO_RE = /^https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+/;

for (const [slug, query] of ITEMS) {
  try {
    await page.goto(`https://unsplash.com/s/photos/${query}`, {
      waitUntil: "networkidle2",
      timeout: 45000,
    });
    await wait(1200); // let lazy imgs settle
    const urls = await page.evaluate(() => {
      const out = [];
      for (const img of document.querySelectorAll("img")) {
        const src = img.currentSrc || img.src || "";
        const m = src.match(/^https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+/);
        if (m && !out.includes(m[0])) out.push(m[0]);
        if (out.length >= 4) break;
      }
      return out;
    });
    candidates[slug] = urls;
    console.log(`${slug.padEnd(22)} <- ${query.padEnd(22)} ${urls.length} candidate(s)`);

    if (urls.length > 0) {
      const url = `${urls[0]}?w=900&q=75&fm=jpg&fit=crop`;
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(path.join(outDir, `${slug}.jpg`), buf);
        console.log(`  saved ${slug}.jpg (${buf.length} bytes)`);
      } else {
        console.log(`  DOWNLOAD FAILED ${res.status} for ${slug}`);
      }
    }
  } catch (err) {
    candidates[slug] = [];
    console.log(`${slug.padEnd(22)} ERROR: ${err.message}`);
  }
}

await browser.close();
fs.writeFileSync(candPath, JSON.stringify(candidates, null, 2));
console.log(`\ncandidates -> ${candPath}`);

const missing = Object.entries(candidates)
  .filter(([, v]) => !v.length)
  .map(([k]) => k);
const saved = ITEMS.filter(([s]) => fs.existsSync(path.join(outDir, `${s}.jpg`)));
console.log(`saved ${saved.length}/${ITEMS.length}; no candidates: ${missing.join(", ") || "none"}`);
