/**
 * verify-menu-images.mjs
 * ----------------------
 * Text-based verification of every menu photo (the visual channel was
 * unreliable):
 *   1. pin each downloaded file to its exact source URL by reproducing
 *      the download request and comparing hashes against the harvested
 *      candidates (tools/unsplash-candidates.json);
 *   2. fetch that source with ?fm=json - Unsplash's CDN returns the
 *      photo's IPTC/TIFF ImageDescription;
 *   3. print "<file> | <description>" so each subject can be checked
 *      against the dish it belongs to.
 *
 * usage: node tools/verify-menu-images.mjs
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imgDir = path.join(root, "public", "images", "menu");
const candidates = JSON.parse(
  fs.readFileSync(path.join(root, "tools", "unsplash-candidates.json"), "utf8")
);

const PARAMS = "?w=900&q=75&fm=jpg&fit=crop";
const md5 = (buf) => crypto.createHash("md5").update(buf).digest("hex");

const fetchBuf = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

const files = fs.readdirSync(imgDir).filter((f) => f.endsWith(".jpg")).sort();

for (const file of files) {
  const slug = file.replace(/\.jpg$/, "");
  const disk = fs.readFileSync(path.join(imgDir, file));
  const diskHash = md5(disk);
  const cands = candidates[slug] || [];

  // 1. pin source URL
  let source = null;
  for (const u of cands) {
    try {
      if (md5(await fetchBuf(u + PARAMS)) === diskHash) {
        source = u;
        break;
      }
    } catch { /* try next */ }
  }

  if (!source) {
    console.log(`${file} | NO SOURCE MATCH (candidates=${cands.length})`);
    continue;
  }

  // 2. read photo description
  try {
    const meta = JSON.parse((await fetchBuf(source + "?fm=json")).toString("utf8"));
    const desc =
      meta?.TIFF?.ImageDescription ||
      meta?.TIFF?.XPTitle ||
      meta?.XMP?.Description ||
      meta?.IPTC?.Caption ||
      meta?.Exif?.UserComment ||
      "";
    const clean = String(desc).replace(/\s+/g, " ").trim() || "(no description)";
    console.log(`${file} | ${clean}`);
  } catch (err) {
    console.log(`${file} | META FAILED: ${err.message} (${source})`);
  }
}
