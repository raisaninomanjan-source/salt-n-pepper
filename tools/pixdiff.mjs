/**
 * pixdiff.mjs
 * -----------
 * Pixel-compares each tools/shots/<name>-orig.png with <name>-next.png by
 * drawing both into canvases in one browser page and counting differing
 * pixels (per-channel tolerance).
 *
 * usage: node tools/pixdiff.mjs [--suffix=-m]
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const argOf = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.slice(k.length + 3) : d;
};
const SUFFIX = argOf("suffix", "");
const names = argOf("names", "index,about,publication,getfranchises").split(",");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "tools", "shots");

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.goto("about:blank");

for (const name of names) {
  const a = "data:image/png;base64," + fs.readFileSync(path.join(dir, `${name}-orig${SUFFIX}.png`)).toString("base64");
  const b = "data:image/png;base64," + fs.readFileSync(path.join(dir, `${name}-next${SUFFIX}.png`)).toString("base64");
  const result = await page.evaluate(
    async (a, b) => {
      const load = (src) =>
        new Promise((res, rej) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = src;
        });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      if (ia.width !== ib.width || ia.height !== ib.height) {
        return { error: `size mismatch: ${ia.width}x${ia.height} vs ${ib.width}x${ib.height}` };
      }
      const w = ia.width,
        h = ia.height;
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.drawImage(ia, 0, 0);
      const da = cx.getImageData(0, 0, w, h).data;
      cx.clearRect(0, 0, w, h);
      cx.drawImage(ib, 0, 0);
      const db = cx.getImageData(0, 0, w, h).data;
      let diff = 0;
      let minX = w,
        minY = h,
        maxX = -1,
        maxY = -1;
      for (let p = 0; p < da.length; p += 4) {
        const r = Math.abs(da[p] - db[p]);
        const g = Math.abs(da[p + 1] - db[p + 1]);
        const bl = Math.abs(da[p + 2] - db[p + 2]);
        if (r > 8 || g > 8 || bl > 8) {
          diff++;
          const px = (p / 4) % w;
          const py = Math.floor(p / 4 / w);
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
      return {
        w,
        h,
        diff,
        pct: ((diff / (w * h)) * 100).toFixed(4),
        bbox: maxX >= 0 ? `x:${minX}-${maxX} y:${minY}-${maxY}` : "none",
      };
    },
    a,
    b
  );
  if (result.error) console.log(`${name}: ${result.error}`);
  else
    console.log(
      `${name.padEnd(16)} ${result.w}x${result.h}  differing=${result.diff} (${result.pct}%)  bbox=${result.bbox}`
    );
}

await browser.close();
