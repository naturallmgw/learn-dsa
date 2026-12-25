// Figures for the Bits and maths line.
export default {
  'i4-hull': (V) => {
    let s = V.title(10, 18, 'cross product: which way does the path turn?');
    const turn = (ox, oy, bx, by, label, cls, sign) => {
      let t = V.line(ox, oy, ox + 70, oy - 10, '', true) + V.line(ox + 70, oy - 10, bx, by, cls, true);
      t += V.circle(ox, oy, 5, '') + V.circle(ox + 70, oy - 10, 5, '') + V.circle(bx, by, 5, cls);
      t += V.text(ox + 40, oy + 40, label, 'v-s') + V.text(ox + 40, oy + 58, sign, 'v-s');
      return t;
    };
    s += turn(30, 110, 130, 50, 'left turn', 'ok', 'cross > 0');
    s += turn(190, 110, 290, 150, 'right turn', 'bad', 'cross < 0');
    s += turn(330, 110, 470, 90, 'straight on', 'hi', 'cross = 0');
    s += V.note(10, 200, 'cross(o, a, b) = (ax − ox)(by − oy) − (ay − oy)(bx − ox)', 'start');
    s += V.note(10, 218, 'for the path o → a → b: positive means a left turn.', 'start');
    const pts = [[0,3],[1,1],[2,2],[4,4],[0,0],[1,2],[3,1],[3,3],[5,2],[4,0],[2,5],[5,5],[1,4],[3,0],[6,3]];
    const hull = [[0,0],[4,0],[6,3],[5,5],[2,5],[0,3]];
    const X = (p) => 540 + p[0] * 44, Y = (p) => 250 - p[1] * 40;
    s += V.title(500, 18, 'convex hull of 15 points');
    hull.forEach((p, i) => { const q = hull[(i + 1) % hull.length]; s += V.line(X(p), Y(p), X(q), Y(q), 'hot'); });
    pts.forEach((p) => { const on = hull.some((h) => h[0] === p[0] && h[1] === p[1]); s += V.circle(X(p), Y(p), 7, on ? 'hot' : ''); });
    s += V.note(500, 290, 'Monotone chain: sort by x, then build the lower and', 'start');
    s += V.note(500, 308, 'upper hulls, popping the last point whenever the', 'start');
    s += V.note(500, 326, 'path would not turn left. Area by the shoelace', 'start');
    s += V.note(500, 344, 'formula: 24 square units.', 'start');
    return V.svg(900, 360, s);
  },
  'i3-pascal': (V) => {
    let s = V.title(10, 18, "Pascal's triangle: each is the sum of the two above");
    const rows = [[1]];
    for (let r = 1; r <= 7; r++) { const p = rows[r - 1], row = [1]; for (let k = 1; k < r; k++) row.push(p[k - 1] + p[k]); row.push(1); rows.push(row); }
    rows.forEach((row, r) => row.forEach((v, k) => {
      const x = 224 + (k - r / 2) * 50, y = 34 + r * 40;
      const cls = r === 7 && k === 3 ? 'hot' : r === 6 && (k === 2 || k === 3) ? 'hi' : '';
      s += V.rect(x - 21, y, 42, 32, cls, 6) + V.text(x, y + 21, String(v));
    }));
    s += V.note(10, 370, 'Row n, position k holds C(n, k): the ways to choose k of n.', 'start');
    s += V.note(10, 388, 'C(7, 3) = C(6, 2) + C(6, 3) = 15 + 20 = 35.', 'start');
    s += V.title(480, 18, 'the 5 binary trees with 3 nodes: Catalan(3)');
    const shapes = [
      [[0, 0], [-1, 1], [-2, 2]], [[0, 0], [-1, 1], [0, 2]], [[0, 0], [-1, 1], [1, 1]], [[0, 0], [1, 1], [0, 2]], [[0, 0], [1, 1], [2, 2]],
    ];
    const par = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 0], [-1, 0, 1], [-1, 0, 1]];
    shapes.forEach((sh, k) => {
      const ox = 500 + (k % 3) * 130, oy = 60 + Math.floor(k / 3) * 150;
      const P = sh.map(([dx, dy]) => [ox + 40 + dx * 26, oy + dy * 44]);
      par[k].forEach((p, i) => { if (p >= 0) s += V.line(P[p][0], P[p][1], P[i][0], P[i][1], ''); });
      P.forEach(([x, y]) => { s += V.circle(x, y, 13, 'hi'); });
    });
    s += V.note(480, 370, 'Catalan numbers 1 1 2 5 14 42 132 … count binary trees,', 'start');
    s += V.note(480, 388, 'balanced bracket strings and triangulations of polygons.', 'start');
    return V.svg(900, 404, s);
  },
  'i2-sieve': (V) => {
    const N = 60, spf = Array(N + 1).fill(0);
    for (let i = 2; i <= N; i++) if (!spf[i]) for (let j = i; j <= N; j += i) if (!spf[j]) spf[j] = i;
    const rows = [];
    for (let r = 0; r < 6; r++) { const row = []; for (let c = 1; c <= 10; c++) row.push(String(r * 10 + c)); rows.push(row); }
    const cls = (i, j) => { const n = i * 10 + j + 1; if (n === 1) return 'mut'; if (spf[n] === n) return 'ok'; return spf[n] === 2 ? 'mut' : spf[n] === 3 ? 'hi' : spf[n] === 5 ? 'hot' : 'bad'; };
    let s = V.title(10, 18, 'sieve of Eratosthenes up to 60: cross out the multiples of each prime');
    s += V.place(V.grid(rows, { cw: 50, ch: 40, cls }), 0, 26);
    const key = [['ok', 'prime (never crossed out)'], ['mut', 'crossed out by 2 (1 is not prime)'], ['hi', 'first crossed out by 3'], ['hot', 'first crossed out by 5'], ['bad', 'first crossed out by 7']];
    key.forEach(([c, t], k) => { s += V.rect(530, 40 + k * 34, 24, 24, c, 4) + V.text(562, 57 + k * 34, t, 'v-s', 'start'); });
    s += V.note(10, 300, 'Start crossing at p × p: smaller multiples of p were already crossed out by smaller primes.', 'start');
    s += V.note(10, 318, 'Stop at √60 ≈ 7.7, so only 2, 3, 5 and 7 do any work. 17 primes are left.', 'start');
    return V.svg(800, 334, s);
  },
  'i1-bits': (V) => {
    const row = (y, label, v, cls, note) => {
      let s = V.text(110, y + 22, label, 'v-s', 'end');
      for (let b = 7; b >= 0; b--) {
        const bit = (v >> b) & 1, x = 124 + (7 - b) * 40;
        s += V.rect(x, y, 34, 32, bit ? cls : 'mut', 4) + V.text(x + 17, y + 22, String(bit));
      }
      s += V.text(486, y + 22, String(v), 'v-t', 'end');
      if (note) s += V.text(502, y + 22, note, 'v-s', 'start');
      return s;
    };
    let s = V.title(10, 18, 'the same two numbers, bit by bit');
    for (let b = 7; b >= 0; b--) s += V.text(141 + (7 - b) * 40, 42, String(1 << b), 'v-s');
    s += row(50, 'a', 12, 'hi');
    s += row(88, 'b', 10, 'hi');
    s += row(136, 'a AND b', 12 & 10, 'ok', 'both bits 1');
    s += row(174, 'a OR b', 12 | 10, 'ok', 'either bit 1');
    s += row(212, 'a XOR b', 12 ^ 10, 'hot', 'bits differ');
    s += row(250, 'a << 2', 48, 'ok', 'times 4');
    s += row(288, 'a >> 2', 3, 'ok', 'divided by 4');
    s += V.title(10, 352, 'two tricks with x = 44');
    s += row(364, 'x', 44, 'hi');
    s += row(402, 'x & (x − 1)', 44 & 43, 'ok', 'lowest 1 removed');
    s += row(440, 'x & −x', 44 & -44, 'hot', 'only the lowest 1 kept');
    return V.svg(700, 486, s);
  },
};
