// 6. The ledger: the last year of contributions as a Greek key, one key per
// week, inlaid in cobalt by how much happened that week. Three figures beside.
// Set from the glyph cache only, so the GitHub Action can redraw it.
import { W, doc } from "./svg.mjs";
import { line } from "./text.mjs";

const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

/** Characters the cache must hold, by face. */
export const LEDGER_CHARS = () => ({ display: ASCII, sans: ASCII, sansMedium: ASCII });

const PER_ROW = 14;
const TILE = 36;

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** One period of the key, in tile units (10 x 10), as in the site's meander.ts. */
function keyPath(x, y, u) {
  const s = (v) => +(v * u).toFixed(2);
  return `M${x} ${y + s(9)}V${y + s(1)}H${x + s(8)}V${y + s(7)}H${x + s(4)}V${y + s(5)}H${x + s(6)}V${y + s(3)}H${x + s(2)}V${y + s(9)}H${x + s(10)}`;
}

function levels(weeks) {
  const nz = weeks.filter((w) => w > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 0;
  const cut = [q(0.25), q(0.5), q(0.75)];
  return (w) => (w === 0 ? 0 : w <= cut[0] ? 1 : w <= cut[1] ? 2 : w <= cut[2] ? 3 : 4);
}

export function ledger(t, faces, content, activity) {
  const dark = t.mode === "dark";
  const c = content.ledger;
  const fills = dark
    ? ["#191c25", "#1d2a66", "#2b42a0", "#4d67d0", "#a9b9f0"]
    : ["#e9e7e1", "#c9d4f0", "#8c9ee6", "#3752be", "#1f2f7a"];
  const level = levels(activity.weeks);

  const x0 = 46;
  const top = 64;
  const gap = 26;
  const u = TILE / 10;
  const rows = Math.ceil(activity.weeks.length / PER_ROW);

  let tiles = "";
  let keys = "";
  let turns = "";
  for (let r = 0; r < rows; r++) {
    const weeks = activity.weeks.slice(r * PER_ROW, (r + 1) * PER_ROW);
    const y = top + r * (TILE + gap);
    const ltr = r % 2 === 0;
    weeks.forEach((w, i) => {
      const pos = ltr ? i : PER_ROW - 1 - i;
      tiles += `<rect x="${x0 + pos * TILE}" y="${y}" width="${TILE}" height="${TILE}" fill="${fills[level(w)]}"/>`;
    });
    // The key runs across the row; odd rows are read right to left.
    const a = ltr ? x0 : x0 + (PER_ROW - weeks.length) * TILE;
    const b = ltr ? x0 + weeks.length * TILE : x0 + PER_ROW * TILE;
    let d = "";
    for (let i = 0; i < weeks.length; i++) d += keyPath(a + i * TILE, y, u);
    keys += ltr ? `<path d="${d}"/>` : `<path d="${d}" transform="translate(${a + b} 0) scale(-1 1)"/>`;
    // A turn joins each row to the next, like a line of boustrophedon.
    if (r < rows - 1) {
      const yy = y + TILE / 2;
      const rr = (TILE + gap) / 2;
      turns += ltr
        ? `M${b} ${yy}a${rr} ${rr} 0 0 1 0 ${2 * rr}`
        : `M${a} ${yy}a${rr} ${rr} 0 0 0 0 ${2 * rr}`;
    }
  }
  const bandBottom = top + rows * TILE + (rows - 1) * gap;

  // Caption and scale under the band.
  const capY = bandBottom + 40;
  const cap = line(faces.sans, c.caption, { size: 15, x: x0, y: capY });
  let scale = "";
  const sx = x0 + PER_ROW * TILE - fills.length * 18;
  fills.forEach((f, i) => {
    scale += `<rect x="${sx + i * 18}" y="${capY - 12}" width="13" height="13" fill="${f}"/>`;
  });

  // The three figures.
  const fx = 640;
  const figures = [activity.total, activity.streak, activity.publicRepos];
  let nums = "";
  let labels = "";
  figures.forEach((n, i) => {
    const y = top + 50 + i * 88;
    nums += line(faces.display, fmt(n), { size: 52, x: fx, y }).d;
    labels += line(faces.sansMedium, c.figures[i], { size: 12, x: fx + 2, y: y + 25, tracking: 0.11, upper: true }).d;
  });
  const H = Math.max(capY + 56, top + 3 * 88 + 30);

  const body =
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
    tiles +
    `<g fill="none" stroke="${t.bg}" stroke-width="${(u * 1.05).toFixed(2)}" stroke-linecap="square">${keys}</g>` +
    `<path d="${turns}" fill="none" stroke="${t.line}" stroke-opacity=".5" stroke-width="1.2"/>` +
    `<path d="M${fx - 36} ${top - 6}V${top + 3 * 88 - 14}" stroke="${t.hairline}"/>` +
    `<path fill="${t.meta}" d="${cap.d}"/>` +
    scale +
    `<path fill="${t.display}" d="${nums}"/>` +
    `<path fill="${t.meta}" d="${labels}"/>`;

  return doc({
    h: H,
    title: `Contribution ledger: a Greek key band with one key for each of the last ${activity.weeks.length} weeks, darker where there were more contributions. ${fmt(activity.total)} contributions in the last year, a current streak of ${activity.streak} days, and ${activity.publicRepos} public repositories.`,
    body,
  });
}
