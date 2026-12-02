/**
 * wrap-reveal.mjs
 * ---------------
 * Replaces selected JSX elements in the generated pages with
 *
 *     <Reveal as="tag" ...motion props...> ...original attributes... </Reveal>
 *
 * Reveal renders the *same* tag with the *same* attributes, so the DOM the
 * browser builds is unchanged - framer-motion only adds transient inline
 * opacity/transform styles while an entrance animation runs.
 *
 * The wrap step is invoked from build-pages.mjs so regenerating the pages
 * always keeps every animation (never hand-edit generated pages for motion).
 *
 * Selection is a mini JSX tag scanner: attributes and text expressions are
 * skipped with quote/brace awareness, pairs are matched on a stack, and all
 * replacements are applied in one non-overlapping pass over the original
 * string positions (safe for nested targets).
 */

import { staggerDelay } from "../lib/stagger-delay.mjs";

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

const HOVER_ONLY = { entrance: false, hover: true };

/* ------------------------------------------------------------------ */
/*  Animation targets per page (classes are exact tokens, never substrings) */
/* ------------------------------------------------------------------ */
const RULES = {
  index: [
    { sel: { tag: "header" }, w: { y: -30, duration: 0.6 } },                       // nav slides down
    { sel: { tag: "section", noClass: true }, w: { delay: 0.1 } },                  // hero slider
    { sel: { cls: "our-brand" }, w: { delay: 0.05, amount: 0.1 } },
    { sel: { cls: "brands-children" }, w: { stagger: { start: 0.25, step: 0.12 } } },
    { sel: { cls: ["row", "featurette"], nonEmpty: true, notInsideCls: "cont-img-4" }, w: {} },
    { sel: { cls: "Franchise-section" }, w: { delay: 0.1 } },
    { sel: { cls: "cont-img-4" }, w: { delay: 0.1, amount: 0.1 } },
    { sel: { clsAny: ["express-franchise", "cont-card"] }, w: { stagger: { start: 0.1, step: 0.15 }, amount: 0.2 } },
    { sel: { cls: "ending" }, w: {} },
    { sel: { tag: "h1", cls: "social-feed" }, w: { delay: 0.1 } },
    { sel: { cls: "footer_section" }, w: { y: 30, amount: 0.08 } },                 // gentle fade-up
    { sel: { cls: "order-btn" }, w: { ...HOVER_ONLY, to: "/order" } },                 // opens the Order Online flow
    { sel: { cls: "ourbrands-btn" }, w: { ...HOVER_ONLY, to: "/order" } },
  ],
  about: [
    { sel: { tag: "header" }, w: { y: -30, duration: 0.6 } },
    { sel: { cls: "content" }, w: { amount: 0.1 } },
    { sel: { cls: ["row", "featurette"], nonEmpty: true }, w: {} },
    { sel: { cls: "footer_section" }, w: { y: 30, amount: 0.08 } },
    { sel: { cls: "order-btn" }, w: { ...HOVER_ONLY, to: "/order" } },
    { sel: { cls: "franchise-btn" }, w: HOVER_ONLY },
  ],
  publication: [
    { sel: { tag: "header" }, w: { y: -30, duration: 0.6 } },
    { sel: { cls: "section-wrapper" }, w: { amount: 0.1 } },
    { sel: { cls: "info-box" }, w: { delay: 0.25 } },
    { sel: { tag: "section", cls: "footer" }, w: { y: 30, amount: 0.1 } },
    { sel: { cls: "order-btn" }, w: { ...HOVER_ONLY, to: "/order" } },
    { sel: { cls: "get-frinchise" }, w: HOVER_ONLY },
  ],
  getfranchises: [
    { sel: { tag: "header" }, w: { y: -30, duration: 0.6 } },
    { sel: { cls: "form-group" }, w: { stagger: { start: 0.15, step: 0.08 }, amount: 0.3 } },
    { sel: { tag: "section", cls: "footer" }, w: { y: 30, amount: 0.1 } },
    { sel: { cls: "order-btn" }, w: { ...HOVER_ONLY, to: "/order" } },
    { sel: { cls: "get-frinchise" }, w: HOVER_ONLY },
    { sel: { cls: "button-wrap" }, w: HOVER_ONLY },
  ],
};

/* ------------------------------------------------------------------ */
/*  JSX scanning                                                       */
/* ------------------------------------------------------------------ */

/** skip a {...} JSX expression; i points at the opening brace. */
function skipExpression(src, i) {
  let depth = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '"' || c === "'" || c === "`") {
      const q = c;
      i++;
      while (i < n) {
        if (src[i] === "\\") { i += 2; continue; }
        if (src[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (c === "{") { depth++; i++; continue; }
    if (c === "}") {
      depth--; i++;
      if (depth === 0) return i;
      continue;
    }
    i++;
  }
  throw new Error("wrap-reveal: unterminated JSX expression at " + i);
}

/** parse an opening tag starting at src[i] === "<". */
function parseOpen(src, i) {
  const n = src.length;
  let j = i + 1;
  const nameMatch = /^[A-Za-z][\w.-]*/.exec(src.slice(j, j + 64));
  if (!nameMatch) throw new Error("wrap-reveal: bad tag at " + i + ": " + JSON.stringify(src.slice(i, i + 50)));
  const tag = nameMatch[0];
  j += tag.length;
  const nameEnd = j;
  const attrs = [];
  let gt = -1;
  let selfClose = false;
  while (j < n) {
    const c = src[j];
    if (c === " " || c === "\t" || c === "\n" || c === "\r") { j++; continue; }
    if (c === "/") {
      if (src[j + 1] === ">") { selfClose = true; gt = j + 1; j = gt + 1; break; }
      j++;
      continue;
    }
    if (c === ">") { gt = j; j = gt + 1; break; }
    const m = /^[^\s=/>]+/.exec(src.slice(j, j + 200));
    if (!m) throw new Error("wrap-reveal: bad attribute at " + j + ": " + JSON.stringify(src.slice(j, j + 60)));
    const attrName = m[0];
    j += attrName.length;
    let attrValue = null;
    if (src[j] === "=") {
      j++;
      const q = src[j];
      if (q === '"' || q === "'") {
        const end = src.indexOf(q, j + 1);
        if (end === -1) throw new Error("wrap-reveal: unterminated attribute string at " + j);
        attrValue = src.slice(j + 1, end);
        j = end + 1;
      } else if (q === "{") {
        const end = skipExpression(src, j);
        attrValue = null; // dynamic value - cannot match statically
        j = end;
      } else {
        const bm = /^[^\s>]*/.exec(src.slice(j));
        attrValue = bm[0];
        j += bm[0].length;
      }
    }
    attrs.push({ name: attrName, value: attrValue });
  }
  if (gt === -1) throw new Error("wrap-reveal: unterminated tag at " + i);
  return { tag, start: i, end: j, nameEnd, gt, selfClose, attrs };
}

/** parse a closing tag at src[i] === "<" followed by "/". */
function parseClose(src, i) {
  const m = /^<\/\s*([A-Za-z][\w.-]*)\s*>/.exec(src.slice(i, i + 200));
  if (!m) throw new Error("wrap-reveal: bad closing tag at " + i + ": " + JSON.stringify(src.slice(i, i + 50)));
  return { tag: m[1], start: i, end: i + m[0].length };
}

/** scan the whole fragment; returns paired elements + parent links. */
function scan(src) {
  const stack = [];
  const elements = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === "{") { i = skipExpression(src, i); continue; }
    if (c === "<") {
      const next = src[i + 1];
      if (next === ">") { i += 2; continue; }                 // fragment <>
      if (next === "/") {
        if (src[i + 2] === ">") { i += 3; continue; }         // </>
        const close = parseClose(src, i);
        const top = stack.pop();
        if (!top || top.tag !== close.tag) {
          throw new Error(
            `wrap-reveal: unbalanced </${close.tag}> at ${i}` +
            (top ? ` (open <${top.tag}> on stack)` : " (stack empty)")
          );
        }
        const el = { tag: top.tag, open: top, close, parent: stack[stack.length - 1] || null };
        elements.push(el);
        i = close.end;
        continue;
      }
      if (/[A-Za-z]/.test(next)) {
        const open = parseOpen(src, i);
        i = open.end;
        if (open.selfClose || VOID.has(open.tag)) continue;   // no closing tag
        stack.push(open);
        continue;
      }
      throw new Error("wrap-reveal: unexpected '<' at " + i + ": " + JSON.stringify(src.slice(i, i + 50)));
    }
    i++;
  }
  if (stack.length) {
    throw new Error("wrap-reveal: unclosed tags: " + stack.map((t) => t.tag).join(", "));
  }
  return elements;
}

/* ------------------------------------------------------------------ */
/*  Selection helpers                                                   */
/* ------------------------------------------------------------------ */

function classTokens(el) {
  const a = el.open.attrs.find((x) => x.name === "className");
  if (!a || a.value == null) return null;
  return a.value.trim().split(/\s+/).filter(Boolean);
}

function hasClass(el, cls) {
  const t = classTokens(el);
  return t ? t.includes(cls) : false;
}

function innerText(src, el) {
  return src.slice(el.open.end, el.close.start);
}

function matches(sel, el, src) {
  if (sel.tag && el.tag !== sel.tag) return false;
  if (sel.noClass && el.open.attrs.some((a) => a.name === "className")) return false;
  if (sel.cls) {
    const want = Array.isArray(sel.cls) ? sel.cls : [sel.cls];
    const t = classTokens(el);
    if (!t || !want.every((c) => t.includes(c))) return false;
  }
  if (sel.clsAny) {
    const t = classTokens(el);
    if (!t || !sel.clsAny.some((c) => t.includes(c))) return false;
  }
  if (sel.nonEmpty && innerText(src, el).replace(/\{" "\}/g, "").trim() === "") return false;
  if (sel.notInsideCls) {
    for (let p = el.parent; p; p = p.parent) {
      // parent links point at open tokens of enclosing elements; check via elements list is
      // unnecessary - open tokens carry attrs too
      const a = p.attrs && p.attrs.find((x) => x.name === "className");
      if (a && a.value != null && a.value.trim().split(/\s+/).includes(sel.notInsideCls)) return false;
    }
  }
  return true;
}

function propsFor(w, idx) {
  const parts = [];
  const delay = w.stagger ? staggerDelay(idx, w.stagger.start, w.stagger.step) : w.delay || 0;
  if (delay) parts.push(`delay={${delay}}`);
  if (w.y !== undefined && w.y !== 40) parts.push(`y={${w.y}}`);
  if (w.amount !== undefined && w.amount !== 0.15) parts.push(`amount={${w.amount}}`);
  if (w.duration !== undefined && w.duration !== 0.7) parts.push(`duration={${w.duration}}`);
  if (w.hover) parts.push("hover");
  if (w.entrance === false) parts.push("entrance={false}");
  if (w.to) parts.push(`to="${w.to}"`);
  return parts.length ? " " + parts.join(" ") : "";
}

/* ------------------------------------------------------------------ */
/*  Public entry point                                                  */
/* ------------------------------------------------------------------ */

/**
 * Wrap configured targets of a JSX fragment with <Reveal>.
 * @param {string} src  JSX body fragment (flat, no Reveal usage yet)
 * @param {string} page key of RULES (index | about | publication | getfranchises)
 * @returns {{ src: string, summary: string[] }}
 */
export function wrapReveal(src, page) {
  const rules = RULES[page];
  if (!rules) throw new Error("wrap-reveal: no rules for page '" + page + "'");
  if (/<Reveal[\s>]/.test(src)) throw new Error("wrap-reveal: '" + page + "' already contains <Reveal>");

  const elements = scan(src);
  const edits = []; // {start, end, text} positions on the ORIGINAL string
  const summary = [];
  const groupCounters = new Map();

  rules.forEach((rule, ri) => {
    const groupKey = rule.w.stagger && rule.w.stagger.group ? rule.w.stagger.group : "r" + ri;
    const matched = elements.filter((el) => matches(rule.sel, el, src));
    let shown = 0;
    for (const el of matched) {
      let idx = 0;
      if (rule.w.stagger) {
        idx = groupCounters.get(groupKey) || 0;
        groupCounters.set(groupKey, idx + 1);
      }
      const props = propsFor(rule.w, idx);
      const openSlice = src.slice(el.open.nameEnd, el.open.gt);
      edits.push({ start: el.open.start, end: el.open.end, text: `<Reveal as="${el.tag}"${props}${openSlice}>` });
      edits.push({ start: el.close.start, end: el.close.end, text: "</Reveal>" });
      shown++;
    }
    if (shown) {
      const label =
        (rule.sel.tag || "") +
        (rule.sel.cls ? "." + (Array.isArray(rule.sel.cls) ? rule.sel.cls.join(".") : rule.sel.cls) : "") +
        (rule.sel.clsAny ? "." + rule.sel.clsAny.join("/./") : "") +
        (rule.sel.noClass ? " (bare)" : "");
      summary.push(`${label} x${shown}`);
    }
  });

  if (!edits.length) return { src, summary: ["no targets matched (!)"] };

  edits.sort((a, b) => a.start - b.start);
  for (let k = 1; k < edits.length; k++) {
    if (edits[k].start < edits[k - 1].end) {
      throw new Error("wrap-reveal: overlapping edits at " + edits[k].start);
    }
  }

  let out = "";
  let pos = 0;
  for (const e of edits) {
    out += src.slice(pos, e.start) + e.text;
    pos = e.end;
  }
  out += src.slice(pos);

  const opens = (out.match(/<Reveal[\s>]/g) || []).length;
  const closes = (out.match(/<\/Reveal>/g) || []).length;
  if (opens !== closes) throw new Error(`wrap-reveal: unbalanced Reveal tags (${opens} open / ${closes} close)`);

  return { src: out, summary };
}
