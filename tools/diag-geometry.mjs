/**
 * diag-geometry.mjs - find the element(s) whose box differs between the
 * original file:// page and the Next.js route at a given viewport.
 * (Used to explain the 3px page-height mismatch on index at 375px.)
 *
 * usage: node tools/diag-geometry.mjs [--width=375 --height=812 --path=/]
 */
import puppeteer from "puppeteer-core";

const arg = (k, d) => {
  const m = process.argv.find((a) => a.startsWith(`--${k}=`));
  return m ? m.slice(k.length + 3) : d;
};
const VW = Number(arg("width", 375));
const VH = Number(arg("height", 812));
const ROUTE = arg("path", "/");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-quic"],
});

const grab = async (url) => {
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH });
  await page.setRequestInterception(true);
  page.on("request", (r) => (r.url().includes("tossdown.com") ? r.abort() : r.continue()));
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 }).catch((e) => console.log("goto:", e.message.split("\n")[0]));
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]));
  // scroll through so every whileInView entrance fires, then settle at top
  // (unscrolled motion elements still carry translateY, which would pollute
  // the comparison)
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.7);
    for (let y = 0; y <= document.body.scrollHeight + step; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 300));
  });
  await wait(3000); // let motion entrances settle
  const data = await page.evaluate(() => {
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10];
    };
    // link/script/style tags render nothing and diff-dom strips them -
    // keep the comparison aligned with what actually lays out
    const els = [...document.body.querySelectorAll("*")].filter(
      (el) => !/^(LINK|SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)
    );
    return {
      pageH: document.documentElement.scrollHeight,
      pageW: document.documentElement.scrollWidth,
      count: els.length,
      boxes: els.map((el) => {
        const cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
        return `${el.tagName.toLowerCase()}${cls} ${rect(el).join(",")}`;
      }),
    };
  });
  await page.close();
  return data;
};

const orig = await grab("file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main" + ROUTE.replace(/^\//, "/").replace(/^\/$/, "/index.html"));
const next = await grab("http://localhost:3000" + ROUTE);

console.log(`page: orig ${orig.pageW}x${orig.pageH} (${orig.count} els) | next ${next.pageW}x${next.pageH} (${next.count} els)`);
const n = Math.min(orig.boxes.length, next.boxes.length);
let shown = 0;
for (let i = 0; i < n && shown < 25; i++) {
  if (orig.boxes[i] !== next.boxes[i]) {
    console.log(`[${i}] ORIG ${orig.boxes[i]}`);
    console.log(`     NEXT ${next.boxes[i]}`);
    shown++;
  }
}
if (orig.boxes.length !== next.boxes.length)
  console.log(`element count differs: orig=${orig.boxes.length} next=${next.boxes.length}`);
if (shown === 0) console.log("all element boxes identical");
await browser.close();
