// Renders every SVG in assets/ from content.json, in a light and a dark version.
//   node scripts/build.mjs          all sections (needs the fonts, see README)
//   node scripts/build.mjs ledger   only the ledger, from the glyph cache
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadFonts, writeGlyphCache, loadGlyphCache } from "./lib/text.mjs";
import { THEMES } from "./lib/svg.mjs";
import { sky } from "./lib/sky.mjs";
import { about } from "./lib/about.mjs";
import { achievements } from "./lib/achievements.mjs";
import { labyrinth, tablets } from "./lib/labyrinth.mjs";
import { forge } from "./lib/forge.mjs";
import { ledger, LEDGER_CHARS } from "./lib/ledger.mjs";
import { contact } from "./lib/contact.mjs";
import { readme } from "./lib/readme.mjs";

// Typographic apostrophes in the copy; links stay as written.
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "content.json"), "utf8"), (key, value) =>
  typeof value === "string" && key !== "href" && key !== "link" && key !== "site" ? value.replace(/(\w)'(\w)/g, "$1\u2019$2") : value,
);
const README = path.join(ROOT, "README.md");
const altOf = (svg) =>
  svg.match(/<title>([^<]*)<\/title>/)[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const OUT = path.join(ROOT, "assets");
const only = process.argv[2];

function write(name, svg) {
  const file = path.join(OUT, name);
  const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (before !== svg) fs.writeFileSync(file, svg);
  const kb = (Buffer.byteLength(svg) / 1024).toFixed(1).padStart(7);
  console.log(`${before === svg ? " " : "*"} ${kb} KB  assets/${name}`);
}

/** Draws the ledger, and keeps its alt text in README.md up to date. */
export function renderLedger(cache) {
  const activity = JSON.parse(fs.readFileSync(path.join(ROOT, "data/activity.json"), "utf8"));
  let alt = "";
  for (const [mode, t] of Object.entries(THEMES)) {
    const svg = ledger(t, cache, content, activity);
    write(`ledger-${mode}.svg`, svg);
    alt = altOf(svg);
  }
  if (fs.existsSync(README)) {
    const before = fs.readFileSync(README, "utf8");
    const after = before.replace(/(src="assets\/ledger-light\.svg" alt=")[^"]*"/, `$1${alt.replace(/"/g, "&quot;")}"`);
    if (after !== before) fs.writeFileSync(README, after);
  }
  return alt;
}

fs.mkdirSync(OUT, { recursive: true });

if (only === "ledger") {
  renderLedger(loadGlyphCache());
} else {
  const fonts = await loadFonts();
  // The ledger is set from the cache even here, so a local build and the
  // GitHub Action draw it the same way.
  writeGlyphCache(fonts, LEDGER_CHARS(content));
  const cache = loadGlyphCache();

  const alts = {};
  const keep = new Set();
  for (const [mode, t] of Object.entries(THEMES)) {
    const files = [
      ["sky", sky(t, fonts, content)],
      ["about", about(t, fonts, content)],
      ["achievements", achievements(t, fonts, content)],
      ["projects", labyrinth(t, fonts, content)],
      ...tablets(t, fonts, content),
      ["forge", forge(t, fonts, content)],
      ...contact(t, fonts, content),
    ];
    for (const [name, svg] of files) {
      write(`${name}-${mode}.svg`, svg);
      keep.add(`${name}-${mode}.svg`);
      alts[name] = altOf(svg);
    }
  }
  keep.add("ledger-light.svg").add("ledger-dark.svg");
  alts.ledger = renderLedger(cache);
  fs.writeFileSync(README, readme(content, alts));
  console.log("  README.md");
  // Remove images no longer used (a project or link taken out of content.json).
  for (const f of fs.readdirSync(OUT)) if (!keep.has(f)) fs.unlinkSync(path.join(OUT, f));

  const total = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
  console.log(`  ${(total / 1024).toFixed(1).padStart(7)} KB  in all`);
}
