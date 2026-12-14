// 1. The hero: a dark card with rounded corners. The name in the display
// face, one line on what I do, where I am, and a running key along the foot.
import { W, NW, INSET, doc, doubleRule, r1 } from "./svg.mjs";
import { line, measure, balance } from "./text.mjs";
import { meanderBand } from "./engravings.mjs";

export function hero(t, f, content, { narrow }) {
  const c = content.hero;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const cx = w / 2;
  const card = { x: ins, y: 2, w: w - 2 * ins, rx: narrow ? 12 : 16 };

  let body = "";
  let y;
  if (!narrow) {
    body += doubleRule({ rule: t.heroRule }, cx - 70, cx + 70, 58, { color: t.heroRule });
    const size = Math.min(54, (760 / measure(f.display, c.name, 54)) * 54);
    const name = line(f.display, c.name, { size, x: cx, y: 128, anchor: "middle" });
    body += `<path fill="${t.heroInk}" d="${name.d}"/>`;
    body += `<path fill="${t.heroSoft}" d="${line(f.italic, c.line, { size: 23, x: cx, y: 172, anchor: "middle" }).d}"/>`;
    body += `<path fill="${t.heroMeta}" d="${line(f.caps, c.place.join("  ·  "), { size: 12.5, x: cx, y: 206, anchor: "middle", tracking: 0.2 }).d}"/>`;
    y = 236;
  } else {
    body += doubleRule({ rule: t.heroRule }, cx - 44, cx + 44, 40, { color: t.heroRule });
    const [first, ...rest] = c.name.split(" ");
    const last = rest.join(" ");
    const size = Math.min(40, (320 / measure(f.display, last, 40)) * 40);
    body += `<path fill="${t.heroInk}" d="${line(f.display, first, { size, x: cx, y: 92, anchor: "middle" }).d}"/>`;
    body += `<path fill="${t.heroInk}" d="${line(f.display, last, { size, x: cx, y: 92 + size * 1.08, anchor: "middle" }).d}"/>`;
    let ly = 92 + size * 1.08 + 40;
    const lines = balance(f.italic, c.line, 17, 300);
    for (const l of lines) {
      body += `<path fill="${t.heroSoft}" d="${line(f.italic, l, { size: 17, x: cx, y: ly, anchor: "middle" }).d}"/>`;
      ly += 22;
    }
    ly += 8;
    for (const p of c.place) {
      body += `<path fill="${t.heroMeta}" d="${line(f.caps, p, { size: 11, x: cx, y: ly, anchor: "middle", tracking: 0.18 }).d}"/>`;
      ly += 18;
    }
    y = ly + 4;
  }

  const u = narrow ? 1.9 : 2.6;
  const band = meanderBand(t.heroRule, card.x + (narrow ? 20 : 34), card.x + card.w - (narrow ? 20 : 34), y + 2.2 * u, u, narrow ? 1.1 : 1.3);
  const h = y + 14.4 * u + (narrow ? 22 : 28);
  card.h = h - 4;

  const g1 = narrow ? 7 : 9;
  const g2 = narrow ? 10.5 : 13;
  const frame =
    `<rect x="${card.x}" y="${card.y}" width="${card.w}" height="${r1(card.h)}" rx="${card.rx}" fill="${t.hero}"/>` +
    `<rect x="${card.x + g1}" y="${card.y + g1}" width="${card.w - 2 * g1}" height="${r1(card.h - 2 * g1)}" rx="${card.rx - 5}" fill="none" stroke="${t.heroRule}" stroke-width=".9" stroke-opacity=".75"/>` +
    `<rect x="${card.x + g2}" y="${card.y + g2}" width="${card.w - 2 * g2}" height="${r1(card.h - 2 * g2)}" rx="${card.rx - 7}" fill="none" stroke="${t.heroRule}" stroke-width=".5" stroke-opacity=".5"/>`;

  return doc({
    w,
    h,
    t,
    title: heroAlt(content),
    body: frame + body + band,
    panels: [card],
  });
}

export function heroAlt(content) {
  const c = content.hero;
  return `${c.name}. ${c.line}. ${c.place.join(", ")}.`;
}
