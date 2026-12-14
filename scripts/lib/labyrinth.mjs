// 4. The labyrinth: a top-down plan in thin lines. Each featured project is a
// chamber on the one true path, which Ariadne's thread follows from the
// entrance at the top to daylight at the bottom. Below the plan, one row of
// inscribed tablets per project carries its links.
import { W, doc, arrow } from "./svg.mjs";
import { line, textPath, measure } from "./text.mjs";

const S = 30; // cell size
const COLS = 28;
const X0 = (W - COLS * S) / 2;
const TOP = 196; // top of the plan
const ROOM_W = 11;
const ROOM_H = 5;

// Chamber positions (column, row of the top-left cell), zigzagging down.
const SLOTS = [
  [1, 2],
  [16, 9],
  [1, 16],
  [16, 23],
  [8, 30],
];

function rng(seed) {
  let s = seed % 2147483647;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

function buildMaze(n, seed) {
  const rows = SLOTS[n - 1][1] + ROOM_H + 3;
  const rnd = rng(seed);
  const id = (r, c) => r * COLS + c;
  const room = new Int16Array(rows * COLS).fill(-1);
  const rooms = SLOTS.slice(0, n).map(([c0, r0], k) => {
    for (let r = r0; r < r0 + ROOM_H; r++) for (let c = c0; c < c0 + ROOM_W; c++) room[id(r, c)] = k;
    return { c0, r0 };
  });
  const used = new Uint8Array(rows * COLS);
  const links = new Set(); // "a-b" with a < b
  const link = (a, b) => links.add(a < b ? `${a}-${b}` : `${b}-${a}`);
  const nbrs = (cell) => {
    const r = Math.floor(cell / COLS);
    const c = cell % COLS;
    const out = [];
    if (r > 0) out.push(id(r - 1, c));
    if (r < rows - 1) out.push(id(r + 1, c));
    if (c > 0) out.push(id(r, c - 1));
    if (c < COLS - 1) out.push(id(r, c + 1));
    return out.filter((x) => room[x] < 0);
  };
  const rc = (cell) => [Math.floor(cell / COLS), cell % COLS];

  // Doors: in through the top edge, out through the bottom edge, on the side
  // nearest the way on.
  const entrance = id(0, 14);
  const exit = id(rows - 1, 13);
  const doors = rooms.map(({ c0, r0 }, k) => {
    const prevC = k === 0 ? 14 : SLOTS[k - 1][0] + ROOM_W / 2;
    const nextC = k === n - 1 ? 13 : SLOTS[k + 1][0] + ROOM_W / 2;
    const pick = (towards) => Math.max(c0 + 1, Math.min(c0 + ROOM_W - 2, Math.round(towards > c0 + ROOM_W / 2 ? c0 + ROOM_W - 2 : c0 + 1)));
    return { inn: id(r0 - 1, pick(prevC)), out: id(r0 + ROOM_H, pick(nextC)) };
  });

  // Carve a winding path from a to b through unused cells.
  const reserved = new Set(doors.flatMap((d) => [d.inn, d.out]).concat([entrance, exit]));
  function carve(a, b) {
    const [br, bc] = rc(b);
    const stack = [a];
    const seen = new Set([a]);
    const parent = new Map();
    while (stack.length) {
      const cur = stack[stack.length - 1];
      if (cur === b) break;
      const options = nbrs(cur).filter((x) => !used[x] && !seen.has(x) && (x === b || !reserved.has(x)));
      if (!options.length) {
        stack.pop();
        continue;
      }
      options.sort((x, y) => {
        const [xr, xc] = rc(x);
        const [yr, yc] = rc(y);
        const dx = Math.abs(xr - br) + Math.abs(xc - bc) + rnd() * 7;
        const dy = Math.abs(yr - br) + Math.abs(yc - bc) + rnd() * 7;
        return dx - dy;
      });
      const next = options[0];
      seen.add(next);
      parent.set(next, cur);
      stack.push(next);
    }
    if (stack[stack.length - 1] !== b) return null;
    for (const cell of stack) used[cell] = 1;
    for (let i = 1; i < stack.length; i++) link(stack[i - 1], stack[i]);
    return stack;
  }

  const legs = [];
  let from = entrance;
  for (const d of doors) {
    const leg = carve(from, d.inn);
    if (!leg) return null;
    legs.push(leg);
    from = d.out;
    used[d.out] = 1;
  }
  const last = carve(from, exit);
  if (!last) return null;
  legs.push(last);

  // Fill every other cell with dead ends grown from the path.
  const frontier = [];
  for (let i = 0; i < rows * COLS; i++) if (used[i]) frontier.push(i);
  while (frontier.length) {
    const k = Math.floor(rnd() * frontier.length);
    const cur = frontier[k];
    const options = nbrs(cur).filter((x) => !used[x]);
    if (!options.length) {
      frontier.splice(k, 1);
      continue;
    }
    const next = options[Math.floor(rnd() * options.length)];
    used[next] = 1;
    link(cur, next);
    frontier.push(next);
  }
  for (let i = 0; i < rows * COLS; i++) if (room[i] < 0 && !used[i]) return null;

  return { rows, room, links, rooms, doors, legs, entrance, exit, rc };
}

function maze(n) {
  for (let seed = 20261; seed < 20261 + 400; seed++) {
    const m = buildMaze(n, seed);
    if (m) return m;
  }
  throw new Error("No maze found");
}

/** Wall segments, merged into long runs. */
function walls(m) {
  const { rows, room, links } = m;
  const id = (r, c) => r * COLS + c;
  const open = (a, b) => links.has(a < b ? `${a}-${b}` : `${b}-${a}`) || (room[a] >= 0 && room[a] === room[b]);
  const isDoor = (a, b) => {
    for (const d of m.doors) {
      if ((a === d.inn || a === d.out) && room[b] >= 0) return true;
      if ((b === d.inn || b === d.out) && room[a] >= 0) return true;
    }
    return false;
  };
  const h = []; // [y, x1, x2, heavy]
  const v = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < COLS; c++) {
      const a = r > 0 ? id(r - 1, c) : -1;
      const b = r < rows ? id(r, c) : -1;
      let wall;
      if (a < 0) wall = b !== m.entrance;
      else if (b < 0) wall = a !== m.exit;
      else wall = !open(a, b) && !isDoor(a, b);
      if (wall) {
        const heavy = (a >= 0 && room[a] >= 0) !== (b >= 0 && room[b] >= 0);
        h.push([r, c, heavy]);
      }
    }
  }
  for (let c = 0; c <= COLS; c++) {
    for (let r = 0; r < rows; r++) {
      const a = c > 0 ? id(r, c - 1) : -1;
      const b = c < COLS ? id(r, c) : -1;
      const wall = a < 0 || b < 0 || !open(a, b);
      if (wall) {
        const heavy = (a >= 0 && room[a] >= 0) !== (b >= 0 && room[b] >= 0);
        v.push([c, r, heavy]);
      }
    }
  }
  const merge = (list, horiz, heavyWanted) => {
    let d = "";
    const byLine = new Map();
    for (const [k, i, heavy] of list) {
      if (heavy !== heavyWanted) continue;
      if (!byLine.has(k)) byLine.set(k, []);
      byLine.get(k).push(i);
    }
    for (const [k, idx] of byLine) {
      idx.sort((a, b) => a - b);
      let start = idx[0];
      let prev = idx[0];
      const flush = () => {
        if (horiz) d += `M${X0 + start * S} ${TOP + k * S}H${X0 + (prev + 1) * S}`;
        else d += `M${X0 + k * S} ${TOP + start * S}V${TOP + (prev + 1) * S}`;
      };
      for (let j = 1; j < idx.length; j++) {
        if (idx[j] === prev + 1) prev = idx[j];
        else {
          flush();
          start = prev = idx[j];
        }
      }
      flush();
    }
    return d;
  };
  return {
    thin: merge(h, true, false) + merge(v, false, false),
    heavy: merge(h, true, true) + merge(v, false, true),
  };
}

/** Ariadne's thread: through the corridors, and round the inside of each chamber. */
function thread(m) {
  const centre = (cell) => {
    const [r, c] = m.rc(cell);
    return [X0 + (c + 0.5) * S, TOP + (r + 0.5) * S];
  };
  const pts = [[X0 + 14.5 * S, TOP - 40]];
  m.legs.forEach((leg, k) => {
    for (const cell of leg) pts.push(centre(cell));
    if (k < m.rooms.length) {
      const { c0, r0 } = m.rooms[k];
      const inset = 9;
      const L = X0 + c0 * S + inset;
      const R = X0 + (c0 + ROOM_W) * S - inset;
      const T = TOP + r0 * S + inset;
      const B = TOP + (r0 + ROOM_H) * S - inset;
      const [ix] = centre(m.doors[k].inn);
      const [ox] = centre(m.doors[k].out);
      const side = ix + ox < L + R ? L : R;
      pts.push([ix, T], [side, T], [side, B], [ox, B]);
    }
  });
  const [ex, ey] = pts[pts.length - 1];
  pts.push([ex, ey + 70]);
  return "M" + pts.map(([x, y]) => `${x} ${y}`).join("L");
}

export function labyrinth(t, fonts, content) {
  const c = content.projects;
  const dark = t.mode === "dark";
  const items = c.items.slice(0, SLOTS.length);
  const m = maze(items.length);
  const mazeH = m.rows * S;
  const exitX = X0 + 13.5 * S;
  const exitY = TOP + mazeH;
  const H = exitY + 200;

  const title = line(fonts.display, c.title, { size: 112, x: W / 2, y: 132, anchor: "middle" });
  const w = walls(m);

  // Chamber floors and inscriptions.
  let floors = "";
  let labels = "";
  let names = "";
  let numbers = "";
  items.forEach((p, k) => {
    const { c0, r0 } = m.rooms[k];
    const x = X0 + c0 * S;
    const y = TOP + r0 * S;
    floors += `<rect x="${x}" y="${y}" width="${ROOM_W * S}" height="${ROOM_H * S}" fill="${t.paper}"/>`;
    const tx = x + 30;
    numbers += line(fonts.sansMedium, String(k + 1).padStart(2, "0"), { size: 13, x: tx, y: y + 38, tracking: 0.16 }).d;
    names += line(fonts.display, p.name, { size: 34, x: tx, y: y + 78 }).d;
    labels += textPath(fonts.serif, p.line, { size: 18.5, x: tx, y: y + 106, maxWidth: ROOM_W * S - 60, leading: 23, fill: t.soft }).d;
  });

  // Daylight through the exit.
  const sun = dark ? "#dfe6ff" : "#ffffff";
  let rays = "";
  for (let i = -5; i <= 5; i++) {
    const a = (i * 9 * Math.PI) / 180;
    const len = 160 - Math.abs(i) * 7;
    rays += `M${exitX + i * 2} ${exitY}L${(exitX + Math.sin(a) * len).toFixed(1)} ${(exitY + Math.cos(a) * len).toFixed(1)}`;
  }
  const daylight =
    `<ellipse cx="${exitX}" cy="${exitY}" rx="300" ry="190" fill="url(#day)"/>` +
    `<path d="${rays}" stroke="url(#rays)" stroke-width="${dark ? 1 : 1.3}"/>`;

  const lineW = 1.3;
  const body =
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
    `<path fill="${t.display}" d="${title.d}"/>` +
    `<rect x="${X0}" y="${TOP}" width="${COLS * S}" height="${mazeH}" fill="${t.floor}"/>` +
    floors +
    daylight +
    `<path d="${w.thin}" fill="none" stroke="${t.line}" stroke-width="${lineW}" stroke-linecap="square"/>` +
    `<path d="${w.heavy}" fill="none" stroke="${t.line}" stroke-width="2.6" stroke-linecap="square"/>` +
    `<path d="${thread(m)}" fill="none" stroke="${t.thread}" stroke-width="1.6" stroke-dasharray="5 4" stroke-linejoin="round" opacity=".9"/>` +
    `<path fill="${t.line}" d="${numbers}"/>` +
    `<path fill="${t.display}" d="${names}"/>` +
    `<path fill="${t.soft}" d="${labels}"/>`;

  const list = items.map((p, k) => `${k + 1}. ${p.name}: ${p.line}.`).join(" ");
  return doc({
    h: H,
    title: `Projects, drawn as the plan of a labyrinth. A thread runs from the entrance through five chambers to daylight at the exit. ${list}`,
    defs: `<linearGradient id="rays" gradientUnits="userSpaceOnUse" x1="0" y1="${exitY}" x2="0" y2="${exitY + 160}"><stop offset="0" stop-color="${dark ? "#dfe6ff" : "#8c9ee6"}" stop-opacity="${dark ? 0.5 : 0.9}"/><stop offset="1" stop-color="${dark ? "#dfe6ff" : "#8c9ee6"}" stop-opacity="0"/></linearGradient><radialGradient id="day"><stop offset="0" stop-color="${sun}" stop-opacity="${dark ? 0.55 : 1}"/><stop offset=".5" stop-color="${sun}" stop-opacity="${dark ? 0.18 : 0.75}"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient>`,
    body,
  });
}

// --- Tablets -----------------------------------------------------------------

export const TAB = 17; // percent of the column for one link tablet
export const PAD = 3; // percent added to the last tablet in a row, for the right margin
const ROW_H = 76;

/** Row images, as [file name, svg] pairs. Names: tab-<slug>, tab-link-<label>, tab-end. */
export function tablets(t, fonts, content) {
  const out = [];
  const dark = t.mode === "dark";
  const items = content.projects.items;
  const stone = dark ? "#15171e" : "#fbfaf7";

  const tabletShape = (x, w) =>
    `<rect x="${x}" y="12" width="${w}" height="${ROW_H - 24}" fill="${stone}" stroke="${t.hairline}"/>` +
    `<rect x="${x + 5}" y="17" width="${w - 10}" height="${ROW_H - 34}" fill="none" stroke="${t.line}" stroke-opacity="${dark ? 0.45 : 0.35}"/>`;

  items.forEach((p, k) => {
    const pct = 100 - TAB * p.links.length - PAD;
    const w = (W * pct) / 100;
    const num = line(fonts.sansMedium, String(k + 1).padStart(2, "0"), { size: 13, x: 40, y: 44, tracking: 0.16 });
    const name = line(fonts.display, p.name, { size: 30, x: 76, y: 49 });
    const lead = `M${76 + name.width + 14} 38.5H${w - 16}`;
    const svg = doc({
      w,
      h: ROW_H,
      title: `${p.name}`,
      body:
        `<rect width="${w}" height="${ROW_H}" fill="${t.bg}"/>` +
        `<path fill="${t.line}" d="${num.d}"/>` +
        `<path fill="${t.display}" d="${name.d}"/>` +
        `<path d="${lead}" stroke="${t.hairline}" stroke-dasharray="2 4"/>`,
      grainOpacity: 0.32,
    });
    out.push([`tab-${slug(p.name)}`, svg]);
  });

  // Each label twice: in the row, and last in the row with the right margin.
  const labels = [...new Set(items.flatMap((p) => p.links.map((l) => l.label)))];
  for (const label of labels) {
    for (const end of [false, true]) {
      const tw = (W * TAB) / 100;
      const w = end ? (W * (TAB + PAD)) / 100 : tw;
      const text = line(fonts.sansMedium, label, { size: 13.5, tracking: 0.12, upper: true, x: 0, y: 0 });
      const x0 = (tw - (text.width + 18)) / 2;
      const placed = line(fonts.sansMedium, label, { size: 13.5, tracking: 0.12, upper: true, x: x0, y: 43 });
      out.push([
        `tab-link-${slug(label)}${end ? "-end" : ""}`,
        doc({
          w,
          h: ROW_H,
          title: label,
          body:
            `<rect width="${w.toFixed(2)}" height="${ROW_H}" fill="${t.bg}"/>` +
            tabletShape(6, tw - 12) +
            `<path fill="${t.line}" d="${placed.d}"/>` +
            arrow(x0 + text.width + 8, 33, 9, t.line, 1.4),
        }),
      ]);
    }
  }
  return out;
}

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export { measure };
