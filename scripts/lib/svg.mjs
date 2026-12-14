// Shared pieces: the two themes, the document shell, the grain, framed panels
// and section headings.
//
// Every image is drawn twice per theme: wide (W units across, for desktop) and
// narrow (NW units, for phones). README.md picks one with <picture> media
// queries. Content sits INSET units in from the left and right edges, so
// images placed side by side leave a gutter of 2 * INSET between them.
import { line, textPath, measure } from "./text.mjs";

export const W = 900;
export const NW = 400;
export const INSET = { wide: 5, narrow: 3 };

export const THEMES = {
  light: {
    mode: "light",
    panel: "#f5f7fd", // very pale blue
    well: "#ffffff",
    rule: "#3752be", // cobalt
    art: "#3752be",
    ink: "#0b0c10",
    soft: "#2b303c",
    meta: "#565d70",
    hero: "#111836", // the hero is a dark card in both themes
    heroRule: "#8fa3f0",
    heroInk: "#ffffff",
    heroSoft: "#d3dcff",
    heroMeta: "#9eabdc",
    grain: 0.28,
  },
  dark: {
    mode: "dark",
    panel: "#0a0b0f", // near-black
    well: "#06070a",
    rule: "#4a64d4",
    art: "#7189ea",
    ink: "#eef0f6", // off-white
    soft: "#cdd2df",
    meta: "#9aa1b4",
    hero: "#07080b",
    heroRule: "#4a64d4",
    heroInk: "#ffffff",
    heroSoft: "#c7d1f7",
    heroMeta: "#8f9bc8",
    grain: 0.2,
  },
};

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const r1 = (v) => Math.round(v * 10) / 10;
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** 7906 -> 7.9k, for the small facts on the cards. */
export const short = (n) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));

/**
 * The whole SVG document. `panels` are the rectangles the grain is laid over
 * ({x, y, w, h, rx}); outside them the image is transparent, so the page shows.
 */
export function doc({ w, h, title, defs = "", body, panels = [], t }) {
  const clip = panels.map((p) => `<rect x="${r1(p.x)}" y="${r1(p.y)}" width="${r1(p.w)}" height="${r1(p.h)}" rx="${p.rx ?? 0}"/>`).join("");
  const grain = panels.length
    ? `<filter id="grain" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><clipPath id="panels">${clip}</clipPath>`
    : "";
  const grainBody = panels.length
    ? `<g clip-path="url(#panels)"><rect width="${r1(w)}" height="${r1(h)}" filter="url(#grain)" opacity="${t.grain}" style="mix-blend-mode:soft-light"/></g>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${r1(w)}" height="${r1(h)}" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img">` +
    `<title>${esc(title)}</title>` +
    `<defs>${grain}${defs}</defs>` +
    body +
    grainBody +
    `</svg>\n`
  );
}

/**
 * A panel framed in two thin rules, with a small square block and a rosette
 * at each corner of the inner rule, as on a classical door case.
 */
export function frame(t, { x, y, w, h, fill = t.panel, rule = t.rule, block = 13, gap = 5, rx = 0 }) {
  const o = 0.5;
  const ix = x + gap;
  const iy = y + gap;
  const iw = w - 2 * gap;
  const ih = h - 2 * gap;
  const b = block;
  // Inner rule, broken by the corner blocks.
  const inner =
    `M${r1(ix + b)} ${r1(iy)}H${r1(ix + iw - b)}` +
    `M${r1(ix + b)} ${r1(iy + ih)}H${r1(ix + iw - b)}` +
    `M${r1(ix)} ${r1(iy + b)}V${r1(iy + ih - b)}` +
    `M${r1(ix + iw)} ${r1(iy + b)}V${r1(iy + ih - b)}`;
  const corners = [
    [ix, iy],
    [ix + iw - b, iy],
    [ix, iy + ih - b],
    [ix + iw - b, iy + ih - b],
  ];
  const blocks = corners.map(([cx, cy]) => `M${r1(cx)} ${r1(cy)}h${b}v${b}h-${b}z`).join("");
  const rosettes = corners.map(([cx, cy]) => `<circle cx="${r1(cx + b / 2)}" cy="${r1(cy + b / 2)}" r="${r1(b * 0.2)}"/>`).join("");
  return (
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${fill}"/>` +
    `<rect x="${r1(x + o)}" y="${r1(y + o)}" width="${r1(w - 1)}" height="${r1(h - 1)}" rx="${rx}" fill="none" stroke="${rule}" stroke-width="1.1"/>` +
    `<path d="${inner}${blocks}" fill="none" stroke="${rule}" stroke-width=".7" stroke-opacity=".85"/>` +
    `<g fill="${rule}" fill-opacity=".9">${rosettes}</g>`
  );
}

/** Two rules a few units apart, with a small lozenge in the middle. */
export function doubleRule(t, x1, x2, y, { lozenge = true, color = t.rule } = {}) {
  const mid = (x1 + x2) / 2;
  const s = 4;
  const gapAt = lozenge ? `M${r1(x1)} ${r1(y)}H${r1(mid - 10)}M${r1(mid + 10)} ${r1(y)}H${r1(x2)}` : `M${r1(x1)} ${r1(y)}H${r1(x2)}`;
  const gapAt2 = lozenge ? `M${r1(x1)} ${r1(y + 3)}H${r1(mid - 10)}M${r1(mid + 10)} ${r1(y + 3)}H${r1(x2)}` : `M${r1(x1)} ${r1(y + 3)}H${r1(x2)}`;
  return (
    `<path d="${gapAt}" stroke="${color}" stroke-width="1"/>` +
    `<path d="${gapAt2}" stroke="${color}" stroke-width=".6" stroke-opacity=".8"/>` +
    (lozenge ? `<path d="M${r1(mid)} ${r1(y + 1.5 - s)}l${s} ${s}l-${s} ${s}l-${s}-${s}z" fill="${color}"/>` : "")
  );
}

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
export const roman = (n) => ROMAN[n];

/**
 * A section heading: a roman numeral, the title in small capitals and an
 * italic subtitle under it. Returns the svg and the y of its last baseline.
 */
export function heading(t, f, { x, y, numeral, title, subtitle, narrow, maxWidth }) {
  const s = narrow ? { num: 11, title: 24, sub: 15.5, g1: 29, g2: 24 } : { num: 12.5, title: 30, sub: 18, g1: 37, g2: 29 };
  const num = line(f.caps, roman(numeral), { size: s.num, x, y, tracking: 0.25 });
  const ruleX = x + num.width + 10;
  const ttl = line(f.caps, title, { size: s.title, x: x - 1, y: y + s.g1, tracking: 0.04 });
  const sub = textPath(f.italic, subtitle, { size: s.sub, x, y: y + s.g1 + s.g2, fill: t.meta, maxWidth, leading: s.sub * 1.3 });
  return {
    svg:
      `<path fill="${t.art}" d="${num.d}"/>` +
      `<path d="M${r1(ruleX)} ${r1(y - s.num * 0.36)}h${narrow ? 22 : 30}" stroke="${t.art}" stroke-width=".9"/>` +
      `<path fill="${t.ink}" d="${ttl.d}"/>` +
      sub.svg,
    bottom: y + s.g1 + s.g2 + (sub.lines - 1) * s.sub * 1.3,
  };
}

/** Small capitals: a label in Cinzel, letterspaced. */
export function caps(f, str, { size, x, y, anchor = "start", tracking = 0.16, fill, bold = false }) {
  const l = line(bold ? f.capsBold : f.caps, str, { size, x, y, anchor, tracking });
  return { svg: `<path fill="${fill}" d="${l.d}"/>`, width: l.width };
}

/** Lays words out in centred rows, with a small lozenge between neighbours. */
export function flowNames(face, items, { cx, y, maxWidth, size, leading, fill, sepColor }) {
  const gap = size * 1.15;
  const rows = [[]];
  let w = 0;
  for (const name of items) {
    const nw = measure(face, name, size);
    const cur = rows[rows.length - 1];
    if (cur.length && w + gap + nw > maxWidth) {
      rows.push([name]);
      w = nw;
    } else {
      cur.push(name);
      w += (cur.length > 1 ? gap : 0) + nw;
    }
  }
  let d = "";
  let seps = "";
  rows.forEach((row, i) => {
    const widths = row.map((n) => measure(face, n, size));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let x = cx - total / 2;
    const yy = y + i * leading;
    row.forEach((n, j) => {
      if (j > 0) {
        const sx = x + gap / 2;
        const sy = yy - size * 0.32;
        const s = size * 0.13;
        seps += `M${r1(sx)} ${r1(sy - s)}l${r1(s)} ${r1(s)}l-${r1(s)} ${r1(s)}l-${r1(s)}-${r1(s)}z`;
        x += gap;
      }
      d += line(face, n, { size, x, y: yy }).d;
      x += widths[j];
    });
  });
  return { svg: `<path fill="${fill}" d="${d}"/><path fill="${sepColor}" d="${seps}"/>`, rows: rows.length };
}
