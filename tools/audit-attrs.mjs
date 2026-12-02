import fs from "fs";
const dir = "C:/Users/Noman/Documents/Default Project/salt-npepper-next/tools/parsed";
const BOOL = new Set("allowfullscreen autofocus autoplay checked controls default defer disabled formnovalidate hidden inert ismap itemscope loop multiple muted nomodule novalidate open playsinline readonly required reversed selected".split(" "));
for (const f of ["index", "about", "publication", "getfranchises"]) {
  const c = fs.readFileSync(`${dir}/${f}.html`, "utf8");
  const attrs = [...c.matchAll(/\s([a-zA-Z-]+)=""(?=[\s>])/g)].map((m) => m[1].toLowerCase());
  const bools = attrs.filter((a) => BOOL.has(a));
  const nonBool = [...new Set(attrs.filter((a) => !BOOL.has(a)))];
  console.log(f, "| boolean-empty:", bools.length ? bools.join(",") : "none", "| other-empty:", nonBool.join(",") || "none");
  const styles = [...c.matchAll(/style="([^"]*)"/g)].map((m) => m[1]);
  const tricky = styles.filter((s) => /url\(|--|!important|;.*;.*;/.test(s));
  if (tricky.length) console.log("   tricky styles:", JSON.stringify([...new Set(tricky)]));
}
