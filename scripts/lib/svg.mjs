// Shared pieces: colours from chanitha.com, the document shell, grain, art.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./text.mjs";

export const W = 900;

// Tokens from the site's globals.css. Day is blue on white, Night blue on black.
export const THEMES = {
  light: {
    mode: "light",
    art: "day",
    bg: "#f6f5f1", // marble
    paper: "#ffffff",
    vein: "#e9e7e1",
    hairline: "#dad8d1",
    text: "#0b0c10",
    soft: "#2a2c33",
    meta: "#62656e",
    display: "#3752be",
    line: "#3752be",
    thread: "#15a4e0",
    floor: "#eceff8",
    forge: "#3752be",
    plate: "#2b42a0",
    finale: "#3752be",
  },
  dark: {
    mode: "dark",
    art: "night",
    bg: "#0b0c10", // obsidian
    paper: "#14161c",
    vein: "#1d2029",
    hairline: "#2a2d36",
    text: "#ffffff",
    soft: "#d9dce4",
    meta: "#b4b8c4",
    display: "#ffffff",
    line: "#8c9ee6",
    thread: "#15a4e0",
    floor: "#0f1220",
    forge: "#111a45",
    plate: "#1b2766",
    finale: "#3752be",
  },
};

export const COBALT = { cobalt: "#3752be", deep: "#2b42a0", light: "#8c9ee6", pale: "#c9d8ff", wash: "#eceff8", onBlue: "#dfe6ff", abyss: "#0d1330" };

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Static film grain, the site's grain.webp redone as a filter. Each document
 * gets the same seed, so the grain is equally dense in every section.
 */
export function grain(w, h, opacity) {
  return {
    defs: `<filter id="grain" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`,
    body: `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}" style="mix-blend-mode:soft-light"/>`,
  };
}

/** The whole SVG document. */
export function doc({ w = W, h, title, defs = "", style = "", body, grainOpacity = 0.32 }) {
  const g = grain(w, h, grainOpacity);
  const r = (v) => Math.round(v * 100) / 100;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${r(w)}" height="${h}" viewBox="0 0 ${r(w)} ${h}" role="img">` +
    `<title>${esc(title)}</title>` +
    (style ? `<style>${style}</style>` : "") +
    `<defs>${g.defs}${defs}</defs>` +
    body +
    g.body +
    `</svg>\n`
  );
}

const artCache = new Map();
/** A cutout from art/ as a data URI, with its pixel size. */
export function art(name) {
  if (!artCache.has(name)) {
    const file = path.join(ROOT, "art", `${name}.webp`);
    const buf = fs.readFileSync(file);
    // WebP VP8X header holds the canvas size (24-bit, minus one).
    const w = 1 + buf.readUIntLE(24, 3);
    const h = 1 + buf.readUIntLE(27, 3);
    artCache.set(name, { uri: `data:image/webp;base64,${buf.toString("base64")}`, w, h });
  }
  return artCache.get(name);
}

/** Places a cutout by its height (or width), anchored at its bottom centre. */
export function image(name, { cx, bottom, height, width, id, opacity, extra = "" }) {
  const a = art(name);
  const h = height ?? (width * a.h) / a.w;
  const w = (h * a.w) / a.h;
  const x = cx - w / 2;
  const y = bottom - h;
  const r = (v) => Math.round(v * 10) / 10;
  const op = opacity != null ? ` opacity="${opacity}"` : "";
  return {
    svg: `<image${id ? ` id="${id}"` : ""} href="${a.uri}" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" preserveAspectRatio="none"${op}${extra}/>`,
    x,
    y,
    w,
    h,
  };
}

/** A small arrow pointing up and right, as on the site's links. */
export function arrow(x, y, s, stroke, width = 1.6) {
  return `<path d="M${x} ${y + s}L${x + s} ${y}M${x + s * 0.3} ${y}H${x + s}V${y + s * 0.7}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="square"/>`;
}
