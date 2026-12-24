// Figures for the Searching and sorting line.
export default {
  'd1-bsearch': (V) => {
    const a = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];
    let s = V.title(10, 16, 'find 37 in 16 sorted numbers: each step keeps half of [lo, hi)');
    const steps = [[0, 16, 8], [9, 16, 12], [9, 12, 10], [11, 12, 11]];
    steps.forEach(([lo, hi, mid], r) => {
      const y = 28 + r * 46;
      a.forEach((v, i) => { s += V.rect(10 + i * 40, y, 36, 32, i < lo || i >= hi ? 'dim mut' : i === mid ? (a[mid] === 37 ? 'ok' : 'hot') : 'hi', 3) + V.text(28 + i * 40, y + 21, v, 'v-s'); });
      s += V.text(660, y + 21, (hi - lo) + ' left, mid ' + a[mid] + (a[mid] === 37 ? ': found' : a[mid] < 37 ? ' < 37' : ' > 37'), 'v-s', 'start');
    });
    const y = 236, b = [1, 3, 5, 5, 5, 8, 13];
    s += V.title(10, y, 'bounds for 5: lower = first ≥ 5, upper = first > 5');
    b.forEach((v, i) => { s += V.rect(10 + i * 50, y + 14, 46, 36, v === 5 ? 'ok' : '', 4) + V.text(33 + i * 50, y + 38, v) + V.text(33 + i * 50, y + 66, i, 'v-s'); });
    s += V.text(133, y + 88, '↑ lower 2', 'v-lab') + V.text(283, y + 88, '↑ upper 5', 'v-lab');
    s += V.note(380, y + 38, 'count of 5s = 5 − 2 = 3', 'start');
    s += V.note(380, y + 58, 'last 5 is at upper − 1 = 4', 'start');
    return V.svg(860, 340, s);
  },
  'd2-answer': (V) => {
    let s = V.title(10, 16, 'possible answers: the check flips from no to yes exactly once');
    for (let t = 1; t <= 16; t++) {
      const yes = t >= 11;
      s += V.rect(10 + (t - 1) * 46, 28, 42, 34, yes ? 'ok' : 'mut', 4) + V.text(31 + (t - 1) * 46, 50, t, 'v-s');
      s += V.text(31 + (t - 1) * 46, 80, yes ? 'yes' : 'no', 'v-s');
    }
    s += V.text(10 + 10 * 46 + 21, 100, '↑ first yes: the answer', 'v-lab');
    const y = 130;
    s += V.title(10, y, 'check for t: can machines taking 3, 5 and 7 minutes per item make 10 items?');
    const rows = [[10, [3, 2, 1], 6], [15, [5, 3, 2], 10], [14, [4, 2, 2], 8]];
    rows.forEach(([t, made, total], r) => {
      const yy = y + 16 + r * 40;
      s += V.text(10, yy + 22, 't = ' + t, 'v-t', 'start');
      made.forEach((m, i) => { s += V.rect(90 + i * 120, yy, 112, 30, '', 4) + V.text(146 + i * 120, yy + 20, '⌊' + t + ' ÷ ' + [3, 5, 7][i] + '⌋ = ' + m, 'v-s'); });
      s += V.rect(460, yy, 130, 30, total >= 10 ? 'ok' : 'hot', 4) + V.text(525, yy + 20, total + (total >= 10 ? ' ≥ 10: yes' : ' < 10: no'), 'v-s');
    });
    s += V.note(10, y + 150, 'more time never makes fewer items, so the answers flip once: binary search finds t = 15', 'start');
    return V.svg(760, 296, s);
  },
  'd3-simple': (V) => {
    const row = (y, vals, cls, label, note) => {
      let t = V.text(10, y + 24, label, 'v-lab', 'start');
      vals.forEach((v, i) => { t += V.rect(110 + i * 46, y, 42, 36, cls(i), 4) + V.text(131 + i * 46, y + 24, v); });
      return t + V.text(110 + vals.length * 46 + 10, y + 24, note, 'v-s', 'start');
    };
    let s = V.title(10, 16, 'after two steps on [5, 2, 9, 1, 6, 3]');
    s += row(30, [2, 5, 1, 6, 3, 9], (i) => (i === 5 ? 'ok' : ''), 'bubble', 'pass 1: 9 bubbles to the end');
    s += row(74, [2, 1, 5, 3, 6, 9], (i) => (i >= 4 ? 'ok' : ''), '', 'pass 2: 6 joins it');
    s += row(130, [1, 2, 9, 5, 6, 3], (i) => (i < 2 ? 'ok' : ''), 'selection', 'swap in the smallest: 1, then 2');
    s += row(186, [2, 5, 9, 1, 6, 3], (i) => (i < 3 ? 'ok' : ''), 'insertion', '2 and 9 slotted into the left part');
    s += row(230, [1, 2, 5, 9, 6, 3], (i) => (i === 0 ? 'hot' : i < 4 ? 'ok' : ''), '', 'step 3: 1 shifted 9, 5, 2 right');
    s += V.note(10, 290, 'green: the sorted part each algorithm has built so far', 'start');
    return V.svg(760, 302, s);
  },
  'd4-merge': (V) => {
    const box = (x, y, vals, cls) => vals.map((v, i) => V.rect(x + i * 34, y, 30, 28, cls, 3) + V.text(x + 15 + i * 34, y + 19, v, 'v-s')).join('');
    let s = V.title(10, 16, 'split until single items, then merge pairs back up');
    const L = [[[38, 27, 43, 3, 9, 82, 10, 3]], [[38, 27, 43, 3], [9, 82, 10, 3]], [[38, 27], [43, 3], [9, 82], [10, 3]], [[38], [27], [43], [3], [9], [82], [10], [3]],
      [[27, 38], [3, 43], [9, 82], [3, 10]], [[3, 27, 38, 43], [3, 9, 10, 82]], [[3, 3, 9, 10, 27, 38, 43, 82]]];
    L.forEach((level, r) => {
      const y = 28 + r * 40, gap = 18;
      let w = level.reduce((t, g) => t + g.length * 34, 0) + gap * (level.length - 1), x = 10 + (300 - w / 2);
      level.forEach((g) => { s += box(x, y, g, r < 3 ? 'mut' : r === 3 ? '' : r === 6 ? 'ok' : 'hi'); x += g.length * 34 + gap; });
      s += V.text(640, y + 19, r < 3 ? 'split' : r === 3 ? 'single items' : 'merge: ' + 8 + ' items touched', 'v-s', 'start');
    });
    s += V.note(10, 318, '3 split levels (log2 8), and every merge level does about n work: O(n log n)', 'start');
    return V.svg(820, 332, s);
  },
  'd5-quick': (V) => {
    let s = V.title(10, 16, 'partition [7, 2, 9, 4, 1, 8, 3, 6] around the last item, 6');
    const after = [2, 4, 1, 3, 6, 8, 7, 9];
    after.forEach((v, i) => { s += V.rect(10 + i * 46, 28, 42, 36, i < 4 ? 'ok' : i === 4 ? 'hot' : 'hi', 4) + V.text(31 + i * 46, 52, v); });
    s += V.note(390, 44, 'green: smaller than 6', 'start') + V.note(390, 62, 'blue: at least 6; 6 is in its final place', 'start');
    const tree = (x0, y0, sizes, title) => {
      let t = V.title(x0, y0, title);
      sizes.forEach((row, r) => {
        const total = row.reduce((a, b) => a + b, 0) || 1, W = 320;
        let x = x0;
        row.forEach((n) => { const w = Math.max(10, (W * n) / 16 - 4); t += V.rect(x, y0 + 12 + r * 26, w, 20, n ? 'hi' : 'mut', 3) + (w > 24 ? V.text(x + w / 2, y0 + 26 + r * 26, n, 'v-s') : ''); x += w + 4; });
      });
      return t;
    };
    s += tree(10, 100, [[16], [8, 8], [4, 4, 4, 4], [2, 2, 2, 2, 2, 2, 2, 2]], 'good pivots: halves, log n levels');
    s += tree(400, 100, [[16], [0, 15], [0, 14], [0, 13], [0, 12], [0, 11]], 'first item of sorted data: n levels');
    s += V.note(400, 280, '… one item per level: about n²/2 comparisons', 'start');
    return V.svg(780, 296, s);
  },
  'd6-counting': (V) => {
    let s = V.title(10, 16, 'counting sort, keys 0 to 4');
    const inp = ['3a', '1b', '4c', '1d', '0e', '3f', '2g', '4h', '1i'];
    s += V.text(10, 48, 'input', 'v-s', 'start');
    inp.forEach((v, i) => { s += V.rect(80 + i * 46, 28, 42, 32, '', 4) + V.text(101 + i * 46, 50, v, 'v-s'); });
    const counts = [1, 3, 1, 2, 2], start = [0, 1, 4, 5, 7];
    s += V.text(10, 92, 'count', 'v-s', 'start') + V.text(10, 130, 'start', 'v-s', 'start');
    counts.forEach((c, k) => {
      s += V.rect(80 + k * 66, 74, 60, 28, 'hi', 4) + V.text(110 + k * 66, 93, k + ': ' + c, 'v-s');
      s += V.rect(80 + k * 66, 112, 60, 28, 'mut', 4) + V.text(110 + k * 66, 131, start[k], 'v-s');
    });
    s += V.note(420, 130, 'running total of the counts', 'start');
    const out = ['0e', '1b', '1d', '1i', '2g', '3a', '3f', '4c', '4h'];
    s += V.text(10, 172, 'output', 'v-s', 'start');
    out.forEach((v, i) => { s += V.rect(80 + i * 46, 152, 42, 32, 'ok', 4) + V.text(101 + i * 46, 174, v, 'v-s'); });
    s += V.note(80, 204, 'equal keys keep their input order (b, d, i): stable', 'start');
    const y = 236;
    s += V.title(10, y, 'LSD radix sort: ones, then tens, then hundreds');
    const cols = [['170', '45', '75', '90', '802', '24', '2', '66'], ['170', '90', '802', '2', '24', '45', '75', '66'], ['802', '2', '24', '45', '66', '170', '75', '90'], ['2', '24', '45', '66', '75', '90', '170', '802']];
    const heads = ['input', 'by ones', 'by tens', 'by hundreds'];
    cols.forEach((c, k) => {
      s += V.text(10 + k * 195, y + 26, heads[k], k === 3 ? 'v-lab' : 'v-s', 'start');
      s += V.text(10 + k * 195, y + 48, c.join(' '), 'v-s', 'start');
    });
    return V.svg(800, 300, s);
  },
  'd7-sweep': (V) => {
    const u = 34, x0 = 60;
    let s = V.title(10, 16, 'intervals sorted by start: overlapping neighbours merge');
    const iv = [[1, 3], [2, 6], [8, 10], [9, 12], [15, 18]];
    iv.forEach(([a, b], i) => { s += V.rect(x0 + a * u, 28 + i * 20, (b - a) * u, 14, i < 2 ? 'ok' : i < 4 ? 'hi' : '', 3); });
    s += V.rect(x0 + 1 * u, 136, 5 * u, 16, 'ok', 3) + V.rect(x0 + 8 * u, 136, 4 * u, 16, 'hi', 3) + V.rect(x0 + 15 * u, 136, 3 * u, 16, '', 3);
    s += V.text(10, 149, 'merged', 'v-s', 'start');
    for (let t = 0; t <= 20; t += 2) s += V.text(x0 + t * u, 172, t, 'v-s');
    const y = 200;
    s += V.title(10, y, 'sweep: +1 at each start, −1 at each end; the peak is the rooms needed');
    const meet = [[9, 12], [10, 11], [11, 15], [12, 16], [13, 14]];
    meet.forEach(([a, b], i) => { s += V.rect(x0 + (a - 8) * 2 * u, y + 14 + i * 18, (b - a) * 2 * u, 12, 'hi', 3); });
    const pts = [[9, 1], [10, 2], [11, 2], [12, 2], [13, 3], [14, 2], [15, 1], [16, 0]];
    let path = '', base = y + 196;
    pts.forEach(([t, c], i) => { const x = x0 + (t - 8) * 2 * u, yy = base - c * 18; path += (i ? ' L ' + x + ' ' + (base - pts[i - 1][1] * 18) + ' L ' : 'M ') + x + ' ' + yy; });
    s += `<path d="${path}" class="v-edge hot" fill="none"/>`;
    pts.forEach(([t, c]) => { s += V.text(x0 + (t - 8) * 2 * u, base + 18, t, 'v-s'); });
    s += V.note(x0 + 5 * 2 * u + 8, base - 3 * 18 - 4, 'peak: 3 rooms, 13 to 14', 'start');
    return V.svg(780, base + 30, s);
  },
};
