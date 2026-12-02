/**
 * fetch-tikka-pizza.mjs - replaces the duplicated tikka-pizza photo.
 * Harvests candidates again and downloads the first one whose MD5 differs
 * from margherita-pizza.jpg (the image it accidentally duplicated).
 */
import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images", "menu");
const candPath = path.join(root, "tools", "unsplash-candidates.json");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const md5 = (buf) => crypto.createHash("md5").update(buf).digest("hex");

const BAD = md5(fs.readFileSync(path.join(outDir, "margherita-pizza.jpg")));
const candidates = JSON.parse(fs.readFileSync(candPath, "utf8"));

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
      if (out.length >= 5) break;
    }
    return out;
  });
};

let urls = [];
for (const q of ["chicken-pizza", "pizza", "chicken-tikka-pizza"]) {
  if (urls.length) break;
  try {
    urls = await harvest(q);
    console.log(`[${q}]: ${urls.length} candidate(s)`);
  } catch (err) {
    console.log(`[${q}] ERROR: ${err.message}`);
  }
  if (!urls.length) await wait(4000);
}
await browser.close();

let done = false;
for (const u of urls) {
  try {
    const res = await fetch(`${u}?w=900&q=75&fm=jpg&fit=crop`, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 15000) continue;
    const hash = md5(buf);
    if (hash === BAD) {
      console.log(`  duplicate of margherita, skipping ${u}`);
      continue;
    }
    fs.writeFileSync(path.join(outDir, "tikka-pizza.jpg"), buf);
    candidates["tikka-pizza"] = urls;
    fs.writeFileSync(candPath, JSON.stringify(candidates, null, 2));
    console.log(`  saved tikka-pizza.jpg (${buf.length} bytes, ${hash.slice(0, 10)}) from ${u}`);
    done = true;
    break;
  } catch (err) {
    console.log(`  download error: ${err.message}`);
  }
}
console.log(done ? "OK" : "FAILED - no non-duplicate image found");
