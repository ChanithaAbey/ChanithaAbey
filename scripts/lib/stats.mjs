// 2. The stat row: five figures, each under a small Ionic capital. Live:
// the Action redraws it every day from data/activity.json.
import { W, NW, INSET, doc, frame, fmt, r1 } from "./svg.mjs";
import { line } from "./text.mjs";
import { tinyCapital } from "./engravings.mjs";

const labelOf = (s, data) => s.label.map((l) => l.replace("{year}", data.year));

export function stats(t, f, content, data, { narrow }) {
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const items = content.stats;
  const inner = w - 2 * ins;
  const rows = narrow ? [items.slice(0, 3), items.slice(3)] : [items];
  const perRow = narrow ? 3 : items.length;
  const colW = inner / perRow;
  const rowH = narrow ? 128 : 150;
  const h = 4 + rows.length * rowH + (narrow ? 6 : 0);
  const panel = { x: ins, y: 2, w: inner, h: h - 4 };
  const s = narrow ? { cap: 0.85, num: 29, lab: 10.2, g: 13.5 } : { cap: 1, num: 36, lab: 10.8, g: 15 };

  let body = frame(t, { ...panel, block: narrow ? 10 : 13 });
  let nums = "";
  let labels = "";
  rows.forEach((row, ri) => {
    const y0 = 2 + ri * rowH + (narrow ? 6 : 0);
    // Centre a short row under the gaps of the row above.
    const offset = (perRow - row.length) * colW * 0.5;
    row.forEach((item, i) => {
      const cx = ins + offset + colW * (i + 0.5);
      body += tinyCapital(t.art, cx, y0 + (narrow ? 22 : 28), s.cap).svg;
      nums += line(f.caps, fmt(data[item.key]), { size: s.num, x: cx, y: y0 + (narrow ? 82 : 98), anchor: "middle" }).d;
      labelOf(item, data).forEach((l, k) => {
        labels += line(f.caps, l, { size: s.lab, x: cx, y: y0 + (narrow ? 101 : 120) + k * s.g, anchor: "middle", tracking: 0.12 }).d;
      });
      if (i > 0) {
        const sx = ins + offset + colW * i;
        body += `<path d="M${r1(sx)} ${r1(y0 + 30)}V${r1(y0 + rowH - 26)}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".55"/>`;
      }
    });
    if (ri > 0) body += `<path d="M${r1(ins + 30)} ${r1(y0 - 2)}H${r1(w - ins - 30)}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".55"/>`;
  });
  body += `<path fill="${t.ink}" d="${nums}"/><path fill="${t.meta}" d="${labels}"/>`;
  return doc({ w, h, t, title: statsAlt(content, data), body, panels: [panel] });
}

export function statsAlt(content, data) {
  const parts = content.stats.map((s) => s.alt.replace("{n}", fmt(data[s.key])).replace("{year}", data.year));
  return `GitHub in figures: ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}.`;
}
