// Figures for the Graphs line.
const G6 = { nodes: [{ id: 0, x: 60, y: 60 }, { id: 1, x: 180, y: 40 }, { id: 2, x: 120, y: 150 }, { id: 3, x: 280, y: 90 }, { id: 4, x: 250, y: 200 }, { id: 5, x: 340, y: 250 }],
  edges: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [4, 5], [2, 4]].map(([u, v]) => ({ u, v })) };
export default {
  'f15-astar': (V) => {
    const G = ['............', '............', '......#.....', 'S.....#....E', '......#.....', '............', '............'];
    const runs = {"0": [[36, 24, 37, 48, 12, 25, 38, 49, 60, 0, 13, 26, 39, 50, 61, 72, 1, 14, 27, 40, 51, 62, 73, 2, 15, 28, 41, 52, 63, 74, 3, 16, 29, 53, 64, 75, 4, 17, 65, 76, 5, 18, 66, 77, 6, 19, 67, 78, 7, 20, 31, 55, 68, 79, 8, 21, 32, 43, 56, 69, 80, 9, 22, 33, 44, 57, 70, 81, 10, 23, 34, 45, 58, 71, 82, 11, 35, 46, 59, 83, 47], [47, 35, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 24, 36]], "1": [[36, 37, 38, 39, 40, 41, 29, 53, 28, 52, 27, 51, 26, 50, 25, 49, 24, 48, 17, 18, 19, 20, 21, 22, 23, 35, 47], [47, 35, 23, 22, 21, 20, 19, 18, 17, 29, 41, 40, 39, 38, 37, 36]]};
    const panel = (x0, data, title) => {
      const seen = new Set(data[0]), path = new Set(data[1]);
      let s = V.title(x0, 16, title);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) {
        const id = r * 12 + c, ch = G[r][c];
        const cls = ch === '#' ? 'bad' : ch === 'S' || ch === 'E' ? 'ok' : path.has(id) ? 'hot' : seen.has(id) ? 'hi' : 'mut';
        s += V.rect(x0 + c * 30, 30 + r * 30, 27, 27, cls, 4);
        if (ch === 'S' || ch === 'E') s += V.text(x0 + c * 30 + 13.5, 30 + r * 30 + 19, ch);
      }
      return s;
    };
    let s = panel(10, runs['0'], 'Dijkstra: 81 squares taken from the queue');
    s += panel(400, runs['1'], 'A*: 27 squares, same 15-step path');
    s += V.note(10, 262, 'blue: squares taken from the queue; orange: the shortest path; red: wall', 'start');
    s += V.note(10, 280, 'A* adds the straight-line (Manhattan) distance still to go, so it heads for E', 'start');
    return V.svg(770, 290, s);
  },
  'f14-euler': (V) => {
    const pos = { 0: [190, 50], 1: [90, 150], 4: [290, 150], 2: [70, 300], 3: [330, 260] };
    const nodes = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y }));
    const path = ['2', '1', '0', '4', '3', '2', '4', '1', '3'];
    const step = {};
    for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1]; step[a < b ? a + b : b + a] = i + 1; }
    const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3], [1, 4], [2, 4]].map(([u, v]) => { const k = String(Math.min(u, v)) + Math.max(u, v); return { u: String(u), v: String(v), w: step[k] }; });
    let s = V.title(10, 16, 'draw it without lifting the pen');
    s += V.place(V.graph(nodes, E, { W: 380, H: 330, cls: (n) => (n.id === '2' || n.id === '3' ? 'hot' : ''), ecls: () => 'hi' }), 0, 20);
    s += V.note(10, 366, 'only 2 and 3 have odd degree, so the path', 'start');
    s += V.note(10, 384, 'runs from one to the other; labels give the order', 'start');
    const D = [{ id: '00', x: 70, y: 180 }, { id: '01', x: 190, y: 80 }, { id: '10', x: 190, y: 280 }, { id: '11', x: 310, y: 180 }];
    const DE = [['00', '01', 1], ['01', '11', 1], ['11', '10', 0], ['10', '00', 0], ['01', '10', 0], ['10', '01', 1]].map(([u, v, w]) => ({ u, v, w }));
    s += V.title(430, 16, 'de Bruijn graph: 2-digit states, add a digit');
    s += V.place(V.graph(D, DE, { W: 380, H: 330, directed: true, cls: () => 'hi' }), 420, 20);
    s += V.note(430, 366, '(plus loops at 00 and 11). An Euler circuit spells', 'start');
    s += V.note(430, 384, '0001011100, which holds all 8 three-digit codes', 'start');
    return V.svg(820, 394, s);
  },
  'f13-matching': (V) => {
    const W = ['Ana', 'Ben', 'Cai', 'Dee', 'Eli'], J = ['cook', 'drive', 'paint', 'teach', 'fix'];
    const P = [[0, 0], [0, 1], [1, 0], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3]];
    const match = { '0-1': 1, '1-0': 1, '2-2': 1, '3-3': 1 };
    let s = V.title(10, 16, 'a maximum matching: 4 pairs');
    P.forEach(([a, b]) => { s += V.line(110, 60 + a * 56, 330, 60 + b * 56, match[a + '-' + b] ? 'hot' : ''); });
    W.forEach((w, i) => { s += V.rect(40, 42 + i * 56, 72, 36, a4(i), 8) + V.text(76, 66 + i * 56, w); });
    J.forEach((j, i) => { s += V.rect(330, 42 + i * 56, 80, 36, i === 4 ? 'mut' : 'hi', 8) + V.text(370, 66 + i * 56, j); });
    function a4(i) { return i === 4 ? 'mut' : 'hot'; }
    s += V.note(10, 340, 'Eli can only teach, and every way to free', 'start');
    s += V.note(10, 358, 'up teaching leaves someone else stuck', 'start');
    const ring = [['0', 560, 70], ['1', 660, 130], ['2', 630, 250], ['3', 490, 250], ['4', 460, 130]];
    const nodes = ring.map(([id, x, y]) => ({ id, x: x - 420, y }));
    const col = { 0: 'hot', 1: 'hi', 2: 'hot', 3: 'hi', 4: 'hot' };
    s += V.title(450, 16, 'an odd cycle cannot be two-coloured');
    s += V.place(V.graph(nodes, [['0', '1'], ['1', '2'], ['2', '3'], ['3', '4'], ['4', '0']].map(([u, v]) => ({ u, v })), { W: 300, H: 300, cls: (n) => col[n.id], ecls: (e) => (e.u === '4' && e.v === '0' ? 'bad' : '') }), 420, 0);
    s += V.note(450, 340, 'colours alternate round the loop, so with 5', 'start');
    s += V.note(450, 358, 'vertices the last edge joins two of the same', 'start');
    return V.svg(760, 368, s);
  },
  'f12-flow': (V) => {
    const pos = { S: [50, 160], A: [200, 60], B: [200, 260], C: [380, 60], D: [380, 260], T: [530, 160] };
    const nodes = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y }));
    const E = [['S', 'A', 9, 10], ['S', 'B', 8, 8], ['A', 'B', 2, 5], ['A', 'C', 7, 7], ['B', 'D', 10, 10], ['C', 'B', 0, 3], ['C', 'T', 8, 8], ['D', 'C', 1, 4], ['D', 'T', 9, 9]].map(([u, v, f, c]) => ({ u, v, w: f + '/' + c, cut: (u === 'A' && v === 'C') || (u === 'B' && v === 'D') }));
    const S = new Set(['S', 'A', 'B']);
    let s = V.title(10, 16, 'a maximum flow of 17 (labels: flow / capacity)');
    s += V.place(V.graph(nodes, E, { W: 580, H: 320, directed: true, cls: (n) => (S.has(n.id) ? 'hot' : 'hi'), ecls: (e) => (e.cut ? 'bad' : '') }), 0, 22);
    s += V.note(610, 120, 'orange: still reachable from S', 'start');
    s += V.note(610, 138, 'in the leftover (residual) graph', 'start');
    s += V.note(610, 176, 'red: the minimum cut,', 'start');
    s += V.note(610, 194, 'A→C 7 + B→D 10 = 17', 'start');
    s += V.note(610, 232, 'every red edge is full, so', 'start');
    s += V.note(610, 250, 'no more flow can get across', 'start');
    return V.svg(850, 350, s);
  },
  'f11-bridges': (V) => {
    const pos = { 0: [60, 70], 1: [180, 160], 2: [60, 250], 3: [320, 160], 4: [410, 60], 5: [470, 230], 6: [600, 230], 7: [720, 230] };
    const nodes = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y }));
    const E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [4, 5], [5, 3], [5, 6], [6, 7]].map(([u, v]) => ({ u: String(u), v: String(v) }));
    const br = new Set(['1-3', '5-6', '6-7']), cut = new Set(['1', '3', '5', '6']);
    const tl = { 0: '0/0', 1: '1/0', 2: '2/0', 3: '3/3', 4: '4/3', 5: '5/3', 6: '6/6', 7: '7/7' };
    let s = V.title(10, 16, 'bridges (red) and articulation points (orange); labels are discovery time / low-link');
    s += V.place(V.graph(nodes, E, { W: 780, H: 300, cls: (n) => (cut.has(n.id) ? 'hot' : ''), ecls: (e) => (br.has(e.u + '-' + e.v) ? 'bad' : ''), note: (n) => tl[n.id] }), 0, 24);
    s += V.note(10, 338, 'edge 1–3 is a bridge because low[3] = 3 > 1: nothing under 3 reaches back to 1 or earlier', 'start');
    s += V.note(10, 356, 'vertex 1 is a cut point because low[3] = 3 ≥ 1: its child 3 cannot get around it', 'start');
    return V.svg(790, 366, s);
  },
  'f10-scc': (V) => {
    const pos = { 0: [50, 70], 1: [170, 40], 2: [130, 160], 3: [260, 190], 4: [380, 150], 5: [360, 270], 6: [180, 290], 7: [60, 250] };
    const nodes = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y }));
    const E = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [6, 5], [6, 7], [7, 6]].map(([u, v]) => ({ u: String(u), v: String(v) }));
    const comp = { 0: 'hot', 1: 'hot', 2: 'hot', 3: 'hi', 4: 'hi', 5: 'hi', 6: 'ok', 7: 'ok' };
    let s = V.title(10, 16, 'three strongly connected components');
    s += V.place(V.graph(nodes, E, { W: 430, H: 320, directed: true, cls: (n) => comp[n.id], ecls: (e) => (comp[e.u] === comp[e.v] ? '' : 'bad') }), 0, 20);
    s += V.title(470, 16, 'squash each one: the condensation is a DAG');
    s += V.line(590, 130, 690, 185, 'bad', true) + V.line(590, 250, 690, 205, 'bad', true);
    s += V.rect(500, 105, 90, 44, 'hot', 10) + V.text(545, 133, '0 1 2');
    s += V.rect(500, 230, 90, 44, 'ok', 10) + V.text(545, 258, '6 7');
    s += V.rect(690, 170, 90, 44, 'hi', 10) + V.text(735, 198, '3 4 5');
    s += V.note(470, 330, 'edges between components can never form a cycle', 'start');
    return V.svg(810, 340, s);
  },
  'f9-mst': (V) => {
    const pos = { A: [40, 80], B: [160, 40], C: [150, 190], D: [280, 110], E: [290, 250], F: [400, 190] };
    const nodes = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y }));
    const E = [['A', 'B', 4], ['A', 'C', 3], ['B', 'C', 1], ['B', 'D', 2], ['C', 'D', 4], ['D', 'E', 2], ['E', 'F', 6], ['C', 'E', 5], ['D', 'F', 7]].map(([u, v, w]) => ({ u, v, w }));
    const inT = new Set(['B-C', 'B-D', 'D-E', 'A-C', 'E-F']);
    const S = new Set(['A', 'B', 'C']);
    let s = V.title(10, 16, 'minimum spanning tree: 5 edges, total 14');
    s += V.place(V.graph(nodes, E, { W: 440, H: 290, ecls: (e) => (inT.has(e.u + '-' + e.v) ? 'hot' : '') }), 0, 24);
    s += V.title(470, 16, 'the cut property');
    s += V.place(V.graph(nodes, E, { W: 440, H: 290, cls: (n) => (S.has(n.id) ? 'hot' : 'hi'), ecls: (e) => (S.has(e.u) !== S.has(e.v) ? (e.u === 'B' && e.v === 'D' ? 'hot' : 'hi') : '') }), 460, 24);
    s += V.note(470, 328, 'split the vertices into two groups (orange, blue): the cheapest edge', 'start');
    s += V.note(470, 346, 'crossing between them, B–D (2), is safe to put in the tree', 'start');
    s += V.note(10, 328, 'Kruskal takes B–C 1, B–D 2, D–E 2, A–C 3, then skips', 'start');
    s += V.note(10, 346, 'A–B, C–D and C–E (cycles) before taking E–F 6', 'start');
    return V.svg(910, 356, s);
  },
  'f8-matrix': (V) => {
    const nodes = [{ id: 'A', x: 50, y: 60 }, { id: 'B', x: 230, y: 60 }, { id: 'C', x: 230, y: 230 }, { id: 'D', x: 50, y: 230 }];
    const E = [['A', 'B', 3], ['A', 'D', 7], ['B', 'A', 8], ['B', 'C', 2], ['C', 'A', 5], ['C', 'D', 1], ['D', 'A', 2]].map(([u, v, w]) => ({ u, v, w }));
    const I = '∞';
    const M = [
      ['direct edges only', [[0, 3, I, 7], [8, 0, 2, I], [5, I, 0, 1], [2, I, I, 0]], null],
      ['via A', [[0, 3, I, 7], [8, 0, 2, 15], [5, 8, 0, 1], [2, 5, I, 0]], 0],
      ['via A, B', [[0, 3, 5, 7], [8, 0, 2, 15], [5, 8, 0, 1], [2, 5, 7, 0]], 1],
      ['via A, B, C', [[0, 3, 5, 6], [7, 0, 2, 3], [5, 8, 0, 1], [2, 5, 7, 0]], 2],
      ['via any vertex', [[0, 3, 5, 6], [5, 0, 2, 3], [3, 6, 0, 1], [2, 5, 7, 0]], 3],
    ];
    let s = V.place(V.graph(nodes, E, { W: 280, H: 290, directed: true }), 0, 20);
    const c = 26;
    M.forEach(([title, m, k], idx) => {
      const x0 = 310 + (idx % 3) * 165, y0 = idx < 3 ? 14 : 170;
      s += V.title(x0, y0 + 4, title);
      'ABCD'.split('').forEach((h, i) => { s += V.text(x0 + 30 + i * c + 11, y0 + 24, h, 'v-lab') + V.text(x0 + 10, y0 + 46 + i * c, h, 'v-lab'); });
      m.forEach((row, i) => row.forEach((v, j) => {
        const prev = idx ? M[idx - 1][1][i][j] : v;
        const cls = prev !== v ? 'hot' : k !== null && (i === k || j === k) ? 'hi' : idx === 4 ? 'ok' : 'mut';
        s += V.rect(x0 + 30 + j * c, y0 + 30 + i * c, c - 3, c - 3, cls, 3) + V.text(x0 + 30 + j * c + 11, y0 + 47 + i * c, String(v));
      }));
    });
    s += V.note(805, 210, 'orange: just got shorter', 'end');
    s += V.note(805, 228, 'blue: the row and column', 'end');
    s += V.note(805, 246, 'of the new middle vertex', 'end');
    return V.svg(820, 320, s);
  },
  'f7-rounds': (V) => {
    const nodes = [{ id: 'S', x: 60, y: 140 }, { id: 'A', x: 200, y: 50 }, { id: 'B', x: 200, y: 240 }, { id: 'C', x: 340, y: 140 }, { id: 'D', x: 340, y: 255 }];
    const E = [['S', 'A', 6], ['S', 'B', 7], ['A', 'C', 5], ['A', 'D', -4], ['B', 'C', -3], ['B', 'D', 9], ['C', 'A', -2], ['D', 'S', 2], ['D', 'C', 7]].map(([u, v, w]) => ({ u, v, w }));
    let s = V.title(10, 16, 'negative edges in orange');
    s += V.place(V.graph(nodes, E, { W: 420, H: 300, directed: true, cls: (n) => (n.id === 'S' ? 'hot' : 'hi'), ecls: (e) => (e.w < 0 ? 'hot' : '') }), 0, 20);
    const rows = [['start', '0', '∞', '∞', '∞', '∞'], ['round 1', '0', '2', '7', '4', '2'], ['round 2', '0', '2', '7', '4', '-2'], ['round 3', '0', '2', '7', '4', '-2']];
    s += V.title(450, 16, 'distances after each round');
    ['', 'S', 'A', 'B', 'C', 'D'].forEach((h, c) => { s += V.text(c ? 530 + c * 44 : 470, 44, h, 'v-lab', c ? 'middle' : 'start'); });
    rows.forEach((r, i) => {
      const y = 54 + i * 38;
      s += V.text(458, y + 22, r[0], 'v-s', 'start');
      r.slice(1).forEach((v, c) => { const changed = i > 0 && rows[i - 1][c + 1] !== v; s += V.rect(553 + c * 44, y, 40, 30, changed ? 'hot' : i === 3 ? 'ok' : 'mut', 4) + V.text(573 + c * 44, y + 21, v); });
    });
    s += V.note(450, 220, 'orange: changed in this round', 'start');
    s += V.note(450, 238, 'round 3 changes nothing: final', 'start');
    return V.svg(800, 330, s);
  },
  'f6-dijkstra': (V) => {
    const nodes = [{ id: 'A', x: 60, y: 140 }, { id: 'B', x: 230, y: 60 }, { id: 'C', x: 150, y: 240 }, { id: 'D', x: 360, y: 110 }, { id: 'E', x: 470, y: 260 }, { id: 'F', x: 560, y: 170 }];
    const E = [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 1], ['C', 'D', 5], ['D', 'E', 3], ['E', 'F', 1], ['D', 'F', 6], ['C', 'E', 8]].map(([u, v, w]) => ({ u, v, w }));
    const dist = { A: 0, B: 3, C: 1, D: 4, E: 7, F: 8 }, par = { B: 'C', C: 'A', D: 'B', E: 'D', F: 'E' }, ord = { A: 1, C: 2, B: 3, D: 4, E: 5, F: 6 };
    let s = V.title(10, 16, 'shortest distances from A (settle order in brackets)');
    s += V.place(V.graph(nodes, E, { W: 620, H: 300, directed: true, cls: (n) => (n.id === 'A' ? 'hot' : 'ok'), ecls: (e) => (par[e.v] === e.u ? 'hi' : 'dim'), note: (n) => dist[n.id] + ' (' + ord[n.id] + ')' }), 0, 24);
    return V.svg(640, 330, s);
  },
  'f5-dsu': (V) => {
    // draw forests of parent pointers: nodes {id,x,y}, parent map; arrows child -> parent
    const forest = (nodes, par, hot, x0) => {
      let o = '';
      nodes.forEach((n) => { const p = par[n.id]; if (p !== n.id) { const q = nodes.find((m) => m.id === p); const dx = q.x - n.x, dy = q.y - n.y, d = Math.hypot(dx, dy); o += V.line(x0 + n.x + dx / d * 20, n.y + dy / d * 20, x0 + q.x - dx / d * 21, q.y - dy / d * 21, hot && hot.includes(n.id) ? 'hot' : '', true); } });
      nodes.forEach((n) => { o += V.circle(x0 + n.x, n.y, 18, par[n.id] === n.id ? 'hot' : 'hi') + V.text(x0 + n.x, n.y + 5, n.id); });
      return o;
    };
    const A = [{ id: 0, x: 80, y: 60 }, { id: 1, x: 40, y: 130 }, { id: 2, x: 120, y: 130 }, { id: 3, x: 120, y: 200 }, { id: 4, x: 210, y: 60 }, { id: 5, x: 190, y: 130 }, { id: 6, x: 230, y: 200 }, { id: 7, x: 270, y: 60 }];
    const p1 = { 0: 0, 1: 0, 2: 0, 3: 2, 4: 4, 5: 4, 6: 5, 7: 7 };
    let s = V.title(10, 16, 'three groups; find(3): 3 → 2 → 0');
    s += forest(A, p1, [3, 2], 0);
    const B = [{ id: 0, x: 90, y: 60 }, { id: 1, x: 30, y: 130 }, { id: 2, x: 90, y: 130 }, { id: 3, x: 90, y: 200 }, { id: 4, x: 170, y: 130 }, { id: 5, x: 170, y: 200 }, { id: 6, x: 170, y: 270 }, { id: 7, x: 250, y: 60 }];
    const p2 = { 0: 0, 1: 0, 2: 0, 3: 2, 4: 0, 5: 4, 6: 5, 7: 7 };
    s += V.title(310, 16, 'union(3, 6): root 4 goes under root 0');
    s += forest(B, p2, [4], 300);
    const Cn = [{ id: 0, x: 120, y: 60 }, { id: 1, x: 30, y: 140 }, { id: 2, x: 75, y: 140 }, { id: 3, x: 75, y: 210 }, { id: 4, x: 120, y: 140 }, { id: 5, x: 165, y: 140 }, { id: 6, x: 210, y: 140 }, { id: 7, x: 270, y: 60 }];
    const p3 = { 0: 0, 1: 0, 2: 0, 3: 2, 4: 0, 5: 0, 6: 0, 7: 7 };
    s += V.title(610, 16, 'after find(6): 6 and 5 point at the root');
    s += forest(Cn, p3, [5, 6], 600);
    return V.svg(900, 300, s);
  },
  'f4-topo': (V) => {
    const names = ['intro', 'data', 'algo', 'web', 'db', 'ml', 'capstone'];
    const pre = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [4, 5], [3, 6], [5, 6]];
    const ind = [0, 1, 1, 1, 1, 2, 2];
    const top = [{ id: 0, x: 60, y: 110 }, { id: 1, x: 190, y: 60 }, { id: 2, x: 330, y: 36 }, { id: 3, x: 330, y: 205 }, { id: 4, x: 330, y: 128 }, { id: 5, x: 470, y: 80 }, { id: 6, x: 600, y: 150 }];
    let s = V.title(10, 16, 'prerequisites (arrow: take this first); in = number of prerequisites');
    s += V.place(V.graph(top, pre.map(([u, v]) => ({ u, v })), { W: 680, H: 240, directed: true, cls: () => 'hi', note: (n) => 'in ' + ind[n.id] }), 0, 20);
    top.forEach((n) => { s += V.text(n.x, n.y + 56, names[n.id], 'v-s'); });
    const order = [0, 1, 3, 2, 4, 5, 6];
    s += V.title(10, 300, 'one topological order (Kahn): every arrow points right');
    const pos = {}; order.forEach((id, i) => { pos[id] = 50 + i * 100; });
    const Y = 380;
    pre.forEach(([u, v]) => {
      const x1 = pos[u] + 6, x2 = pos[v] - 6, cx = (x1 + x2) / 2, cy = Y - 20 - (x2 - x1) * 0.2, y = Y - 18;
      s += '<path d="M' + x1 + ' ' + y + ' Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y + '" class="v-edge hi"/>';
      const ang = Math.atan2(y - cy, x2 - cx), L = 10;
      const pts = [[x2, y], [x2 - L * Math.cos(ang - 0.4), y - L * Math.sin(ang - 0.4)], [x2 - L * Math.cos(ang + 0.4), y - L * Math.sin(ang + 0.4)]];
      s += '<polygon points="' + pts.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ') + '" class="v-arr"/>';
    });
    order.forEach((id) => { s += V.circle(pos[id], Y, 20, id === 0 ? 'hot' : 'ok') + V.text(pos[id], Y + 5, id) + V.text(pos[id], Y + 36, names[id], 'v-s'); });
    return V.svg(720, 430, s);
  },
  'f3-dfs': (V) => {
    const nodes = [{ id: 0, x: 60, y: 70 }, { id: 1, x: 170, y: 40 }, { id: 2, x: 90, y: 200 }, { id: 3, x: 210, y: 170 }, { id: 4, x: 360, y: 60 }, { id: 5, x: 470, y: 120 }, { id: 6, x: 370, y: 200 }, { id: 7, x: 560, y: 220 }];
    const E = [[0, 1], [0, 2], [1, 3], [2, 3], [4, 5], [5, 6], [4, 6]];
    const tin = [0, 1, 3, 2, 8, 9, 10, 14], tout = [7, 6, 4, 5, 13, 12, 11, 15], comp = [0, 0, 0, 0, 1, 1, 1, 2];
    const par = { 1: 0, 3: 1, 2: 3, 5: 4, 6: 5 };
    let s = V.title(10, 16, 'entry/exit times; tree edges are thick; one colour per component');
    s += V.place(V.graph(nodes, E.map(([u, v]) => ({ u, v })), { W: 620, H: 260, cls: (n) => ['hi', 'ok', 'hot'][comp[n.id]], ecls: (e) => (par[e.v] === e.u || par[e.u] === e.v ? 'hi' : 'dim'), note: (n) => tin[n.id] + '/' + tout[n.id] }), 0, 26);
    s += V.note(10, 300, 'brackets: 0( 1( 3( 2( )4 )5 )6 )7   8( 9( 10( )11 )12 )13   14( )15', 'start');
    return V.svg(640, 312, s);
  },
  'f2-rings': (V) => {
    const nodes = [{ id: 0, x: 50, y: 140 }, { id: 1, x: 140, y: 60 }, { id: 2, x: 140, y: 220 }, { id: 3, x: 240, y: 100 }, { id: 4, x: 240, y: 250 }, { id: 5, x: 330, y: 170 }, { id: 6, x: 420, y: 90 }, { id: 7, x: 400, y: 270 }];
    const E = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [4, 7], [6, 7]];
    const dist = [0, 1, 1, 2, 2, 3, 4, 3], par = [-1, 0, 0, 1, 2, 3, 5, 4];
    const cls = ['hot', 'hi', 'hi', 'ok', 'ok', 'mut', 'bad', 'mut'];
    const tree = (u, v) => par[v] === u || par[u] === v;
    let s = V.title(10, 16, 'distances from 0, and the shortest-path tree');
    s += V.place(V.graph(nodes, E.map(([u, v]) => ({ u, v })), { W: 470, H: 300, cls: (n) => cls[n.id], ecls: (e) => (tree(e.u, e.v) ? 'hi' : 'dim'), note: (n) => 'd=' + dist[n.id] }), 0, 26);
    s += V.title(500, 16, 'the queue, step by step');
    const steps = [[0], [1, 2], [2, 3], [3, 4], [4, 5], [5, 7], [7, 6], [6], []];
    steps.forEach((q, i) => {
      const y = 30 + i * 32;
      s += V.text(500, y + 19, i ? 'pop ' + [0, 1, 2, 3, 4, 5, 7, 6][i - 1] : 'start', 'v-s', 'start');
      q.forEach((v, k) => { s += V.rect(560 + k * 34, y, 30, 26, cls[v], 3) + V.text(575 + k * 34, y + 18, v); });
    });
    return V.svg(760, 330, s);
  },
  'f1-layouts': (V) => {
    let s = V.title(10, 16, 'the graph');
    s += V.place(V.graph(G6.nodes, G6.edges, { W: 380, H: 280, cls: () => 'hi' }), 0, 20);
    s += V.title(400, 16, 'adjacency matrix');
    const M = Array.from({ length: 6 }, () => Array(6).fill(0));
    G6.edges.forEach(({ u, v }) => { M[u][v] = M[v][u] = 1; });
    for (let i = 0; i < 6; i++) { s += V.text(436 + i * 30, 40, i, 'v-s'); s += V.text(408, 66 + i * 30, i, 'v-s'); }
    M.forEach((row, r) => row.forEach((x, c) => { s += V.rect(422 + c * 30, 48 + r * 30, 28, 28, x ? 'hi' : 'mut', 3) + V.text(436 + c * 30, 67 + r * 30, x, x ? 'v-t' : 'v-s'); }));
    s += V.note(400, 250, '36 cells for 7 edges', 'start');
    s += V.title(630, 16, 'adjacency list');
    const adj = Array.from({ length: 6 }, () => []);
    G6.edges.forEach(({ u, v }) => { adj[u].push(v); adj[v].push(u); });
    adj.forEach((a, u) => {
      const y = 30 + u * 36;
      s += V.rect(630, y, 30, 28, 'hot', 3) + V.text(645, y + 19, u);
      a.forEach((v, k) => { s += V.rect(672 + k * 32, y, 28, 28, 'hi', 3) + V.text(686 + k * 32, y + 19, v); });
    });
    s += V.note(630, 250, '14 entries: 2 per edge', 'start');
    return V.svg(800, 300, s);
  },
};
