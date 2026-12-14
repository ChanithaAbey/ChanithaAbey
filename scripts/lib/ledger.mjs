// Activity: the last year of contributions as a Greek key, one key per week,
// inlaid in cobalt by how much happened that week, with three figures. Live:
// the Action redraws it every day, from the glyph cache.
import { W, NW, INSET, doc, frame, fmt, r1 } from "./svg.mjs";
import { line } from "./text.mjs";
import { keyPeriod } from "./engravings.mjs";
import { sectionHead } from "./head.mjs";

const PER_ROW = 14;

function levels(weeks) {
  const nz = weeks.filter((w) => w > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 0;
  const cut = [q(0.25), q(0.5), q(0.75)];
  return (w) => (w === 0 ? 0 : w <= cut[0] ? 1 : w <= cut[1] ? 2 : w <= cut[2] ? 3 : 4);
}

export function ledger(t, f, content, data, { narrow, numeral }) {
  const c = content.activity;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const dark = t.mode === "dark";
  const fills = dark ? ["#15171f", "#1d2a66", "#2b42a0", "#4d67d0", "#a9b9f0"] : ["#e3e8f6", "#c3cff0", "#8c9ee6", "#3752be", "#1f2f7a"];
  const level = levels(data.weeks);
  const head = sectionHead(t, f, { numeral, title: c.title, subtitle: c.subtitle }, { narrow });

  const TILE = narrow ? 24 : 34;
  const gap = narrow ? 18 : 24;
  const rows = Math.ceil(data.weeks.length / PER_ROW);
  const bandW = PER_ROW * TILE;
  const top = head.h + (narrow ? 10 : 14);
  const x0 = narrow ? (w - bandW) / 2 : ins + 44;
  const y0 = top + (narrow ? 28 : 40);
  const u = TILE / 10;

  let tiles = "";
  let keys = "";
  let turns = "";
  for (let r = 0; r < rows; r++) {
    const weeks = data.weeks.slice(r * PER_ROW, (r + 1) * PER_ROW);
    const y = y0 + r * (TILE + gap);
    const ltr = r % 2 === 0;
    weeks.forEach((wk, i) => {
      const pos = ltr ? i : PER_ROW - 1 - i;
      tiles += `<rect x="${r1(x0 + pos * TILE)}" y="${r1(y)}" width="${TILE}" height="${TILE}" fill="${fills[level(wk)]}"/>`;
    });
    // The key runs along the row; odd rows read right to left, like boustrophedon.
    const a = ltr ? x0 : x0 + (PER_ROW - weeks.length) * TILE;
    const b = ltr ? x0 + weeks.length * TILE : x0 + PER_ROW * TILE;
    let d = "";
    for (let i = 0; i < weeks.length; i++) d += keyPeriod(a + i * TILE, y, u);
    keys += ltr ? `<path d="${d}"/>` : `<path d="${d}" transform="translate(${r1(a + b)} 0) scale(-1 1)"/>`;
    if (r < rows - 1) {
      const yy = y + TILE / 2;
      const rr = (TILE + gap) / 2;
      turns += ltr ? `M${r1(b)} ${r1(yy)}a${rr} ${rr} 0 0 1 0 ${2 * rr}` : `M${r1(a)} ${r1(yy)}a${rr} ${rr} 0 0 0 0 ${2 * rr}`;
    }
  }
  const bandBottom = y0 + rows * TILE + (rows - 1) * gap;
  const capY = bandBottom + (narrow ? 30 : 38);
  const cap = line(f.italic, c.caption, { size: narrow ? 13.5 : 15.5, x: x0, y: capY });
  let scale = "";
  const sq = narrow ? 10 : 13;
  const sx = x0 + bandW - fills.length * (sq + 5) + 5;
  fills.forEach((fl, i) => (scale += `<rect x="${r1(sx + i * (sq + 5))}" y="${r1(capY - sq + 1)}" width="${sq}" height="${sq}" fill="${fl}" stroke="${t.rule}" stroke-width=".4" stroke-opacity=".5"/>`));

  const figures = [data.total, data.streak, data.publicRepos];
  let nums = "";
  let labels = "";
  let extra = "";
  let h;
  if (!narrow) {
    const fx = 668;
    figures.forEach((n, i) => {
      const y = y0 + 44 + i * 92;
      nums += line(f.caps, fmt(n), { size: 44, x: fx, y }).d;
      c.figures[i].forEach((l, k) => (labels += line(f.caps, l, { size: 10.8, x: fx + 2, y: y + 22 + k * 14.5, tracking: 0.13 }).d));
    });
    extra += `<path d="M${fx - 34} ${y0 - 4}V${y0 + 3 * 92 - 22}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".6"/>`;
    h = Math.max(capY + 34, y0 + 3 * 92 + 8) + 2;
  } else {
    const fy = capY + 52;
    extra += `<path d="M${r1(ins + 20)} ${capY + 18}H${r1(w - ins - 20)}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".6"/>`;
    figures.forEach((n, i) => {
      const fx = ins + ((w - 2 * ins) * (i + 0.5)) / 3;
      nums += line(f.caps, fmt(n), { size: 28, x: fx, y: fy, anchor: "middle" }).d;
      c.figures[i].forEach((l, k) => (labels += line(f.caps, l, { size: 9.6, x: fx, y: fy + 19 + k * 13, anchor: "middle", tracking: 0.1 }).d));
    });
    h = fy + 58;
  }
  const panel = { x: ins, y: top, w: w - 2 * ins, h: h - top - 2 };

  const body =
    head.svg +
    frame(t, { ...panel, block: narrow ? 10 : 13 }) +
    tiles +
    `<g fill="none" stroke="${t.panel}" stroke-width="${r1(u * 1.05)}" stroke-linecap="square">${keys}</g>` +
    `<path d="${turns}" fill="none" stroke="${t.rule}" stroke-opacity=".55" stroke-width="1.2"/>` +
    `<path fill="${t.meta}" d="${cap.d}"/>` +
    scale +
    extra +
    `<path fill="${t.ink}" d="${nums}"/>` +
    `<path fill="${t.meta}" d="${labels}"/>`;

  return doc({ w, h, t, title: ledgerAlt(data), defs: head.defs, body, panels: [panel] });
}

export function ledgerAlt(data) {
  return `Activity: a Greek key band with one key for each of the last ${data.weeks.length} weeks, darker where there were more contributions. ${fmt(data.total)} contributions in the last year, a current streak of ${data.streak} days, and ${data.publicRepos} public repositories.`;
}
