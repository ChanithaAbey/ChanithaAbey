// The running wave (Vitruvian scroll) the site draws between sections.
// Returns a closed path: the wave crests along the top, filled down to `bottom`.
export function waveBand({ x0 = -20, width, top, height, period = 76, bottom, flip = false }) {
  const h = height;
  const P = period;
  const n = Math.ceil((width + 40) / P) + 1;
  const pt = (u, v, base) => {
    const x = base + u * P;
    const y = flip ? top + h - v * h : top + v * h;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  let d = `M${x0} ${flip ? top - (bottom - top - h) : bottom}L${pt(0, 0.86, x0)}`;
  for (let i = 0; i < n; i++) {
    const b = x0 + i * P;
    d +=
      `C${pt(0.22, 0.86, b)} ${pt(0.3, 0.06, b)} ${pt(0.6, 0.05, b)}` + // back of the wave to the crest
      `C${pt(0.86, 0.04, b)} ${pt(0.92, 0.52, b)} ${pt(0.72, 0.64, b)}` + // the crest curling over
      `C${pt(0.58, 0.72, b)} ${pt(0.46, 0.56, b)} ${pt(0.53, 0.42, b)}` + // under the curl to its tip
      `C${pt(0.58, 0.33, b)} ${pt(0.68, 0.36, b)} ${pt(0.67, 0.45, b)}` + // the tip turning back
      `C${pt(0.66, 0.53, b)} ${pt(0.6, 0.55, b)} ${pt(0.62, 0.62, b)}` + // the eye
      `C${pt(0.66, 0.78, b)} ${pt(0.86, 0.86, b)} ${pt(1, 0.86, b)}`; // down to the trough
  }
  const xEnd = x0 + n * P;
  d += `L${xEnd} ${flip ? top - (bottom - top - h) : bottom}Z`;
  return d;
}
