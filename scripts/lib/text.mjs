// Text set as outlined paths, so the SVGs look the same everywhere and need no
// web fonts. Two sources of glyphs:
//   - the font files themselves (local builds, through opentype.js), and
//   - scripts/glyph-cache.json, the printable ASCII of the text faces, written
//     by the local build.
// Everything but the name in the hero is set from the cache, so the GitHub
// Action can redraw the live images without the fonts or any npm package.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "../..");
const CACHE = path.join(ROOT, "scripts/glyph-cache.json");

// Where the fonts live. The OFL faces (Cinzel and Newsreader) are in fonts/.
// The display face, Ruigslay, may not be redistributed, so it stays in the
// portfolio repository next to this one and is never committed here.
const FONT_DIRS = [
  process.env.FONTS_DIR,
  path.join(ROOT, "fonts"),
  path.resolve(ROOT, "../portfolio-website/public/fonts"),
  path.resolve(ROOT, "../portfolio-website/assets-src/fonts"),
].filter(Boolean);

export const FONT_FILES = {
  display: "ruigslay/Ruigslay.otf", // the name in the hero, nothing else
  caps: "Cinzel-Medium.woff", // titles, labels and figures
  capsBold: "Cinzel-SemiBold.woff", // project names
  serif: "Newsreader-Regular.ttf", // body text
  italic: "Newsreader-Italic.woff", // subtitles
};

/** Faces set from the glyph cache, so the Action can redraw live images. */
export const CACHED_FACES = ["caps", "capsBold", "serif", "italic"];

const num = (v) => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? "0" : String(r);
};

/** Path data for glyph commands in font units (y up), placed at x, y. */
function pathData(cmds, x, y, scale) {
  let d = "";
  for (const c of cmds) {
    const X = (v) => num(x + v * scale);
    const Y = (v) => num(y - v * scale);
    if (c[0] === "M" || c[0] === "L") d += `${c[0]}${X(c[1])} ${Y(c[2])}`;
    else if (c[0] === "Q") d += `Q${X(c[1])} ${Y(c[2])} ${X(c[3])} ${Y(c[4])}`;
    else if (c[0] === "C") d += `C${X(c[1])} ${Y(c[2])} ${X(c[3])} ${Y(c[4])} ${X(c[5])} ${Y(c[6])}`;
    else d += "Z";
  }
  return d;
}

function commandsOf(glyph) {
  // opentype.js gives commands in font units with y up.
  const out = [];
  for (const c of glyph.path.commands) {
    if (c.type === "M" || c.type === "L") out.push([c.type, c.x, c.y]);
    else if (c.type === "Q") out.push(["Q", c.x1, c.y1, c.x, c.y]);
    else if (c.type === "C") out.push(["C", c.x1, c.y1, c.x2, c.y2, c.x, c.y]);
    else out.push(["Z"]);
  }
  return out;
}

/** A face shaped by opentype.js: ligatures and kerning as the browser sets them. */
function fontFace(font) {
  const upm = font.unitsPerEm;
  const shape = (str) => {
    const glyphs = font.stringToGlyphs(str, { features: { liga: true, rlig: true } });
    return glyphs.map((g, i) => ({
      g,
      adv: g.advanceWidth ?? 0,
      kern: i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) : 0,
    }));
  };
  return {
    upm,
    ascender: font.ascender,
    descender: font.descender,
    run(str) {
      return shape(str).map(({ g, adv, kern }) => ({ cmds: commandsOf(g), adv, kern }));
    },
    font,
  };
}

/** A face read back from the glyph cache: per character, with pair kerning. */
function cachedFace(entry) {
  return {
    upm: entry.upm,
    ascender: entry.ascender,
    descender: entry.descender,
    run(str) {
      const chars = [...str];
      return chars.map((ch, i) => {
        const g = entry.glyphs[ch];
        if (!g) throw new Error(`The glyph cache has no "${ch}". Run "node scripts/build.mjs" on a machine with the fonts.`);
        const next = chars[i + 1];
        return { cmds: g.c, adv: g.a, kern: next ? entry.kern[ch + next] ?? 0 : 0 };
      });
    },
  };
}

async function readFont(opentype, file) {
  // OTF, TTF or WOFF; opentype.js reads all three.
  const buf = fs.readFileSync(file);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

function findFont(rel) {
  for (const dir of FONT_DIRS) {
    for (const candidate of [path.join(dir, rel), path.join(dir, path.basename(rel))]) {
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

/** Loads every face from the font files. Throws if any is missing. */
export async function loadFonts() {
  const { default: opentype } = await import("opentype.js");
  const faces = {};
  for (const [key, rel] of Object.entries(FONT_FILES)) {
    const file = findFont(rel);
    if (!file) throw new Error(`Font not found: ${rel}. Set FONTS_DIR to the folder that holds it.`);
    faces[key] = fontFace(await readFont(opentype, file));
  }
  return faces;
}

/** Writes the subset of glyphs the ledger needs, from the real fonts. */
export function writeGlyphCache(faces, charsByFace) {
  const out = {};
  for (const [key, chars] of Object.entries(charsByFace)) {
    const face = faces[key];
    const list = [...new Set([...chars])].sort();
    const entry = { upm: face.upm, ascender: face.ascender, descender: face.descender, glyphs: {}, kern: {} };
    for (const ch of list) {
      const [g] = face.run(ch);
      entry.glyphs[ch] = {
        a: g.adv,
        c: g.cmds.map((c) => c.map((v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v))),
      };
    }
    for (const a of list) {
      for (const b of list) {
        const [first] = face.run(a + b);
        if (first.kern) entry.kern[a + b] = first.kern;
      }
    }
    out[key] = entry;
  }
  fs.writeFileSync(CACHE, JSON.stringify(out) + "\n");
}

export function loadGlyphCache() {
  const data = JSON.parse(fs.readFileSync(CACHE, "utf8"));
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, cachedFace(v)]));
}

/**
 * Sets one line of text as a path.
 * opts: size, x, y (baseline), anchor ("start" | "middle" | "end"),
 *       tracking (em, added after every glyph), upper.
 */
export function measure(face, str, size, tracking = 0) {
  const scale = size / face.upm;
  const run = face.run(str);
  let w = 0;
  run.forEach((g, i) => {
    w += (g.adv + g.kern) * scale;
    if (i < run.length - 1) w += tracking * size;
  });
  return w;
}

export function line(face, str, { size, x = 0, y = 0, anchor = "start", tracking = 0, upper = false }) {
  const text = upper ? str.toUpperCase() : str;
  const scale = size / face.upm;
  const width = measure(face, text, size, tracking);
  let cx = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  let d = "";
  for (const g of face.run(text)) {
    d += pathData(g.cmds, cx, y, scale);
    cx += (g.adv + g.kern) * scale + tracking * size;
  }
  return { d, width };
}

/** Greedy word wrap. Returns the lines. */
export function wrap(face, str, size, maxWidth, tracking = 0) {
  const words = str.split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && measure(face, next, size, tracking) > maxWidth) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** A path element for one line, or several wrapped lines. */
/** Wraps to the fewest lines, then narrows the measure so the lines even out. */
export function balance(face, str, size, maxWidth, tracking = 0) {
  const n = wrap(face, str, size, maxWidth, tracking).length;
  if (n < 2) return [str];
  let lo = maxWidth / n;
  let hi = maxWidth;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (wrap(face, str, size, mid, tracking).length > n) lo = mid;
    else hi = mid;
  }
  return wrap(face, str, size, hi, tracking);
}

export function textPath(face, str, opts) {
  const { fill, opacity, leading, maxWidth } = opts;
  const text = opts.upper ? str.toUpperCase() : str;
  const lines = maxWidth ? (opts.balance ? balance : wrap)(face, text, opts.size, maxWidth, opts.tracking) : [text];
  let d = "";
  lines.forEach((l, i) => {
    d += line(face, l, { ...opts, upper: false, y: opts.y + i * (leading ?? opts.size * 1.3) }).d;
  });
  const op = opacity != null && opacity !== 1 ? ` fill-opacity="${opacity}"` : "";
  return { svg: `<path fill="${fill}"${op} d="${d}"/>`, lines: lines.length, d };
}
