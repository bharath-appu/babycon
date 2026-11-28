import fs from "node:fs";
import path from "node:path";

const BASE = "https://babycon-six.vercel.app";
const products = JSON.parse(fs.readFileSync("prisma/data/products.json", "utf8"));
const root = path.resolve("public");

const urls = new Set();
for (const p of products) {
  for (const img of p.images ?? []) {
    if (typeof img === "string" && img.startsWith("/")) urls.add(img);
  }
}

const list = [...urls];
console.log(`Downloading ${list.length} product images...`);

let ok = 0;
let skipped = 0;
let failed = [];

async function downloadOne(img, attempt = 1) {
  const dest = path.join(root, img);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
    skipped++;
    return;
  }
  try {
    const res = await fetch(BASE + img, { signal: AbortSignal.timeout(45000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error(`too small (${buf.length} bytes)`);
    fs.writeFileSync(dest, buf);
    ok++;
  } catch (err) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 1000 * attempt));
      return downloadOne(img, attempt + 1);
    }
    failed.push({ img, error: err.message });
  }
}

const queue = [...list];
async function worker() {
  while (queue.length) {
    const img = queue.shift();
    await downloadOne(img);
    if ((ok + skipped + failed.length) % 25 === 0) {
      console.log(`  ${ok + skipped + failed.length}/${list.length}`);
    }
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

console.log(`\nDone. downloaded=${ok} existing=${skipped} failed=${failed.length}`);
if (failed.length) {
  console.log(JSON.stringify(failed, null, 2));
  process.exitCode = 1;
}
