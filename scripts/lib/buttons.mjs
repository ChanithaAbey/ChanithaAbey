// Buttons: the four links under the hero, and the links under each project
// card. Each is a small panel with two rules, a line icon and a label.
import { siGithub } from "simple-icons";
import { W, NW, INSET, doc, r1 } from "./svg.mjs";
import { line, measure } from "./text.mjs";
import { icon, brand } from "./engravings.mjs";

const LABEL = { website: "Website", github: "GitHub", pr: "Pull request", demo: "Demo", linkedin: "LinkedIn", email: "Email", call: "Book a call" };
const SHORT = { ...LABEL, pr: "PR" };

function glyph(kind, c, x, y, s) {
  if (kind === "github") return brand(siGithub, c, x, y, 15 * s);
  return icon(kind, c, x, y, s, 1.35 / s);
}

function plate(t, x, y, w, h) {
  return (
    `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${t.panel}"/>` +
    `<rect x="${r1(x + 0.5)}" y="${r1(y + 0.5)}" width="${r1(w - 1)}" height="${r1(h - 1)}" fill="none" stroke="${t.rule}" stroke-width="1"/>` +
    `<rect x="${r1(x + 3.5)}" y="${r1(y + 3.5)}" width="${r1(w - 7)}" height="${r1(h - 7)}" fill="none" stroke="${t.rule}" stroke-width=".5" stroke-opacity=".7"/>`
  );
}

/** A link under the hero. Its width follows its label; the README sets the height. */
export function linkButton(t, f, link) {
  const size = 14;
  const label = LABEL[link.kind] ?? link.label;
  const lw = measure(f.caps, label, size, 0.14);
  const h = 46;
  const w = Math.ceil(18 + 16 + 10 + lw + 20);
  const body =
    plate(t, 0, 0, w, h) +
    glyph(link.kind, t.art, 18 + 8, h / 2, 1) +
    `<path fill="${t.ink}" d="${line(f.caps, label, { size, x: 18 + 16 + 10, y: h / 2 + size * 0.36, tracking: 0.14 }).d}"/>`;
  return doc({ w, h, t, title: link.alt, body, panels: [{ x: 0, y: 0, w, h }] });
}

/**
 * A link under a project card. `span` is "q" (a quarter of the column) or "h"
 * (half: the card's only link, which also shows the repository).
 */
export function projectButton(t, f, item, link, { narrow, span }) {
  const full = narrow ? NW : W;
  const w = span === "h" ? full / 2 : full / 4;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const top = narrow ? 5 : 6;
  const ph = narrow ? 34 : 40;
  const h = top + ph;
  const size = narrow ? 10.5 : 13;
  const tracking = narrow ? 0.08 : 0.14;
  const label = (narrow ? SHORT : LABEL)[link.kind];
  const iconW = narrow ? 13 : 16;
  const gap = narrow ? 6 : 9;
  const lw = measure(f.caps, label, size, tracking);
  // A card's only link also names the repository, if there is room for it.
  const room = w - 2 * ins - 2 * 40 - (iconW + gap + lw);
  const where = link.kind === "github" && item.repo ? [item.repo, item.repo.split("/")[1]] : [new URL(link.href).host.replace(/^www\./, "")];
  const extra = !narrow && span === "h" ? where.find((r) => measure(f.italic, r, 15) + 22 <= room) : null;
  const ew = extra ? measure(f.italic, extra, 15) + 22 : 0;
  const groupW = iconW + gap + lw + ew;
  let x = w / 2 - groupW / 2;
  const cy = top + ph / 2;
  let body = plate(t, ins, top, w - 2 * ins, ph);
  body += glyph(link.kind, t.art, x + iconW / 2, cy, narrow ? 0.82 : 1);
  x += iconW + gap;
  body += `<path fill="${t.ink}" d="${line(f.caps, label, { size, x, y: cy + size * 0.36, tracking }).d}"/>`;
  x += lw;
  if (extra) {
    body += `<path fill="${t.art}" d="M${r1(x + 9)} ${r1(cy - 2)}l2 2l-2 2l-2-2z"/>`;
    body += `<path fill="${t.meta}" d="${line(f.italic, extra, { size: 15, x: x + 22, y: cy + 5 }).d}"/>`;
  }
  if (!narrow || span === "h") body += icon("arrow", t.art, w - ins - (narrow ? 13 : 17), cy, narrow ? 0.85 : 1, 1.2);
  return doc({ w, h, t, title: buttonAlt(item, link), body, panels: [{ x: ins, y: top, w: w - 2 * ins, h: ph }] });
}

export function buttonAlt(item, link) {
  if (link.kind === "github") return `${item.name} on GitHub`;
  if (link.kind === "pr") return `${item.name} pull request #${link.href.split("/").pop()}`;
  return `${item.name} ${{ website: "website", demo: "demo" }[link.kind]}`;
}
