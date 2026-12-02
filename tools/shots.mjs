/**
 * shots.mjs
 * ---------
 * Full-page screenshots of the 4 original HTML files vs the running Next.js
 * app, plus:
 *  - console / page error collection
 *  - failed network request collection
 *  - a "stuck animation" check: after scrolling through the page every
 *    inline-styled element must settle at computed opacity 1.
 *
 * usage: node tools/shots.mjs [--width=375 --height=812 --suffix=-m]
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const arg = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.slice(k.length + 3) : d;
};
const VW = Number(arg("width", 1440));
const VH = Number(arg("height", 900));
const SUFFIX = arg("suffix", "");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ORIG = "C:\\Users\\Noman\\Downloads\\git-salt-npepper-main\\git-salt-npepper-main";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "tools", "shots");
fs.mkdirSync(outDir, { recursive: true });

// Local mirror of every external stylesheet/script/webfont (see
// tools/mirror-cdn.mjs + mirror-fonts.mjs). Serving them from disk makes
// the capture independent of this machine's flaky internet: both sides
// always render the same, complete font/CSS state.
const cdnDir = path.join(root, "tools", "cdn-cache");
const cdnManifest = fs.existsSync(path.join(cdnDir, "manifest.json"))
  ? JSON.parse(fs.readFileSync(path.join(cdnDir, "manifest.json"), "utf8"))
  : {};
const cdnBody = new Map();
const cdnFile = (file) => {
  if (!cdnBody.has(file)) cdnBody.set(file, fs.readFileSync(path.join(cdnDir, file)));
  return cdnBody.get(file);
};

const PAGES = [
  { name: "index", orig: `${ORIG}\\index.html`, next: "http://localhost:3000/" },
  { name: "about", orig: `${ORIG}\\about.html`, next: "http://localhost:3000/about" },
  { name: "publication", orig: `${ORIG}\\publication.html`, next: "http://localhost:3000/publication" },
  { name: "getfranchises", orig: `${ORIG}\\getfranchises.html`, next: "http://localhost:3000/getfranchises" },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function shoot(browser, url, file, { collect = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH });
  const errors = [];
  const failed = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("requestfailed", (r) => failed.push(r.url().slice(0, 120)));

  // The tossdown image CDN is unreliable from this machine (it alternates
  // between 400 / CONNECTION_RESET / success within seconds). Abort those
  // requests on BOTH the original and the Next capture so the two runs see
  // identical, deterministic image state.
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (/tossdown\.com/.test(u) && /\.(webp|png|jpe?g|gif|svg|avif)(\?|$)/i.test(u)) return req.abort();
    const hit = cdnManifest[u];
    if (hit) {
      try {
        return req.respond({
          status: 200,
          contentType: hit.type,
          // the pages load these cross-origin (and bootstrap with SRI) -
          // the bytes are the originals, just delivered locally
          headers: { "Access-Control-Allow-Origin": "*" },
          body: cdnFile(hit.file),
        });
      } catch (e) {
        /* fall through to the network */
      }
    }
    return req.continue();
  });

  // External CDNs hang intermittently on this machine. A capture taken
  // before the icon fonts / stylesheets arrive renders tofu glyphs or
  // shifts line boxes by a few px, which shows up as a spurious orig/next
  // difference. So: load, VERIFY every asset the page actually uses is in
  // place, and retry until the capture would be complete on both sides.
  let assetsOk = false;
  for (let t = 1; t <= 3 && !assetsOk; t++) {
    try {
      await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    } catch (e) {
      console.log(`  (goto waited out, attempt ${t}/3: ${e.message.split("\n")[0]})`);
    }
    assetsOk = await page.evaluate(async () => {
      // give lazily-started font loads a moment to appear
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]);
      // every <link rel=stylesheet> must have parsed (cross-origin ones
      // expose .sheet even though their rules are unreadable)
      const links = [...document.querySelectorAll('link[rel="stylesheet"]')];
      const badLinks = links.filter((l) => !l.sheet).map((l) => l.href.slice(0, 70));
      // webfonts that this page's markup actually references must be loaded
      // (match real elements, not <script> bundle text)
      const needsFa = !!document.querySelector('[class*="fa-"]');
      const needsUicon = !!document.querySelector('[class~="fi"], [class*="fi-"]');
      const faOk = !needsFa || document.fonts.check('900 16px "Font Awesome 6 Free"');
      const uiconOk = !needsUicon || document.fonts.check('16px uicons-solid-rounded');
      window.__why = { badLinks, needsFa, faOk, needsUicon, uiconOk };
      return badLinks.length === 0 && faOk && uiconOk;
    });
    if (!assetsOk) await wait(1500);
  }
  if (!assetsOk) {
    const why = await page.evaluate(() => window.__why);
    console.log(`  WARNING: assets incomplete after 3 attempts -> ${url}`);
    console.log("    " + JSON.stringify(why));
  }
  await wait(600);

  // scroll through the whole page to fire every whileInView entrance,
  // then return to the top and let the animations settle
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.7);
    for (let y = 0; y <= document.body.scrollHeight + step; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
  await wait(2200);

  // every element with an inline style must settle at opacity 1 unless hidden
  const stuck = collect
    ? await page.evaluate(() => {
        const bad = [];
        for (const el of document.querySelectorAll("[style]")) {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          if (cs.opacity !== "1") {
            bad.push(
              el.tagName.toLowerCase() +
                (el.className ? "." + String(el.className).split(" ")[0] : "") +
                " -> opacity:" + cs.opacity
            );
          }
        }
        return bad;
      })
    : [];

  // make sure every webfont has settled before capturing, so an icon
  // font cannot be half-loaded on one side of the comparison
  await page.evaluate(() =>
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))])
  );
  await wait(250);

  await page.screenshot({ path: file, fullPage: true });
  await page.close();
  return { errors, failed, stuck };
}

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  // QUIC occasionally drops webfont requests on this machine
  // (net::ERR_QUIC_PROTOCOL_ERROR), which leaves tofu glyphs in one
  // capture but not the other - force TCP so both sides render the
  // same font state.
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-quic"],
});

for (const p of PAGES) {
  const rOrig = await shoot(browser, `file:///${p.orig.replace(/\\/g, "/")}`, path.join(outDir, `${p.name}-orig${SUFFIX}.png`));
  const rNext = await shoot(browser, p.next, path.join(outDir, `${p.name}-next${SUFFIX}.png`), { collect: true });

  console.log(`===== ${p.name} =====`);
  console.log(`  next console errors : ${rNext.errors.length ? JSON.stringify(rNext.errors.slice(0, 5), null, 2) : "none"}`);
  console.log(`  next failed requests : ${rNext.failed.length ? JSON.stringify(rNext.failed, null, 2) : "none"}`);
  console.log(`  stuck (opacity != 1) : ${rNext.stuck.length ? JSON.stringify(rNext.stuck, null, 2) : "none"}`);
  if (rOrig.errors.length) console.log(`  orig console errors : ${JSON.stringify(rOrig.errors.slice(0, 3))}`);
}

await browser.close();
console.log("done -> tools/shots/*.png");
