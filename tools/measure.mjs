/**
 * measure.mjs - compare exact geometry/text of the footer policy-links line
 * between the original file:// page and the Next.js route.
 */
import puppeteer from "puppeteer-core";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const probe = async (page, url) => {
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  return page.evaluate(() => {
    const out = {};
    const a = [...document.querySelectorAll("a")].find((x) => /Privacy\s*Policy/i.test(x.textContent) && x.getBoundingClientRect().top > 0);
    const list = a && a.closest("ul");
    if (a) {
      const r = a.getBoundingClientRect();
      out.privacy = {
        text: JSON.stringify(a.textContent),
        x: +r.x.toFixed(2),
        w: +r.width.toFixed(2),
        parentTag: a.parentElement.tagName,
        prevSibling: a.parentElement.previousElementSibling
          ? JSON.stringify(a.parentElement.previousElementSibling.textContent)
          : null,
        ulHTML: list ? list.outerHTML.slice(0, 400) : null,
        ulChildNodes: list
          ? [...list.childNodes].map((n) => n.nodeType === 3 ? "TEXT" + JSON.stringify(n.data) : n.nodeName)
          : null,
      };
    }
    const terms = [...document.querySelectorAll("a")].find((x) => /Terms/i.test(x.textContent));
    if (terms) {
      const r = terms.getBoundingClientRect();
      out.terms = { text: JSON.stringify(terms.textContent), x: +r.x.toFixed(2), w: +r.width.toFixed(2) };
    }
    return out;
  });
};

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ["--no-sandbox"] });
for (const [label, url] of [
  ["ORIG", "file:///C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main/index.html"],
  ["NEXT", "http://localhost:3000/"],
]) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const data = await probe(page, url);
  console.log(`===== ${label} =====`);
  console.log(JSON.stringify(data, null, 2));
  await page.close();
}
await browser.close();
