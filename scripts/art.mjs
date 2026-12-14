// Recompresses the statue cutouts from the portfolio site into art/.
// Run once after the site's art changes: node scripts/art.mjs
// The cutouts are public-domain or CC0 works (credits in README.md).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ROOT } from "./lib/text.mjs";

const SRC = process.env.ART_DIR ?? path.resolve(ROOT, "../portfolio-website/public/images/art");
const OUT = path.join(ROOT, "art");

// key: height in pixels. Enough for a 2x screen at the size each is drawn.
const PICKS = { column: 900, "athena-scan": 1000, nike: 760, vulcan: 980, hermes: 640, "cloud-b": 420 };

fs.mkdirSync(OUT, { recursive: true });
for (const [key, height] of Object.entries(PICKS)) {
  for (const mode of ["day", "night"]) {
    const src = path.join(SRC, `${key}-${mode}-2x.webp`);
    const out = path.join(OUT, `${key}-${mode}.webp`);
    await sharp(src)
      .resize({ height, withoutEnlargement: true })
      .webp({ quality: 68, alphaQuality: 70, effort: 6, smartSubsample: true })
      .toFile(out);
    const m = await sharp(out).metadata();
    console.log(`${key}-${mode}`.padEnd(20), `${m.width}x${m.height}`, `${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
  }
}
