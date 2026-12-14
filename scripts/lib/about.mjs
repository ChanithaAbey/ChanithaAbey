// 2. Athena: About, in three first-person sentences. The README links the
// whole image to chanitha.com.
import { W, doc, image, arrow } from "./svg.mjs";
import { line, textPath } from "./text.mjs";

export function about(t, fonts, content) {
  const c = content.about;
  const dark = t.mode === "dark";
  const H = 620;

  const athena = image(`athena-scan-${t.art}`, { cx: 210, bottom: H - 36, height: 548 });
  // A soft shadow where she stands.
  const shadow = `<ellipse cx="210" cy="${H - 40}" rx="140" ry="12" fill="${dark ? "#000" : "#62656e"}" opacity="${dark ? 0.55 : 0.18}" filter="url(#soft)"/>`;

  const x = 400;
  const title = line(fonts.display, c.title, { size: 112, x: x - 6, y: 168 });
  let y = 236;
  let paragraphs = "";
  for (const p of c.paragraphs) {
    const tp = textPath(fonts.serif, p, { size: 25, x, y, maxWidth: 450, leading: 36, fill: t.text, opacity: dark ? 0.92 : 1 });
    paragraphs += tp.svg;
    y += tp.lines * 36 + 16;
  }

  // The way through to the site.
  const cueY = y + 30;
  const cue = line(fonts.sansMedium, "chanitha.com", { size: 16, x, y: cueY, tracking: 0.14, upper: true });
  const rule = `<path d="M${x} ${cueY + 12}H${x + cue.width + 30}" stroke="${t.line}" stroke-width="1.4"/>`;

  const body =
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>` +
    shadow +
    athena.svg +
    `<path fill="${t.display}" d="${title.d}"/>` +
    paragraphs +
    `<path fill="${t.line}" d="${cue.d}"/>` +
    arrow(x + cue.width + 14, cueY - 12, 11, t.line) +
    rule;

  return doc({
    h: H,
    title: `About. ${c.paragraphs.join(" ")} A marble statue of Athena stands beside the text.`,
    defs: `<filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>`,
    body,
  });
}
