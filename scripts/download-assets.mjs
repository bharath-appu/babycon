import fs from "node:fs";
import path from "node:path";

const BASE = "https://babycon-six.vercel.app";
const pages = ["/", "/shop", "/pages/about", "/collections/new-born-essentials", "/collections/baby-girl", "/collections/baby-boy", "/collections/newborn-comfort-combo-set", "/collections/size-0-6m", "/collections/size-6-12m", "/collections/accessories", "/collections/special-offers"];

const found = new Set();
for (const page of pages) {
  const html = await (await fetch(BASE + page)).text();
  for (const m of html.matchAll(/\/images\/[A-Za-z0-9_@%+.,~\/-]+?\.(?:jpg|jpeg|png|webp)/g)) {
    found.add(m[0]);
  }
  for (const m of html.matchAll(/\/_next\/image\?url=([^&"\\]+)/g)) {
    try {
      const u = decodeURIComponent(m[1]);
      if (u.startsWith("/images/")) found.add(u);
    } catch {}
  }
}

const productPrefix = "/images/products/";
const assets = [...found].filter((u) => !u.startsWith(productPrefix));
console.log(`Found ${assets.length} non-product images`);
fs.writeFileSync("demo-assets.json", JSON.stringify(assets, null, 2));

const root = path.resolve("public");
let ok = 0;
let failed = [];
for (const img of assets) {
  const dest = path.join(root, img);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) continue;
  try {
    const res = await fetch(BASE + img, { signal: AbortSignal.timeout(45000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error(`too small`);
    fs.writeFileSync(dest, buf);
    ok++;
  } catch (e) {
    failed.push({ img, error: e.message });
  }
}
console.log(`downloaded=${ok} failed=${failed.length}`);
if (failed.length) console.log(JSON.stringify(failed, null, 2));
