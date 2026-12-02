/**
 * motion-proof2.mjs - catches the brand-card stagger by capturing opacity
 * readings + screenshots immediately after DOMContentLoaded (the entrance
 * animations start at hydration; card delays are 0.25/0.37/0.49/0.61s).
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "tools", "shots");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox", "--hide-scrollbars"] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.setRequestInterception(true);
page.on("request", (req) => {
  if (/tossdown\.com/.test(req.url()) && /\.(webp|png|jpe?g|gif|svg|avif)(\?|$)/i.test(req.url())) req.abort();
  else req.continue();
});

await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });

const readCards = () =>
  page.evaluate(() => ({
    header: +getComputedStyle(document.querySelector("header")).opacity,
    cards: [...document.querySelectorAll(".brands-children")].map(
      (el) => +getComputedStyle(el).opacity
    ),
    cardY: [...document.querySelectorAll(".brands-children")].map(
      (el) => getComputedStyle(el).transform
    ),
  }));

const t0 = Date.now();
const log = [];
for (let i = 0; i < 7; i++) {
  const state = await readCards();
  log.push(`t=+${Date.now() - t0}ms  header=${state.header}  cards=[${state.cards.join(", ")}]`);
  await page.screenshot({ path: path.join(outDir, `burst-${i}.png`) });
  await wait(160);
}
console.log(log.join("\n"));
await browser.close();
