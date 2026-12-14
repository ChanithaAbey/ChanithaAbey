// 1. The sky: the site's hero gradient, two marble columns, the name.
import { W, doc, image, art } from "./svg.mjs";
import { line, textPath } from "./text.mjs";

export function sky(t, fonts, content) {
  const H = 620;
  const dark = t.mode === "dark";
  const c = content.sky;

  const gradient = dark
    ? `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1330"/><stop offset=".38" stop-color="#172259"/><stop offset=".66" stop-color="#1d2c75"/><stop offset=".86" stop-color="#11173a"/><stop offset=".97" stop-color="${t.bg}"/></linearGradient>` +
      `<radialGradient id="glow" cx=".5" cy=".46" r=".5" gradientTransform="translate(.5 .46) scale(.78 .5) translate(-.5 -.46)"><stop offset="0" stop-color="#3752be" stop-opacity=".75"/><stop offset=".55" stop-color="#3752be" stop-opacity=".25"/><stop offset="1" stop-color="#3752be" stop-opacity="0"/></radialGradient>`
    : `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5068c6"/><stop offset=".2" stop-color="#7f93d8"/><stop offset=".46" stop-color="#a9b9e8"/><stop offset=".72" stop-color="#c9d4f0"/><stop offset=".97" stop-color="${t.bg}"/></linearGradient>` +
      `<radialGradient id="glow" cx=".5" cy=".46" r=".5" gradientTransform="translate(.5 .46) scale(.78 .5) translate(-.5 -.46)"><stop offset="0" stop-color="${t.bg}" stop-opacity=".9"/><stop offset=".5" stop-color="${t.bg}" stop-opacity=".55"/><stop offset="1" stop-color="${t.bg}" stop-opacity="0"/></radialGradient>`;

  // Clouds: cloud-b twice, the second flipped, drifting slowly.
  const cloud = art(`cloud-b-${t.art}`);
  const cw = 560;
  const ch = (cw * cloud.h) / cloud.w;
  const cloudOpacity = dark ? 0.32 : 0.95;
  const clouds =
    `<g class="drift a" opacity="${cloudOpacity}"><image href="${cloud.uri}" x="-60" y="18" width="${cw}" height="${ch.toFixed(1)}"/></g>` +
    `<g class="drift b" opacity="${cloudOpacity * 0.85}"><image href="${cloud.uri}" x="-960" y="70" width="${cw}" height="${ch.toFixed(1)}" transform="scale(-1 1)"/></g>`;

  // Stars at night, fixed positions so the build is stable.
  let stars = "";
  if (dark) {
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      const x = 20 + rnd() * 860;
      const y = 10 + rnd() * rnd() * 330;
      const r = 0.5 + rnd() * 1.1;
      stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#dfe6ff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
    }
  }

  // Columns on both sides, standing on the floor of the next section.
  const colH = 600;
  const left = image(`column-${t.art}`, { cx: 70, bottom: H - 4, height: colH, id: "col" });
  const right = `<use href="#col" x="${(W - 140).toFixed(1)}"/>`;
  const colShade = dark
    ? `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#colfade)"/>`
    : "";

  // The name: first name large, family name to the width between the columns.
  const nameColor = dark ? "#ffffff" : "#3752be";
  const first = line(fonts.display, c.name[0], { size: 118, x: W / 2, y: 262, anchor: "middle" });
  const family = line(fonts.display, c.name[1], { size: 64, x: W / 2, y: 344, anchor: "middle" });
  const sub = textPath(fonts.serif, c.line, {
    size: 23,
    x: W / 2,
    y: 404,
    anchor: "middle",
    maxWidth: 640,
    balance: true,
    leading: 33,
    fill: dark ? "#dfe6ff" : "#1b2350",
  });

  const style =
    `.drift{animation:drift 70s ease-in-out infinite alternate}` +
    `.b{animation-duration:95s;animation-direction:alternate-reverse}` +
    `@keyframes drift{from{transform:translateX(-26px)}to{transform:translateX(26px)}}` +
    `@media (prefers-reduced-motion:reduce){.drift{animation:none}}`;

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    stars +
    clouds +
    `<rect width="${W}" height="${H}" fill="url(#glow)"/>` +
    left.svg +
    right +
    colShade +
    `<path fill="${nameColor}" d="${first.d}${family.d}"/>` +
    sub.svg;

  return doc({
    h: H,
    title: c.alt,
    style,
    defs:
      gradient +
      (dark
        ? `<linearGradient id="colfade" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="${t.bg}" stop-opacity="0"/><stop offset="1" stop-color="${t.bg}" stop-opacity=".6"/></linearGradient>`
        : ""),
    body,
  });
}
