/**
 * interactive.mjs
 * ---------------
 * Behavioral parity checks between the original HTML pages and the Next app:
 *   1. nav link click-through: each header link must land on the matching page
 *      on BOTH sides (validates the HREF_MAP route rewrites end-to-end)
 *   2. required-field native form validation on getfranchises - orig vs next
 *   3. hover transform on the nav Order button (intended Framer Motion addition)
 *
 * usage: node tools/interactive.mjs
 */
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "url";
import path from "path";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const ORIG = "C:/Users/Noman/Downloads/git-salt-npepper-main/git-salt-npepper-main";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
});

async function open(url, viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    if (/tossdown\.com/.test(req.url()) && /\.(webp|png|jpe?g|gif|svg|avif)(\?|$)/i.test(req.url()))
      req.abort();
    else req.continue();
  });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await wait(2000); // let entrance animations settle
  return page;
}
const closeQuiet = async (p) => p.close().catch(() => {});

/* ---------- 1. nav link click-through ---------- */
console.log("===== nav links =====");
const routes = ["index.html", "about.html", "publication.html", "getfranchises.html"];
for (const [label, base] of [
  ["orig", `file:///${ORIG}/index.html`],
  ["next", "http://localhost:3000/"],
]) {
  const page = await open(base);
  const hrefs = await page.evaluate(() =>
    [...document.querySelectorAll("header .nav-items a")].map((a) => ({
      text: a.textContent.trim(),
      url: a.href,
    }))
  );
  console.log(`  ${label}:`);
  for (const h of hrefs) console.log(`    "${h.text}" -> ${h.url}`);

  // click through to About and Publications to prove navigation works
  for (const target of ["About Us", "Publications"]) {
    const fresh = await open(base);
    await Promise.all([
      fresh.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {}),
      fresh.evaluate((t) => {
        [...document.querySelectorAll("header .nav-items a")].find((a) => a.textContent.trim() === t)?.click();
      }, target),
    ]);
    const landing = fresh.url();
    const marker = await fresh.evaluate(() => ({
      title: document.title,
      h1: document.querySelector("h1, h2")?.textContent.trim().slice(0, 40) || "",
    }));
    console.log(`    click "${target}" -> ${landing}  |  title=${JSON.stringify(marker.title)}`);
    await closeQuiet(fresh);
  }
  await closeQuiet(page);
}

/* ---------- 2. required-field validation ---------- */
console.log("===== form validation (getfranchises) =====");
const formState = {};
for (const [label, url] of [
  ["orig", `file:///${ORIG}/getfranchises.html`],
  ["next", "http://localhost:3000/getfranchises"],
]) {
  const page = await open(url);
  formState[label] = await page.evaluate(() => {
    const form = document.querySelector("form");
    const firstInvalid = document.querySelector("input:invalid, select:invalid, textarea:invalid");
    return {
      requiredCount: document.querySelectorAll("[required]").length,
      hasForm: !!form,
      checkValid: form ? form.checkValidity() : null,
      firstInvalid: firstInvalid ? firstInvalid.getAttribute("name") || firstInvalid.id || firstInvalid.type : null,
      message: firstInvalid ? firstInvalid.validationMessage : null,
    };
  });
  await closeQuiet(page);
}
console.log("  orig:", JSON.stringify(formState.orig));
console.log("  next:", JSON.stringify(formState.next));
console.log("  match:", JSON.stringify(formState.orig) === JSON.stringify(formState.next) ? "EXACT" : "MISMATCH");

/* ---------- 3. hover transform on the Order button ---------- */
console.log("===== order-btn hover transform =====");
const hoverState = {};
for (const [label, url] of [
  ["orig", `file:///${ORIG}/index.html`],
  ["next", "http://localhost:3000/"],
]) {
  const page = await open(url);
  const btn = await page.$("button.order-btn");
  const box = await btn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await wait(700);
  hoverState[label] = await page.evaluate(() => getComputedStyle(document.querySelector("button.order-btn")).transform);
  await closeQuiet(page);
}
console.log(`  orig: ${hoverState.orig}   (original CSS: no motion)`);
console.log(`  next: ${hoverState.next}   (framer-motion hover scale: intended addition)`);

await browser.close();
console.log("done");
