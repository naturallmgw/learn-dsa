// Figures for the Trees line.
const T = (v, l, r) => ({ v, l: l || null, r: r || null });
export default {
  'e10-rebuild': (V) => {
    let s = V.title(10, 16, 'preorder');
    const pre = [3, 9, 1, 2, 20, 15, 7], ino = [1, 9, 2, 3, 15, 20, 7], ser = ['3', '9', '1', '#', '#', '2', '#', '#', '20', '15', '#', '#', '7', '#', '#'];
    const pc = (v, i) => (i === 0 ? 'hot' : i <= 3 ? 'hi' : 'ok');
    pre.forEach((v, i) => { s += V.rect(10 + i * 44, 24, 40, 32, pc(v, i), 4) + V.text(30 + i * 44, 45, v); });
    s += V.title(10, 82, 'inorder');
    ino.forEach((v, i) => { s += V.rect(10 + i * 44, 90, 40, 32, v === 3 ? 'hot' : i < 3 ? 'hi' : 'ok', 4) + V.text(30 + i * 44, 111, v); });
    s += V.note(10, 146, 'root 3 is at inorder index 3: 3 values', 'start');
    s += V.note(10, 164, 'on its left (blue), so preorder 1–3 is the left', 'start');
    s += V.note(10, 182, 'subtree and 4–6 the right (green)', 'start');
    s += V.title(500, 16, 'the rebuilt tree');
    s += V.place(V.tree(T(3, T(9, T(1), T(2)), T(20, T(15), T(7))), { cls: (n) => (n.v === 3 ? 'hot' : [9, 1, 2].includes(n.v) ? 'hi' : 'ok') }), 490, 22);
    s += V.title(10, 220, 'serialised in preorder with # for each empty child');
    ser.forEach((v, i) => { s += V.rect(10 + i * 52, 230, 48, 32, v === '#' ? 'mut' : 'hi', 4) + V.text(34 + i * 52, 251, v); });
    s += V.note(10, 284, '7 values and 8 marks: a tree with n nodes always has n + 1 empty child slots', 'start');
    return V.svg(860, 294, s);
  },
  'e9-trie': (V) => {
    // trie drawn with labelled edges; node = {e: edge letter, end, kids}
    const N = (e, end, ...kids) => ({ e, end, kids });
    const trie = N('', false,
      N('c', false, N('a', false, N('r', true, N('d', true), N('e', true, N('f', false, N('u', false, N('l', true)))), N('t', true)), N('t', true))),
      N('d', false, N('o', true, N('g', true), N('t', true))));
    const draw = (root, x0, y0, gx, gy) => {
      let s = '', col = 0;
      const place = (n, d) => { if (!n.kids.length) { n.x = x0 + col++ * gx; } else { n.kids.forEach((k) => place(k, d + 1)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; } n.y = y0 + d * gy; };
      place(root, 0);
      const walk = (n) => { n.kids.forEach((k) => { s += V.line(n.x, n.y, k.x, k.y, ''); s += V.text((n.x + k.x) / 2 - 8, (n.y + k.y) / 2 + 4, k.e, 'v-lab'); walk(k); }); };
      walk(root);
      const dots = (n) => { s += V.circle(n.x, n.y, 9, n.end ? 'ok' : 'hi'); n.kids.forEach(dots); };
      dots(root);
      return s;
    };
    let s = V.title(10, 16, 'a trie: one letter per edge (green = end of a word)');
    s += draw(trie, 40, 46, 58, 40);
    const radix = N('', false,
      N('ca', false, N('r', true, N('d', true), N('e', true, N('ful', true)), N('t', true)), N('t', true)),
      N('do', true, N('g', true), N('t', true)));
    s += V.title(540, 16, 'compressed: chains become one edge');
    s += draw(radix, 570, 46, 50, 60);
    s += V.note(10, 372, '15 nodes', 'start');
    s += V.note(540, 372, '11 nodes', 'start');
    return V.svg(900, 384, s);
  },
  'e8-patterns': (V) => {
    let s = V.title(10, 16, 'top 3 of a stream');
    s += V.place(V.heapTree([7, 9, 12], { cls: (i) => (i === 0 ? 'hot' : 'hi') }), -20, 22);
    s += V.note(10, 170, 'newcomer 8 beats the root 7:', 'start');
    s += V.note(10, 188, 'pop 7, push 8; 5 would be ignored', 'start');
    s += V.title(310, 16, 'merge 3 sorted lists');
    const rows = [[1, 4, 7], [2, 5, 8], [0, 6, 9]];
    rows.forEach((r, i) => { r.forEach((v, j) => { s += V.rect(310 + j * 40, 34 + i * 42, 36, 32, j === 0 ? (v === 0 ? 'hot' : 'hi') : 'mut', 4) + V.text(328 + j * 40, 55 + i * 42, v); }); });
    s += V.note(310, 170, 'the heap holds the three heads 1, 2, 0;', 'start');
    s += V.note(310, 188, 'pop 0, then push 6 from the same list', 'start');
    s += V.title(610, 16, 'running median of 1..5');
    s += V.place(V.heapTree([3, 1, 2], { cls: (i) => (i === 0 ? 'ok' : 'hi') }), 590, 22);
    s += V.place(V.heapTree([4, 5], { cls: (i) => (i === 0 ? 'hot' : 'hi') }), 590, 196);
    s += V.note(610, 182, 'lower half: max-heap, top 3 = the median', 'start');
    s += V.note(610, 350, 'upper half: min-heap, top 4', 'start');
    return V.svg(910, 362, s);
  },
  'e7-heap': (V) => {
    const arr = [1, 3, 2, 5, 9, 8, 7];
    let s = V.title(10, 16, 'a min-heap: each parent ≤ its children');
    s += V.place(V.heapTree(arr, { cls: (i) => (i === 0 ? 'ok' : i === 2 ? 'hot' : ''), idx: true }), 0, 22);
    s += V.note(10, 250, 'green: the minimum, always at the root', 'start');
    s += V.title(360, 16, 'the same heap as an array');
    arr.forEach((v, i) => { s += V.rect(360 + i * 52, 34, 46, 36, i === 0 ? 'ok' : i === 2 ? 'hot' : 'hi', 4) + V.text(383 + i * 52, 58, v) + V.text(383 + i * 52, 86, i, 'v-s'); });
    s += V.title(360, 126, 'how 2 got there (sift up)');
    const steps = [['append 2 at index 5', [1, 3, 8, 5, 9, 2], 5], ['parent 8 > 2: swap', [1, 3, 2, 5, 9, 8], 2], ['parent 1 ≤ 2: stop', [1, 3, 2, 5, 9, 8], 2]];
    steps.forEach(([t, a, hot], r) => {
      const y = 140 + r * 46;
      a.forEach((v, i) => { s += V.rect(360 + i * 40, y, 36, 30, i === hot ? 'hot' : 'mut', 4) + V.text(378 + i * 40, y + 20, v); });
      s += V.note(610, y + 20, t, 'start');
    });
    return V.svg(800, 280, s);
  },
  'e6-rb-btree': (V) => {
    const R = new Set([3, 6]);
    const t = T(5, T(2, T(1), T(4, T(3))), T(8, T(7, T(6)), T(9)));
    let s = V.title(10, 16, 'a left-leaning red-black tree');
    s += V.place(V.tree(t, { cls: (n) => (R.has(n.v) ? 'bad' : ''), ecls: (p, c) => (R.has(c.v) ? 'bad' : '') }), 0, 22);
    s += V.note(10, 290, 'red nodes (red links) lean left; every path from', 'start');
    s += V.note(10, 308, 'the root to an empty spot passes 3 black nodes', 'start');
    s += V.title(470, 16, 'the same keys as a 2-3 tree (red link = glued node)');
    const box = (x, y, keys) => { const w = keys.length * 34 + 8; let o = V.rect(x - w / 2, y, w, 34, 'hi', 6); keys.forEach((k, i) => { o += V.text(x - w / 2 + 21 + i * 34, y + 23, k); }); return o; };
    const pts = [[680, 40, [5]], [580, 120, [2]], [780, 120, [8]], [530, 200, [1]], [630, 200, [3, 4]], [730, 200, [6, 7]], [830, 200, [9]]];
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => { s += V.line(pts[a][0], pts[a][1] + 34, pts[b][0], pts[b][1], ''); });
    pts.forEach(([x, y, k]) => { s += box(x, y, k); });
    s += V.note(470, 270, 'all leaves on one level: perfectly balanced', 'start');
    s += V.title(10, 352, 'a B-tree node holds many sorted keys (here t = 3, up to 5 keys, 6 children)');
    const keys = [10, 20, 30, 40, 50];
    keys.forEach((k, i) => { s += V.rect(150 + i * 60, 370, 56, 36, 'hi', 4) + V.text(178 + i * 60, 394, k); });
    for (let i = 0; i <= 5; i++) { const x = 148 + i * 60; s += V.line(x, 406, 60 + i * 130, 460, ''); }
    ['< 10', '10–20', '20–30', '30–40', '40–50', '> 50'].forEach((t2, i) => { s += V.rect(20 + i * 130, 460, 80, 30, 'mut', 4) + V.text(60 + i * 130, 480, t2, 'v-s'); });
    s += V.note(10, 516, 'one disk read brings in a whole node; with hundreds of keys per node, 4 reads cover a billion keys', 'start');
    return V.svg(900, 528, s);
  },
  'e5-rotations': (V) => {
    const sub = (n) => (/^[A-C]$/.test(n.v) ? 'mut' : n.v === 'x' ? 'hot' : 'hi');
    let s = V.title(10, 16, 'before: y is too tall on the left');
    s += V.place(V.tree(T('y', T('x', T('A'), T('B')), T('C')), { cls: sub }), 0, 22);
    s += V.text(330, 110, 'rotate right at y  →', 'v-lab');
    s += V.title(460, 16, 'after: x is the root, B moved across');
    s += V.place(V.tree(T('x', T('A'), T('y', T('B'), T('C'))), { cls: sub }), 450, 22);
    s += V.note(10, 230, 'A, B, C are whole subtrees; inorder A x B y C is unchanged', 'start');
    const cases = [
      ['left-left: 1 rotation', T(30, T(20, T(10)))],
      ['left-right: 2 rotations', T(30, T(10, null, T(20)))],
      ['right-right: 1 rotation', T(10, null, T(20, null, T(30)))],
      ['right-left: 2 rotations', T(10, null, T(30, T(20)))],
    ];
    cases.forEach(([title, t], k) => {
      const x = k * 225;
      s += V.title(x + 10, 266, title);
      s += V.place(V.tree(t, { cls: (n) => (n.v === 20 ? 'hot' : 'hi') }), x - 5, 272);
    });
    s += V.note(10, 480, 'each ends as 20 with children 10 and 30; orange marks the key that becomes the subtree root', 'start');
    return V.svg(900, 490, s);
  },
  'e4-bst': (V) => {
    const mk = () => T(50, T(30, T(20), T(40, T(35))), T(70, T(60), T(80)));
    let s = V.title(10, 16, 'search for 60');
    s += V.place(V.tree(mk(), { cls: (n) => (n.v === 60 ? 'ok' : n.v === 50 || n.v === 70 ? 'hot' : '') }), 0, 22);
    s += V.note(10, 306, '60 > 50: right; 60 < 70: left; found', 'start');
    s += V.title(430, 16, 'after deleting 30 (two children)');
    const after = T(50, T(35, T(20), T(40)), T(70, T(60), T(80)));
    s += V.place(V.tree(after, { cls: (n) => (n.v === 35 ? 'hot' : '') }), 420, 22);
    s += V.note(430, 306, 'successor 35 (smallest key right of 30)', 'start');
    s += V.note(430, 324, 'moved up; its old spot was removed', 'start');
    let chain = null; [80, 70, 60, 50].forEach((v) => { chain = T(v, null, chain); });
    s += V.title(800, 16, 'sorted inserts');
    s += V.place(V.tree(chain, { cls: () => 'mut' }), 790, 22);
    s += V.note(800, 306, 'a chain: height n,', 'start');
    s += V.note(800, 324, 'every operation O(n)', 'start');
    return V.svg(1040, 336, s);
  },
  'e3-flow': (V) => {
    const root = T(1, T(2, T(4, T(6, null, T(7))), T(5, null, T(8, T(9)))), T(3));
    const h = (n) => (n ? 1 + Math.max(h(n.l), h(n.r)) : 0);
    let s = V.title(10, 16, 'diameter: heights go up, the bend is checked at each node');
    s += V.place(V.tree(root, { cls: (n) => (n.v === 2 ? 'hot' : 'hi'), note: (n) => 'h=' + h(n) }), 0, 22);
    s += V.note(10, 340, 'at node 2: left height 3 + right height 3 = 6 edges', 'start');
    s += V.note(10, 358, '(7 → 6 → 4 → 2 → 5 → 8 → 9); the root only sees 4 + 1 = 5', 'start');
    const r2 = T(10, T(5, T(3), T(2)), T(-3, null, T(11)));
    const sums = { 10: 10, 5: 15, 3: 18, 2: 17, '-3': 7, 11: 18 };
    s += V.title(470, 16, 'path sums: the running total goes down');
    s += V.place(V.tree(r2, { cls: (n) => (sums[n.v] === 18 ? 'ok' : 'hi'), note: (n) => 's=' + sums[n.v] }), 490, 22);
    s += V.note(470, 240, 'each child adds its own value to', 'start');
    s += V.note(470, 258, 'its parent\u2019s total; green: leaves')+V.note(470, 276, 'whose root path reaches 18', 'start');
    return V.svg(860, 370, s);
  },
  'e2-orders': (V) => {
    const mk = () => T(1, T(2, T(4), T(5)), T(3, T(6), T(7)));
    const orders = [
      ['preorder: node, left, right', [1, 2, 4, 5, 3, 6, 7]],
      ['inorder: left, node, right', [4, 2, 5, 1, 6, 3, 7]],
      ['postorder: left, right, node', [4, 5, 2, 6, 7, 3, 1]],
      ['level order: row by row', [1, 2, 3, 4, 5, 6, 7]],
    ];
    let s = '';
    orders.forEach(([title, seq], k) => {
      const x = (k % 2) * 400, y = Math.floor(k / 2) * 230;
      s += V.title(x + 10, y + 16, title);
      const pos = {}; seq.forEach((v, i) => { pos[v] = i + 1; });
      s += V.place(V.tree(mk(), { cls: (n) => (pos[n.v] === 1 ? 'hot' : 'hi'), note: (n) => '#' + pos[n.v] }), x + 20, y + 22);
      s += V.note(x + 10, y + 216, 'visits: ' + seq.join(' '), 'start');
    });
    return V.svg(800, 460, s);
  },
  'e1-tree': (V) => {
    const root = T(1, T(2, null, T(4)), T(3, T(5, T(7)), T(6)));
    let s = V.title(10, 16, 'a binary tree');
    s += V.place(V.tree(root, { cls: (n) => (n.v === 1 ? 'hot' : !n.l && !n.r ? 'ok' : 'hi') }), 0, 20);
    s += V.note(10, 300, 'orange: root, blue: internal, green: leaves', 'start');
    ['depth 0', 'depth 1', 'depth 2', 'depth 3'].forEach((t, d) => { s += V.text(350, 54 + d * 62, t, 'v-s', 'start'); });
    s += V.note(350, 300, 'height: 4 levels (3 edges)', 'start');
    s += V.title(470, 16, 'the same tree in an array');
    const arr = [1, 2, 3, null, 4, 5, 6, null, null, null, null, 7];
    arr.forEach((v, i) => {
      const x = 470 + (i % 6) * 52, y = 30 + Math.floor(i / 6) * 70;
      s += V.rect(x, y, 46, 36, v === null ? 'mut' : 'hi', 4) + V.text(x + 23, y + 24, v === null ? '' : v) + V.text(x + 23, y + 52, i, 'v-s');
    });
    s += V.note(470, 186, 'children of i: 2i + 1 and 2i + 2', 'start');
    s += V.note(470, 204, 'parent of i: (i − 1) ÷ 2, rounded down', 'start');
    s += V.note(470, 228, '7 is the left child of 5 (index 5), so it', 'start');
    s += V.note(470, 246, 'sits at 2 × 5 + 1 = 11; 3 and 7–10 are empty', 'start');
    return V.svg(800, 312, s);
  },
};
