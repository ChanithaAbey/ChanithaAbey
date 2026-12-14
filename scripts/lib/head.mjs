// A section's head, without a panel: the numeral, the title in small capitals,
// an italic subtitle, one engraving at the right, and a double rule under all.
import { W, NW, INSET, heading, doubleRule } from "./svg.mjs";
import { owlCoin, amphora, capital, lyre } from "./engravings.mjs";

// Each engraving's local box: left, top, width, height.
const ART = {
  owl: { draw: owlCoin, box: [-58, -58, 116, 116] },
  amphora: { draw: amphora, box: [-32, 0, 64, 112] },
  capital: { draw: capital, box: [-66, 0, 132, 86] },
  lyre: { draw: lyre, box: [-36, 0, 72, 104] },
};

/** Places an engraving so its box fits `height`, right edge at xr, foot at yb. */
export function engraving(kind, c, { xr, yb, height, id }) {
  const a = ART[kind];
  const [bx, by, bw, bh] = a.box;
  const s = height / bh;
  const x = xr - (bx + bw) * s;
  const y = yb - (by + bh) * s;
  return a.draw(c, x, y, s, id ?? kind);
}

export const HEAD_H = { wide: 136, narrow: 104 };

export function sectionHead(t, f, { numeral, title, subtitle, art }, { narrow, y = 0 }) {
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const H = narrow ? HEAD_H.narrow : HEAD_H.wide;
  const artH = narrow ? 76 : 112;
  const artW = art ? (ART[art].box[2] / ART[art].box[3]) * artH : 0;
  const hd = heading(t, f, {
    x: ins + (narrow ? 4 : 6),
    y: y + (narrow ? 26 : 34),
    numeral,
    title,
    subtitle,
    narrow,
    maxWidth: w - 2 * ins - artW - 30,
  });
  const ruleY = y + H - 9;
  let svg = hd.svg + doubleRule(t, ins, w - ins, ruleY, { lozenge: false });
  let defs = "";
  if (art) {
    const e = engraving(art, t.art, { xr: w - ins - (narrow ? 8 : 22), yb: ruleY - (narrow ? 7 : 9), height: artH });
    svg += e.svg;
    defs += e.defs;
  }
  return { svg, defs, h: H };
}
