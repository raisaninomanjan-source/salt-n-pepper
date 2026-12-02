/** one-off: screenshot the payment screen WITH the order summary visible
 *  usage: node tools/shot-summary.mjs [--width=1440 --height=900] [--out=order-summary.png] */
import puppeteer from "puppeteer-core";
import path from "path";
import { fileURLToPath } from "url";

const arg = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.slice(k.length + 3) : d;
};
const VW = Number(arg("width", 1440));
const VH = Number(arg("height", 900));
const OUT = arg("out", "order-summary.png");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "tools", "shots", OUT);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-quic"],
});
const page = await browser.newPage();
await page.setViewport({ width: VW, height: VH });
await page.setRequestInterception(true);
page.on("request", (r) => {
  if (r.url().includes("tossdown.com")) r.abort(); // determinism
  else r.continue();
});

await page.goto("http://localhost:3000/order", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector(".menu-add-btn", { timeout: 15000 });
await wait(800);
await page.click(".menu-add-btn"); // zinger
await wait(200);
await page.click(".menu-add-btn");
await wait(300);
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(700); // let hydration attach the controlled inputs
await page.type("#co-name", "Ali Khan");
await page.type("#co-phone", "0300-1234567");
await page.type("#co-address", "Street 12, Blue Area, Islamabad");
await page.click(".place-order-btn");
await page.waitForSelector(".pay-methods", { timeout: 5000 });
await page.click('[data-pay="jazzcash"]');
await page.waitForSelector(".summary-card", { timeout: 3000 });
await page.type("#pay-jazz", "03001234567");
await wait(600);
await page.screenshot({ path: out, fullPage: false });
console.log("saved", out);
await browser.close();
