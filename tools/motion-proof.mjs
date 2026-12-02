/**
 * motion-proof.mjs - captures the entrance animations mid-flight:
 *   1. index scrolled to .our-brand 300ms after entering view  -> cards mid-stagger
 *   2. same view after settling                                -> all cards visible
 *   3. hovering the nav Order button                           -> hover scale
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

await page.goto("http://localhost:3000/", { waitUntil: "networkidle2", timeout: 60000 });
await wait(500);

// scroll the brand section into view and grab it mid-stagger
await page.evaluate(() => {
  document.querySelector(".our-brand").scrollIntoView({ block: "center" });
});
await wait(300);
await page.screenshot({ path: path.join(outDir, "motion-stagger-mid.png") });

// settled state
await wait(2500);
await page.screenshot({ path: path.join(outDir, "motion-stagger-done.png") });

// hover the Order Online button (scale 1.03)
const btn = await page.$("button.order-btn");
const box = await btn.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await wait(500);
await page.screenshot({ path: path.join(outDir, "motion-hover.png"), clip: { x: 0, y: 0, width: 1440, height: 140 } });

// report computed states for the 4 brand cards at the two moments (re-check now)
const cardStates = await page.evaluate(() =>
  [...document.querySelectorAll(".brands-children")].map((el) => {
    const cs = getComputedStyle(el);
    return { opacity: cs.opacity, transform: cs.transform };
  })
);
console.log("cards after settle:", JSON.stringify(cardStates, null, 2));

await browser.close();
console.log("wrote motion-stagger-mid.png / motion-stagger-done.png / motion-hover.png");
