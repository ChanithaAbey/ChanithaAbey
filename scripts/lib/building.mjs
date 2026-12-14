// What I'm building: one card for Opti5 Labs. The logo sits in a laurel,
// recoloured to the theme's ink, with two figures from the company's site.
import fs from "node:fs";
import path from "node:path";
import { W, NW, INSET, doc, frame, r1 } from "./svg.mjs";
import { line, textPath, ROOT } from "./text.mjs";
import { laurel, icon } from "./engravings.mjs";
import { sectionHead } from "./head.mjs";

const LOGO = { file: "art/opti5.webp", w: 238, h: 260 };
const logoUri = () => `data:image/webp;base64,${fs.readFileSync(path.join(ROOT, LOGO.file)).toString("base64")}`;

export function buildingHead(t, f, content, { narrow, numeral }) {
  const c = content.building;
  const head = sectionHead(t, f, { numeral, title: c.title, subtitle: c.subtitle }, { narrow });
  return doc({ w: narrow ? NW : W, h: head.h, t, title: `${c.title}: ${c.subtitle}.`, defs: head.defs, body: head.svg });
}

export function building(t, f, content, { narrow }) {
  const c = content.building;
  const w = narrow ? NW : W;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const logoH = narrow ? 58 : 84;
  const logoW = (logoH * LOGO.w) / LOGO.h;
  const R = narrow ? 44 : 64;
  const lc = narrow ? { x: ins + 62, y: 70 } : { x: ins + 104, y: 104 };
  const tx = narrow ? ins + 124 : ins + 208;

  let body = "";
  const defs = `<filter id="ink" x="0" y="0" width="100%" height="100%"><feFlood flood-color="${t.ink}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  body += laurel(t.art, lc.x, lc.y + 2, R, { fill: t.panel }).svg;
  body += `<image href="${logoUri()}" x="${r1(lc.x - logoW / 2)}" y="${r1(lc.y - logoH / 2)}" width="${r1(logoW)}" height="${r1(logoH)}" filter="url(#ink)"/>`;

  let h;
  if (!narrow) {
    body += `<path fill="${t.art}" d="${line(f.caps, c.role, { size: 11.5, x: tx, y: 62, tracking: 0.2 }).d}"/>`;
    body += `<path fill="${t.ink}" d="${line(f.capsBold, c.name, { size: 30, x: tx - 1, y: 100 }).d}"/>`;
    const tp = textPath(f.serif, c.line, { size: 16.5, x: tx, y: 132, fill: t.soft, maxWidth: 380, leading: 23 });
    body += tp.svg;
    const ly = 132 + (tp.lines - 1) * 23 + 34;
    const lk = line(f.caps, c.linkText, { size: 12, x: tx, y: ly, tracking: 0.14 });
    body += `<path fill="${t.art}" d="${lk.d}"/>` + icon("arrow", t.art, tx + lk.width + 10, ly - 4.5, 0.9, 1.2);
    h = Math.max(208, ly + 34);
    // Figures, to the right of a rule.
    const rx = 640;
    body += `<path d="M${rx} 44V${h - 44}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".6"/>`;
    c.figures.forEach((fig, i) => {
      const fx = 712 + i * 112;
      body += `<path fill="${t.ink}" d="${line(f.caps, fig.value, { size: 38, x: fx, y: h / 2 + 2, anchor: "middle" }).d}"/>`;
      fig.label.forEach((l, k) => {
        body += `<path fill="${t.meta}" d="${line(f.caps, l, { size: 10.8, x: fx, y: h / 2 + 26 + k * 15, anchor: "middle", tracking: 0.12 }).d}"/>`;
      });
    });
  } else {
    body += `<path fill="${t.art}" d="${line(f.caps, c.role, { size: 10.5, x: tx, y: 56, tracking: 0.18 }).d}"/>`;
    body += `<path fill="${t.ink}" d="${line(f.capsBold, c.name, { size: 23, x: tx - 1, y: 86 }).d}"/>`;
    const lk = line(f.caps, c.linkText, { size: 10.5, x: tx, y: 108, tracking: 0.12 });
    body += `<path fill="${t.art}" d="${lk.d}"/>` + icon("arrow", t.art, tx + lk.width + 9, 104, 0.8, 1.2);
    const tp = textPath(f.serif, c.line, { size: 15, x: ins + 20, y: 156, fill: t.soft, maxWidth: w - 2 * ins - 40, leading: 21 });
    body += tp.svg;
    const fy = 156 + (tp.lines - 1) * 21 + 30;
    body += `<path d="M${ins + 20} ${fy}H${w - ins - 20}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".6"/>`;
    c.figures.forEach((fig, i) => {
      const fx = ins + (w - 2 * ins) * (0.27 + i * 0.46);
      body += `<path fill="${t.ink}" d="${line(f.caps, fig.value, { size: 30, x: fx, y: fy + 44, anchor: "middle" }).d}"/>`;
      body += `<path fill="${t.meta}" d="${line(f.caps, fig.label.join(" "), { size: 10.2, x: fx, y: fy + 64, anchor: "middle", tracking: 0.12 }).d}"/>`;
    });
    h = fy + 88;
  }
  const panel = { x: ins, y: 2, w: w - 2 * ins, h: h - 4 };
  return doc({
    w,
    h,
    t,
    title: buildingAlt(content),
    defs,
    body: frame(t, { ...panel, block: narrow ? 10 : 13 }) + body,
    panels: [panel],
  });
}

export function buildingAlt(content) {
  const c = content.building;
  return `${c.role}, ${c.name}. ${c.line} ${c.figures.map((x) => `${x.value} ${x.label.join(" ").toLowerCase()}`).join(", ")}. The ${c.name} logo sits in an engraved laurel wreath. Links to ${c.linkText}.`;
}
