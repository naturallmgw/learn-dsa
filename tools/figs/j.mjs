// Figures for the Range queries and advanced structures line.
export default {
  'j8-bloom': (V) => {
    const m = 20, cw = 32, x0 = 20, yb = 150;
    const items = { cat: [2, 9, 15], dog: [5, 9, 17] }, fox = [2, 5, 17], eel = [5, 11, 15];
    const on = new Set([...items.cat, ...items.dog]);
    let s = V.title(10, 18, 'a Bloom filter: 20 bits, 3 hash functions per item');
    for (let i = 0; i < m; i++) {
      s += V.rect(x0 + i * cw, yb, cw - 3, 30, on.has(i) ? 'hi' : '', 3) + V.text(x0 + i * cw + 14, yb + 20, on.has(i) ? '1' : '0', 'v-t');
      s += V.text(x0 + i * cw + 14, yb + 46, String(i), 'v-s');
    }
    const fan = (name, ps, y, cls, cx) => {
      let t = V.rect(cx - 30, y - 16, 60, 28, cls, 6) + V.text(cx, y + 3, name, 'v-s');
      ps.forEach((p) => { t += V.line(cx, y + (y < yb ? 12 : -16), x0 + p * cw + 14, y < yb ? yb - 2 : yb + 52, cls === 'bad' ? 'bad' : cls === 'ok' ? '' : 'hot', true); });
      return t;
    };
    s += fan('cat', items.cat, 70, 'hot', 180) + fan('dog', items.dog, 70, 'hot', 420);
    s += fan('fox?', fox, 270, 'bad', 200) + fan('eel?', eel, 270, 'ok', 470);
    s += V.note(10, 312, 'Adding cat and dog sets their bits to 1 (both use bit 9). Fox was never added, but its', 'start');
    s += V.note(10, 330, 'bits 2, 5 and 17 were all set by cat and dog, so the answer is "maybe": a false positive.', 'start');
    s += V.note(10, 348, 'Eel hits bit 11, still 0, so eel was certainly never added. Mistakes only go one way.', 'start');
    return V.svg(670, 362, s);
  },
  'j7-skip': (V) => {
    const keys = [10, 20, 30, 40, 50, 60, 70], lv = { 10: 2, 20: 3, 30: 2, 40: 1, 50: 3, 60: 1, 70: 1 };
    const X = (i) => 130 + i * 78, Y = (l) => 270 - l * 70;
    // search path for 45: head L3 -> 20, drop, L2 -> 30, drop, L1 -> 40, next is 50: stop
    const pathEdges = new Set(['h-20-3', '20-30-2', '30-40-1']);
    let s = V.title(10, 18, 'a skip list: a sorted linked list with express lanes chosen by coin flips');
    for (let l = 1; l <= 3; l++) {
      s += V.rect(20, Y(l) - 16, 60, 32, 'mut', 5) + V.text(50, Y(l) + 5, 'L' + l, 'v-s');
      let prev = 'h', px = 80;
      keys.forEach((k, i) => {
        if (lv[k] < l) return;
        const cls = pathEdges.has(prev + '-' + k + '-' + l) ? 'hot' : '';
        s += V.line(px, Y(l), X(i) - 24, Y(l), cls, true);
        prev = String(k); px = X(i) + 24;
      });
      s += V.line(px, Y(l), 690, Y(l), '', true) + V.text(700, Y(l) + 5, 'end', 'v-s', 'start');
    }
    keys.forEach((k, i) => {
      for (let l = 1; l <= lv[k]; l++) s += V.rect(X(i) - 24, Y(l) - 16, 48, 32, k === 40 ? 'ok' : l === 1 ? '' : 'hi', 5) + V.text(X(i), Y(l) + 5, String(k), 'v-t');
    });
    // drops on the search path
    s += V.line(X(1), Y(3) + 17, X(1), Y(2) - 17, 'hot', true) + V.line(X(2), Y(2) + 17, X(2), Y(1) - 17, 'hot', true);
    s += V.note(10, 254, 'Searching for 45 (orange): ride L3 to 20 (the next key, 50, is too big), drop to L2 and ride to 30,', 'start');
    s += V.note(10, 272, 'drop to L1 and ride to 40 (green). The next key is 50, so 45 is not there. Each node reaches', 'start');
    s += V.note(10, 290, 'level 2 with probability 1/2 and level 3 with 1/4, so each lane holds about half of the lane below.', 'start');
    return V.svg(760, 304, s);
  },
  'j6-treap': (V) => {
    // key: [x, y, priority]
    const N = { 50: [390, 70, 93], 30: [180, 150, 71], 70: [540, 150, 85], 20: [100, 230, 24], 40: [260, 230, 58], 60: [470, 230, 40], 80: [620, 230, 66], 35: [220, 310, 12] };
    const E = [[50, 30], [50, 70], [30, 20], [30, 40], [70, 60], [70, 80], [40, 35]];
    let s = V.title(10, 18, 'a treap: search-tree order on keys, heap order on random priorities');
    E.forEach(([a, b]) => { s += V.line(N[a][0], N[a][1] + 22, N[b][0], N[b][1] - 22, ''); });
    Object.entries(N).forEach(([k, [x, y, p]]) => {
      s += V.circle(x, y, 22, +k < 45 ? 'hi' : 'ok') + V.text(x, y + 5, k);
      s += V.text(x + 28, y - 12, 'p ' + p, 'v-s', 'start');
    });
    s += '<line x1="345" y1="40" x2="345" y2="345" class="v-edge bad" stroke-dasharray="6 5"/>';
    s += V.text(350, 340, 'split at 45', 'v-s', 'start');
    s += V.note(10, 372, 'Keys read left to right in order; every parent\'s priority (p) beats its children\'s.', 'start');
    s += V.note(10, 390, 'Random priorities give the shape of a random insertion order: O(log n) deep on average.', 'start');
    s += V.note(10, 408, 'split(45) cuts along the dashed line: blue keys < 45 in one treap, green ≥ 45 in the other.', 'start');
    s += V.note(10, 426, 'merge joins two such treaps, keeping the higher priority on top at each step.', 'start');
    return V.svg(720, 440, s);
  },
  'j5-lift': (V) => {
    const par = [-1, 0, 0, 1, 1, 2, 3, 3, 5, 6];
    const pos = { 0: [170, 70], 1: [100, 150], 2: [260, 150], 3: [60, 230], 4: [150, 230], 5: [260, 230], 6: [40, 310], 7: [120, 310], 8: [260, 310], 9: [40, 390] };
    const path = new Set([9, 6, 3, 1, 0]);
    const nodes = par.map((_, i) => ({ id: i, x: pos[i][0], y: pos[i][1] }));
    const edges = par.map((p, i) => (p < 0 ? null : { u: p, v: i })).filter(Boolean);
    let s = V.title(10, 18, 'binary lifting: every node keeps its ancestors 1, 2, 4, 8 … levels up');
    s += V.place(V.graph(nodes, edges, { W: 320, H: 420, cls: (n) => (n.id === 9 ? 'hot' : path.has(n.id) ? 'hi' : '') }), 0, 0);
    // the jumps from node 9, drawn to the left of the tree
    const arc = (a, b, lab, off) => {
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const cx = Math.min(x1, x2) - off;
      return '<path d="M' + (x1 - 20) + ' ' + y1 + ' C ' + cx + ' ' + y1 + ', ' + cx + ' ' + y2 + ', ' + (x2 - 20) + ' ' + y2 + '" class="v-edge hot" fill="none"/>' + V.text(cx + 10, (y1 + y2) / 2 + 4, lab, 'v-lab', 'start');
    };
    const up = [[0, 0, 0, 1, 1, 2, 3, 3, 5, 6], [0, 0, 0, 0, 0, 0, 1, 1, 2, 3], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
    up[0][0] = '–'; up[1][0] = up[1][1] = up[1][2] = '–'; for (let v = 0; v < 9; v++) up[2][v] = '–';
    s += V.place(V.grid(up, { cw: 34, ch: 32, colHead: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(String), rowHead: ['up 1', 'up 2', 'up 4'], small: true, cls: (i, j) => (j === 9 ? 'hot' : '') }), 330, 40);
    s += V.note(340, 186, 'up 2[v] = up 1[up 1[v]];  up 4[v] = up 2[up 2[v]]', 'start');
    s += V.note(340, 214, 'From 9: one level to 6, two to 3, four to 0.', 'start');
    s += V.note(340, 236, '3 levels up = 2 + 1: jump 2 to 3, then 1 to 1.', 'start');
    s += V.note(340, 258, 'Any k is a sum of powers of two, so the', 'start');
    s += V.note(340, 276, 'k-th ancestor takes at most log₂ n jumps.', 'start');
    s += V.note(340, 312, 'LCA(9, 7): lift 9 to depth 3 (node 6), then', 'start');
    s += V.note(340, 330, 'jump both up while their ancestors differ:', 'start');
    s += V.note(340, 348, '6 and 7 have the same parent, so LCA = 3.', 'start');
    s += V.note(340, 384, 'A dash: that ancestor would be above the root.', 'start');
    return V.svg(720, 420, s);
  },
  'j4-lazy': (V) => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    const sum = Array(16).fill(0);
    for (let i = 0; i < 8; i++) sum[8 + i] = a[i];
    for (let i = 7; i >= 1; i--) sum[i] = sum[2 * i] + sum[2 * i + 1];
    sum[5] += 20; sum[6] += 20; sum[2] += 20; sum[3] += 20; sum[1] += 40;
    const tagged = new Set([5, 6]), changed = new Set([1, 2, 3]), stale = new Set([10, 11, 12, 13]);
    let s = V.title(10, 18, 'add 10 to positions 2..5: tag two nodes instead of touching four leaves');
    for (let node = 1; node < 16; node++) {
      const lvl = Math.floor(Math.log2(node)), span = 8 >> lvl, first = (node - (1 << lvl)) * span;
      const x = 20 + first * 82, w = span * 82 - 8, y = 34 + lvl * 64;
      const cls = tagged.has(node) ? 'hot' : changed.has(node) ? 'hi' : stale.has(node) ? 'mut' : '';
      s += V.rect(x, y, w, 40, cls, 6);
      s += V.text(x + w / 2, y + 17, (span === 1 ? 'a[' + first + ']' : first + '..' + (first + span - 1)) + (tagged.has(node) ? ' · owes +10' : ''), 'v-s');
      s += V.text(x + w / 2, y + 34, 'sum ' + sum[node], 'v-t');
    }
    s += V.note(10, 310, 'Orange: fully inside the update, so their sums grow by 10 × 2 and they keep a note "+10 owed"', 'start');
    s += V.note(10, 328, 'to their children. Blue: recomputed from their children. Grey leaves are out of date for now;', 'start');
    s += V.note(10, 346, 'the note is pushed down only if a later query or update has to look inside those nodes.', 'start');
    return V.svg(690, 362, s);
  },
  'j3-segtree': (V) => {
    const a = [5, 3, 7, 9, 6, 4, 1, 2];
    const t = Array(16).fill(0);
    for (let i = 0; i < 8; i++) t[8 + i] = a[i];
    for (let i = 7; i >= 1; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
    const used = new Set([5, 6, 14]), visited = new Set([1, 2, 3, 4, 7]);
    let s = V.title(10, 18, 'segment tree for minimums: each node covers a range and stores its minimum');
    for (let node = 1; node < 16; node++) {
      const lvl = Math.floor(Math.log2(node)), span = 8 >> lvl, first = (node - (1 << lvl)) * span;
      const x = 20 + first * 82, w = span * 82 - 8, y = 34 + lvl * 64;
      const cls = used.has(node) ? 'hot' : visited.has(node) ? 'hi' : '';
      s += V.rect(x, y, w, 40, cls, 6);
      s += V.text(x + w / 2, y + 17, span === 1 ? 'a[' + first + ']' : first + '..' + (first + span - 1), 'v-s');
      s += V.text(x + w / 2, y + 34, 'min ' + t[node], 'v-t');
    }
    s += V.note(10, 310, 'min of positions 2..6: the query stops at the three orange nodes that lie fully inside', 'start');
    s += V.note(10, 328, 'the range (2..3, 4..5 and a[6]) and passes through the blue ones: min(7, 4, 1) = 1.', 'start');
    s += V.note(10, 346, 'At most two nodes per level are used, so a query is O(log n); an update fixes one node per level.', 'start');
    return V.svg(690, 362, s);
  },
  'j2-fenwick': (V) => {
    const a = [5, 3, 7, 9, 6, 4, 1, 2];
    const t = [0, 5, 8, 7, 24, 6, 10, 1, 37];
    let s = V.title(10, 18, 'Fenwick tree: cell i holds the sum of the last (i AND −i) numbers up to i');
    a.forEach((v, k) => { const x = 120 + k * 64; s += V.rect(x, 34, 56, 32, 'mut', 5) + V.text(x + 28, 56, String(v)); s += V.text(x + 28, 82, String(k + 1), 'v-s'); });
    s += V.text(108, 56, 'a', 'v-s', 'end');
    const query = new Set([7, 6, 4]), upd = new Set([3, 4, 8]);
    for (let i = 1; i <= 8; i++) {
      const len = i & -i, x1 = 120 + (i - len) * 64, w = len * 64 - 8, lvl = Math.log2(len), y = 250 - lvl * 40;
      const cls = query.has(i) ? 'hot' : upd.has(i) && !query.has(i) ? 'hi' : '';
      s += V.rect(x1, y, w, 32, cls, 5) + V.text(x1 + w / 2, y + 21, len === 1 ? 't' + i + '=' + t[i] : 't[' + i + '] = ' + t[i], 'v-s');
      s += V.text(108, y + 21, len === 1 ? '1 number' : len + ' numbers', 'v-s', 'end');
    }
    s += V.note(10, 310, 'Prefix sum of the first 7: t[7] + t[6] + t[4] = 1 + 10 + 24 = 35 (orange): i −= i AND −i each step.', 'start');
    s += V.note(10, 328, 'Adding to position 3 changes t[3], t[4] and t[8] (blue, t[4] too): i += i AND −i each step.', 'start');
    s += V.note(10, 346, 'Both walks take at most log₂ n steps.', 'start');
    return V.svg(760, 362, s);
  },
  'j1-sparse': (V) => {
    const a = [5, 2, 8, 6, 3, 7, 1, 4];
    const rows = [a];
    for (let j = 1; (1 << j) <= a.length; j++) { const p = rows[j - 1], h = 1 << (j - 1), r = []; for (let i = 0; i + (1 << j) <= a.length; i++) r.push(Math.min(p[i], p[i + h])); rows.push(r); }
    let s = V.title(10, 18, 'sparse table: row j holds the minimum of every block of length 2^j');
    rows.forEach((r, j) => {
      s += V.text(118, 62 + j * 44, 'length ' + (1 << j), 'v-s', 'end');
      r.forEach((v, i) => {
        const x = 130 + i * 52, y = 40 + j * 44;
        const cls = j === 2 && (i === 1 || i === 3) ? 'hot' : '';
        s += V.rect(x, y, 46, 34, j === 0 && i >= 1 && i <= 6 ? 'hi' : cls, 5) + V.text(x + 23, y + 23, String(v));
      });
    });
    for (let i = 0; i < 8; i++) s += V.text(153 + i * 52, 36, String(i), 'v-s');
    s += V.note(10, 232, 'min of positions 1..6 (length 6): take the two length-4 blocks starting at 1 and at 3 (orange).', 'start');
    s += V.note(10, 250, 'They overlap, which is fine for min: min(2, 1) = 1. Two lookups, whatever the length.', 'start');
    s += V.title(10, 290, 'square-root decomposition: blocks of √n with a stored sum each');
    const b = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9];
    b.forEach((v, i) => {
      const x = 20 + i * 44 + Math.floor(i / 4) * 12;
      const inq = i >= 2 && i <= 13, full = i >= 4 && i <= 11;
      s += V.rect(x, 304, 40, 32, inq ? (full ? 'mut' : 'hi') : '', 4) + V.text(x + 20, 326, String(v));
    });
    [0, 1, 2, 3].forEach((k) => {
      const x = 20 + k * (4 * 44 + 12), tot = b.slice(k * 4, k * 4 + 4).reduce((p, q) => p + q, 0);
      s += V.rect(x, 346, Math.min(4, b.length - k * 4) * 44 - 4, 28, k === 1 || k === 2 ? 'hot' : 'mut', 4) + V.text(x + (Math.min(4, b.length - k * 4) * 44 - 4) / 2, 365, 'sum ' + tot, 'v-s');
    });
    s += V.note(10, 400, 'Sum of positions 2..13: two loose cells on the left, the two whole blocks in the middle by their', 'start');
    s += V.note(10, 418, 'stored sums (orange), two loose cells on the right. At most 2√n + √n steps; an update fixes one block sum.', 'start');
    return V.svg(800, 434, s);
  },
};
