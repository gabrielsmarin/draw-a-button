// Read a freehand stroke as a button: size, aspect and corner style.
// Robust box (ignores the overshoot where the stroke starts and ends), then how far the
// stroke stays from each corner: a sharp corner passes close to it, a round one cuts
// across. For a rounded corner of radius r the gap to the box corner is r(√2 − 1).

/** @typedef {[number, number]} Point */

const quantile = (a, q) => {
  const b = [...a].sort((x, y) => x - y);
  return b[Math.min(b.length - 1, Math.max(0, Math.round(q * (b.length - 1))))];
};

/** Resample so long straight segments count as much as slow, dense ones. */
export function densify(points, step = 3) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = out[out.length - 1], [bx, by] = points[i];
    const n = Math.floor(Math.hypot(bx - ax, by - ay) / step);
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    if (!n) out.push(points[i]);
  }
  return out;
}

/**
 * @param {Point[]} points
 * @returns {{x:number,y:number,width:number,height:number,aspect:number,cornerScore:number,
 *   corner:'square'|'rounded'|'pill',iconOnly:boolean,name:string}|null}
 */
export function readSketch(points) {
  if (!Array.isArray(points) || points.length < 8) return null;
  const p = densify(points);
  const xs = p.map((a) => a[0]), ys = p.map((a) => a[1]);
  const x0 = quantile(xs, 0.02), x1 = quantile(xs, 0.98), y0 = quantile(ys, 0.02), y1 = quantile(ys, 0.98);
  const w = x1 - x0, h = y1 - y0;
  if (w < 20 || h < 14) return null;
  const d = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
    .map(([cx, cy]) => Math.min(...p.map(([x, y]) => Math.hypot(x - cx, y - cy))))
    .sort((a, b) => a - b);
  const q = (d[1] + d[2]) / 2 / (Math.SQRT2 - 1) / Math.min(w, h); // median of the four corners
  const corner = q < 0.2 ? 'square' : q < 0.4 ? 'rounded' : 'pill';
  const aspect = w / h, iconOnly = aspect < 1.45;
  const name = (iconOnly ? 'Icon · ' : '') + corner[0].toUpperCase() + corner.slice(1);
  return { x: x0, y: y0, width: w, height: h, aspect, cornerScore: q, corner, iconOnly, name };
}

export const RADIUS = { square: 2, rounded: 8, pill: 999 };
