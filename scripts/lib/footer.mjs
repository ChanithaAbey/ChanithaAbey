// The footer: a closing line beside a lyre, and one button to write to me.
// The whole image links to the address.
import { W, NW, INSET, doc, frame, r1 } from "./svg.mjs";
import { line, measure, balance } from "./text.mjs";
import { icon } from "./engravings.mjs";
import { engraving } from "./head.mjs";

export function footer(t, f, content, { narrow }) {
  const c = content.footer;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const s = narrow ? { label: 10.5, line: 19, lead: 25, mail: 14.5, bh: 40 } : { label: 12, line: 27, lead: 34, mail: 17, bh: 48 };
  const lyreH = narrow ? 62 : 108;
  const lyreW = (72 / 104) * lyreH;
  const tx = narrow ? ins + 22 : ins + 54 + lyreW + 46;
  const maxW = w - ins - (narrow ? 22 + lyreW + 18 : 54) - tx;

  let body = "";
  let defs = "";
  let y = narrow ? 44 : 64;
  body += `<path fill="${t.art}" d="${line(f.caps, c.label, { size: s.label, x: tx, y, tracking: 0.2 }).d}"/>`;
  y += narrow ? 34 : 46;
  const lines = balance(f.italic, c.line, s.line, maxW);
  lines.forEach((l, i) => (body += `<path fill="${t.ink}" d="${line(f.italic, l, { size: s.line, x: tx, y: y + i * s.lead }).d}"/>`));
  y += (lines.length - 1) * s.lead + (narrow ? 26 : 34);

  // The email button.
  const mw = measure(f.serif, c.email, s.mail);
  const bw = Math.min(w - 2 * ins - 44, (narrow ? 16 : 20) + 18 + 12 + mw + (narrow ? 34 : 44));
  const by = y;
  const bx = tx;
  body +=
    `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${s.bh}" fill="${t.well}"/>` +
    `<rect x="${r1(bx + 0.5)}" y="${r1(by + 0.5)}" width="${r1(bw - 1)}" height="${s.bh - 1}" fill="none" stroke="${t.rule}" stroke-width="1"/>` +
    `<rect x="${r1(bx + 3.5)}" y="${r1(by + 3.5)}" width="${r1(bw - 7)}" height="${s.bh - 7}" fill="none" stroke="${t.rule}" stroke-width=".5" stroke-opacity=".7"/>` +
    icon("email", t.art, bx + (narrow ? 16 : 20) + 8, by + s.bh / 2, narrow ? 0.9 : 1.05, 1.3) +
    `<path fill="${t.ink}" d="${line(f.serif, c.email, { size: s.mail, x: bx + (narrow ? 16 : 20) + 18 + 12, y: by + s.bh / 2 + s.mail * 0.33 }).d}"/>` +
    icon("arrow", t.art, bx + bw - (narrow ? 15 : 20), by + s.bh / 2, narrow ? 0.85 : 1, 1.2);
  const h = by + s.bh + (narrow ? 30 : 46);

  const e = engraving("lyre", t.art, {
    xr: narrow ? w - ins - 22 : ins + 54 + lyreW,
    yb: narrow ? 26 + lyreH : h / 2 + lyreH / 2 + 2,
    height: lyreH,
  });
  body += e.svg;
  defs += e.defs;

  const panel = { x: ins, y: 2, w: w - 2 * ins, h: h - 4 };
  return doc({
    w,
    h,
    t,
    title: `${c.label}. ${c.line} Email ${c.email}. An engraved lyre sits beside the line.`,
    defs,
    body: frame(t, { ...panel, block: narrow ? 10 : 13 }) + body,
    panels: [panel],
  });
}
