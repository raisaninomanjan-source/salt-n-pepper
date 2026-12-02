/**
 * diag-rows.mjs - when two captures have different heights (or shifted
 * content), find the row where they start to diverge and test whether a
 * vertical offset realigns them (i.e. content shifted by N px at that row).
 *
 * usage: node tools/diag-rows.mjs [--a=index-orig-m.png] [--b=index-next-m.png]
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const argOf = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.slice(k.length + 3) : d;
};
const A = argOf("a", "index-orig-m.png");
const B = argOf("b", "index-next-m.png");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "tools", "shots");

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.goto("about:blank");

const a = "data:image/png;base64," + fs.readFileSync(path.join(dir, A)).toString("base64");
const b = "data:image/png;base64," + fs.readFileSync(path.join(dir, B)).toString("base64");

const out = await page.evaluate(
  async (a, b) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const cv = document.createElement("canvas");
    const grab = (img) => {
      cv.width = img.width; cv.height = img.height;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.clearRect(0, 0, img.width, img.height);
      cx.drawImage(img, 0, 0);
      return cx.getImageData(0, 0, img.width, img.height).data;
    };
    const da = grab(ia), db = grab(ib);
    const w = ia.width, ha = ia.height, hb = ib.height;
    // per-row differing-pixel count at a given vertical offset
    const rowDiff = (y, dy) => {
      const y2 = y + dy;
      if (y < 0 || y2 < 0 || y >= ha || y2 >= hb) return -1;
      let c = 0;
      const ra = y * w * 4, rb = y2 * w * 4;
      for (let x = 0; x < w; x++) {
        const pa = ra + x * 4, pb = rb + x * 4;
        if (Math.abs(da[pa] - db[pb]) > 8 || Math.abs(da[pa + 1] - db[pb + 1]) > 8 || Math.abs(da[pa + 2] - db[pb + 2]) > 8) c++;
      }
      return c;
    };
    const minH = Math.min(ha, hb);
    let first = -1;
    const perRow = [];
    for (let y = 0; y < minH; y++) {
      const c = rowDiff(y, 0);
      perRow.push(c);
      if (first < 0 && c > 5) first = y;
    }
    // does an offset realign rows after `first`?
    const offsets = [];
    for (let dy = -6; dy <= 6; dy++) {
      let match = 0, tested = 0;
      for (let y = Math.max(0, first); y < minH; y += 7) {
        const c = rowDiff(y, dy);
        if (c < 0) continue;
        tested++;
        if (c <= 5) match++;
      }
      offsets.push(`dy=${dy}: ${match}/${tested} rows match`);
    }
    // total differing rows + a few samples around `first`
    const differing = perRow.filter((c) => c > 5).length;
    const sample = [];
    if (first >= 0)
      for (let y = Math.max(0, first - 30); y <= Math.min(minH - 1, first + 30); y += 10) sample.push(`y=${y}: ${perRow[y]}`);
    return { size: `${w}x${ha} vs ${w}x${hb}`, first, differing, offsets, sample };
  },
  a,
  b
);

console.log("size:", out.size);
console.log("first differing row (offset 0):", out.first);
console.log("rows differing >5px:", out.differing);
console.log("realign test:");
for (const o of out.offsets) console.log("  ", o);
if (out.sample.length) console.log("near first diff:", out.sample.join(" | "));
await browser.close();
