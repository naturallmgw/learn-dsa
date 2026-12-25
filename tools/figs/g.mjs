// Figures for the Paradigms line.
export default {
  'g5-random': (V) => {
    let seed = 2024;
    const rnd = () => { seed = (seed * 69069 + 1) % 4294967296; return seed / 4294967296; };
    const S = 260, x0 = 20, y0 = 34;
    let s = V.title(10, 16, 'throw 400 random darts at a square');
    s += V.rect(x0, y0, S, S, 'mut', 0);
    s += `<path d="M ${x0} ${y0} A ${S} ${S} 0 0 1 ${x0 + S} ${y0 + S} L ${x0} ${y0 + S} Z" class="v-cell hi"/>`;
    let inside = 0;
    for (let i = 0; i < 400; i++) {
      const x = rnd(), y = rnd(), ok = x * x + y * y < 1;
      if (ok) inside++;
      s += V.circle(x0 + x * S, y0 + S - y * S, 2.6, ok ? 'hot' : 'bad');
    }
    s += V.text(x0 + S / 2, y0 + S + 22, inside + ' of 400 land in the quarter circle', 'v-s');
    s += V.text(x0 + S / 2, y0 + S + 40, 'so π ≈ 4 × ' + inside + ' / 400 = ' + (4 * inside / 400).toFixed(2), 'v-lab');
    const fair = [9999, 9950, 10040, 9941, 10025, 10045], naive = [8854, 10965, 11119, 11106, 9097, 8859];
    const names = ['123', '132', '213', '231', '312', '321'];
    const bx = 360, by = 270, sc = 0.016;
    s += V.title(bx - 20, 16, 'shuffling 1 2 3 sixty thousand times');
    names.forEach((nm, i) => {
      const x = bx + i * 70;
      s += V.rect(x, by - fair[i] * sc, 26, fair[i] * sc, 'ok', 3);
      s += V.rect(x + 28, by - naive[i] * sc, 26, naive[i] * sc, 'bad', 3);
      s += V.text(x + 27, by + 18, nm, 'v-s');
    });
    s += V.line(bx - 6, by - 10000 * sc, bx + 420, by - 10000 * sc, '');
    s += V.text(bx + 424, by - 10000 * sc + 4, '10 000', 'v-s', 'start');
    s += V.note(bx, by + 44, 'green: Fisher-Yates, every order about 10 000 times', 'start');
    s += V.note(bx, by + 62, 'red: swapping with any position, some orders far likelier', 'start');
    return V.svg(830, 342, s);
  },
  'g4-activities': (V) => {
    const iv = [[1, 3], [3, 4], [2, 5], [4, 6], [6, 8], [5, 9], [7, 9], [8, 10], [9, 10]];
    const take = new Set(['1-3', '3-4', '4-6', '6-8', '8-10']);
    const x0 = 60, u = 46, y0 = 40, h = 24;
    let s = V.title(10, 16, 'sorted by finishing time: take each talk that starts after the last one taken ends');
    for (let t = 0; t <= 10; t++) { s += V.line(x0 + t * u, y0 - 6, x0 + t * u, y0 + iv.length * 30, ''); s += V.text(x0 + t * u, y0 + iv.length * 30 + 16, String(t), 'v-s'); }
    iv.forEach(([a, b], i) => {
      const ok = take.has(a + '-' + b), y = y0 + i * 30;
      s += V.rect(x0 + a * u, y, (b - a) * u - 2, h, ok ? 'hot' : 'mut', 6);
      s += V.text(x0 - 10, y + 17, ok ? 'take' : 'skip', ok ? 'v-lab' : 'v-s', 'end');
    });
    s += V.note(560, 70, 'Finishing first leaves the', 'start');
    s += V.note(560, 88, 'most time for everything else.', 'start');
    s += V.note(560, 120, 'Result: 5 talks, the most', 'start');
    s += V.note(560, 138, 'that fit without overlapping.', 'start');
    s += V.note(560, 180, 'Sorting by start time instead', 'start');
    s += V.note(560, 198, 'would let one long talk', 'start');
    s += V.note(560, 216, 'block several short ones.', 'start');
    return V.svg(800, 340, s);
  },
  'g3-closest': (V) => {
    const L = [[60, 80], [110, 200], [150, 120], [200, 60], [230, 230], [260, 150]];
    const R = [[300, 155], [340, 60], [380, 200], [420, 110], [460, 240], [480, 40]];
    const ox = 20, oy = 40, mid = 280, d = 78.1;
    let s = V.title(10, 16, 'closest pair: split, solve each half, then check a thin strip');
    s += V.rect(ox + mid - d, oy, 2 * d, 270, 'mut', 0);
    s += V.line(ox + mid, oy - 6, ox + mid, oy + 276, 'bad');
    s += V.line(ox + 150, oy + 120, ox + 200, oy + 60, 'hi') + V.line(ox + 340, oy + 60, ox + 420, oy + 110, 'hi');
    s += V.line(ox + 260, oy + 150, ox + 300, oy + 155, 'hot');
    L.concat(R).forEach(([x, y]) => { s += V.circle(ox + x, oy + y, 7, x < mid ? 'hot' : 'hi'); });
    s += V.text(ox + 100, oy + 290, 'left half: best 78', 'v-s');
    s += V.text(ox + 420, oy + 290, 'right half: best 94', 'v-s');
    s += V.text(ox + mid, oy + 290, 'strip ± 78', 'v-lab');
    s += V.note(560, 110, 'Each half is solved on its own.', 'start');
    s += V.note(560, 132, 'Only points within 78 of the', 'start');
    s += V.note(560, 150, 'split line can beat that, so', 'start');
    s += V.note(560, 168, 'just the strip is checked,', 'start');
    s += V.note(560, 186, 'and it holds the answer: 40', 'start');
    s += V.note(560, 204, '(orange line, crossing over).', 'start');
    return V.svg(800, 350, s);
  },
  'g2-queens': (V) => {
    const steps = [[[0], 'start in the|first corner'], [[0, 2], 'no safe square|left in row 2'], [[0, 3, 1], 'no safe square|left in row 3'], [[1], 'undo back to|row 0, move on'], [[1, 3, 0], 'three queens|fit so far'], [[1, 3, 0, 2], 'all four:|solved']];
    let s = V.title(10, 16, 'backtracking on 4 queens: place row by row, undo at a dead end');
    steps.forEach(([q, cap], k) => {
      const x0 = 10 + k * 132, y0 = 34, c = 28, dead = k === 1 || k === 2, done = k === 5;
      for (let r = 0; r < 4; r++) for (let col = 0; col < 4; col++) {
        const has = q[r] === col;
        let attacked = false;
        q.forEach((qc, qr) => { if (qr !== r && (qc === col || Math.abs(qc - col) === Math.abs(qr - r))) attacked = true; });
        const cls = has ? (done ? 'ok' : 'hot') : r === q.length && dead && attacked ? 'bad' : 'mut';
        s += V.rect(x0 + col * c, y0 + r * c, c - 2, c - 2, cls, 3);
        if (has) s += V.text(x0 + col * c + 13, y0 + r * c + 19, 'Q');
      }
      s += V.text(x0 + 56, y0 + 4 * c + 18, String(k + 1), 'v-lab');
      cap.split('|').forEach((line, i) => { s += V.text(x0 + 56, y0 + 4 * c + 36 + i * 16, line, 'v-s'); });
    });
    s += V.note(10, 248, 'red squares in steps 2 and 3: every square in the next row is attacked, so the last queen is taken back', 'start');
    return V.svg(800, 258, s);
  },
  'g1-subsets': (V) => {
    let s = V.title(10, 16, 'take it or leave it: one branch per item');
    const items = ['a', 'b', 'c'];
    // level k has 2^k boxes showing the subset built so far
    const W = 520, rowY = (k) => 40 + k * 72;
    const pos = (k, i) => W * (i + 0.5) / Math.pow(2, k);
    const label = (k, i) => { let t = ''; for (let j = 0; j < k; j++) if ((i >> (k - 1 - j)) & 1) t += items[j]; return '{' + t + '}'; };
    for (let k = 0; k <= 3; k++) {
      for (let i = 0; i < Math.pow(2, k); i++) {
        const x = pos(k, i), y = rowY(k);
        if (k > 0) {
          const px = pos(k - 1, i >> 1), take = i & 1;
          s += V.line(px, rowY(k - 1) + 30, x, y, take ? 'hot' : '');
          s += V.text((px + x) / 2 + (take ? 10 : -10), (rowY(k - 1) + 30 + y) / 2 + 2, (take ? '+' : '−') + items[k - 1], 'v-s', take ? 'start' : 'end');
        }
        const w = k === 3 ? 58 : 64;
        s += V.rect(x - w / 2, y, w, 30, k === 3 ? 'ok' : 'mut', 6) + V.text(x, y + 20, label(k, i));
      }
    }
    s += V.note(10, 322, '3 items, 2 choices each: 2 × 2 × 2 = 8 subsets at the bottom', 'start');
    s += V.title(560, 16, 'or count in binary');
    for (let m = 0; m < 8; m++) {
      const y = 34 + m * 31, bits = [2, 1, 0].map((b) => (m >> b) & 1);
      s += V.text(580, y + 19, String(m), 'v-s', 'end');
      bits.forEach((b, j) => { s += V.rect(592 + j * 32, y, 28, 26, b ? 'hot' : 'mut', 4) + V.text(606 + j * 32, y + 18, String(b)); });
      let t = '';
      for (let j = 0; j < 3; j++) if ((m >> j) & 1) t += items[j];
      s += V.text(700, y + 18, '{' + t + '}', 'v-t', 'start');
    }
    s += V.note(560, 322, 'columns are items c, b, a', 'start');
    return V.svg(800, 332, s);
  },
};
