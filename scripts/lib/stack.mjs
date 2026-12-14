// Tech stack: six cards, one per craft. Real logos (Simple Icons, CC0) in
// engraved roundels, recoloured in cobalt, with every tool named underneath.
import * as si from "simple-icons";
import { W, NW, INSET, doc, frame, flowNames, r1 } from "./svg.mjs";
import { line } from "./text.mjs";
import { roundel, brand } from "./engravings.mjs";
import { sectionHead } from "./head.mjs";

const logo = (slug) => {
  const key = "si" + slug[0].toUpperCase() + slug.slice(1);
  if (!si[key]) throw new Error(`Simple Icons has no "${slug}".`);
  return si[key];
};

export function stack(t, f, content, { narrow, numeral }) {
  const c = content.stack;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const head = sectionHead(t, f, { numeral, title: c.title, subtitle: c.subtitle, art: "capital" }, { narrow });
  const cols = narrow ? 1 : 3;
  const gutter = narrow ? 8 : 10;
  const cw = (w - 2 * ins - gutter * (cols - 1)) / cols;
  const k = narrow
    ? { perRow: 8, r: 19, step: 45.5, logo: 17, title: 13, names: 14, lead: 20, pad: 18 }
    : { perRow: 4, r: 23, step: 62, logo: 21, title: 13.5, names: 14.5, lead: 20.5, pad: 20 };

  // Measure each card, then give a row of cards the height of its tallest.
  const measureCard = (card) => {
    const rows = Math.ceil(card.icons.length / k.perRow);
    const iconsBottom = 52 + rows * k.step;
    const nameRows = flowNames(f.serif, card.items, { cx: 0, y: 0, maxWidth: cw - 2 * k.pad, size: k.names, leading: k.lead, fill: "", sepColor: "" }).rows;
    return iconsBottom + 6 + (nameRows - 1) * k.lead + k.pad + 8;
  };
  const heights = c.cards.map(measureCard);

  let y = head.h + (narrow ? 10 : 14);
  let body = head.svg;
  const panels = [];
  for (let i = 0; i < c.cards.length; i += cols) {
    const rowH = Math.max(...heights.slice(i, i + cols));
    for (let j = 0; j < cols && i + j < c.cards.length; j++) {
      const card = c.cards[i + j];
      const x = ins + j * (cw + gutter);
      const cx = x + cw / 2;
      const p = { x, y, w: cw, h: rowH };
      panels.push(p);
      body += frame(t, { ...p, block: narrow ? 10 : 12 });
      body += `<path fill="${t.ink}" d="${line(f.caps, card.name, { size: k.title, x: cx, y: y + 36, anchor: "middle", tracking: 0.16 }).d}"/>`;
      body += `<path d="M${r1(cx - 16)} ${r1(y + 46)}H${r1(cx + 16)}" stroke="${t.rule}" stroke-width=".8"/>`;
      // Logos, centred in rows.
      card.icons.forEach((slug, n) => {
        const row = Math.floor(n / k.perRow);
        const inRow = Math.min(k.perRow, card.icons.length - row * k.perRow);
        const col = n % k.perRow;
        const lx = cx + (col - (inRow - 1) / 2) * k.step;
        const ly = y + 52 + k.step / 2 + row * k.step;
        body += roundel(t.art, lx, ly, k.r, t.panel) + brand(logo(slug), t.art, lx, ly, k.logo);
      });
      const rows = Math.ceil(card.icons.length / k.perRow);
      const ny = y + 52 + rows * k.step + 6 + k.names * 0.75;
      body += flowNames(f.serif, card.items, { cx, y: ny, maxWidth: cw - 2 * k.pad, size: k.names, leading: k.lead, fill: t.soft, sepColor: t.art }).svg;
    }
    y += rowH + gutter;
  }
  const h = y - gutter + 2;
  return doc({ w, h, t, title: stackAlt(content), defs: head.defs, body, panels });
}

export function stackAlt(content) {
  const c = content.stack;
  return `${c.title}, in six cards of tool logos in engraved roundels, with an engraved Ionic capital beside the heading. ${c.cards.map((card) => `${card.name}: ${card.items.join(", ")}`).join(". ")}.`;
}

