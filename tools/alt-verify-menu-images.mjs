/**
 * alt-verify-menu-images.mjs
 * --------------------------
 * Subject verification via Unsplash search-result alt texts (the visual
 * channel was unreliable, most photos carry no IPTC description).
 * Re-opens the same search query each file was harvested from, matches the
 * harvested source URL on the page, and prints that image's alt text -
 * a human-readable description of the photo.
 *
 * usage: node tools/alt-verify-menu-images.mjs
 */
import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const candPath = path.join(root, "tools", "unsplash-candidates.json");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const candidates = JSON.parse(fs.readFileSync(candPath, "utf8"));

// slug -> the Unsplash query it was originally harvested from
const TARGETS = {
  "margherita-pizza": ["margherita-pizza", "pizza"],
  "lava-cake": ["chocolate-lava-cake", "chocolate-cake"],
  "ice-cream": ["ice-cream-sundae", "ice-cream"],
  "cold-coffee": ["iced-coffee", "iced-latte"],
  "lime-soda": ["lime-lemonade", "lemonade"],
};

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

const harvestPairs = async (query) => {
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
      if (m) out.push({ src: m[0], alt: (img.alt || "").trim() });
    }
    return out;
  });
};

for (const [slug, queries] of Object.entries(TARGETS)) {
  const cands = candidates[slug] || [];
  let reported = false;
  for (const q of queries) {
    if (reported) break;
    for (let attempt = 1; attempt <= 2 && !reported; attempt++) {
      try {
        const pairs = await harvestPairs(q);
        const hit = pairs.find((p) => cands.includes(p.src));
        if (hit) {
          const idx = cands.indexOf(hit.src);
          console.log(`${slug} | candidate[${idx}] alt: "${hit.alt || "(empty alt)"}"  (query: ${q})`);
          reported = true;
        } else {
          console.log(`${slug} | query ${q} try ${attempt}: source not on page (${pairs.length} results, ${pairs.filter((p) => p.alt).length} with alt)`);
        }
      } catch (err) {
        console.log(`${slug} | query ${q} try ${attempt} ERROR: ${err.message}`);
      }
      if (!reported) await wait(3500);
    }
  }
  if (!reported) console.log(`${slug} | NOT FOUND on any search page`);
}

await browser.close();
