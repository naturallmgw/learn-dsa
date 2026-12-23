// Figures for the Foundations line.
export default {
  'a1-three-ways': (V) => {
    const a = [7, 3, 9, 4, 3];
    let s = '';
    // panel 1: every pair, as an upper-triangle grid
    s += V.title(10, 18, '1. Compare every pair: O(n²)');
    s += V.place(V.svg(260, 70, V.array(a, { x: 10, y: 8, w: 44, cls: (i) => (i === 1 || i === 4 ? 'hot' : '') })), 0, 24);
    const rows = a.map((_, i) => a.map((_, j) => (j > i ? (a[i] === a[j] ? '=' : '≠') : '')));
    s += V.place(V.grid(rows, { cw: 34, ch: 28, colHead: a.map(String), rowHead: a.map(String), cls: (i, j) => (j <= i ? 'mut dim' : a[i] === a[j] ? 'hot' : '') , small: false }), 8, 98);
    s += V.note(14, 300, '10 pairs for 5 items; n(n−1)/2 in general');
    // panel 2: sort then neighbours
    const b = [...a].sort((x, y) => x - y);
    s += V.title(300, 18, '2. Sort, then check neighbours: O(n log n)');
    s += V.place(V.svg(260, 70, V.array(a, { x: 10, y: 8, w: 44 })), 290, 24);
    s += V.note(420, 112, 'sort ↓', 'middle');
    s += V.place(V.svg(260, 110, V.array(b, { x: 10, y: 8, w: 44, cls: (i) => (i < 2 ? 'hot' : '') })), 290, 122);
    s += V.note(304, 214, 'equal twins sit side by side');
    s += V.note(304, 270, 'after sorting, one pass of');
    s += V.note(304, 286, 'n − 1 neighbour checks');
    // panel 3: set of seen values
    s += V.title(640, 18, '3. Remember what you have seen: O(n)');
    s += V.place(V.svg(260, 90, V.array(a, { x: 10, y: 8, w: 44, cls: (i) => (i < 4 ? 'ok' : i === 4 ? 'hot' : ''), marks: { 4: 'seen it!' } })), 630, 24);
    s += V.rect(650, 150, 220, 74, 'mut', 12);
    s += V.note(660, 168, 'set of seen values');
    [7, 3, 9, 4].forEach((v, i) => { s += V.circle(680 + i * 50, 198, 17, v === 3 ? 'hot' : 'ok') + V.text(680 + i * 50, 203, v); });
    s += V.line(800, 122, 740, 178, 'hot', true);
    s += V.note(650, 250, 'one quick question per item:');
    s += V.note(650, 266, '"is it already in the set?"');
    s += V.note(650, 286, 'costs O(n) extra memory');
    return V.svg(920, 310, s);
  },
  'a2-growth': (V) => {
    const fns = [['1', () => 1, '#868e96'], ['log n', (n) => Math.log2(n), '#2f9e44'], ['n', (n) => n, '#1c7ed6'],
      ['n log n', (n) => n * Math.log2(n), '#7048e8'], ['n²', (n) => n * n, '#f08a00'], ['2ⁿ', (n) => 2 ** n, '#e2231a']];
    const X0 = 50, Y0 = 20, W = 430, H = 260, maxN = 40, maxY = 200;
    let s = V.title(X0, 14, 'steps needed (capped at 200)');
    s += `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" class="v-cell mut" rx="4"/>`;
    for (let y = 0; y <= maxY; y += 50) { const py = Y0 + H - (y / maxY) * H; s += `<line x1="${X0}" y1="${py}" x2="${X0 + W}" y2="${py}" class="v-edge dim"/>` + V.note(X0 - 6, py + 4, y, 'end'); }
    for (let n = 0; n <= maxN; n += 10) { const px = X0 + (n / maxN) * W; s += V.note(px, Y0 + H + 16, n, 'middle'); }
    s += V.note(X0 + W / 2, Y0 + H + 32, 'input size n', 'middle');
    fns.forEach(([name, f, col], k) => {
      const pts = []; let last = null;
      for (let n = 1; n <= maxN; n += 0.25) { const y = f(n); if (y > maxY) { last = [n, maxY]; pts.push(last); break; } pts.push([n, y]); }
      const d = pts.map(([n, y], i) => `${i ? 'L' : 'M'}${(X0 + (n / maxN) * W).toFixed(1)} ${(Y0 + H - (y / maxY) * H).toFixed(1)}`).join(' ');
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
      const [ln, ly] = pts[pts.length - 1];
      const lx = X0 + (ln / maxN) * W, lyy = Y0 + H - (ly / maxY) * H;
      s += `<text x="${Math.min(lx + 6, X0 + W - 4)}" y="${lyy + (ly >= maxY ? 14 : -6)}" style="fill:${col};font-size:13px;font-weight:700" text-anchor="${lx + 60 > X0 + W ? 'end' : 'start'}">${name}</text>`;
    });
    // right: doubling table
    const rows = [['1', '×1'], ['log n', '+1'], ['n', '×2'], ['n log n', 'a bit over ×2'], ['n²', '×4'], ['2ⁿ', 'squared']];
    s += V.title(540, 14, 'when n doubles, the work...');
    rows.forEach(([a, b], i) => {
      const y = 30 + i * 42;
      s += `<rect x="540" y="${y}" width="96" height="34" rx="6" class="v-cell" style="stroke:${fns[i][2]};stroke-width:3"/>` + V.text(588, y + 22, a);
      s += V.text(652, y + 22, b, 'v-t', 'start');
    });
    return V.svg(800, 330, s);
  },
  'a3-tree': (V) => {
    let s = V.title(10, 16, 'T(n) = 2T(n/2) + n, for n = 8');
    const levels = [[8], [4, 4], [2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1]];
    const W = 440;
    const pos = (L, i) => [20 + (W * (i + 0.5)) / levels[L].length, 50 + L * 62];
    levels.forEach((lv, L) => lv.forEach((v, i) => { if (L) { const [x1, y1] = pos(L - 1, i >> 1), [x2, y2] = pos(L, i); s += V.line(x1, y1 + 15, x2, y2 - 15); } }));
    levels.forEach((lv, L) => {
      lv.forEach((v, i) => { const [x, y] = pos(L, i); s += V.rect(x - 20, y - 15, 40, 30, L === 3 ? 'ok' : 'hi', 6) + V.text(x, y + 5, v); });
      s += V.text(W + 40, pos(L, 0)[1] + 5, `${lv.length} × ${lv[0]} = 8`, 'v-lab', 'start');
    });
    s += V.note(W + 40, 300, 'log₂ 8 + 1 = 4 levels × 8 each');
    s += V.note(W + 40, 316, 'in general: n log n');
    // right: three shapes of level work
    const shapes = [['root heavy: Θ(f(n))', [8, 4, 2, 1], 'hot'], ['equal levels: Θ(f(n) log n)', [5, 5, 5, 5], 'hi'], ['leaf heavy: Θ(leaves)', [1, 2, 4, 8], 'ok']];
    shapes.forEach(([t, ws, c], k) => {
      const x0 = 660, y0 = 30 + k * 98;
      s += V.title(x0, y0, t);
      ws.forEach((w, L) => { s += V.rect(x0, y0 + 10 + L * 18, w * 22, 14, c, 3); });
    });
    s += V.note(660, 322, 'bars: work on each level, top level first');
    return V.svg(960, 330, s);
  },
  'a4-amortised': (V) => {
    let s = V.title(10, 16, 'appending item 9: the 8-slot block is full');
    const old = [1, 2, 3, 4, 5, 6, 7, 8];
    s += V.place(V.svg(400, 70, V.array(old, { x: 10, y: 8, w: 44, cls: () => 'hi', idx: false })), 0, 22);
    s += V.note(390, 52, 'capacity 8, size 8');
    const neu = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', '', '', '', '', '', ''];
    s += V.place(V.svg(760, 70, V.array(neu, { x: 10, y: 8, w: 44, cls: (i) => (i < 8 ? 'ok' : i === 8 ? 'hot' : 'mut'), idx: false })), 0, 98);
    for (let i = 0; i < 8; i++) s += V.line(30 + i * 44, 76, 30 + i * 44, 104, 'dim', true);
    s += V.note(10, 186, 'the new block has 16 slots: 8 copies + 1 write, then 7 cheap appends');
    // cost bars
    const y0 = 236, H = 120, bw = 22;
    s += V.title(10, y0 - 18, 'cost of each append, 1 to 32, with the running average');
    let cap = 1, size = 0, total = 0; const pts = [];
    for (let i = 1; i <= 32; i++) {
      let cost = 1; if (size === cap) { cost += size; cap *= 2; } size++; total += cost;
      const h = (cost / 17) * H, x = 14 + (i - 1) * bw;
      s += V.rect(x, y0 + 8 + H - h, bw - 4, h, cost > 1 ? 'hot' : 'hi', 2);
      if (cost > 1) s += V.text(x + (bw - 4) / 2, y0 + 2 + H - h, cost, 'v-s');
      pts.push([x + (bw - 4) / 2, y0 + 8 + H - ((total / i) / 17) * H]);
    }
    s += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" class="v-edge ok" />`;
    s += V.note(14 + 32 * bw + 6, pts[31][1] + 4, 'average ≈ ' + (total / 32).toFixed(2));
    return V.svg(860, 380, s);
  },
  'a5-stack': (V) => {
    let s = V.title(10, 16, 'going down: each call waits for the next');
    const frame = (x, y, t, sub, cls) => V.rect(x, y, 220, 40, cls, 6) + V.text(x + 12, y + 18, t, 'v-t', 'start') + V.text(x + 12, y + 33, sub, 'v-s', 'start');
    for (let k = 0; k <= 4; k++) {
      const n = 4 - k, y = 250 - k * 50;
      s += frame(20, y, `fact(${n})`, n ? `n = ${n}, waiting for fact(${n - 1})` : 'base case: return 1', n ? 'hi' : 'ok');
    }
    s += V.line(260, 270, 260, 70, 'hi', true) + V.note(268, 170, 'calls push');
    s += V.note(20, 316, 'stack depth 5 = space used');
    s += V.title(360, 16, 'coming back: each frame finishes its own multiply');
    const vals = [1, 1, 2, 6, 24];
    for (let k = 0; k <= 4; k++) {
      const n = k, y = 250 - (4 - k) * 50;
      s += frame(360, y, `fact(${n}) returns ${vals[k]}`, n ? `${n} × fact(${n - 1}) = ${n} × ${vals[k - 1]}` : 'base case', 'ok');
    }
    s += V.line(600, 70, 600, 270, 'ok', true) + V.note(608, 170, 'returns pop');
    s += V.note(360, 316, 'the first call returns last: 24');
    return V.svg(720, 330, s);
  },
  'a6-memory': (V) => {
    let s = V.title(10, 16, 'how long one read takes (log scale)');
    const lv = [['register', 0.3, 'ok'], ['L1 cache', 1, 'ok'], ['L2 cache', 4, 'hi'], ['L3 cache', 15, 'hi'], ['RAM', 100, 'hot']];
    lv.forEach(([n, t, c], i) => {
      const y = 28 + i * 32, w = 40 + Math.log10(t / 0.3) * 150;
      s += V.text(90, y + 18, n, 'v-t', 'end') + V.rect(100, y, w, 24, c, 4) + V.text(108 + w, y + 17, (t < 1 ? t : t) + ' ns', 'v-s', 'start');
    });
    // bottom: array vs scattered
    const y0 = 210;
    s += V.title(10, y0, 'reading in order: one 64-byte line brings 8 neighbours');
    for (let i = 0; i < 16; i++) s += V.rect(10 + i * 30, y0 + 10, 28, 28, i < 8 ? 'ok' : 'hi', 3) + V.text(24 + i * 30, y0 + 29, i, 'v-s');
    s += `<rect x="8" y="${y0 + 6}" width="242" height="36" rx="6" fill="none" style="stroke:#f59f00;stroke-width:3;stroke-dasharray:5 3"/>`;
    s += V.note(260, y0 + 60, 'one fetch, eight useful reads', 'start');
    const y1 = y0 + 90;
    s += V.title(10, y1, 'following pointers: each node is somewhere else');
    const P = [[10, 14], [420, 66], [150, 66], [560, 14], [290, 14], [640, 66]];
    P.forEach(([x, dy], i) => { s += V.rect(x, y1 + dy, 64, 28, 'hot', 3) + V.text(x + 32, y1 + dy + 19, 'node ' + i, 'v-s'); });
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i];
      const x1 = ax + 32 + (bx > ax ? 32 : -32), y1a = y1 + ay + 14, x2 = bx + 32 + (bx > ax ? -32 : 32), y2 = y1 + by + 14;
      s += V.line(x1, y1a, x2, y2, 'hot', true);
    }
    s += V.note(10, y1 + 120, 'every step can be a trip to RAM: about 100 times slower than L1', 'start');
    return V.svg(740, 430, s);
  },
  'a7-method': (V) => {
    const steps = [['1. Understand', 'input, output, limits'], ['2. Examples', 'solve small ones by hand'], ['3. Brute force', 'correct, maybe slow'],
      ['4. Bottleneck', 'what work repeats?'], ['5. Write it', 'state the invariant'], ['6. Test', 'edges + stress test']];
    let s = '';
    steps.forEach(([a, b], i) => {
      const col = i % 3, row = Math.floor(i / 3), x = row === 0 ? 20 + col * 250 : 20 + (2 - col) * 250, y = 30 + row * 130;
      s += V.rect(x, y, 200, 64, i === 2 ? 'ok' : i === 5 ? 'hot' : 'hi', 10) + V.text(x + 100, y + 28, a) + V.text(x + 100, y + 48, b, 'v-s');
    });
    s += V.line(222, 62, 268, 62, '', true) + V.line(472, 62, 518, 62, '', true) + V.line(620, 96, 620, 158, '', true);
    s += V.line(518, 192, 472, 192, '', true) + V.line(268, 192, 222, 192, '', true);
    // loop back from test to write
    s += '<path d="M120 226 C 120 290, 370 290, 370 230" class="v-edge hot"/>' + V.line(370, 238, 370, 228, 'hot', true);
    s += V.text(245, 300, 'a test fails: fix, and test again', 'v-lab');
    s += '<path d="M60 160 C 60 120, 560 130, 600 98" class="v-edge dim" style="stroke-dasharray:6 4"/>';
    s += V.note(270, 122, 'the brute force becomes the stress tester\'s reference', 'middle');
    return V.svg(760, 320, s);
  },
};
