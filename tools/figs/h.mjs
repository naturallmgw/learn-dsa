// Figures for the Dynamic programming line.
export default {
  'h10-fast': (V) => {
    let s = V.title(10, 18, 'sliding-window minimum: dp[i] = cost[i] + min(dp[i − k .. i − 1])');
    const dp = [4, 7, 3, 8, 6, 5, 9, 7];
    const keep = new Set([2, 5, 7]);
    dp.forEach((v, i) => {
      const x = 20 + i * 52;
      s += V.rect(x, 34, 44, 38, i < 3 ? 'mut' : keep.has(i) ? 'hot' : '', 5) + V.text(x + 22, 59, String(v));
      s += V.text(x + 22, 88, String(i), 'v-s');
    });
    s += V.rect(14 + 3 * 52, 28, 5 * 52 + 4, 66, 'hi', 8).replace('class="v-cell hi"', 'class="v-cell hi" fill-opacity="0.15" fill="none"');
    s += V.note(450, 44, 'window of the last k = 5 values', 'start');
    s += V.note(450, 62, 'deque keeps 5 7 (orange): rising', 'start');
    s += V.note(450, 80, 'values, the front is the minimum', 'start');
    s += V.title(10, 128, 'convex hull trick: dp[i] = min over j of (m_j · x_i + b_j), lines added in slope order');
    const X0 = 40, Y0 = 380, sx = 50, sy = 22;
    const lines = [[0.9, 1], [0.3, 3], [-0.2, 5.5], [-0.65, 9], [0.05, 6.4]];
    const env = (x) => Math.min(...lines.map(([m, b]) => m * x + b));
    s += V.line(X0, Y0, X0 + 10 * sx, Y0, '') + V.line(X0, Y0, X0, Y0 - 10.5 * sy, '');
    lines.forEach(([m, b], k) => {
      const xa = 0, xb = 10;
      const ya = m * xa + b, yb = m * xb + b;
      const clip = (y) => Math.max(-0.5, Math.min(10, y));
      const x1 = ya > 10 ? (10 - b) / m : ya < -0.5 ? (-0.5 - b) / m : xa;
      const x2 = yb < -0.5 ? (-0.5 - b) / m : yb > 10 ? (10 - b) / m : xb;
      s += V.line(X0 + x1 * sx, Y0 - clip(m * x1 + b) * sy, X0 + x2 * sx, Y0 - clip(m * x2 + b) * sy, 'mut');
    });
    let d = '';
    for (let x = 0; x <= 10.001; x += 0.05) { const y = env(x); d += (d ? ' L ' : 'M ') + (X0 + x * sx).toFixed(1) + ' ' + (Y0 - y * sy).toFixed(1); }
    s += `<path d="${d}" class="v-edge hot" fill="none"/>`;
    s += V.text(X0 + 10 * sx + 8, Y0 + 4, 'x', 'v-s', 'start');
    s += V.note(580, 200, 'Only the lower envelope (orange)', 'start');
    s += V.note(580, 218, 'can ever be the minimum. A line', 'start');
    s += V.note(580, 236, 'that never reaches it is thrown', 'start');
    s += V.note(580, 254, 'away for good. If the queries x', 'start');
    s += V.note(580, 272, 'only grow, the front of a deque', 'start');
    s += V.note(580, 290, 'answers each one: O(1) amortised.', 'start');
    return V.svg(830, 400, s);
  },
  'h9-digits': (V) => {
    let s = V.title(10, 18, 'how many numbers from 1 to 2026 have digits adding up to 10?');
    s += V.text(60, 58, 'limit', 'v-s', 'end');
    '2026'.split('').forEach((d, i) => { s += V.rect(80 + i * 60, 36, 50, 36, 'hi', 6) + V.text(105 + i * 60, 60, d); });
    const rows = [
      ['0 _ _ _', 'below the limit: the other 3 digits are free, adding up to 10', '63', 'ok'],
      ['1 _ _ _', 'below the limit: 3 free digits adding up to 9', '55', 'ok'],
      ['2 0 0 _', 'tight so far, then 0 < 2: the last digit is free, must be 8', '1', 'ok'],
      ['2 0 1 _', 'tight, then 1 < 2: last digit free, must be 7', '1', 'ok'],
      ['2 0 2 _', 'tight all the way: last digit at most 6, must be 6', '1', 'hot'],
    ];
    rows.forEach(([pre, why, n, cls], r) => {
      const y = 96 + r * 46;
      pre.split(' ').forEach((d, i) => { s += V.rect(80 + i * 60, y, 50, 34, d === '_' ? 'mut' : cls, 6) + V.text(105 + i * 60, y + 23, d === '_' ? '' : d); });
      s += V.text(330, y + 22, why, 'v-s', 'start');
      s += V.text(800, y + 22, n, 'v-t', 'end');
    });
    s += V.line(330, 330, 800, 330, '');
    s += V.text(800, 352, '121', 'v-t', 'end') + V.text(330, 352, 'total', 'v-s', 'start');
    s += V.note(10, 384, 'State: (position, digit sum so far, still tight?). Once a digit goes below the limit, the rest are free,', 'start');
    s += V.note(10, 402, 'and "free" counts depend only on how many digits are left and the sum still needed, so they are memoised.', 'start');
    return V.svg(820, 418, s);
  },
  'h8-tree': (V) => {
    const pos = { 0: [330, 70], 1: [180, 160], 2: [480, 160], 3: [100, 250], 4: [250, 250], 5: [420, 250], 6: [560, 250], 7: [100, 340], 8: [360, 340], 9: [480, 340] };
    const val = [3, 4, 5, 1, 3, 1, 6, 2, 7, 1];
    const take = [22, 6, 13, 1, 3, 1, 6, 2, 7, 1], skip = [20, 5, 14, 2, 0, 8, 0, 0, 0, 0];
    const par = [-1, 0, 0, 1, 1, 2, 2, 3, 5, 5];
    const chosen = new Set([0, 4, 6, 7, 8, 9]);
    const nodes = val.map((v, i) => ({ id: i, x: pos[i][0], y: pos[i][1], label: String(v) }));
    const edges = par.map((p, i) => (p < 0 ? null : { u: p, v: i })).filter(Boolean);
    let s = V.title(10, 18, 'house robber on a tree: never take a node and its parent');
    s += V.place(V.graph(nodes, edges, { W: 660, H: 380, cls: (n) => (chosen.has(n.id) ? 'hot' : '') }), 0, 0);
    val.forEach((_, i) => { s += V.text(pos[i][0] + 26, pos[i][1] + 5, take[i] + ' / ' + skip[i], 'v-s', 'start'); });
    s += V.note(10, 400, 'Beside each node: best for its subtree if the node is taken / skipped.', 'start');
    s += V.note(10, 418, 'take = value + the children\'s skip;  skip = the sum of each child\'s better option.', 'start');
    s += V.note(10, 436, 'Root: max(22, 20) = 22, with the orange nodes. Taking whole levels gets only 19.', 'start');
    return V.svg(660, 452, s);
  },
  'h7-tsp': (V) => {
    const P = [[64,83],[42,21],[80,50],[83,94],[38,53],[59,57],[49,0],[5,68],[43,67],[36,5],[30,16],[11,47],[46,61],[77,56],[37,93]];
    const best = [0,14,7,11,10,9,6,1,4,8,12,5,2,13,3];
    const near = [0,3,13,2,5,12,8,4,11,7,14,1,10,9,6];
    const map = (ox, t, cls, title) => {
      let s = V.text(ox + 120, 50, title, 'v-s');
      const X = (q) => ox + 10 + q[0] * 2.3, Y = (q) => 64 + q[1] * 2.1;
      t.forEach((c, i) => { const a = P[c], b = P[t[(i + 1) % t.length]]; s += V.line(X(a), Y(a), X(b), Y(b), cls); });
      P.forEach((q, i) => { s += V.circle(X(q), Y(q), 9, i === 0 ? 'ok' : '') + V.text(X(q), Y(q) + 4, String(i), 'v-s'); });
      return s;
    };
    let s = V.title(10, 18, '15 cities: the shortest round trip, and what nearest-neighbour finds');
    s += map(0, best, 'hot', 'bitmask DP: length 334 (shortest)');
    s += map(330, near, 'bad', 'nearest city next: length 412');
    s += V.title(10, 302, 'the state: (set of cities visited, city you are in)');
    const bits = '0001000010101011'.split('');
    bits.forEach((b, i) => { s += V.rect(14 + i * 27, 314, 24, 28, b === '1' ? 'hi' : 'mut', 4) + V.text(26 + i * 27, 333, b); s += V.text(26 + i * 27, 356, String(15 - i), 'v-s'); });
    s += V.note(462, 326, 'bit k set = city k visited:', 'start');
    s += V.note(462, 344, 'here cities 0 1 3 5 7 12', 'start');
    s += V.note(10, 384, 'best[mask][j] = min over i in mask of best[mask without j][i] + dist(i, j).', 'start');
    s += V.note(10, 402, '2¹⁵ masks × 15 cities × 15 steps ≈ 7 million steps, instead of 14! ≈ 87 billion orders.', 'start');
    return V.svg(670, 418, s);
  },
  'h6-chain': (V) => {
    const d = [30, 35, 15, 5, 10, 20, 25];
    const C = [[0,15750,7875,9375,11875,15125],[0,0,2625,4375,7125,10500],[0,0,0,750,2500,5375],[0,0,0,0,1000,3500],[0,0,0,0,0,5000],[0,0,0,0,0,0]];
    const used = new Set(['0,5', '0,2', '3,5', '1,2', '3,4']);
    let s = V.title(10, 16, 'six matrices to multiply: which order costs the fewest multiplications?');
    d.slice(0, 6).forEach((r, i) => {
      const x = 20 + i * 104;
      s += V.rect(x, 30, 92, 40, 'hi', 6) + V.text(x + 46, 55, 'A' + (i + 1) + ': ' + r + '×' + d[i + 1]);
    });
    const rows = C.map((r, i) => r.map((v, j) => (j < i ? null : j === i ? '0' : String(v))));
    s += V.place(V.grid(rows, { cw: 70, ch: 34, colHead: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'], rowHead: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'], cls: (i, j) => (j < i ? 'mut dim' : i === 0 && j === 5 ? 'ok' : used.has(i + ',' + j) ? 'hot' : j === i ? 'mut' : '') }), 0, 84);
    s += V.note(10, 352, 'cost[i][j] = cheapest way to multiply Ai … Aj = min over split k of', 'start');
    s += V.note(10, 370, 'cost[i][k] + cost[k+1][j] + rows(Ai) × cols(Ak) × cols(Aj).', 'start');
    s += V.note(10, 394, 'Fill by length: pairs first, then triples, up to the whole chain (green).', 'start');
    s += V.note(10, 412, 'Orange: the ranges the best answer splits into, ((A1 (A2 A3)) ((A4 A5) A6)) = 15 125.', 'start');
    s += V.note(10, 430, 'Multiplying left to right instead costs 40 500.', 'start');
    return V.svg(660, 446, s);
  },
  'h5-strings': (V) => {
    const L = [[0,0,0,0,0,0,0],[0,0,0,0,1,1,1],[0,1,1,1,1,2,2],[0,1,1,2,2,2,2],[0,1,1,2,2,3,3],[0,1,2,2,2,3,3],[0,1,2,2,3,3,4],[0,1,2,2,3,4,4]];
    const path = new Set(['7,6','6,6','5,5','4,5','3,4','3,3','2,2','2,1']);
    const diag = new Set(['6,6','4,5','3,3','2,1']);
    const D = [[0,1,2,3,4,5,6,7],[1,1,2,3,4,5,6,7],[2,2,1,2,3,4,5,6],[3,3,2,1,2,3,4,5],[4,4,3,2,1,2,3,4],[5,5,4,3,2,2,3,4],[6,6,5,4,3,3,2,3]];
    const dpath = new Set(['6,7','6,6','5,5','4,4','3,3','2,2','1,1','0,0']);
    const dchg = new Set(['6,7','5,5','1,1']);
    let s = V.title(10, 16, 'longest common subsequence');
    s += V.place(V.grid(L.map((r) => r.map(String)), { cw: 34, ch: 30, colHead: ['', ...'BDCABA'], rowHead: ['', ...'ABCBDAB'], cls: (i, j) => (diag.has(i + ',' + j) ? 'hot' : path.has(i + ',' + j) ? 'hi' : i && j ? '' : 'mut') }), 0, 22);
    s += V.note(10, 312, 'Equal letters: diagonal + 1 (orange).', 'start');
    s += V.note(10, 330, 'Otherwise the larger of up and left.', 'start');
    s += V.note(10, 348, 'Walking back gives B C B A, length 4.', 'start');
    s += V.title(340, 16, 'edit distance: kitten to sitting');
    s += V.place(V.grid(D.map((r) => r.map(String)), { cw: 34, ch: 30, colHead: ['', ...'sitting'], rowHead: ['', ...'kitten'], cls: (i, j) => (i === 6 && j === 7 ? 'ok' : dchg.has(i + ',' + j) ? 'hot' : dpath.has(i + ',' + j) ? 'hi' : i && j ? '' : 'mut') }), 330, 22);
    s += V.note(340, 312, 'Equal letters: copy the diagonal. Else 1 +', 'start');
    s += V.note(340, 330, 'min(replace ↖, delete ↑, insert ←).', 'start');
    s += V.note(340, 348, '3 edits: k→s, e→i, insert g (orange).', 'start');
    return V.svg(680, 366, s);
  },
  'h4-knapsack': (V) => {
    const T = [[0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,36,36,36,36,36],[0,0,0,0,0,28,36,36,36,36,36],[0,0,0,0,0,28,36,36,36,36,55],[0,0,0,15,15,28,36,36,43,51,55],[0,0,9,15,15,28,36,37,45,51,55]];
    const heads = ['no items', '+ tent 6 kg, 36', '+ stove 5 kg, 28', '+ camera 5 kg, 27', '+ book 3 kg, 15', '+ snacks 2 kg, 9'];
    const trace = new Set(['5,10', '4,10', '3,10', '2,5', '1,0', '0,0']);
    const took = new Set(['3,10', '2,5']);
    let s = V.title(10, 16, 'best[i][c] = best value from the first i items with capacity c');
    const g = V.grid(T.map((r) => r.map(String)), { cw: 44, ch: 36, colHead: T[0].map((_, c) => 'c=' + c), cls: (i, c) => (i === 5 && c === 10 ? 'ok' : took.has(i + ',' + c) ? 'hot' : trace.has(i + ',' + c) ? 'hi' : T[i][c] ? '' : 'mut') });
    s += V.place(g, 140, 26);
    heads.forEach((h, i) => { s += V.text(146, 26 + 34 + i * 36 + 21, h, 'v-s', 'end'); });
    s += V.note(10, 312, 'Each cell skips item i (copy the cell above) or takes it', 'start');
    s += V.note(10, 330, '(its value + the cell one row up and weight columns left).', 'start');
    s += V.note(10, 354, 'Walking back from 55: orange cells took their item (camera, then stove),', 'start');
    s += V.note(10, 372, 'blue cells skipped it. Greedy by value per kilo grabs the tent first: 51.', 'start');
    return V.svg(660, 390, s);
  },
  'h3-grid': (V) => {
    const C = [[1, 3, 1, 8, 2], [1, 5, 1, 9, 1], [4, 2, 1, 7, 3], [6, 1, 3, 1, 1], [2, 8, 4, 2, 1]];
    const D = [[1, 4, 5, 13, 15], [2, 7, 6, 15, 16], [6, 8, 7, 14, 17], [12, 9, 10, 11, 12], [14, 17, 14, 13, 13]];
    const path = new Set(['0,0', '0,1', '0,2', '1,2', '2,2', '3,2', '3,3', '3,4', '4,4']);
    let s = V.title(10, 16, 'cheapest path, moving right or down');
    s += V.text(130, 42, 'cost of each cell', 'v-s');
    s += V.place(V.grid(C.map((r) => r.map(String)), { cw: 46, ch: 40, cls: (i, j) => (path.has(i + ',' + j) ? 'hot' : 'mut') }), 0, 48);
    s += V.text(390, 42, 'best[r][c] = cost + min(above, left)', 'v-s');
    s += V.place(V.grid(D.map((r) => r.map(String)), { cw: 46, ch: 40, cls: (i, j) => (i === 4 && j === 4 ? 'ok' : path.has(i + ',' + j) ? 'hi' : '') }), 260, 48);
    s += V.note(10, 284, 'The corner holds 13, the cheapest total. Walking back to the smaller neighbour each time', 'start');
    s += V.note(10, 302, 'gives the orange path: 1 3 1 1 1 3 1 1 1.', 'start');
    const M = ['10100', '10111', '11111', '10111', '01111'];
    const S = [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 2, 2], [1, 0, 1, 2, 3], [0, 1, 1, 2, 3]];
    const sq = (i, j) => i >= 1 && i <= 3 && j >= 2 && j <= 4;
    s += V.title(10, 340, 'largest all-ones square: size[r][c] = 1 + min(above, left, above-left)');
    s += V.place(V.grid(M.map((r) => r.split('')), { cw: 40, ch: 34, cls: (i, j) => (sq(i, j) ? 'hot' : M[i][j] === '1' ? '' : 'mut') }), 0, 352);
    s += V.place(V.grid(S.map((r) => r.map(String)), { cw: 40, ch: 34, cls: (i, j) => (i === 3 && j === 4 ? 'ok' : sq(i, j) ? 'hi' : S[i][j] ? '' : 'mut') }), 260, 352);
    s += V.note(500, 400, 'A cell can only end a', 'start');
    s += V.note(500, 418, 'k by k square if its three', 'start');
    s += V.note(500, 436, 'neighbours end squares', 'start');
    s += V.note(500, 454, 'of at least k − 1.', 'start');
    s += V.note(500, 482, 'Largest here: 3.', 'start');
    return V.svg(700, 540, s);
  },
  'h2-lis': (V) => {
    const A = [3, 10, 2, 1, 20, 4, 6, 7, 15, 9, 12];
    const pick = new Set([0, 5, 6, 7, 9, 10]);
    const L = [1, 2, 1, 1, 3, 2, 3, 4, 5, 5, 6];
    let s = V.title(10, 16, 'longest increasing subsequence: len[i] = 1 + the best len[j] with j < i and a[j] < a[i]');
    A.forEach((v, i) => {
      const x = 50 + i * 62;
      s += V.rect(x, 50, 56, 40, pick.has(i) ? 'hot' : 'mut', 6) + V.text(x + 28, 76, String(v));
      s += V.rect(x + 8, 100, 40, 30, 'hi', 5) + V.text(x + 28, 120, String(L[i]));
    });
    s += V.text(10, 76, 'a', 'v-s', 'start') + V.text(10, 120, 'len', 'v-s', 'start');
    const p = [0, 5, 6, 7, 9, 10];
    for (let k = 0; k + 1 < p.length; k++) {
      const x1 = 50 + p[k] * 62 + 28, x2 = 50 + p[k + 1] * 62 + 28;
      s += `<path d="M ${x1} 48 Q ${(x1 + x2) / 2} ${18 + Math.abs(x2 - x1) / -8 + 14} ${x2} 48" class="v-edge hot" fill="none"/>`;
    }
    s += V.note(20, 158, 'orange: one longest run, 3 4 6 7 9 12 (length 6). This table takes O(n²).', 'start');
    s += V.title(10, 196, 'faster: tails[k] = smallest last value of an increasing run of length k + 1');
    const rows = [['after 3', [3]], ['after 1', [1, 10]], ['after 4', [1, 4, 20]], ['after 15', [1, 4, 6, 7, 15]], ['after 12', [1, 4, 6, 7, 9, 12]]];
    rows.forEach(([lab, t], r) => {
      const y = 210 + r * 34;
      s += V.text(90, y + 21, lab, 'v-s', 'end');
      t.forEach((v, i) => { s += V.rect(100 + i * 46, y, 42, 28, r === rows.length - 1 ? 'ok' : 'mut', 4) + V.text(121 + i * 46, y + 19, String(v)); });
    });
    s += V.note(420, 240, 'Each new value replaces the first', 'start');
    s += V.note(420, 258, 'tail that is not smaller than it', 'start');
    s += V.note(420, 276, '(binary search), or goes on the end.', 'start');
    s += V.note(420, 304, 'The number of tails is the answer:', 'start');
    s += V.note(420, 322, 'O(n log n) in all.', 'start');
    return V.svg(740, 384, s);
  },
  'h1-fib': (V) => {
    let s = V.title(10, 16, 'plain recursion: fib(5) makes 15 calls, many of them repeats');
    // lay out the call tree: leaves get consecutive x slots
    let slot = 0;
    const nodes = [];
    const build = (n, depth) => {
      const kids = n < 2 ? [] : [build(n - 1, depth + 1), build(n - 2, depth + 1)];
      const x = kids.length ? (kids[0].x + kids[1].x) / 2 : 30 + (slot++) * 52;
      const node = { n, depth, x, y: 50 + depth * 56, kids };
      nodes.push(node);
      return node;
    };
    build(5, 0);
    const seen = new Set();
    const order = nodes.slice().sort((a, b) => a.depth - b.depth || a.x - b.x);
    const repeat = new Set();
    // a call is a repeat if the same n already appeared to its left in a depth-first left-to-right walk
    const walk = (nd) => { if (seen.has(nd.n) && nd.n >= 2) repeat.add(nd); seen.add(nd.n); nd.kids.forEach(walk); };
    walk(order[0]);
    nodes.forEach((nd) => nd.kids.forEach((k) => { s += V.line(nd.x, nd.y + 14, k.x, k.y - 14, ''); }));
    nodes.forEach((nd) => { s += V.rect(nd.x - 22, nd.y - 14, 44, 28, repeat.has(nd) ? 'bad' : nd.n < 2 ? 'mut' : 'hi', 6) + V.text(nd.x, nd.y + 5, 'f' + nd.n); });
    s += V.note(10, 330, 'red: work already done elsewhere. fib(30) makes 2 692 537 calls this way.', 'start');
    const T = [0, 1, 1, 2, 3, 5, 8, 13, 21];
    s += V.title(470, 16, 'remember each answer: fill a table once');
    T.forEach((v, i) => {
      const x = 480 + i * 36;
      s += V.text(x + 16, 60, 'f' + i, 'v-s');
      s += V.rect(x, 68, 32, 32, i <= 5 ? 'ok' : 'mut', 5) + V.text(x + 16, 89, String(v));
    });
    s += V.text(480, 130, 'f5 = f4 + f3 = 3 + 2 = 5', 'v-lab', 'start');
    s += V.note(480, 160, 'each entry is the sum of the two before it:', 'start');
    s += V.note(480, 178, '4 additions for fib(5), 29 for fib(30)', 'start');
    return V.svg(820, 340, s);
  },
};
