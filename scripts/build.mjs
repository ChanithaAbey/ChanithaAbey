// Draws every SVG in assets/ from content.json and data/activity.json, in
// Day and Night, wide and narrow, then writes README.md.
//   node scripts/build.mjs        everything (needs the fonts, see BUILDING.md)
//   node scripts/build.mjs live   only the live images: the stat row, the
//                                 project cards and the activity ledger, set
//                                 from the glyph cache (no fonts, no npm)
import fs from "node:fs";
import path from "node:path";
import { ROOT, CACHED_FACES, loadFonts, writeGlyphCache, loadGlyphCache } from "./lib/text.mjs";
import { THEMES } from "./lib/svg.mjs";
import { stats, statsAlt } from "./lib/stats.mjs";
import { card, cardAlt, cardHeight } from "./lib/work.mjs";
import { ledger, ledgerAlt } from "./lib/ledger.mjs";
import { readme, setAlt, projectButtons } from "./lib/readme.mjs";

// Typographic apostrophes in the copy; links and keys stay as written.
const RAW = new Set(["href", "site", "repo", "email", "slug", "mark", "kind", "key", "login", "linkText"]);
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "content.json"), "utf8"), (key, value) =>
  typeof value === "string" && !RAW.has(key) ? value.replace(/(\w)'(\w)/g, "$1’$2") : value,
);
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/activity.json"), "utf8"));
const README = path.join(ROOT, "README.md");
const OUT = path.join(ROOT, "assets");
const only = process.argv[2];

// Section numerals, in reading order.
const N = { about: 1, work: 2, stack: 3, building: 4, activity: 5 };
const SIZES = [
  ["", false],
  ["-narrow", true],
];

const written = new Set();
function write(name, svg) {
  const file = path.join(OUT, name);
  const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (before !== svg) fs.writeFileSync(file, svg);
  written.add(name);
  const kb = Buffer.byteLength(svg) / 1024;
  if (kb > 1000) throw new Error(`${name} is ${kb.toFixed(0)} KB, over the 1 MB limit.`);
  if (before !== svg || !only) console.log(`${before === svg ? " " : "*"} ${kb.toFixed(1).padStart(7)} KB  assets/${name}`);
}

/** Every image in both themes and, unless `one`, both widths. */
function each(name, draw, { one = false } = {}) {
  for (const [mode, t] of Object.entries(THEMES)) {
    for (const [suffix, narrow] of one ? [["", false]] : SIZES) write(`${name}-${mode}${suffix}.svg`, draw(t, narrow));
  }
}

/** The live images. The glyph cache is enough for them. */
function renderLive(f) {
  each("stats", (t, narrow) => stats(t, f, content, data, { narrow }));
  const heights = { false: cardHeight(f, content, { narrow: false }), true: cardHeight(f, content, { narrow: true }) };
  for (const item of content.work.items) each(`card-${item.slug}`, (t, narrow) => card(t, f, item, data, { narrow, height: heights[narrow] }));
  each("activity", (t, narrow) => ledger(t, f, content, data, { narrow, numeral: N.activity }));
}

fs.mkdirSync(OUT, { recursive: true });

if (only === "live") {
  renderLive(loadGlyphCache());
  if (fs.existsSync(README)) {
    let md = fs.readFileSync(README, "utf8");
    md = setAlt(md, "stats", statsAlt(content, data));
    md = setAlt(md, "activity", ledgerAlt(data));
    for (const item of content.work.items) md = setAlt(md, `card-${item.slug}`, cardAlt(item, data));
    fs.writeFileSync(README, md);
  }
} else {
  // Modules that need npm packages (Simple Icons) load only here.
  const { hero, heroAlt } = await import("./lib/hero.mjs");
  const { linkButton, projectButton, buttonAlt } = await import("./lib/buttons.mjs");
  const { about, aboutAlt } = await import("./lib/about.mjs");
  const { workHead } = await import("./lib/work.mjs");
  const { stack, stackAlt } = await import("./lib/stack.mjs");
  const { building, buildingHead, buildingAlt } = await import("./lib/building.mjs");
  const { footer } = await import("./lib/footer.mjs");

  const fonts = await loadFonts();
  // Everything but the name is set from the cache, so a local build and the
  // Action set the live images the same way.
  const chars = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "’·";
  writeGlyphCache(fonts, Object.fromEntries(CACHED_FACES.map((k) => [k, chars])));
  const f = { ...loadGlyphCache(), display: fonts.display };

  each("hero", (t, narrow) => hero(t, f, content, { narrow }));
  for (const l of content.links) each(`link-${l.kind}`, (t) => linkButton(t, f, l), { one: true });
  each("about", (t, narrow) => about(t, f, content, { narrow, numeral: N.about }));
  each("work-head", (t, narrow) => workHead(t, f, content, { narrow, numeral: N.work }));
  for (const item of content.work.items) {
    for (const b of projectButtons(item)) each(b.name, (t, narrow) => projectButton(t, f, item, b.link, { narrow, span: b.span }));
  }
  each("stack", (t, narrow) => stack(t, f, content, { narrow, numeral: N.stack }));
  each("building-head", (t, narrow) => buildingHead(t, f, content, { narrow, numeral: N.building }));
  each("building", (t, narrow) => building(t, f, content, { narrow }));
  each("footer", (t, narrow) => footer(t, f, content, { narrow }));
  renderLive(f);

  const altOf = (name) => {
    const svg = fs.readFileSync(path.join(OUT, `${name}-light.svg`), "utf8");
    return svg.match(/<title>([^<]*)<\/title>/)[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  };
  const alts = {
    hero: heroAlt(content),
    stats: statsAlt(content, data),
    about: aboutAlt(content),
    workHead: altOf("work-head"),
    cards: Object.fromEntries(content.work.items.map((it) => [it.slug, cardAlt(it, data)])),
    buttons: Object.fromEntries(content.work.items.flatMap((it) => projectButtons(it).map((b) => [b.name, buttonAlt(it, b.link)]))),
    stack: stackAlt(content),
    buildingHead: altOf("building-head"),
    building: buildingAlt(content),
    activity: ledgerAlt(data),
    footer: altOf("footer"),
  };
  fs.writeFileSync(README, readme(content, alts));
  console.log("  README.md");

  // Remove images no longer drawn (a project or link taken out of content.json).
  for (const file of fs.readdirSync(OUT)) if (!written.has(file)) fs.unlinkSync(path.join(OUT, file));
  const total = fs.readdirSync(OUT).reduce((s, file) => s + fs.statSync(path.join(OUT, file)).size, 0);
  console.log(`  ${fs.readdirSync(OUT).length} files, ${(total / 1024).toFixed(1)} KB in all`);
}
