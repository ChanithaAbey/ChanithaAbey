// 5. Hephaestus' forge: the site's six skill cards as engraved bronze plates.
// Names only.
import { W, doc, image } from "./svg.mjs";
import { line, measure } from "./text.mjs";
import { waveBand } from "./waves.mjs";

const NAME = 19;
const LEAD = 30;

/** Lays the names out in rows, with a small lozenge between neighbours. */
function flow(fonts, items, x0, y0, maxW) {
  let x = x0;
  let y = y0;
  let d = "";
  let seps = "";
  const gap = 22;
  items.forEach((name, i) => {
    const w = measure(fonts.sans, name, NAME);
    if (i > 0 && x + gap + w > x0 + maxW) {
      x = x0;
      y += LEAD;
    } else if (i > 0) {
      const cx = x + gap / 2;
      const cy = y - 6.5;
      seps += `M${cx.toFixed(1)} ${cy - 3}l3 3l-3 3l-3-3z`;
      x += gap;
    }
    d += line(fonts.sans, name, { size: NAME, x, y }).d;
    x += w;
  });
  return { d, seps, bottom: y };
}

export function forge(t, fonts, content) {
  const c = content.skills;
  const dark = t.mode === "dark";
  const blue = t.forge;
  const edge = "#8c9ee6";

  const plateTop = 372;
  const colW = 400;
  const gapX = 20;
  const gapY = 20;
  const xs = [40, 40 + colW + gapX];

  // Measure each plate, then set the rows to the taller of each pair.
  const laid = c.cards.map((card) => flow(fonts, card.items, 0, 0, colW - 52));
  const heights = laid.map((l) => 76 + l.bottom + 30);
  let y = plateTop;
  let plates = "";
  let heads = "";
  let names = "";
  let seps = "";
  for (let i = 0; i < c.cards.length; i += 2) {
    const rowH = Math.max(heights[i], heights[i + 1] ?? 0);
    for (let j = 0; j < 2 && i + j < c.cards.length; j++) {
      const k = i + j;
      const x = xs[j];
      plates +=
        `<rect x="${x}" y="${y}" width="${colW}" height="${rowH}" fill="${t.plate}"/>` +
        `<rect x="${x + 0.5}" y="${y + 0.5}" width="${colW - 1}" height="${rowH - 1}" fill="none" stroke="${edge}" stroke-opacity=".55"/>` +
        `<rect x="${x + 7}" y="${y + 7}" width="${colW - 14}" height="${rowH - 14}" fill="none" stroke="${edge}" stroke-opacity=".28"/>` +
        [
          [x + 15, y + 15],
          [x + colW - 15, y + 15],
          [x + 15, y + rowH - 15],
          [x + colW - 15, y + rowH - 15],
        ]
          .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.6" fill="${edge}" fill-opacity=".7"/>`)
          .join("");
      heads += line(fonts.sansMedium, c.cards[k].name, { size: 13.5, x: x + 26, y: y + 40, tracking: 0.16, upper: true }).d;
      const f = flow(fonts, c.cards[k].items, x + 26, y + 76, colW - 52);
      names += f.d;
      seps += f.seps;
    }
    y += rowH + gapY;
  }
  const H = y - gapY + 130;

  const title = line(fonts.display, c.title, { size: 112, x: 34, y: 250 });
  const vulcan = image("vulcan-night", { cx: 742, bottom: plateTop + 4, height: 300 });

  const body =
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
    `<path d="${waveBand({ width: W, top: 34, height: 46, bottom: H - 20 })}" fill="${blue}"/>` +
    vulcan.svg +
    `<path fill="#ffffff" d="${title.d}"/>` +
    plates +
    `<path fill="#dfe6ff" d="${heads}"/>` +
    `<path fill="#ffffff" d="${names}"/>` +
    `<path fill="${edge}" d="${seps}"/>` +
    `<path d="${waveBand({ width: W, top: H - 76, height: 46, bottom: H })}" fill="${t.bg}"/>`;

  const alt = c.cards.map((card) => `${card.name}: ${card.items.join(", ")}`).join(". ");
  return doc({
    h: H,
    title: `Skills, engraved on six bronze plates beside a marble statue of Vulcan at his forge. ${alt}.`,
    body,
    grainOpacity: dark ? 0.32 : 0.4,
  });
}
