# salt-npepper-next

A pixel-faithful Next.js (App Router, JavaScript) conversion of the static
Salt'n Pepper site (`index`, `about`, `publication`, `getfranchises`), with
**Framer Motion** entrance and hover animations added without changing the
design.

The interface is verified identical to the original: DOM-normalised diff
**IDENTICAL ×4**, full-page screenshot pixel diff **0 differing pixels ×4**
(desktop 1440px and mobile 375px viewports).

## Quick start

```bash
npm.cmd install       # once (PowerShell blocks npm.ps1 - use npm.cmd)
npm.cmd run build
npm.cmd run start     # http://localhost:3000
```

Routes: `/`, `/about`, `/publication`, `/getfranchises`

## Layout

```
app/                    generated pages (see "Regeneration" - do not hand-edit)
  page.jsx
  about/page.jsx
  publication/page.jsx
  getfranchises/page.jsx
components/
  Reveal.jsx            Framer Motion wrapper (client component)
public/
  style.css, about.css, publication.css, get.css   original CSS, verbatim
  assets/               original assets (fonts, images) preserving depth
tools/                  generation + verification pipeline
```

CDN links (Bootstrap 5.3.7, Font Awesome 6.5.0, Flaticon uicons, FA kit) and
the remote `tossdown.com` image URLs are kept exactly as in the original.

## Motion design

Applied by `tools/wrap-reveal.mjs` through the `<Reveal>` wrapper
(`components/Reveal.jsx`). The wrapper replaces the target element's **own
tag** with `<Reveal as="tag" ...originalAttrs>` - same tag, same attributes,
no extra DOM node.

- **Scroll entrances** (`whileInView`, fade + 40px rise): header, hero
  section, brand heading + 4 brand cards (0.12s stagger), featurette rows,
  franchise/express blocks, footers, form fields (0.08s stagger), section
  wrappers - per-page target table lives in `wrap-reveal.mjs` (`RULES`).
- **Hover-only** (`entrance={false}` - never starts hidden): Order Online /
  Franchise / Get-a-Franchise buttons scale to 1.03 while hovered.
- Never wrapped: `.image-box` (CSS already animates it), hidden elements,
  `.footer-snp-layer`.
- Settle state is `opacity: 1` everywhere - verified by the screenshot tool
  ("stuck" check reports `none` on all 4 pages).

## 15 modules / 15 functions

`lib/` contains exactly **15 ES modules**, each exporting exactly **one
function** (15 in total):

| # | Module | Function | Purpose |
| --- | --- | --- | --- |
| 1 | `lib/resolve-route.mjs` | `resolveRoute(href)` | original hrefs → Next routes |
| 2 | `lib/stagger-delay.mjs` | `staggerDelay(index, start, step)` | stagger timing (used by `tools/wrap-reveal.mjs`) |
| 3 | `lib/clamp.mjs` | `clamp(value, min, max)` | keep motion values in range |
| 4 | `lib/chunk.mjs` | `chunk(array, size)` | split arrays into groups |
| 5 | `lib/unique.mjs` | `unique(array)` | order-preserving dedupe |
| 6 | `lib/slugify.mjs` | `slugify(text)` | URL-safe slugs |
| 7 | `lib/truncate.mjs` | `truncate(text, max)` | ellipsis shortening |
| 8 | `lib/title-case.mjs` | `titleCase(text)` | label capitalisation |
| 9 | `lib/format-phone.mjs` | `formatPhone(raw)` | footer phone formatting |
| 10 | `lib/is-remote-image.mjs` | `isRemoteImage(url)` | remote image detection (CDN rule) |
| 11 | `lib/hex-to-rgb.mjs` | `hexToRgb(hex)` | colour conversion |
| 12 | `lib/ease-out-cubic.mjs` | `easeOutCubic(t)` | easing curve |
| 13 | `lib/similarity-percent.mjs` | `similarityPercent(total, differing)` | match percentage |
| 14 | `lib/omit.mjs` | `omit(object, keys)` | drop object keys |
| 15 | `lib/is-filled.mjs` | `isFilled(value)` | required-field check (franchise form) |

Verify: `npm.cmd run check:modules` → asserts 15 files / 15 exports / 42
behaviour results + the build-pipeline wiring. Adding these modules changed
nothing in the UI: the generated pages are byte-identical (SHA-256 compared
before/after regeneration).

## Order Online flow (`/order`)

Every **Order Online** button (header, footer, about) and every **Order Now**
brand button opens a new menu/order page:

- `Reveal` accepts a `to` prop -> `window.location.href` navigation
  (`tools/wrap-reveal.mjs` emits `to="/order"` for `.order-btn` /
  `.ourbrands-btn`; the prop never reaches the rendered DOM).
- `app/order/page.jsx` - header + footer copied verbatim from the home page
  (same design, same links, FA kit), `metadata.title = "Order Online"`.
- `components/OrderFlow.jsx` (client) - the interactive flow:
  1. **Menu** - 16 food items, each with its real food photo on top
     (local files in `public/images/menu/`, fixed 170px height,
     rounded corners, `object-fit: cover`), price (PKR) and
     *Add to Cart*.
  2. **Sticky top cart icon** - live badge with total items and total price.
  3. **Checkout** - clicking the cart shows the cart lines (+/- qty, remove)
     and a form with **Name / Phone / Address** (validated with `isFilled`,
     quantities bounded with `clamp`). The bill is itemised as
     **Subtotal + Delivery Fee Rs 500 = Total Bill** plus the
     **minimum-order rule**: below **Rs 1000** a red warning
     ("Minimum order is Rs. 1000. Please add more items to place order."),
     a progress bar reading "Add Rs. ___ more to reach minimum order
     Rs. 1000" and a **disabled Place Order** button show; reaching
     Rs 1000 hides the warning and re-enables the button automatically.
     The rule is also enforced in the submit handler (Enter can't bypass
     the disabled button).
  4. **Payment** - "Place Order" validates the delivery form and opens the
     payment step: three methods (**Cash on Delivery**, **JazzCash** with
     mobile-number entry, **Credit / Debit Card** with card number / holder /
     expiry / CVV), then an **Order Summary** (total bill + Rs 500 delivery
     + grand total) with a **Confirm Order & Pay** button. Inputs are
     auto-formatted and validated per method.
  5. **Success** - `Order Placed Successfully! Your Order ID is #XXXXX`
     (dynamic 5-digit id) plus payment method and
     `Estimated Delivery Time: 30-40 mins`, cart cleared, order summary kept.
  6. **Order Again** -> back to the menu.
- Cart persists in `localStorage` (restored after hydration, so SSR and the
  first client render match).
- Menu photos: sourced from Unsplash and downloaded into
  `public/images/menu/*.jpg` (`tools/fetch-menu-images*.mjs`); every photo's
  subject was verified against its source URL's alt/metadata
  (`tools/verify-menu-images.mjs`, `tools/alt-verify-menu-images.mjs`).
- `public/order.css` - built on the site's tokens (`--red`, `--black`,
  `--white`, `--gray`, `order-btn` pill), fully responsive.

## Regeneration

Pages are generated from browser-normalised dumps of the original HTML:

```
1. msedge --headless --dump-dom  <orig pages>  ->  tools/parsed/*.html
2. node tools/html2jsx.mjs  tools/parsed/<p>.html  tools/fragments/<p>.jsx
3. node tools/build-pages.mjs
      - assembles app/**/page.jsx
      - HREF_MAP: original hrefs (about.html, /about-us, ...) -> real routes
      - runs wrapReveal() so motion is re-applied on every rebuild
4. npm.cmd run build
```

Never hand-edit `app/**/page.jsx` - motion is a pipeline step, so regeneration
preserves all animations. To change an animation target, edit the `RULES`
table in `tools/wrap-reveal.mjs`, then re-run step 3.

## Verification tools

Run against a production server on :3000 (`npm.cmd run start` first).

| Tool | Purpose |
| --- | --- |
| `node tools/diff-dom.mjs <orig.html> <next.html>` | normalised DOM diff (strips motion/transient styles, href rewrites, injected scripts/styles) |
| `node tools/dump-next.ps1` | re-dump the 4 routes to `tools/next-dump/` |
| `node tools/shots.mjs [--width=375 --height=812 --suffix=-m]` | full-page screenshots both sides + console-error + stuck-opacity checks |
| `node tools/mirror-cdn.mjs` + `node tools/mirror-fonts.mjs` | refresh `tools/cdn-cache/` - local mirror of all external CSS/JS/webfonts used by the 4 pages |
| `node tools/pixdiff.mjs [--suffix=-m] [--names=a,b]` | pixel diff of screenshot pairs (deterministic: tossdown images aborted on both sides, CDN assets served from the local mirror) |
| `node tools/interactive.mjs` | nav click-through, native form validation, hover transform |
| `node tools/order-flow.mjs` | end-to-end Order Online flow (button -> menu -> pictures -> cart totals -> minimum-order rule + progress bar -> checkout -> payment method + summary -> success) |
| `node tools/shot-summary.mjs` | screenshot of the payment screen with the order summary visible (`tools/shots/order-summary.png`) |
| `node tools/cropdiff.mjs` / `tools/measure.mjs` | crop / measure a differing region |
| `node tools/diag-geometry.mjs` / `tools/diag-rows.mjs` / `tools/diag-fonts.mjs` | locate a layout/row/font-state difference between the two sides |
| `node tools/motion-proof2.mjs` | samples element opacity over time to prove stagger timing |

Latest results: diff `IDENTICAL ×4`; pixel diff `0 differing pixels` at
1440px and 375px; form validation `EXACT`; stagger sampled
`[0,0,0,0] -> [0.13,0,0,0] -> [1,1,1,1]`; order flow `63 passed, 0 failed`
(menu pictures, cart totals with Rs 500 delivery fee, minimum-order rule
progression 495 -> 990 -> 1,485, all 3 payment methods, success screen).

## Known / intentional differences

- **Internal hrefs** point at real Next routes (`/about` etc.) instead of the
  original `.html` file names - same destination pages (click-through tested,
  titles match).
- **Framer Motion inline styles** (`opacity`/`transform`/`will-change`) on
  animated elements while animating - transient, stripped by `diff-dom`.
- **Missing in the original repo too** (404 parity, unchanged): `get-franchise.js`,
  `assets/fonts/Apercu/Apercu-regular.otf`.
- **Environment**: `tossdown.com` image CDN is unreachable from this machine
  (connection resets) - affects the original pages and this app equally.
  Screenshot comparisons abort those requests on both sides for determinism.
- **Environment**: the machine's internet also stalls randomly on other CDNs
  (cdnjs / flaticon / jsdelivr / kit.fontawesome.com). A capture taken while
  a webfont request hangs renders tofu glyphs or shifts line boxes by a few
  px on one side only - a spurious diff. `shots.mjs` therefore serves those
  assets from the local mirror in `tools/cdn-cache/` (byte-identical files,
  same URLs, `Access-Control-Allow-Origin` preserved for SRI/CORS) and
  verifies every stylesheet + referenced webfont arrived before shooting,
  retrying the load otherwise. Refresh the mirror with
  `mirror-cdn.mjs` + `mirror-fonts.mjs` if the pages ever reference new
  external assets.
- The original design is not responsive below ~1400px (page overflows
  horizontally; no mobile menu) - reproduced identically on both sides.
- **Intermittent hydration race** (`Minified React error #418`, pre-existing,
  ~1 in 3 loads of the home page): React occasionally re-renders the home page
  on the client. Output is unaffected (verified by A/B tests with the FA kit
  allowed/blocked), but a dump taken during such a load can show attributes in
  React's order (e.g. `alt` before `src` on the logo) - purely a
  serialization-order difference with no rendering effect. Re-running
  `dump-next.ps1` returns to `IDENTICAL`.
