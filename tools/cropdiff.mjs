/**
 * cropdiff.mjs - extract the differing regions found by pixdiff.mjs from
 * each orig/next pair and save them side by side for visual inspection.
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "tools", "shots");

// regions reported by pixdiff (x1,y1,x2,y2) with margin;
// a "-m" suffix on the key selects the mobile (--suffix=-m) capture pair
const REGIONS = {
  "index-m": [8, 1528, 351, 2427],
};
const M = 40;

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.goto("about:blank");

for (const [name, [x1, y1, x2, y2]] of Object.entries(REGIONS)) {
  const rx = Math.max(0, x1 - M);
  const ry = Math.max(0, y1 - M);
  const rw = x2 - x1 + M * 2;
  const rh = y2 - y1 + M * 2;
  const isM = name.endsWith("-m");
  const base = isM ? name.slice(0, -2) : name;
  const suf = isM ? "-m" : "";
  const a = "data:image/png;base64," + fs.readFileSync(path.join(dir, `${base}-orig${suf}.png`)).toString("base64");
  const b = "data:image/png;base64," + fs.readFileSync(path.join(dir, `${base}-next${suf}.png`)).toString("base64");
  const out = await page.evaluate(
    async (a, b, rx, ry, rw, rh) => {
      const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = src; });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      const scale = 1; // region is tall - keep the side-by-side under control
      const cv = document.createElement("canvas");
      cv.width = rw * scale * 2 + 30;
      cv.height = rh * scale;
      const cx = cv.getContext("2d");
      cx.imageSmoothingEnabled = false;
      cx.fillStyle = "#f0f";
      cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(ia, rx, ry, rw, rh, 0, 0, rw * scale, rh * scale);
      cx.drawImage(ib, rx, ry, rw, rh, rw * scale + 30, 0, rw * scale, rh * scale);
      return cv.toDataURL("image/png");
    },
    a, b, rx, ry, rw, rh
  );
  fs.writeFileSync(path.join(dir, `${name}-crop.png`), Buffer.from(out.split(",")[1], "base64"));
  console.log(`${name}-crop.png  region x:${rx} y:${ry} ${rw}x${rh} (left=orig, right=next)`);
}
await browser.close();
