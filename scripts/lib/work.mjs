// Featured work: a heading, then cards two to a row, all the same size. Each
// card: category, name, one sentence, and the repository's language, stars
// and forks, which are live (the Action redraws the cards every day).
import { W, NW, INSET, doc, frame, fmt, short, r1 } from "./svg.mjs";
import { line, wrap } from "./text.mjs";
import { roundel, mark, icon } from "./engravings.mjs";
import { sectionHead } from "./head.mjs";

export function workHead(t, f, content, { narrow, numeral }) {
  const c = content.work;
  const head = sectionHead(t, f, { numeral, title: c.title, subtitle: c.subtitle, art: "amphora" }, { narrow });
  return doc({
    w: narrow ? NW : W,
    h: head.h,
    t,
    title: `${c.title}: ${c.subtitle}. An engraved amphora stands at the right.`,
    defs: head.defs,
    body: head.svg,
  });
}

const SIZES = {
  wide: { w: W / 2, pad: 28, cat: 11, catLead: 15, name: 24, nameLead: 29, desc: 16.5, descLead: 23.5, fact: 11.5, r: 25, top: 44 },
  narrow: { w: NW / 2, pad: 14, cat: 9.2, catLead: 12.5, name: 16, nameLead: 19.5, desc: 13, descLead: 17.5, fact: 9.8, r: 16, top: 30 },
};

/** The repository facts shown at the foot of a card. */
export function facts(item, data, { narrow } = {}) {
  const r = data.repos?.[item.repo] ?? {};
  const out = [];
  const language = item.language ?? r.language;
  if (language) out.push({ kind: "language", text: language });
  if (item.note && !narrow) out.push({ kind: "note", text: item.note });
  if (r.stars != null) out.push({ kind: "star", text: short(r.stars), n: r.stars });
  if (r.forks != null && item.forks !== false) out.push({ kind: "fork", text: short(r.forks), n: r.forks });
  return out;
}

/** Lays out the text of one card; returns the parts and the height they need. */
function layout(f, item, k) {
  const inner = k.w - 2 * (k === SIZES.narrow ? INSET.narrow : INSET.wide) - 2 * k.pad;
  const narrow = k === SIZES.narrow;
  // A category that does not fit on one line breaks at its separator.
  const catW = narrow ? inner - 2 * k.r - 6 : inner - 2 * k.r - 20;
  let catLines = wrap(f.caps, item.category, k.cat, catW, 0.16);
  if (catLines.length > 1 && item.category.includes(" · ")) {
    const parts = item.category.split(" · ");
    catLines = parts.map((p, i) => (i < parts.length - 1 ? `${p} ·` : p));
  }
  const nameLines = wrap(f.capsBold, item.name, k.name, narrow ? inner : inner - 2 * k.r - 16);
  const descLines = wrap(f.serif, item.line, k.desc, inner);
  const catBottom = k.top + (catLines.length - 1) * k.catLead;
  const nameY = Math.max(catBottom, narrow ? k.top + 14 : 0) + (narrow ? 26 : 40);
  const descY = nameY + (nameLines.length - 1) * k.nameLead + (narrow ? 22 : 32);
  const descBottom = descY + (descLines.length - 1) * k.descLead;
  const factsBlock = narrow ? 44 : 64;
  return { inner, catLines, nameLines, descLines, nameY, descY, need: descBottom + factsBlock };
}

/** The common height of every card, so they all match. */
export function cardHeight(f, content, { narrow }) {
  const k = narrow ? SIZES.narrow : SIZES.wide;
  return Math.ceil(Math.max(...content.work.items.map((it) => layout(f, it, k).need)));
}

export function card(t, f, item, data, { narrow, height }) {
  const k = narrow ? SIZES.narrow : SIZES.wide;
  const ins = narrow ? INSET.narrow : INSET.wide;
  const L = layout(f, item, k);
  const w = k.w;
  const h = height;
  const panel = { x: ins, y: 2, w: w - 2 * ins, h: h - 4 };
  const x0 = ins + k.pad;
  const x1 = w - ins - k.pad;

  let body = frame(t, { ...panel, block: narrow ? 9 : 12, gap: narrow ? 4 : 5 });
  // The mark, in a roundel at the top right.
  const mx = x1 - k.r + (narrow ? 2 : 4);
  const my = 2 + (narrow ? 27 : 44);
  body += roundel(t.art, mx, my, k.r, t.panel) + mark(item.mark, t.art, mx, my, narrow ? 0.66 : 1.02);

  let cat = "";
  L.catLines.forEach((l, i) => (cat += line(f.caps, l, { size: k.cat, x: x0, y: 2 + k.top + i * k.catLead - (narrow ? 2 : 0), tracking: 0.16 }).d));
  let name = "";
  L.nameLines.forEach((l, i) => (name += line(f.capsBold, l, { size: k.name, x: x0 - 1, y: 2 + L.nameY + i * k.nameLead }).d));
  let desc = "";
  L.descLines.forEach((l, i) => (desc += line(f.serif, l, { size: k.desc, x: x0, y: 2 + L.descY + i * k.descLead }).d));
  body += `<path fill="${t.art}" d="${cat}"/><path fill="${t.ink}" d="${name}"/><path fill="${t.soft}" d="${desc}"/>`;

  // Facts, pinned to the foot of the card.
  const fy = h - 2 - (narrow ? 15 : 24);
  body += `<path d="M${r1(x0)} ${r1(fy - (narrow ? 19 : 28))}H${r1(x1)}" stroke="${t.rule}" stroke-width=".6" stroke-opacity=".6"/>`;
  let x = x0;
  let text = "";
  const gap = narrow ? 10 : 18;
  const is = narrow ? 0.78 : 1;
  for (const fct of facts(item, data, { narrow })) {
    if (fct.kind === "language") {
      body += `<path fill="${t.art}" d="M${r1(x + 3.5 * is)} ${r1(fy - 8 * is)}l${r1(3.5 * is)} ${r1(3.5 * is)}l-${r1(3.5 * is)} ${r1(3.5 * is)}l-${r1(3.5 * is)}-${r1(3.5 * is)}z"/>`;
      x += 12 * is;
    } else if (fct.kind === "star" || fct.kind === "fork") {
      body += icon(fct.kind, t.art, x + 6 * is, fy - 4.3 * is, is, 1.15 / is);
      x += 15 * is;
    } else {
      body += `<path fill="${t.art}" d="M${r1(x + 3.5 * is)} ${r1(fy - 8 * is)}l${r1(3.5 * is)} ${r1(3.5 * is)}l-${r1(3.5 * is)} ${r1(3.5 * is)}l-${r1(3.5 * is)}-${r1(3.5 * is)}z"/>`;
      x += 12 * is;
    }
    const tx = line(f.caps, fct.text, { size: k.fact, x, y: fy, tracking: 0.1 });
    text += tx.d;
    x += tx.width + gap;
  }
  body += `<path fill="${t.meta}" d="${text}"/>`;

  return doc({ w, h, t, title: cardAlt(item, data), body, panels: [panel] });
}

const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;

export function cardAlt(item, data) {
  const r = data.repos?.[item.repo] ?? {};
  const bits = [];
  const language = item.language ?? r.language;
  if (language) bits.push(language);
  if (item.note) bits.push(item.note.replace(/^PR/, "pull request"));
  if (r.stars != null) bits.push(plural(r.stars, "star", "stars"));
  if (r.forks != null && item.forks !== false) bits.push(plural(r.forks, "fork", "forks"));
  const facts = item.repo ? `On GitHub: ${bits.join(", ")}.` : bits.length ? `Written in ${bits.join(", ")}.` : "";
  return `${item.name}. ${item.category.replace(" · ", ", ")}. ${item.line} ${facts}`.trim();
}

