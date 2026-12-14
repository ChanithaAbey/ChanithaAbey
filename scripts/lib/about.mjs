// About: three short lines in the first person, under Athena's owl.
import { W, NW, INSET, doc, frame } from "./svg.mjs";
import { textPath } from "./text.mjs";
import { sectionHead } from "./head.mjs";

export function about(t, f, content, { narrow, numeral }) {
  const c = content.about;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const head = sectionHead(t, f, { numeral, title: c.title, subtitle: c.subtitle, art: "owl" }, { narrow });
  const pad = narrow ? 20 : 34;
  const size = narrow ? 15.5 : 18.5;
  const leading = narrow ? 22 : 28;
  const top = head.h + (narrow ? 10 : 14);
  let y = top + pad + size;
  let text = "";
  let last = y;
  c.paragraphs.forEach((p, i) => {
    const tp = textPath(f.serif, p, { size, x: ins + pad, y, fill: i === 0 ? t.ink : t.soft, maxWidth: w - 2 * ins - 2 * pad, leading });
    text += tp.svg;
    last = y + (tp.lines - 1) * leading;
    y = last + leading + (narrow ? 6 : 8);
  });
  const panel = { x: ins, y: top, w: w - 2 * ins, h: last + size * 0.3 + pad - top };
  const h = panel.y + panel.h + 2;
  return doc({
    w,
    h,
    t,
    title: aboutAlt(content),
    defs: head.defs,
    body: head.svg + frame(t, { ...panel, block: narrow ? 10 : 13 }) + text,
    panels: [panel],
  });
}

export function aboutAlt(content) {
  return `About: ${content.about.paragraphs.join(" ")} An engraving of Athena's owl on a coin sits beside the heading.`;
}
