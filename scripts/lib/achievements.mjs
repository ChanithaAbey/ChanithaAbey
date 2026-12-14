// 3. Nike: the achievements cut into a marble slab, worded as on the site.
import { W, doc, image } from "./svg.mjs";
import { line, textPath } from "./text.mjs";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function achievements(t, fonts, content) {
  const c = content.achievements;
  const dark = t.mode === "dark";

  const slabTop = 350;
  const rowH = 68;
  const slabH = c.items.length * rowH + 56;
  const H = slabTop + slabH + 56;

  const title = line(fonts.display, c.title, { size: 84, x: 36, y: 250 });
  const nike = image(`nike-${t.art}`, { cx: 742, bottom: slabTop + 26, height: 352 });

  // The slab: veined stone with a double incised border.
  const sx = 40;
  const sw = W - 80;
  const stone = dark ? "#15171e" : "#fbfaf7";
  const slab =
    `<rect x="${sx + 6}" y="${slabTop + 8}" width="${sw}" height="${slabH}" fill="${dark ? "#000" : "#62656e"}" opacity="${dark ? 0.5 : 0.12}" filter="url(#blur)"/>` +
    `<rect x="${sx}" y="${slabTop}" width="${sw}" height="${slabH}" fill="${stone}"/>` +
    `<rect x="${sx}" y="${slabTop}" width="${sw}" height="${slabH}" filter="url(#veins)" opacity="${dark ? 0.2 : 0.5}"/>` +
    `<rect x="${sx + 0.5}" y="${slabTop + 0.5}" width="${sw - 1}" height="${slabH - 1}" fill="none" stroke="${t.hairline}"/>` +
    `<rect x="${sx + 12}" y="${slabTop + 12}" width="${sw - 24}" height="${slabH - 24}" fill="none" stroke="${t.line}" stroke-opacity="${dark ? 0.55 : 0.5}"/>` +
    `<rect x="${sx + 16}" y="${slabTop + 16}" width="${sw - 32}" height="${slabH - 32}" fill="none" stroke="${t.line}" stroke-opacity="${dark ? 0.3 : 0.25}"/>`;

  let rows = "";
  let numerals = "";
  let rules = "";
  c.items.forEach((item, i) => {
    const top = slabTop + 28 + i * rowH;
    const n = line(fonts.serif, ROMAN[i], { size: 18, x: sx + 74, y: top + 36, anchor: "end", tracking: 0.06 });
    numerals += n.d;
    rows += textPath(fonts.serif, item.title, { size: 24, x: sx + 96, y: top + 34, fill: t.text }).svg;
    rows += textPath(fonts.sans, item.meta, { size: 16, x: sx + 97, y: top + 57, fill: t.meta }).svg;
    if (i > 0) rules += `M${sx + 40} ${top + 0.5}H${sx + sw - 40}`;
  });

  const body =
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
    `<path fill="${t.display}" d="${title.d}"/>` +
    nike.svg +
    slab +
    `<path d="${rules}" stroke="${t.hairline}"/>` +
    `<path fill="${t.line}" d="${numerals}"/>` +
    rows;

  const list = c.items.map((i) => `${i.title} (${i.meta})`).join("; ");
  return doc({
    h: H,
    title: `Achievements, cut into a marble slab beside the Winged Victory of Samothrace: ${list}.`,
    defs:
      `<filter id="blur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter>` +
      `<filter id="veins" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".004 .014" numOctaves="4" seed="4"/>` +
      `<feColorMatrix type="matrix" values="0 0 0 0 ${dark ? ".55 0 0 0 0 .6 0 0 0 0 .8" : ".42 0 0 0 0 .43 0 0 0 0 .46"} 0 0 0 -3 .9"/>` +
      `<feComponentTransfer><feFuncA type="gamma" exponent="2.2" amplitude=".6"/></feComponentTransfer></filter>`,
    body,
  });
}
