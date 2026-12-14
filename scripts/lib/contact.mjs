// 7. Hermes: the blue finale, like the site's footer. One image with the
// title and Hermes, one linked row per way to reach me, and Icarus falling
// into the sea at the very bottom.
import { W, doc, image, arrow } from "./svg.mjs";
import { line } from "./text.mjs";
import { waveBand } from "./waves.mjs";

const BLUE = "#3752be";
const ON = "#dfe6ff";
const ROW_H = 84;

/** The stepped wing from the site's meander.ts, 400 x 200. */
const WING =
  "M8 188C70 120 160 46 392 14L370 44L386 52L340 72L356 82L306 100L320 112L266 126L278 140L216 150L226 164L156 170L162 184L8 188Z";

/** A small Icarus, seen from behind and draped, falling head first. */
function icarus(cx, cy, s) {
  const feather = (x, y, r, k = 1) =>
    `<path d="M0 -8C3.4 -3 3.4 3 0 8C-3.4 3 -3.4 -3 0 -8ZM0 -8V8" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`;
  const wing = (mirror, angle, k, op) =>
    `<path d="${WING}" fill="#ffffff" fill-opacity="${op}" transform="translate(0 16)${mirror ? " scale(-1 1)" : ""} rotate(${angle}) scale(${k}) translate(-8 -188)"/>`;
  const limb = (d, w) => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return (
    `<g transform="translate(${cx} ${cy}) rotate(26) scale(${s})">` +
    // wings torn back by the fall, the far one paler
    wing(true, -104, 0.12, 0.62) +
    wing(false, -112, 0.135, 0.95) +
    // legs trailing up, one bent
    limb("M-4 -8C-6 -18 -10 -24 -8 -31C-7 -35 -5 -39 -3 -43", 4.4) +
    limb("M4 -8C6 -19 7 -28 11 -38", 4.2) +
    // arms flung out
    limb("M-8 18C-15 22 -21 28 -27 31", 3.4) +
    limb("M8 18C14 15 20 9 27 7", 3.4) +
    // torso, and a short chiton lifted by the air
    `<path d="M-10 21C-10 13 -8 6 -6 0L6 0C8 6 10 13 10 21C4 24 -4 24 -10 21Z" fill="#ffffff"/>` +
    `<path d="M-7 3C-11 -3 -13 -9 -12 -15C-9 -12 -7 -14 -5 -17C-3 -13 0 -15 2 -18C4 -14 7 -15 9 -17C12 -11 10 -3 7 3Z" fill="#ffffff"/>` +
    `<path d="M-11 -15C-9 -12 -7 -14 -5 -17C-3 -13 0 -15 2 -18C4 -14 7 -15 9 -17" fill="none" stroke="#3752be" stroke-width=".8" stroke-opacity=".5"/>` +
    `<circle cx="0" cy="28.5" r="5.8" fill="#ffffff"/>` +
    `</g>` +
    `<g fill="#ffffff" fill-opacity=".72" stroke="#3752be" stroke-width=".6">${feather(cx - 64, cy - 76, 30)}${feather(cx + 50, cy - 104, -20, 0.9)}${feather(cx - 20, cy - 136, 64, 0.8)}${feather(cx + 84, cy - 46, 12)}${feather(cx - 92, cy - 150, -40, 0.7)}</g>`
  );
}

/** The sun he flew too near. */
function sun(x, y) {
  let rays = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r1 = 30;
    const r2 = i % 2 ? 44 : 54;
    rays += `M${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)}L${(x + Math.cos(a) * r2).toFixed(1)} ${(y + Math.sin(a) * r2).toFixed(1)}`;
  }
  return `<circle cx="${x}" cy="${y}" r="90" fill="url(#sunglow)"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#dfe6ff" stroke-width="1.4"/><path d="${rays}" stroke="#dfe6ff" stroke-width="1.2" stroke-opacity=".8"/>`;
}

export function contact(t, fonts, content) {
  const c = content.contact;
  const out = [];

  // The title, with Hermes pointing the way up.
  const H = 470;
  const hermes = image(`hermes-night`, { cx: 700, bottom: H + 2, height: 400 });
  const title = line(fonts.display, c.title, { size: 112, x: 34, y: 268 });
  const sub = line(fonts.serif, c.line, { size: 25, x: 40, y: 336 });
  out.push([
    "contact",
    doc({
      h: H,
      title: `Contact. ${c.line} A bronze Hermes points upwards.`,
      defs: `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="${BLUE}" stop-opacity="0"/><stop offset="1" stop-color="${BLUE}"/></linearGradient>`,
      body:
        `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
        `<path d="${waveBand({ width: W, top: 34, height: 46, bottom: H })}" fill="${BLUE}"/>` +
        hermes.svg +
        `<rect x="${hermes.x}" y="${hermes.y}" width="${hermes.w}" height="${hermes.h}" fill="url(#fade)"/>` +
        `<path fill="#ffffff" d="${title.d}"/>` +
        `<path fill="${ON}" d="${sub.d}"/>`,
    }),
  ]);

  // One row per link.
  c.links.forEach((l, i) => {
    const kind = line(fonts.sansMedium, l.kind, { size: 13, x: 40, y: 49, tracking: 0.16, upper: true });
    const text = line(fonts.serif, l.text, { size: 28, x: 220, y: 52 });
    out.push([
      `contact-${i + 1}`,
      doc({
        h: ROW_H,
        title: `${l.kind}: ${l.text}`,
        body:
          `<rect width="${W}" height="${ROW_H}" fill="${BLUE}"/>` +
          `<path d="M40 0.5H860" stroke="${ON}" stroke-opacity=".35"/>` +
          `<path fill="${ON}" d="${kind.d}"/>` +
          `<path fill="#ffffff" d="${text.d}"/>` +
          arrow(842, 32, 14, "#ffffff", 1.6),
      }),
    ]);
  });

  // Icarus over the sea.
  const IH = 340;
  out.push([
    "icarus",
    doc({
      h: IH,
      title: "Icarus, small and far from the sun, falls towards the sea, losing feathers.",
      defs: `<radialGradient id="sunglow"><stop offset="0" stop-color="#dfe6ff" stop-opacity=".35"/><stop offset="1" stop-color="#dfe6ff" stop-opacity="0"/></radialGradient>`,
      body:
        `<rect width="${W}" height="${IH}" fill="${BLUE}"/>` +
        `<path d="M40 0.5H860" stroke="${ON}" stroke-opacity=".35"/>` +
        sun(150, 96) +
        icarus(560, 186, 1.5) +
        `<path d="${waveBand({ width: W, top: IH - 70, height: 26, period: 44, bottom: IH })}" fill="#2b42a0"/>` +
        `<path d="${waveBand({ x0: -42, width: W, top: IH - 44, height: 22, period: 44, bottom: IH })}" fill="#22358a"/>`,
    }),
  ]);
  return out;
}
