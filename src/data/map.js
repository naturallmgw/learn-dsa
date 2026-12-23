// Lays out the home page's metro map. Each line follows a hand-drawn route (grid units,
// x right, y down, 45-degree bends only) and its stops are spaced evenly along it.
import { T } from './curriculum.js';

export const U = 46;               // pixels per grid unit
export const W = 30, H = 21;       // map size in grid units
export const HUB = [14, 10];       // the interchange every line leaves from

const ROUTES = {
  a: [[13, 10], [6, 10], [3, 13], [1, 13]],
  b: [[14.2, 9], [14.2, 6], [17.2, 3], [29, 3]],
  c: [[14.85, 9.55], [17.85, 6.55], [21.5, 6.55]],
  d: [[15, 10], [20, 10], [22, 8], [29, 8]],
  e: [[14.6, 10.6], [18, 14], [24, 14], [26, 12], [29, 12]],
  f: [[14.2, 11], [14.2, 15], [16.2, 17], [27, 17], [29, 19]],
  g: [[13.4, 10.6], [10.4, 13.6], [6.5, 13.6]],
  h: [[13.4, 9.4], [10, 6], [2, 6]],
  i: [[13.8, 11], [13.8, 18.5], [6, 18.5]],
  j: [[13.8, 9], [13.8, 4], [11.8, 2], [3, 2]],
  k: [[13.7, 10.9], [8.7, 15.9], [4, 15.9]],
  l: [[14.5, 9.2], [19, 4.7], [24, 4.7]],
};
// Foundations runs into the hub: its first stop is at the far end.
const INBOUND = new Set(['a']);

function len(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; }
function at(p, d) {
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= l + 1e-9) { const t = l ? d / l : 0; return [p[i - 1][0] + t * (p[i][0] - p[i - 1][0]), p[i - 1][1] + t * (p[i][1] - p[i - 1][1])]; }
    d -= l;
  }
  return p[p.length - 1];
}

export function layout() {
  return T.map((t) => {
    const r = ROUTES[t.id];
    const L = len(r), n = t.mods.length;
    // keep the first stop a little away from the hub
    const start = 0.9, step = n > 1 ? (L - start) / (n - 1) : 0;
    const stops = t.mods.map((m, i) => ({ id: m[0], title: m[1], slug: m[5], xy: at(r, start + (INBOUND.has(t.id) ? n - 1 - i : i) * step) }));
    const d = [[HUB[0], HUB[1]], ...r].map((q, i) => `${i ? 'L' : 'M'}${(q[0] * U).toFixed(1)} ${(q[1] * U).toFixed(1)}`).join(' ');
    const end = r[r.length - 1], prev = r[r.length - 2];
    return { line: t, d, stops, end, dir: [Math.sign(end[0] - prev[0]), Math.sign(end[1] - prev[1])] };
  });
}
