/**
 * diag-fonts.mjs - why does the Flaticon `fi fi-sr-marker` glyph render on
 * the original page but come out as tofu on the Next page?
 * Reports stylesheet + webfont state on both sides at mobile width.
 */
import puppeteer from "puppeteer-core";
import path from "path";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIG = "C:\\Users\\Noman\\Downloads\\git-salt-npepper-main\\git-salt-npepper-main";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

const probe = async (label, url) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 812 });
  const failed = [];
  const finished = [];
  page.on("requestfailed", (r) => failed.push(`${r.url().slice(0, 110)} :: ${r.failure()?.errorText}`));
  page.on("requestfinished", (r) => {
    if (/flaticon|uicons/i.test(r.url())) finished.push(r.url().slice(0, 110));
  });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 }).catch((e) => console.log(label, "goto:", e.message.split("\n")[0]));
  await wait(3000);
  const info = await page.evaluate(async () => {
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => ({
      href: l.href.slice(0, 90),
      loaded: !!l.sheet,
    }));
    let fonts = [];
    try {
      if (document.fonts) {
        await document.fonts.ready;
        fonts = [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`);
      }
    } catch (e) { fonts = ["ERR " + e.message]; }
    const marker = document.querySelector(".fi-sr-marker");
    let markerInfo = null;
    if (marker) {
      const cs = getComputedStyle(marker);
      markerInfo = {
        fontFamily: cs.fontFamily,
        width: Math.round(marker.getBoundingClientRect().width),
        html: marker.outerHTML.slice(0, 80),
      };
    }
    return { links, fonts: [...new Set(fonts)], markerInfo };
  });
  console.log(`\n===== ${label} =====`);
  console.log("stylesheets:");
  for (const l of info.links) console.log(`  ${l.loaded ? "LOADED " : "PENDING"} ${l.href}`);
  console.log("fonts:", info.fonts.join(" | ") || "(none)");
  console.log("marker:", JSON.stringify(info.markerInfo));
  console.log("uicons requests finished:", finished.length ? finished : "(none)");
  console.log("failed requests:", failed.length ? failed.slice(0, 8) : "(none)");
  await page.close();
};

await probe("ORIGINAL (file://)", "file:///" + path.join(ORIG, "index.html").replace(/\\/g, "/"));
await probe("NEXT (localhost:3000)", "http://localhost:3000/");
await browser.close();
