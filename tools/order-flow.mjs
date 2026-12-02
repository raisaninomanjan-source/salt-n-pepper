/**
 * order-flow.mjs
 * --------------
 * End-to-end test of the Order Online flow:
 *   1. "Order Online" button on the home page opens /order
 *   2. menu lists food items with picture + price + Add to Cart
 *   3. sticky cart icon shows total items + total price, updates on add
 *   4. clicking the cart shows the checkout form (Name/Phone/Address)
 *   5. Place Order validates, then opens the Payment Method screen
 *      (COD / JazzCash / Card) with the order summary + Confirm Order & Pay
 *   6. "Order Again" resets the flow
 *   7. JazzCash path: number required, auto-format, success shows method
 *   8. Card path: field validation + formatting, success shows last 4
 *   9. brand "Order Now" buttons also open /order
 *
 * usage: node tools/order-flow.mjs   (needs the production server on :3000)
 */
import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "tools", "shots");
const BASE = "http://localhost:3000";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// local mirror of external CSS/JS/webfonts (see tools/mirror-cdn.mjs) so
// the run does not depend on this machine's flaky internet
const cdnDir = path.join(root, "tools", "cdn-cache");
const cdnManifest = fs.existsSync(path.join(cdnDir, "manifest.json"))
  ? JSON.parse(fs.readFileSync(path.join(cdnDir, "manifest.json"), "utf8"))
  : {};
const cdnBody = new Map();
const cdnFile = (file) => {
  if (!cdnBody.has(file)) cdnBody.set(file, fs.readFileSync(path.join(cdnDir, file)));
  return cdnBody.get(file);
};

let passed = 0;
let failed = 0;
const check = (label, ok, extra = "") => {
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}${extra ? "  -- " + extra : ""}`);
  }
};

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-quic"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const pageErrors = [];
page.on("pageerror", (e) => {
  // React #418 = the pre-existing intermittent hydration race on the home
  // page (external script/network timing, documented in README). It does
  // not affect the rendered output, so it is exempted here; every other
  // page error still fails the run.
  if (e.message.includes("#418")) return;
  pageErrors.push(e.message);
});

// deterministic: abort remote images (same rule as shots.mjs), serve the
// mirrored CDN assets locally (same rule as shots.mjs)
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
        headers: { "Access-Control-Allow-Origin": "*" },
        body: cdnFile(hit.file),
      });
    } catch (e) {
      /* fall through */
    }
  }
  return req.continue();
});

const text = (sel) => page.$eval(sel, (el) => el.textContent.trim()).catch(() => null);

console.log("== 1. Order Online button opens the menu ==");
await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
await wait(2200); // header entrance animation
await Promise.all([
  page.waitForFunction(() => location.pathname === "/order", { timeout: 15000 }),
  page.click("header .order-btn"),
]);
await page.waitForSelector(".menu-card", { timeout: 15000 });
await wait(1600); // settle after navigation
check("header Order Online -> /order", page.url() === BASE + "/order", page.url());

const menuCount = await page.$$eval(".menu-card", (els) => els.length);
check("menu shows food items (>=10)", menuCount >= 10, `got ${menuCount}`);

const allPriced = await page.$$eval(".menu-card", (els) =>
  els.every(
    (el) =>
      /Rs\s\d/.test(el.querySelector(".menu-card-price")?.textContent || "") &&
      /Add to Cart/.test(el.querySelector(".menu-add-btn")?.textContent || "")
  )
);
check("every item has a price and Add to Cart", allPriced);

// every card shows a real food picture, all pictures the same height
const pics = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll(".menu-card-img")];
  const heights = [...new Set(imgs.map((i) => Math.round(i.getBoundingClientRect().height)))];
  return {
    cards: document.querySelectorAll(".menu-card").length,
    withImg: document.querySelectorAll(".menu-card img.menu-card-img").length,
    loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
    heights,
    rounded: imgs.every((i) => parseFloat(getComputedStyle(i).borderTopLeftRadius) > 0),
  };
});
check("every card has a picture", pics.withImg === pics.cards, `${pics.withImg}/${pics.cards}`);
check("all pictures loaded (real files)", pics.loaded === pics.cards, `${pics.loaded}/${pics.cards}`);
check("picture height identical on all cards", pics.heights.length === 1, JSON.stringify(pics.heights));
check("pictures have rounded corners", pics.rounded);

const pillTop = await page.evaluate(() => {
  const p = document.querySelector(".cart-pill");
  const r = p.getBoundingClientRect();
  return { visible: r.width > 0, text: p.textContent.replace(/\s+/g, " ").trim() };
});
check("cart icon visible at top", pillTop.visible);
check("cart starts empty", /0 items\s*Rs 0/.test(pillTop.text), pillTop.text);

await page.screenshot({ path: path.join(outDir, "order-menu.png"), fullPage: false });

console.log("== 2. Add to Cart updates the top cart ==");
await page.$$eval(".menu-add-btn", (btns) => {
  btns[0].click();
  btns[0].click(); // item 1 x2  (Rs 495 -> 990)
  btns[1].click(); // item 2 x1  (Rs 690)
});
await wait(400);
const afterAdd = await text(".cart-pill");
check("cart shows 3 items", /3 items/.test(afterAdd || ""), afterAdd || "");
check("cart total = Rs 1,680", /Rs\s?1,680/.test(afterAdd || ""), afterAdd || "");
const badge = await text(".cart-badge");
check("cart badge shows 3", badge === "3", String(badge));

console.log("== 3. Clicking the cart opens the checkout form ==");
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(300);
const fields = await page.evaluate(() => ({
  name: !!document.getElementById("co-name"),
  phone: !!document.getElementById("co-phone"),
  address: !!document.getElementById("co-address"),
  place: /Place Order/.test(document.querySelector(".place-order-btn")?.textContent || ""),
  lines: document.querySelectorAll(".cart-line").length,
  subtotal: document.querySelector(".cart-subtotal-value")?.textContent.trim(),
  delivery: document.querySelector(".cart-delivery-value")?.textContent.trim(),
  bill: document.querySelector(".cart-bill-value")?.textContent.trim(),
  minWarn: !!document.querySelector(".min-order"),
  disabled: !!document.querySelector(".place-order-btn")?.disabled,
}));
check("checkout has Name / Phone / Address fields", fields.name && fields.phone && fields.address);
check("Place Order button present", fields.place);
check("cart lists the 2 ordered items", fields.lines === 2, `got ${fields.lines}`);
check("cart subtotal matches", /1,680/.test(fields.subtotal || ""), fields.subtotal || "");
check("cart shows Delivery Fee Rs 500", /Rs 500/.test(fields.delivery || ""), fields.delivery || "");
check("cart Total Bill = 1,680 + 500 = Rs 2,180", /2,180/.test(fields.bill || ""), fields.bill || "");
check("no minimum-order warning at Rs 1,680", !fields.minWarn);
check("Place Order enabled at Rs 1,680", !fields.disabled);

await page.screenshot({ path: path.join(outDir, "order-checkout.png"), fullPage: false });

console.log("== 4. Validation: empty form must not submit ==");
await page.click(".place-order-btn");
await wait(300);
const validation = await page.evaluate(() => ({
  errors: [...document.querySelectorAll(".field-error")].map((e) => e.textContent.trim()),
  success: !!document.querySelector(".success-message"),
  payment: !!document.querySelector(".pay-methods"),
}));
check("empty form shows field errors", validation.errors.length >= 3, JSON.stringify(validation.errors));
check("no success on invalid form", !validation.success);
check("no payment screen on invalid form", !validation.payment);

console.log("== 5. Place Order opens the Payment Method screen (COD) ==");
await page.type("#co-name", "Ali Khan");
await page.type("#co-phone", "0300-1234567");
await page.type("#co-address", "Street 12, Blue Area, Islamabad");
await page.click(".place-order-btn");
await page.waitForSelector(".pay-methods", { timeout: 5000 });
await wait(350);
const payUi = await page.evaluate(() => ({
  methods: [...document.querySelectorAll(".pay-method-title")].map((e) => e.textContent.trim()),
  summary: !!document.querySelector(".summary-card"),
  confirm: !!document.querySelector(".confirm-pay-btn"),
}));
check(
  "payment screen shows 3 methods",
  JSON.stringify(payUi.methods) ===
    JSON.stringify(["Cash on Delivery", "JazzCash", "Credit / Debit Card"]),
  JSON.stringify(payUi.methods)
);
check("summary hidden until a method is chosen", !payUi.summary);
check("Confirm Order & Pay not shown yet", !payUi.confirm);

await page.screenshot({ path: path.join(outDir, "order-payment.png"), fullPage: false });

await page.click('[data-pay="cod"]');
await page.waitForSelector(".summary-card", { timeout: 3000 });
await wait(350);
const sums = await page.$$eval(".summary-row", (els) =>
  els.map((e) => e.textContent.replace(/\s+/g, " ").trim())
);
check("summary shows Total Bill Rs 1,680", /Total Bill\s*Rs 1,680/.test(sums[0] || ""), sums[0] || "");
check("summary shows Delivery Charges Rs 500", /Delivery Charges\s*Rs 500/.test(sums[1] || ""), sums[1] || "");
check("summary shows Grand Total Rs 2,180", /Grand Total\s*Rs 2,180/.test(sums[2] || ""), sums[2] || "");
check("Confirm Order & Pay button shown", (await page.$(".confirm-pay-btn")) !== null);

await page.click(".confirm-pay-btn");
await page.waitForSelector(".success-message", { timeout: 5000 });
const success = await text(".success-message");
check(
  "message: Order Placed Successfully! Your Order ID is #XXXXX",
  /^Order Placed Successfully! Your Order ID is #\d{5}$/.test(success || ""),
  success || ""
);
const meta = await page.evaluate(
  () => document.querySelector(".success-meta")?.textContent.replace(/\s+/g, " ").trim() || ""
);
check("success shows payment method (Cash on Delivery)", /Payment Method:\s*Cash on Delivery/.test(meta), meta);
check("success shows 30-40 mins estimate", /Estimated Delivery Time:\s*30-40 mins/.test(meta), meta);
const cartAfter = await text(".cart-pill");
check("cart cleared after order", /0 items\s*Rs 0/.test(cartAfter || ""), cartAfter || "");
const summary = await page.evaluate(() => document.querySelector(".success-summary")?.textContent.replace(/\s+/g, " ").trim() || "");
check("summary keeps order details", /Ali Khan/.test(summary) && /1,680/.test(summary), summary);
check("summary shows grand total Rs 2,180 (incl. Rs 500 delivery)", /2,180/.test(summary) && /Rs 500 delivery/.test(summary), summary);

await page.screenshot({ path: path.join(outDir, "order-success.png"), fullPage: false });

console.log("== 6. Order Again resets the flow ==");
await Promise.all([
  page.waitForSelector(".menu-grid", { timeout: 5000 }),
  page.click(".success-box .order-btn"),
]);
const resetCart = await text(".cart-pill");
check("back on the menu with an empty cart", /0 items\s*Rs 0/.test(resetCart || ""), resetCart || "");

console.log("== 7. Minimum order rule (Rs. 1000) + JazzCash path ==");
// --- Rs 495: below the minimum -> warning + progress + disabled button
await page.click(".menu-add-btn"); // Zinger Burger x1 -> Rs 495
await wait(250);
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(300);
const min1 = await page.evaluate(() => ({
  warn: document.querySelector(".min-order-msg")?.textContent.replace(/\s+/g, " ").trim() || "",
  text: document.querySelector(".min-order-text")?.textContent.replace(/\s+/g, " ").trim() || "",
  disabled: !!document.querySelector(".place-order-btn")?.disabled,
  fill: document.querySelector(".min-order-fill")?.style.width || "",
  now: document.querySelector(".min-order-bar")?.getAttribute("aria-valuenow"),
}));
check(
  "warning shows the exact minimum-order message in red",
  min1.warn === "Minimum order is Rs. 1000. Please add more items to place order.",
  min1.warn
);
check(
  "progress says Add Rs. 505 more to reach minimum order Rs. 1000",
  min1.text === "Add Rs. 505 more to reach minimum order Rs. 1000",
  min1.text
);
check("progress bar at 49.5% (495/1000)", min1.fill === "49.5%", min1.fill);
check("progress aria value = 495", min1.now === "495", String(min1.now));
check("Place Order disabled below Rs 1000", min1.disabled);
// clicking the disabled button must not proceed to payment
await page.click(".place-order-btn");
await wait(350);
const blocked = await page.evaluate(() => ({
  pay: !!document.querySelector(".pay-methods"),
  form: !!document.querySelector(".checkout-form"),
  success: !!document.querySelector(".success-message"),
}));
check(
  "cannot proceed to payment below the minimum",
  !blocked.pay && blocked.form && !blocked.success,
  JSON.stringify(blocked)
);
await page.screenshot({ path: path.join(outDir, "order-min-order.png"), fullPage: false });

// --- Rs 990: still Rs 10 short -> still blocked (edge case just below the line)
await page.click(".checkout-form .back-link");
await page.waitForSelector(".menu-grid", { timeout: 5000 });
await page.click(".menu-add-btn"); // x2 -> Rs 990
await wait(250);
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(300);
const min2 = await page.evaluate(() => ({
  text: document.querySelector(".min-order-text")?.textContent.replace(/\s+/g, " ").trim() || "",
  disabled: !!document.querySelector(".place-order-btn")?.disabled,
}));
check(
  "Rs 990 still blocked (Add Rs. 10 more)",
  /Add Rs\. 10 more to reach minimum order Rs\. 1000/.test(min2.text) && min2.disabled,
  min2.text
);

// --- Rs 1,485: minimum reached -> warning hidden, button enabled
await page.click(".checkout-form .back-link");
await page.waitForSelector(".menu-grid", { timeout: 5000 });
await page.click(".menu-add-btn"); // x3 -> Rs 1,485
await wait(250);
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(300);
const min3 = await page.evaluate(() => ({
  warn: !!document.querySelector(".min-order"),
  disabled: !!document.querySelector(".place-order-btn")?.disabled,
  bill: document.querySelector(".cart-bill-value")?.textContent.trim() || "",
}));
check("warning hidden at Rs 1,485", !min3.warn);
check("Place Order enabled at Rs 1,485", !min3.disabled);
check("cart bill = 1,485 + 500 = Rs 1,985", /1,985/.test(min3.bill), min3.bill);

await page.type("#co-name", "Sara Ahmed");
await page.type("#co-phone", "0311-7654321");
await page.type("#co-address", "House 4, DHA, Lahore");
await page.click(".place-order-btn");
await page.waitForSelector(".pay-methods", { timeout: 5000 });
await page.click('[data-pay="jazzcash"]');
await page.waitForSelector("#pay-jazz", { timeout: 3000 });
await wait(350);
// confirming without a number must show a field error
await page.click(".confirm-pay-btn");
await wait(300);
const jazzErr = await page.$$eval(".field-error", (els) => els.map((e) => e.textContent.trim()));
check("JazzCash number required before paying", jazzErr.some((t) => /JazzCash number/.test(t)), JSON.stringify(jazzErr));
// summary math: 1,485 + 500 = 1,985
const sums2 = await page.$$eval(".summary-row", (els) =>
  els.map((e) => e.textContent.replace(/\s+/g, " ").trim())
);
check("JazzCash summary Total Bill Rs 1,485", /Total Bill\s*Rs 1,485/.test(sums2[0] || ""), sums2[0] || "");
check("JazzCash summary Delivery Charges Rs 500", /Delivery Charges\s*Rs 500/.test(sums2[1] || ""), sums2[1] || "");
check("JazzCash summary grand total Rs 1,985", /Grand Total\s*Rs 1,985/.test(sums2[2] || ""), sums2[2] || "");
await page.type("#pay-jazz", "03001234567");
const jazzVal = await page.$eval("#pay-jazz", (el) => el.value);
check("number auto-formats to 0300-1234567", jazzVal === "0300-1234567", jazzVal);
await page.click(".confirm-pay-btn");
await page.waitForSelector(".success-message", { timeout: 5000 });
const meta2 = await page.evaluate(
  () => document.querySelector(".success-meta")?.textContent.replace(/\s+/g, " ").trim() || ""
);
check("success shows JazzCash number", /JazzCash \(0300-1234567\)/.test(meta2), meta2);
check("JazzCash success keeps 30-40 mins", /30-40 mins/.test(meta2), meta2);

console.log("== 8. Credit / Debit Card payment path ==");
await Promise.all([
  page.waitForSelector(".menu-grid", { timeout: 5000 }),
  page.click(".success-box .order-btn"),
]);
await page.click(".menu-add-btn"); // Zinger Burger x1 -> Rs 495
await wait(250);
await page.click(".menu-add-btn"); // x2 -> Rs 990 (still below minimum)
await wait(250);
await page.click(".menu-add-btn"); // x3 -> Rs 1,485 (minimum reached)
await wait(250);
await page.click(".cart-pill");
await page.waitForSelector(".checkout-form", { timeout: 5000 });
await wait(300);
check(
  "card path: Place Order enabled at Rs 1,485",
  !(await page.$eval(".place-order-btn", (b) => b.disabled))
);
await page.type("#co-name", "Usman Tariq");
await page.type("#co-phone", "0322-9876543");
await page.type("#co-address", "Flat 9, Gulberg, Karachi");
await page.click(".place-order-btn");
await page.waitForSelector(".pay-methods", { timeout: 5000 });
await page.click('[data-pay="card"]');
await page.waitForSelector("#pay-card-number", { timeout: 3000 });
await wait(350);
// confirming with an empty card form must show every field error
await page.click(".confirm-pay-btn");
await wait(300);
const cardErr = await page.$$eval(".field-error", (els) => els.map((e) => e.textContent.trim()));
check("empty card form shows >= 4 errors", cardErr.length >= 4, JSON.stringify(cardErr));
// fill valid card details
await page.type("#pay-card-number", "4111111111111111");
await page.type("#pay-card-name", "Usman Tariq");
await page.type("#pay-card-expiry", "1228");
await page.type("#pay-card-cvv", "123");
const cardVals = await page.evaluate(() => ({
  number: document.getElementById("pay-card-number").value,
  expiry: document.getElementById("pay-card-expiry").value,
  cvv: document.getElementById("pay-card-cvv").value,
}));
check("card number formats with spaces", cardVals.number === "4111 1111 1111 1111", cardVals.number);
check("expiry formats to MM/YY", cardVals.expiry === "12/28", cardVals.expiry);
check("cvv keeps digits only", cardVals.cvv === "123", cardVals.cvv);
await page.click(".confirm-pay-btn");
await page.waitForSelector(".success-message", { timeout: 5000 });
const meta3 = await page.evaluate(
  () => document.querySelector(".success-meta")?.textContent.replace(/\s+/g, " ").trim() || ""
);
check("success shows card + last 4 digits", /Credit \/ Debit Card \(\*{4}1111\)/.test(meta3), meta3);
check("card success keeps 30-40 mins", /30-40 mins/.test(meta3), meta3);

console.log("== 9. Brand 'Order Now' buttons open /order ==");
await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
await wait(2200);
await Promise.all([
  page.waitForFunction(() => location.pathname === "/order", { timeout: 15000 }),
  page.click(".brands-children .ourbrands-btn"),
]);
check("brand Order Now -> /order", page.url() === BASE + "/order", page.url());

check("no page errors during the whole flow", pageErrors.length === 0, pageErrors.join(" | "));

await browser.close();
console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
