// Engraved line art, single colour: outlines with hatching for shade, drawn
// in a small local box and placed with a transform. Each function returns
// { svg, defs } so its hatch patterns land in the document's <defs>.
import { r1 } from "./svg.mjs";

const place = (x, y, s, inner) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${+s.toFixed(3)})">${inner}</g>`;

/** Parallel hatching, the engraver's shade. */
export function hatch(id, c, { gap = 2.6, angle = 40, width = 0.55 } = {}) {
  return `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="M0 0V${gap}" stroke="${c}" stroke-width="${width}"/></pattern>`;
}

/** One period of the running key, 10 x 10 units, as in the site's meander. */
export function keyPeriod(x, y, u) {
  const s = (v) => r1(v * u);
  return `M${r1(x)} ${r1(y + s(9))}V${r1(y + s(1))}H${r1(x + s(8))}V${r1(y + s(7))}H${r1(x + s(4))}V${r1(y + s(5))}H${r1(x + s(6))}V${r1(y + s(3))}H${r1(x + s(2))}V${r1(y + s(9))}H${r1(x + s(10))}`;
}

/** A band of running key between two rules, centred in [x1, x2]. */
export function meanderBand(c, x1, x2, y, u, width = 1.3) {
  const period = 10 * u;
  const n = Math.floor((x2 - x1 - 2 * u) / period);
  const start = (x1 + x2) / 2 - (n * period) / 2;
  let d = "";
  for (let i = 0; i < n; i++) d += keyPeriod(start + i * period, y, u);
  return (
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="square"/>` +
    `<path d="M${r1(x1)} ${r1(y - 2.2 * u)}H${r1(x2)}M${r1(x1)} ${r1(y + 12.2 * u)}H${r1(x2)}" stroke="${c}" stroke-width="${r1(width * 0.7)}"/>`
  );
}

/** A spiral, as on a volute: from radius r0 at the top, turns inwards. */
function spiral(cx, cy, r0, r1_, turns, dir = 1, steps = 140) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const phi = f * turns * 2 * Math.PI;
    const r = r0 + (r1_ - r0) * f;
    const th = -Math.PI / 2 - dir * phi;
    const x = cx + r * Math.cos(th);
    const y = cy + r * Math.sin(th);
    d += `${i ? "L" : "M"}${r1(x)} ${r1(y)}`;
  }
  return d;
}

/**
 * An Ionic capital with a stub of fluted shaft: abacus, the two volutes,
 * egg-and-dart on the echinus. Local box: x -66..66, y 0..86.
 */
export function capital(c, x, y, s, id = "cap") {
  const sw = 1.2;
  let d = "";
  // Abacus and canalis.
  d += "M-64 0H64V6H-64Z";
  d += "M-48 9H48M-48 13.5H48";
  // Volutes: two lines each, the engraver's double cut.
  d += spiral(-48, 25, 16, 2.6, 2.4, 1) + spiral(-48, 25, 12.5, 2.2, 2.0, 1);
  d += spiral(48, 25, 16, 2.6, 2.4, -1) + spiral(48, 25, 12.5, 2.2, 2.0, -1);
  // Echinus with egg-and-dart.
  d += "M-34 15Q0 40 34 15";
  let eggs = "";
  for (const ex of [-22, -11, 0, 11, 22]) {
    const ey = 22 - Math.abs(ex) * 0.12;
    eggs += `<ellipse cx="${ex}" cy="${r1(ey)}" rx="3.8" ry="5"/>`;
  }
  let darts = "";
  for (const dx of [-16.5, -5.5, 5.5, 16.5]) darts += `M${dx} 17V27M${dx - 1.6} 24.5L${dx} 27.5L${dx + 1.6} 24.5`;
  // Astragal (a bead line), then the shaft and its flutes.
  d += "M-30 36H30M-30 40H30";
  let beads = "";
  for (let bx = -27; bx <= 27; bx += 6) beads += `<circle cx="${bx}" cy="38" r="1"/>`;
  d += "M-28 40V86M28 40V86";
  let flutes = "";
  for (let fx = -21; fx <= 21; fx += 7) flutes += `M${fx} 44V86`;
  const shade = `<path d="M14 44H27V86H14Z" fill="url(#${id}-h)"/><path d="M-60 1H62V5H-60Z" fill="url(#${id}-h)"/>`;
  return {
    defs: hatch(`${id}-h`, c, { gap: 2.4, angle: 35, width: 0.5 }),
    svg: place(
      x,
      y,
      s,
      shade +
        `<g fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}${darts}"/><path d="${flutes}" stroke-width=".8"/><g stroke-width=".9">${eggs}</g></g>` +
        `<g fill="${c}">${beads}<circle cx="-48" cy="25" r="2"/><circle cx="48" cy="25" r="2"/></g>`,
    ),
  };
}

/** A tiny capital for the stat row. Local box: x -20..20, y 0..22. */
export function tinyCapital(c, x, y, s = 1) {
  let d = "M-19 0H19V3H-19Z M-14 5H14";
  d += spiral(-14, 9.5, 5, 1.2, 1.6, 1, 60) + spiral(14, 9.5, 5, 1.2, 1.6, -1, 60);
  d += "M-9 6Q0 14 9 6 M-8 14H8 M-7 14V24M7 14V24M-2.3 16V24M2.3 16V24";
  return { defs: "", svg: place(x, y, s, `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.1" stroke-linecap="round"/>`) };
}

/**
 * An amphora with a key frieze on the shoulder and rays at the foot.
 * Local box: x -32..32, y 0..112.
 */
export function amphora(c, x, y, s, id = "amph") {
  const half = "C7 14 7 20 8 26C18 30 30 38 30 54C30 74 16 88 7 97L6 101L12 107L12 111";
  const right = `M0 0H11V5L8 8${half}H0`;
  const left = `M0 0H-11V5L-8 8C-7 14 -7 20 -8 26C-18 30 -30 38 -30 54C-30 74 -16 88 -7 97L-6 101L-12 107L-12 111H0`;
  const body = `M-11 0H11V5L8 8C7 14 7 20 8 26C18 30 30 38 30 54C30 74 16 88 7 97L6 101L12 107L12 111H-12L-12 107L-6 101L-7 97C-16 88 -30 74 -30 54C-30 38 -18 30 -8 26C-7 20 -7 14 -8 8L-11 5Z`;
  // Handles, double-cut.
  const handles = "M7.5 11C19 6 25 14 21 33M8 15.5C15 12 19 18 17.3 31M-7.5 11C-19 6 -25 14 -21 33M-8 15.5C-15 12 -19 18 -17.3 31";
  // Frieze: rules, and a small running key between them.
  let key = "";
  const u = 0.62;
  for (let i = -4; i < 4; i++) {
    const kx = i * 10 * u;
    key += `M${r1(kx)} ${r1(41 + 9 * u)}V${r1(41 + u)}H${r1(kx + 8 * u)}V${r1(41 + 7 * u)}H${r1(kx + 4 * u)}V${r1(41 + 5 * u)}H${r1(kx + 6 * u)}V${r1(41 + 3 * u)}H${r1(kx + 2 * u)}V${r1(41 + 9 * u)}H${r1(kx + 10 * u)}`;
  }
  const bands = "M-25 39H25M-27.5 48.5H27.5M-27 71H27M-25 75H25";
  let rays = "";
  for (let i = -3; i <= 3; i++) {
    const bx = i * 4.6;
    rays += `M${r1(bx - 2)} 76.5L${r1(bx * 0.45)} 93L${r1(bx + 2)} 76.5`;
  }
  const shade = "M12 29C24 36 29 45 29 54C29 73 17 86 8 96C16 84 22 70 22 56C22 46 18 36 12 29Z";
  return {
    defs: hatch(`${id}-h`, c, { gap: 2.2, angle: 50, width: 0.55 }),
    svg: place(
      x,
      y,
      s,
      `<clipPath id="${id}-c"><path d="${body}"/></clipPath>` +
        `<path d="${shade}" fill="url(#${id}-h)"/>` +
        `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="${right}${left}" stroke-width="1.3"/>` +
        `<path d="${handles}" stroke-width="1.1"/>` +
        `<g clip-path="url(#${id}-c)"><path d="${bands}" stroke-width=".9"/><path d="${key}" stroke-width=".8" stroke-linecap="square"/><path d="${rays}" stroke-width=".8"/></g>` +
        `<path d="M-9 4H9M-11 107H11" stroke-width=".7"/></g>`,
    ),
  };
}

/**
 * Athena's owl on a coin, after the Athenian tetradrachm, with an olive
 * sprig. Local box: centre 0, 0, radius 58.
 */
export function owlCoin(c, x, y, s, id = "owl", fill = "none") {
  const outline =
    "M-13 -40C-22 -32 -23 -22 -20 -14C-27 -4 -27 18 -16 30L-8 35L0 41L8 35L16 30C27 18 27 -4 20 -14C23 -22 22 -32 13 -40L6 -31Q0 -33 -6 -31Z";
  // Chest feathers: rows of small scales, clipped to the body.
  let scales = "";
  for (let row = 0; row < 6; row++) {
    const yy = -4 + row * 6.2;
    const off = row % 2 ? 3 : 0;
    for (let xx = -24 + off; xx <= 24; xx += 6) scales += `M${r1(xx - 3)} ${r1(yy)}q3 3.6 6 0`;
  }
  const wings =
    "M-20 -11C-26 4 -23 19 -14 29L-10.5 26.5C-17 16 -18.5 4 -15.5 -7Z M20 -11C26 4 23 19 14 29L10.5 26.5C17 16 18.5 4 15.5 -7Z";
  const brows = "M-18 -23Q-9 -31.5 0 -24.5Q9 -31.5 18 -23";
  const eyes = `<circle cx="-8.6" cy="-19.5" r="7.2"/><circle cx="8.6" cy="-19.5" r="7.2"/><circle cx="-8.6" cy="-19.5" r="4.4"/><circle cx="8.6" cy="-19.5" r="4.4"/>`;
  const feet = "M-24 36H24 M-11 31.5l-2 4.5M-9 32v4M-7 31.5l2 4.5 M11 31.5l2 4.5M9 32v4M7 31.5l-2 4.5";
  // Olive sprig, top left, and a crescent, as on the coin.
  let sprig = "M-44 -18C-38 -26 -31 -33 -22 -38";
  const leaves = [
    [-40, -23, -128],
    [-35, -29, -40],
    [-29, -33, -125],
    [-25, -36.5, -30],
  ];
  let leafD = "";
  for (const [lx, ly, a] of leaves) leafD += `<path transform="translate(${lx} ${ly}) rotate(${a})" d="M0 0C2.5 -2 7 -2 9 0C7 2 2.5 2 0 0Z"/>`;
  const crescent = "M36 -36A7 7 0 1 0 41 -24A5.5 5.5 0 1 1 36 -36Z";
  return {
    defs: hatch(`${id}-h`, c, { gap: 2.1, angle: 60, width: 0.55 }),
    svg: place(
      x,
      y,
      s,
      `<clipPath id="${id}-c"><path d="${outline}"/></clipPath>` +
        `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">` +
        `<circle r="57" stroke-width="1.3"/><circle r="52" stroke-width="1.8" stroke-dasharray=".1 3.6"/><circle r="48.5" stroke-width=".6"/>` +
        `<path d="${wings}" fill="url(#${id}-h)" stroke-width=".9"/>` +
        `<g clip-path="url(#${id}-c)"><path d="${scales}" stroke-width=".75"/></g>` +
        `<path d="${outline}" stroke-width="1.3"/>` +
        `<path d="${brows}" stroke-width="1"/>` +
        `<g stroke-width="1" fill="${fill}">${eyes}</g>` +
        `<path d="${feet}" stroke-width="1.1"/>` +
        `<path d="${sprig}" stroke-width="1"/><g stroke-width=".9" fill="${fill}">${leafD}</g>` +
        `<path d="${crescent}" stroke-width="1"/>` +
        `</g>` +
        `<g fill="${c}"><circle cx="-8.6" cy="-19.5" r="2.1"/><circle cx="8.6" cy="-19.5" r="2.1"/><path d="M-2.2 -15.5L0 -9L2.2 -15.5Z"/></g>`,
    ),
  };
}

/**
 * A laurel wreath, open at the top, tied at the foot. Local box: centre 0, 0;
 * `R` is the radius of the stems.
 */
export function laurel(c, x, y, R, { fill = "none", leafScale = 1, sweep = 150 } = {}) {
  let stems = "";
  let leaves = "";
  const L = R * 0.3 * leafScale;
  for (const side of [-1, 1]) {
    // a: degrees travelled from the foot up one side; 0 is the bottom.
    const pos = (a) => {
      const th = ((90 - side * a) * Math.PI) / 180;
      return [R * Math.cos(th), R * Math.sin(th)];
    };
    const pts = [];
    for (let a = 6; a <= sweep; a += 2) pts.push(pos(a));
    stems += "M" + pts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join("L");
    for (let a = 14; a <= sweep - 2; a += 12.5) {
      const [px, py] = pos(a);
      const [qx, qy] = pos(a + 1);
      const tan = (Math.atan2(qy - py, qx - px) * 180) / Math.PI;
      const len = L * (1 - (a / sweep) * 0.4);
      for (const out of [1, -1]) {
        const ang = tan + out * 36;
        leaves += `<path transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(ang)})" d="M0 0C${r1(len * 0.25)} ${r1(-len * 0.21)} ${r1(len * 0.75)} ${r1(-len * 0.21)} ${r1(len)} 0C${r1(len * 0.75)} ${r1(len * 0.21)} ${r1(len * 0.25)} ${r1(len * 0.21)} 0 0ZM${r1(len * 0.15)} 0H${r1(len * 0.8)}"/>`;
      }
    }
    // A leaf at the tip.
    const [tx, ty] = pos(sweep);
    const [ux, uy] = pos(sweep + 1);
    const tip = (Math.atan2(uy - ty, ux - tx) * 180) / Math.PI;
    const tl = L * 0.6;
    leaves += `<path transform="translate(${r1(tx)} ${r1(ty)}) rotate(${r1(tip)})" d="M0 0C${r1(tl * 0.25)} ${r1(-tl * 0.21)} ${r1(tl * 0.75)} ${r1(-tl * 0.21)} ${r1(tl)} 0C${r1(tl * 0.75)} ${r1(tl * 0.21)} ${r1(tl * 0.25)} ${r1(tl * 0.21)} 0 0Z"/>`;
  }
  // The tie at the foot.
  const tie = `M-4 ${r1(R)}C-10 ${r1(R + 7)} -12 ${r1(R + 12)} -7 ${r1(R + 15)}M4 ${r1(R)}C10 ${r1(R + 7)} 12 ${r1(R + 12)} 7 ${r1(R + 15)}`;
  return {
    defs: "",
    svg: place(
      x,
      y,
      1,
      `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="${stems}" stroke-width="1.1"/><g fill="${fill}" stroke-width=".85">${leaves}</g><path d="${tie}" stroke-width="1"/><ellipse cx="0" cy="${r1(R)}" rx="3.2" ry="2.4" fill="${fill}" stroke-width="1"/></g>`,
    ),
  };
}

/**
 * A lyre: tortoise-shell sound box, two curved arms, the yoke and seven
 * strings. Local box: x -34..34, y 0..104.
 */
export function lyre(c, x, y, s, id = "lyre") {
  const armR = "M13 80C30 66 36 46 27 28C22 18 22 8 32 2C34 1 36 3 35 5";
  const armR2 = "M10 77C25 64 30 46 23 29C19 20 19 10 27 4";
  // The left arm is the right one mirrored: negate every x.
  const mirror = (p) => p.replace(/(M|C| )(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, sep, a, b) => `${sep}${-a} ${b}`);
  const armL = mirror(armR);
  const armL2 = mirror(armR2);
  const box = "M-22 76C-27 102 27 102 22 76C14 71 -14 71 -22 76Z";
  const shell = "M-15 80L-6 77L6 77L15 80M-17 88L-7 84L7 84L17 88M-7 77V84M7 77V84M0 84V97M-7 84L-12 95M7 84L12 95";
  let strings = "";
  for (let i = -3; i <= 3; i++) strings += `M${i * 3} 17V83`;
  return {
    defs: hatch(`${id}-h`, c, { gap: 2.2, angle: 45, width: 0.55 }),
    svg: place(
      x,
      y,
      s,
      `<path d="M-20 90C-18 98 18 98 20 90C10 95 -10 95 -20 90Z" fill="url(#${id}-h)"/>` +
        `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="${armR}${armL}" stroke-width="1.4"/><path d="${armR2}${armL2}" stroke-width=".8"/>` +
        `<path d="M-29 15H29M-29 19H29" stroke-width="1.1"/>` +
        `<path d="${box}" stroke-width="1.3"/><path d="${shell}" stroke-width=".75"/>` +
        `<path d="${strings}" stroke-width=".6"/>` +
        `<path d="M-12 83H12" stroke-width="1.6"/>` +
        `</g><g fill="${c}"><circle cx="-31" cy="17" r="2.6"/><circle cx="31" cy="17" r="2.6"/></g>`,
    ),
  };
}

/** A roundel: a ring cut twice, for tool logos and project marks. */
export function roundel(c, cx, cy, r, fill) {
  return (
    `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" stroke="${c}" stroke-width="1.1"/>` +
    `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r - 3.2)}" fill="none" stroke="${c}" stroke-width=".55" stroke-opacity=".9"/>`
  );
}

/** The project marks. Local box: about -15..15. Drawn in outline. */
const MARKS = {
  // OptiLearn: an oil lamp, the lamp of learning.
  lamp: "M-13 4C-13 -3 6 -4 9 0L15 -2C16.5 -1 15.5 2 13.5 2.4L8 5C2 9 -13 9 -13 4Z M-13 2C-18 0.5 -18 -5 -13 -5 M-6 8.4V11H4V8 M14.5 -3.5C12.5 -7 14.5 -10 15.5 -14C17.5 -10 18 -6.5 15.5 -3.5 M-4.5 -0.6A1.8 1.8 0 1 0 -4.49 -0.6",
  // OptiConvo: a theatre mask.
  mask: "M-12 -13C-4 -17 4 -17 12 -13C13 -2 10 9 0 15C-10 9 -13 -2 -12 -13Z M-9.5 -5Q-6.5 -8.5 -3 -5Q-6.5 -2.8 -9.5 -5Z M9.5 -5Q6.5 -8.5 3 -5Q6.5 -2.8 9.5 -5Z M-6.5 4.5Q0 10.5 6.5 4.5Q0 7.8 -6.5 4.5Z M-10.5 -9.5Q-6.5 -12 -2.5 -9 M10.5 -9.5Q6.5 -12 2.5 -9 M0 -6V2",
  // Medusa: a round shield with the Gorgon's snakes.
  shield:
    "M14.5 0A14.5 14.5 0 1 0 14.49 0.1 M11 0A11 11 0 1 0 10.99 0.1 M5 0A5 5 0 1 0 4.99 0.1" +
    [0, 60, 120, 180, 240, 300]
      .map((a) => {
        const th = (a * Math.PI) / 180;
        const p = (r, w) => [r * Math.cos(th) - w * Math.sin(th), r * Math.sin(th) + w * Math.cos(th)];
        const [x0, y0] = p(5.4, 0);
        const [x1, y1] = p(7, 1.6);
        const [x2, y2] = p(8.4, -1.6);
        const [x3, y3] = p(9.8, 0.6);
        return `M${r1(x0)} ${r1(y0)}C${r1(x1)} ${r1(y1)} ${r1(x2)} ${r1(y2)} ${r1(x3)} ${r1(y3)}`;
      })
      .join("") +
    "M-2.5 -1.2H-1M1 -1.2H2.5M-2 2Q0 3.3 2 2",
  // AI agent for stocks: a balance, weighing buy against sell.
  scales: "M-14 -7.5L14 -4.5 M0 -13V12 M-6 13H6 M-4 12H4 M-14 -7.5L-18 3M-14 -7.5L-10 3 M-19 3Q-14 8.5 -9 3Z M14 -4.5L10 5.5M14 -4.5L18 5.5 M9 5.5Q14 11 19 5.5Z M1.5 -13.5A1.5 1.5 0 1 0 1.49 -13.4",
  // GymBro: halteres, the Greek jumping weights.
  halteres: "M-15 -4C-15 -10 -8 -10 -6 -6L6 -6C8 -10 15 -10 15 -4V4C15 10 8 10 6 6H-6C-8 10 -15 10 -15 4Z M-6 -6V6M6 -6V6 M-3 -6V6M0 -6V6M3 -6V6 M-11 -4V4M11 -4V4",
  // T20 predictor: a kantharos, the two-handled prize cup.
  cup: "M-9 -7H9C9 2 5 6.5 0 6.5C-5 6.5 -9 2 -9 -7Z M-10.5 -7H10.5 M-9 -4.5C-16 -4.5 -17.5 -14 -10.5 -14.5C-8.5 -14.6 -8 -12 -8.6 -10 M9 -4.5C16 -4.5 17.5 -14 10.5 -14.5C8.5 -14.6 8 -12 8.6 -10 M-1.6 6.5V11M1.6 6.5V11 M-7 14H7 M-7 14C-5.5 11.5 -3 11 -1.6 11M7 14C5.5 11.5 3 11 1.6 11 M-8.6 -2.5H8.6 M-6.8 2.5H6.8",
  // TopGun Infinite: a pair of wings.
  wings: "M-2 -1Q-9 -13 -17 -11Q-14 -6 -2 2 M-2 2Q-11 -6 -17 -3Q-13 2 -2 5 M-2 5Q-10 1 -15 5Q-10 9 -2 8 M2 -1Q9 -13 17 -11Q14 -6 2 2 M2 2Q11 -6 17 -3Q13 2 2 5 M2 5Q10 1 15 5Q10 9 2 8 M-2 -1V8M2 -1V8",
  // QuantLib: an abacus.
  abacus: "M-14 -11H14V11H-14Z M-14 -5H14M-14 0H14M-14 5H14 M-4 -11V11",
};
const BEADS = {
  abacus: [
    [-11, -5], [-8, -5], [3, -5], [9.5, -5],
    [-11, 0], [0, 0], [3, 0], [6, 0], [11, 0],
    [-8, 5], [-1, 5], [6, 5], [9, 5],
  ],
};

export function mark(name, c, x, y, s = 1, fill = "none") {
  const beads = (BEADS[name] ?? []).map(([bx, by]) => `<ellipse cx="${bx}" cy="${by}" rx="1.4" ry="2"/>`).join("");
  return place(
    x,
    y,
    s,
    `<path d="${MARKS[name]}" fill="none" stroke="${c}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>` +
      (beads ? `<g fill="${fill}" stroke="${c}" stroke-width=".9">${beads}</g>` : ""),
  );
}

/** Small icons for the buttons and the facts. Local box: -8..8. */
const ICONS = {
  website: "M7 0A7 7 0 1 0 6.99 0.1 M2.8 0A2.8 7 0 1 0 2.79 0.1 M-7 0H7M-6 -3.6H6M-6 3.6H6",
  email: "M-8 -5.5H8V5.5H-8Z M-8 -5.5L0 1L8 -5.5",
  call: "M-7 -5.5H7V7H-7Z M-7 -2H7 M-3.6 -8V-4M3.6 -8V-4 M-3.5 1.5h.1M0 1.5h.1M3.5 1.5h.1M-3.5 4.4h.1M0 4.4h.1",
  linkedin: "M-7 -5Q-7 -7 -5 -7H5Q7 -7 7 -5V5Q7 7 5 7H-5Q-7 7 -7 5Z M-3.5 -0.8V4.4 M-3.5 -3.4h.1 M-0.4 4.4V-0.8M-0.4 1.2C-0.4 -1.6 3.8 -1.8 3.8 1V4.4",
  pr: "M-4 -3.4V3.4 M4 3.4V-1.5Q4 -4.6 1 -4.6H-0.5 M1.5 -6.6L-0.5 -4.6L1.5 -2.6 M-2.2 -5.2A1.8 1.8 0 1 0 -2.21 -5.1 M-2.2 5.2A1.8 1.8 0 1 0 -2.21 5.3 M5.8 5.2A1.8 1.8 0 1 0 5.79 5.3",
  demo: "M7 0A7 7 0 1 0 6.99 0.1 M-2.2 -3.6V3.6L3.6 0Z",
  star: "M0 -5.6L1.6 -1.9L5.4 -1.7L2.5 0.8L3.4 4.6L0 2.5L-3.4 4.6L-2.5 0.8L-5.4 -1.7L-1.6 -1.9Z",
  fork: "M-3.7 -3.4V-2Q-3.7 0.6 0 0.6Q3.7 0.6 3.7 -2V-3.4 M0 0.6V3.4 M-1.9 -5.1A1.8 1.8 0 1 0 -1.91 -5 M5.5 -5.1A1.8 1.8 0 1 0 5.49 -5 M1.8 5.1A1.8 1.8 0 1 0 1.79 5.2",
  arrow: "M-3 3L3 -3M-1.2 -3H3V0.8",
};

export function icon(name, c, x, y, s = 1, width = 1.3) {
  return place(x, y, s, `<path d="${ICONS[name]}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`);
}

/** A logo from Simple Icons (24 x 24), centred on x, y at `size`. */
export function brand(si, c, x, y, size) {
  const s = size / 24;
  return `<path transform="translate(${r1(x - size / 2)} ${r1(y - size / 2)}) scale(${+s.toFixed(4)})" fill="${c}" d="${si.path}"/>`;
}
