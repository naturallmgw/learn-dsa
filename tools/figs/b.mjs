// Figures for the Linear structures line.
export default {
  'b1-array': (V) => {
    let s = V.title(10, 16, 'int a[6] at address 1000: slot i is at 1000 + 4i');
    const a = [12, 7, 30, 5, 18, 9];
    a.forEach((v, i) => {
      s += V.rect(10 + i * 70, 28, 66, 44, i === 3 ? 'hot' : 'hi', 4) + V.text(43 + i * 70, 56, v);
      s += V.text(43 + i * 70, 88, 'a[' + i + ']', 'v-s') + V.text(43 + i * 70, 102, 1000 + 4 * i, 'v-s');
    });
    s += V.note(440, 120, 'a[3] = *(1000 + 4 × 3): one multiply, one add', 'start');
    const y = 160;
    s += V.title(10, y, 'insert 7 at index 2: shift the tail right, from the end');
    const before = [10, 20, 30, 40, 50, ''], after = [10, 20, 7, 30, 40, 50];
    before.forEach((v, i) => { s += V.rect(10 + i * 70, y + 12, 66, 40, v === '' ? 'mut' : i >= 2 ? 'hi' : '', 4) + V.text(43 + i * 70, y + 38, v); });
    [4, 3, 2].forEach((i, k) => { s += `<path d="M${43 + i * 70} ${y + 52} C ${43 + i * 70} ${y + 80}, ${113 + i * 70} ${y + 80}, ${113 + i * 70} ${y + 56}" class="v-edge hot"/>` + V.line(113 + i * 70, y + 64, 113 + i * 70, y + 54, 'hot', true) + V.text(78 + i * 70, y + 90, k + 1, 'v-lab'); });
    after.forEach((v, i) => { s += V.rect(10 + i * 70, y + 102, 66, 40, i === 2 ? 'ok' : i > 2 ? 'hi' : '', 4) + V.text(43 + i * 70, y + 128, v); });
    s += V.note(440, y + 166, '3 moves; inserting at the front would need 5', 'start');
    return V.svg(760, 340, s);
  },
  'b2-strings': (V) => {
    let s = V.title(10, 16, 'C: char bytes ending in a zero byte (UTF-8: é is two bytes)');
    const cb = [['c', '63'], ['a', '61'], ['f', '66'], ['é', 'C3'], ['', 'A9'], ['\\0', '00']];
    cb.forEach(([ch, hx], i) => { s += V.rect(10 + i * 64, 26, 60, 40, i === 3 || i === 4 ? 'hot' : i === 5 ? 'mut' : 'hi', 4) + V.text(40 + i * 64, 44, ch) + V.text(40 + i * 64, 60, '0x' + hx, 'v-s'); });
    s += V.note(400, 50, 'strlen = 5 bytes, 4 characters');
    s += V.title(10, 100, 'C++ std::string: the same bytes, plus size and capacity');
    s += V.rect(10, 110, 140, 52, 'mut', 6) + V.text(20, 130, 'size 5', 'v-s', 'start') + V.text(20, 148, 'capacity 15', 'v-s', 'start');
    cb.slice(0, 5).forEach(([ch], i) => { s += V.rect(170 + i * 44, 116, 40, 40, i >= 3 ? 'hot' : 'hi', 4) + V.text(190 + i * 44, 142, ch); });
    for (let i = 5; i < 9; i++) s += V.rect(170 + i * 44, 116, 40, 40, 'mut', 4);
    s += V.title(10, 196, 'Python str: immutable characters; s += "!" builds a new string');
    ['c', 'a', 'f', 'é'].forEach((ch, i) => { s += V.rect(10 + i * 44, 210, 40, 40, 'ok', 4) + V.text(30 + i * 44, 236, ch); });
    s += V.line(196, 230, 250, 230, 'hot', true) + V.note(205, 222, 'copy');
    ['c', 'a', 'f', 'é', '!'].forEach((ch, i) => { s += V.rect(260 + i * 44, 210, 40, 40, i === 4 ? 'hot' : 'ok', 4) + V.text(280 + i * 44, 236, ch); });
    s += V.note(10, 278, 'len(s) = 4 characters; every += in a loop may copy all of them again');
    return V.svg(720, 290, s);
  },
  'b3-pointers': (V) => {
    const a = [1, 3, 4, 6, 8, 11, 15];
    let s = V.title(10, 16, 'target 14, sorted array: move the pointer that cannot be part of the answer');
    const steps = [[0, 6, '1 + 15 = 16 > 14: move hi'], [0, 5, '1 + 11 = 12 < 14: move lo'], [1, 5, '3 + 11 = 14: found']];
    steps.forEach(([lo, hi, t], r) => {
      const y = 30 + r * 84;
      s += V.place(V.svg(360, 84, V.array(a, { x: 10, y: 4, w: 44, h: 36, idx: false, cls: (i) => (i < lo || i > hi ? 'dim mut' : i === lo || i === hi ? (r === 2 ? 'ok' : 'hot') : ''), marks: { [lo]: 'lo', [hi]: 'hi' } })), 0, y);
      s += V.text(340, y + 26, t, 'v-t', 'start');
    });
    const y0 = 306;
    s += V.title(10, y0, 'same direction: removing duplicates in place, part-way through');
    const b = [1, 2, 3, 4, 3, 3, 4, 7];
    s += V.place(V.svg(420, 84, V.array(b, { x: 10, y: 6, w: 44, h: 36, idx: false, cls: (i) => (i < 4 ? 'ok' : i === 6 ? 'hot' : ''), marks: { 4: 'write', 6: 'read' } })), 0, y0 + 6);
    s += V.text(400, y0 + 30, 'a[0:write] = distinct values so far', 'v-t', 'start');
    s += V.text(400, y0 + 50, 'read scans; new values are copied to write', 'v-s', 'start');
    return V.svg(780, 390, s);
  },
  'b4-window': (V) => {
    const a = [4, 2, 12, 3, 8, 1, 9];
    let s = V.title(10, 16, 'fixed window of 3: new sum = old sum + entering − leaving');
    s += V.place(V.svg(360, 84, V.array(a, { x: 10, y: 4, w: 44, h: 36, idx: false, cls: (i) => (i >= 1 && i <= 3 ? 'hi' : '') })), 0, 26);
    s += V.text(340, 52, '2 + 12 + 3 = 17', 'v-t', 'start');
    s += V.place(V.svg(360, 84, V.array(a, { x: 10, y: 4, w: 44, h: 36, idx: false, cls: (i) => (i === 1 ? 'dim mut' : i === 4 ? 'ok' : i >= 2 && i <= 4 ? 'hi' : '') })), 0, 96);
    s += V.text(340, 122, '17 + 8 − 2 = 23', 'v-t', 'start');
    s += V.text(340, 140, 'one add, one subtract per step', 'v-s', 'start');
    const y = 186, w = 'abcabcbb'.split('');
    s += V.title(10, y, 'variable window: longest stretch with no repeated letter');
    const rows = [[0, 2, 'abc: all distinct, length 3'], [1, 3, 'a again: left jumps past the first a'], [5, 6, 'b again at 6: left jumps past the b at 4']];
    rows.forEach(([lo, hi, t], r) => {
      const yy = y + 10 + r * 70;
      s += V.place(V.svg(400, 70, V.array(w, { x: 10, y: 4, w: 40, h: 34, idx: false, cls: (i) => (i >= lo && i <= hi ? (r === 0 ? 'ok' : 'hi') : i < lo ? 'dim mut' : '') })), 0, yy);
      s += V.text(350, yy + 26, t, 'v-t', 'start');
    });
    s += V.note(10, y + 228, 'right moves every step; left only moves forwards: at most 2n moves in all', 'start');
    return V.svg(760, 430, s);
  },
  'b5-prefix': (V) => {
    const a = [3, -1, 4, 1, -5, 9], P = [0, 3, 2, 6, 7, 2, 11];
    let s = V.title(10, 16, 'prefix sums: sum of a[2..4] = P[5] − P[2] = 2 − 2 = 0');
    s += V.text(10, 52, 'a', 'v-t', 'start');
    a.forEach((v, i) => { s += V.rect(70 + i * 56, 30, 52, 36, i >= 2 && i <= 4 ? 'hi' : '', 4) + V.text(96 + i * 56, 54, v); });
    s += V.text(10, 102, 'P', 'v-t', 'start');
    P.forEach((v, i) => { s += V.rect(42 + i * 56, 80, 52, 36, i === 2 || i === 5 ? 'hot' : 'mut', 4) + V.text(68 + i * 56, 104, v) + V.text(68 + i * 56, 132, 'P[' + i + ']', 'v-s'); });
    s += V.note(470, 100, 'P[i] = total of the first i items', 'start');
    const y = 170;
    s += V.title(10, y, 'difference array: add 5 to positions 1..3, then a running total');
    const D = [0, 5, 0, 0, -5, 0], R = [0, 5, 5, 5, 0, 0];
    s += V.text(10, y + 36, 'D', 'v-t', 'start');
    D.forEach((v, i) => { s += V.rect(42 + i * 56, y + 14, 52, 36, i === 1 || i === 4 ? 'hot' : 'mut', 4) + V.text(68 + i * 56, y + 38, v); });
    s += V.text(10, y + 86, 'run', 'v-t', 'start');
    R.forEach((v, i) => { s += V.rect(42 + i * 56, y + 64, 52, 36, v ? 'ok' : '', 4) + V.text(68 + i * 56, y + 88, v); });
    s += V.note(400, y + 60, 'two writes per update, one pass at the end', 'start');
    const y2 = 300;
    s += V.title(10, y2, '2D: rectangle = S[bottom-right] − S[above] − S[left] + S[corner]');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const inR = r >= 1 && r <= 2 && c >= 1 && c <= 3, above = r < 1 && c <= 3, left = c < 1 && r <= 2;
      s += V.rect(10 + c * 40, y2 + 14 + r * 32, 36, 28, inR ? 'ok' : r < 1 && c < 1 ? 'hot' : above || left ? 'hi' : '', 3);
    }
    s += V.note(230, y2 + 40, 'green: the rectangle you want', 'start');
    s += V.note(230, y2 + 60, 'blue strips: subtracted', 'start');
    s += V.note(230, y2 + 80, 'orange corner: in both strips, so add it back', 'start');
    return V.svg(760, 450, s);
  },
  'b6-grid': (V) => {
    let s = V.title(10, 16, 'a 3 × 4 grid, row-major: (r, c) is at r × 4 + c');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const v = r * 4 + c + 1;
      s += V.rect(10 + c * 46, 28 + r * 42, 42, 38, r === 2 && c === 1 ? 'hot' : ['hi', 'ok', 'mut'][r], 4) + V.text(31 + c * 46, 52 + r * 42, v);
    }
    s += V.line(200, 90, 230, 90, '', true);
    for (let i = 0; i < 12; i++) {
      const r = Math.floor(i / 4);
      s += V.rect(240 + i * 40, 70, 36, 38, i === 9 ? 'hot' : ['hi', 'ok', 'mut'][r], 4) + V.text(258 + i * 40, 94, i + 1) + V.text(258 + i * 40, 124, i, 'v-s');
    }
    s += V.note(240, 150, '(2, 1) → 2 × 4 + 1 = index 9', 'start');
    const y = 190;
    s += V.title(10, y, '8 neighbours as (dr, dc) offsets');
    const off = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1]];
    off.forEach(([dr, dc], k) => {
      const x = 10 + (dc + 1) * 74, yy = y + 14 + (dr + 1) * 44;
      s += V.rect(x, yy, 70, 40, dr === 0 && dc === 0 ? 'hot' : dr === 0 || dc === 0 ? 'hi' : '', 4) + V.text(x + 35, yy + 25, dr === 0 && dc === 0 ? 'cell' : dr + ',' + dc, 'v-s');
    });
    s += V.note(10, y + 160, 'blue: the 4 side neighbours', 'start');
    s += V.title(300, y, 'rotate clockwise = transpose, then reverse rows');
    const M = [[1, 2, 3], [4, 5, 6], [7, 8, 9]], T = [[1, 4, 7], [2, 5, 8], [3, 6, 9]], Rt = [[7, 4, 1], [8, 5, 2], [9, 6, 3]];
    [M, T, Rt].forEach((g, k) => {
      const x0 = 300 + k * 160;
      g.forEach((row, r) => row.forEach((v, c) => { s += V.rect(x0 + c * 38, y + 14 + r * 38, 34, 34, v === 1 ? 'hot' : '', 4) + V.text(x0 + 17 + c * 38, y + 36 + r * 38, v); }));
      if (k < 2) s += V.line(x0 + 118, y + 70, x0 + 150, y + 70, '', true);
    });
    s += V.note(300, y + 146, 'original', 'start') + V.note(460, y + 146, 'transpose', 'start') + V.note(620, y + 146, 'rows reversed', 'start');
    return V.svg(780, 370, s);
  },
  'b7-lists': (V) => {
    let s = V.title(10, 16, 'singly linked: insert 7 after 3 = two pointer writes');
    s += V.place(V.list([3, 5, 9], { labels: { 0: 'head' } }), 0, 24);
    s += V.text(290, 66, 'before', 'v-s', 'start');
    s += V.place(V.list([3, 7, 5, 9], { labels: { 0: 'head', 1: 'new' }, cls: (i) => (i === 1 ? 'ok' : ''), ecls: (i) => (i <= 1 ? 'hot' : '') }), 0, 96);
    s += V.text(368, 138, '1: new.next = p.next,  2: p.next = new', 'v-s', 'start');
    s += V.title(10, 200, 'doubly linked with a sentinel (S): both ends hang off one dummy node');
    const y = 222;
    const xs = [40, 170, 300, 430], lab = ['S', '2', '4', '6'];
    xs.forEach((x, i) => { s += V.rect(x, y + 40, 70, 40, i === 0 ? 'mut' : 'hi', 6) + V.text(x + 35, y + 66, lab[i]); });
    for (let i = 0; i < 3; i++) {
      s += V.line(xs[i] + 70, y + 52, xs[i + 1], y + 52, '', true);
      s += V.line(xs[i + 1], y + 70, xs[i] + 70, y + 70, '', true);
    }
    s += `<path d="M465 ${y + 40} C 465 ${y + 6}, 75 ${y + 6}, 75 ${y + 36}" class="v-edge"/>` + V.line(75, y + 32, 75, y + 39, '', true);
    s += `<path d="M75 ${y + 80} C 75 ${y + 116}, 465 ${y + 116}, 465 ${y + 86}" class="v-edge"/>` + V.line(465, y + 90, 465, y + 81, '', true);
    s += V.note(270, y + 2, 'last.next = S', 'middle') + V.note(250, y + 124, 'S.prev = last', 'middle');
    s += V.note(540, y + 50, 'empty list: S.next = S.prev = S', 'start');
    s += V.note(540, y + 70, 'every real node has real neighbours,', 'start');
    s += V.note(540, y + 86, 'so no if-statements for ends', 'start');
    return V.svg(800, 362, s);
  },
  'b8-techniques': (V) => {
    let s = V.title(10, 16, 'reverse: the reversed part grows behind cur');
    [1, 2, 3, 4, 5].forEach((v, i) => {
      const x = 14 + i * 84;
      s += V.rect(x, 50, 48, 34, i < 2 ? 'ok' : i === 2 ? 'hot' : '', 6) + V.text(x + 24, 72, v);
      if (i === 1) s += V.line(x - 2, 67, x - 34, 67, 'hot', true);
      if (i >= 2 && i < 4) s += V.line(x + 50, 67, x + 82, 67, '', true);
    });
    s += V.text(38, 100, 'null', 'v-s') + V.text(122, 40, 'prev', 'v-lab') + V.text(206, 40, 'cur', 'v-lab') + V.text(290, 40, 'next', 'v-lab');
    s += V.note(440, 70, '2 → 1 already turned round; 3 turns next', 'start');
    const y = 116;
    s += V.title(10, y, 'middle: fast takes 2 steps for each 1 of slow');
    s += V.place(V.list([1, 2, 3, 4, 5, 6, 7], { labels: { 3: 'slow', 6: 'fast' }, cls: (i) => (i === 3 ? 'ok' : i === 6 ? 'hot' : '') }), 0, y + 10);
    s += V.note(10, y + 84, 'after 3 steps: slow on 4, fast on 7, the end', 'start');
    const y2 = 232;
    s += V.title(10, y2, 'cycle: fast gains one node per step, so it cannot jump over slow');
    s += V.place(V.list([1, 2, 3, 4, 5, 6], { cycleTo: 2, labels: { 4: 'slow', 5: 'fast' }, cls: (i) => (i === 4 ? 'ok' : i === 5 ? 'hot' : '') }), 0, y2 + 10);
    s += V.note(520, y2 + 50, 'loop: 3 → 4 → 5 → 6 → 3', 'start');
    return V.svg(800, 350, s);
  },
  'b9-stack': (V) => {
    let s = V.title(10, 16, 'a stack on an array: the top is the end');
    const v = [4, 9, 2, 7];
    v.forEach((x, i) => { s += V.rect(60, 210 - i * 44, 80, 40, i === 3 ? 'hot' : 'hi', 4) + V.text(100, 236 - i * 44, x) + V.text(48, 236 - i * 44, i, 'v-s', 'end'); });
    s += V.rect(60, 210 - 4 * 44, 80, 40, 'mut', 4) + V.text(100, 236 - 4 * 44, '', 'v-s');
    s += V.text(48, 60, 4, 'v-s', 'end');
    s += V.line(190, 54, 146, 54, 'ok', true) + V.text(196, 58, 'push 5 writes data[4]', 'v-s', 'start');
    s += V.line(146, 98, 190, 98, 'hot', true) + V.text(196, 102, 'pop reads data[3] = 7', 'v-s', 'start');
    s += V.note(20, 270, 'size = 4; both are O(1), nothing shifts', 'start');
    s += V.title(380, 16, 'brackets: "{ [ ( ) ] ( }"');
    const rows = [['{', ['{'], ''], ['[', ['{', '['], ''], ['(', ['{', '[', '('], ''], [')', ['{', '['], 'matches ( : pop'], [']', ['{'], 'matches [ : pop'], ['(', ['{', '('], ''], ['}', ['{', '('], 'top is ( : mismatch']];
    rows.forEach(([c, st, note], r) => {
      const y = 34 + r * 34;
      s += V.text(394, y + 20, c, 'v-t');
      st.forEach((x, k) => { s += V.rect(420 + k * 34, y, 30, 28, r === 6 && k === st.length - 1 ? 'hot' : 'hi', 3) + V.text(435 + k * 34, y + 20, x); });
      if (note) s += V.text(540, y + 20, note, r === 6 ? 'v-t' : 'v-s', 'start');
    });
    return V.svg(780, 290, s);
  },
  'b10-mono': (V) => {
    const a = [2, 1, 5, 3, 4, 6, 2];
    let s = V.title(10, 16, 'next greater: when 6 arrives at index 5, it answers the values 5 and 4 that were still waiting');
    s += V.place(V.svg(400, 84, V.array(a, { x: 10, y: 10, w: 44, h: 36, cls: (i) => (i === 5 ? 'hot' : i === 2 || i === 4 ? 'hi' : i < 5 ? 'dim mut' : '') })), 0, 22);
    s += V.text(360, 40, 'stack before (bottom → top):', 'v-s', 'start');
    [[2, 5], [4, 4]].forEach(([i, v], k) => { s += V.rect(360 + k * 70, 50, 64, 30, 'hi', 4) + V.text(392 + k * 70, 70, 'i' + i + ': ' + v, 'v-s'); });
    s += V.line(500, 65, 540, 65, 'hot', true) + V.text(548, 70, 'both popped, answer = 6', 'v-s', 'start');
    s += V.note(360, 104, 'then 6 is pushed and waits for something bigger', 'start');
    const y = 140, h = [2, 1, 5, 6, 2, 3], base = y + 200, u = 28, bw = 52;
    s += V.title(10, y, 'largest rectangle: each bar stretches to its nearest shorter bars');
    h.forEach((v, i) => {
      const x = 30 + i * (bw + 6);
      s += V.rect(x, base - v * u, bw, v * u, i === 2 || i === 3 ? 'ok' : '', 2) + V.text(x + bw / 2, base + 18, v, 'v-s');
    });
    s += `<rect x="${30 + 2 * (bw + 6)}" y="${base - 5 * u}" width="${2 * bw + 6}" height="${5 * u}" class="v-cell hot" fill-opacity="0.35" rx="2"/>`;
    s += V.note(400, y + 60, 'bar 5 (height 5): previous smaller is 1 (index 1),', 'start');
    s += V.note(400, y + 78, 'next smaller is 2 (index 4), so width 2', 'start');
    s += V.note(400, y + 104, 'area 5 × 2 = 10, the largest', 'start');
    return V.svg(800, 370, s);
  },
  'b11-ring': (V) => {
    let s = V.title(10, 16, 'ring buffer, capacity 8: head = 6, size = 4');
    const cx = 180, cy = 190, R = 115, vals = ['', '', '', '', '', '', 'A', 'B'], used = [6, 7, 0, 1], v2 = { 0: 'C', 1: 'D' };
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / 8, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const on = used.indexOf(i) >= 0;
      s += V.rect(x - 24, y - 18, 48, 36, i === 6 ? 'hot' : i === 2 ? 'ok' : on ? 'hi' : 'mut', 5) + V.text(x, y + 6, vals[i] || v2[i] || '');
      s += V.text(cx + (R + 40) * Math.cos(a), cy + (R + 40) * Math.sin(a) + 4, i, 'v-s');
    }
    s += V.text(cx, cy - 8, 'head = 6', 'v-t') + V.text(cx, cy + 12, 'next write:', 'v-s') + V.text(cx, cy + 28, '(6 + 4) mod 8 = 2', 'v-s');
    s += V.note(10, 370, 'orange: dequeue reads here; green: enqueue writes here', 'start');
    s += V.title(400, 16, 'window maximum, k = 3, at index 5');
    const a = [1, 3, -1, -3, 5, 3, 6, 7];
    s += V.place(V.svg(380, 84, V.array(a, { x: 10, y: 8, w: 44, h: 36, cls: (i) => (i === 4 ? 'ok' : i === 5 ? 'hi' : i === 3 ? '' : 'dim mut') })), 390, 30);
    s += V.text(410, 150, 'deque (front → back):', 'v-s', 'start');
    [[4, 5], [5, 3]].forEach(([i, v], k) => { s += V.rect(410 + k * 80, 160, 72, 32, k === 0 ? 'ok' : 'hi', 4) + V.text(446 + k * 80, 181, 'i' + i + ': ' + v, 'v-s'); });
    s += V.note(410, 218, 'front (5) is the window maximum', 'start');
    s += V.note(410, 236, '−3 at i3 was dropped when 5 arrived: smaller and older', 'start');
    s += V.note(410, 254, 'values decrease from front to back', 'start');
    return V.svg(800, 384, s);
  },
};
