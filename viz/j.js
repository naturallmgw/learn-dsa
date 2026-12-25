// Animations for the Range queries and advanced structures line.
(function () {
  var V = window.JViz;
  V.kinds['sparse-table'] = {
    title: 'Building a sparse table, then one query',
    label: 'Query l r, then | and up to 12 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write l r | numbers, like 1 6 | 5 2 8 6 3 7 1 4.');
      var q = V.nums(p[0]), a = V.nums(p[1]), n = a.length, l = q[0], r = q[1];
      if (n < 2 || n > 12) throw new Error('Give 2 to 12 numbers after the bar.');
      if (!(Number.isInteger(l) && Number.isInteger(r) && 0 <= l && l <= r && r < n)) throw new Error('l and r must be positions with 0 ≤ l ≤ r < ' + n + '.');
      var rows = [a.slice()], F = [];
      var pic = function (hl) {
        var s = '';
        rows.forEach(function (row, j) {
          s += V.text(80, 34 + j * 44, 'len ' + (1 << j), 'v-s', 'end');
          row.forEach(function (v, i) {
            var cls = hl && hl.some(function (h) { return h[0] === j && h[1] === i; }) ? 'hot' : j === rows.length - 1 && !hl ? 'ok' : '';
            s += V.rect(90 + i * 48, 12 + j * 44, 42, 34, cls, 5) + V.text(111 + i * 48, 35 + j * 44, String(v), 'v-s');
          });
        });
        return V.svg(Math.max(360, 110 + n * 48), 24 + rows.length * 44, s);
      };
      F.push(V.frame(pic(null), 'Row 0 is the array itself: blocks of length 1.'));
      for (var j = 1; (1 << j) <= n; j++) {
        var prev = rows[j - 1], h = 1 << (j - 1), row = [];
        for (var i = 0; i + (1 << j) <= n; i++) row.push(Math.min(prev[i], prev[i + h]));
        rows.push(row);
        F.push(V.frame(pic(null), 'Row ' + j + ': each block of length ' + (1 << j) + ' is the min of two blocks of length ' + h + ' from the row above.'));
      }
      var k = Math.floor(Math.log2(r - l + 1)), A = rows[k][l], B = rows[k][r - (1 << k) + 1];
      F.push(V.frame(pic([[k, l], [k, r - (1 << k) + 1]]), 'Query ' + l + '..' + r + ' (length ' + (r - l + 1) + '): the largest power of two that fits is ' + (1 << k) + '. Blocks starting at ' + l + ' and at ' + (r - (1 << k) + 1) + ' cover the range: min(' + A + ', ' + B + ') = ' + Math.min(A, B) + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['fenwick'] = {
    title: 'Fenwick tree: a prefix sum and an update',
    label: 'Position i (1-based) for both, then | and up to 12 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write i | numbers, like 7 | 5 3 7 9 6 4 1 2.');
      var q = V.nums(p[0])[0], a = V.nums(p[1]), n = a.length;
      if (n < 1 || n > 12) throw new Error('Give 1 to 12 numbers after the bar.');
      if (!(Number.isInteger(q) && q >= 1 && q <= n)) throw new Error('i must be between 1 and ' + n + '.');
      var t = [0];
      for (var i = 1; i <= n; i++) t.push(0);
      for (i = 1; i <= n; i++) for (var j = i; j <= n; j += j & -j) t[j] += a[i - 1];
      var F = [];
      var pic = function (hot, blue) {
        var s = '';
        for (var k = 1; k <= n; k++) {
          var len = k & -k, x1 = 20 + (k - len) * 50, w = len * 50 - 6, lvl = Math.log2(len), y = 30 + (3 - lvl) * 40;
          var cls = hot.indexOf(k) >= 0 ? 'hot' : blue.indexOf(k) >= 0 ? 'hi' : '';
          s += V.rect(x1, y, w, 32, cls, 5) + V.text(x1 + w / 2, y + 21, String(t[k]), 'v-s');
          s += V.text(20 + (k - 1) * 50 + 22, 22, String(k), 'v-s');
        }
        return V.svg(Math.max(360, 40 + n * 50), 200, s);
      };
      F.push(V.frame(pic([], []), 'Each box is one cell t[i]: it covers the last (i AND −i) numbers ending at position i. Top row: position numbers.'));
      var path = [], sum = 0;
      for (i = q; i > 0; i -= i & -i) { path.push(i); sum += t[i]; F.push(V.frame(pic(path.slice(), []), 'Prefix sum up to ' + q + ': add t[' + i + '] = ' + t[i] + ' (total ' + sum + '), then remove the lowest bit of ' + i + ' to get ' + (i - (i & -i)) + '.')); }
      F.push(V.frame(pic(path, []), 'The first ' + q + ' numbers add up to ' + sum + ', using ' + path.length + ' cell' + (path.length === 1 ? '' : 's') + '.'));
      var up = [];
      for (i = q; i <= n; i += i & -i) { up.push(i); t[i] += 10; F.push(V.frame(pic([], up.slice()), 'Add 10 to position ' + q + ': t[' + i + '] covers it, so it grows by 10. Next: ' + i + ' + (' + i + ' AND −' + i + ') = ' + (i + (i & -i)) + '.')); }
      F.push(V.frame(pic([], up), 'The update touched ' + up.length + ' cell' + (up.length === 1 ? '' : 's') + ': every cell whose range includes position ' + q + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['segtree'] = {
    title: 'A segment tree answers a range-minimum query',
    label: 'Query l r, then | and 2 to 8 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write l r | numbers, like 2 6 | 5 3 7 9 6 4 1 2.');
      var q = V.nums(p[0]), a = V.nums(p[1]), n = a.length, ql = q[0], qr = q[1];
      if (n < 2 || n > 8) throw new Error('Give 2 to 8 numbers after the bar.');
      if (!(Number.isInteger(ql) && Number.isInteger(qr) && 0 <= ql && ql <= qr && qr < n)) throw new Error('Need 0 ≤ l ≤ r < ' + n + '.');
      var size = 1; while (size < n) size *= 2;
      var t = []; for (var i = 0; i < 2 * size; i++) t.push(Infinity);
      for (i = 0; i < n; i++) t[size + i] = a[i];
      for (i = size - 1; i >= 1; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
      var state = {}, F = [], levels = Math.log2(size) + 1, W = Math.max(360, size * 70 + 20);
      var pic = function () {
        var s = '';
        for (var node = 1; node < 2 * size; node++) {
          var lvl = Math.floor(Math.log2(node)), span = size >> lvl, first = (node - (1 << lvl)) * span;
          if (first >= n) continue;
          var x = 10 + first * 70, w = Math.min(span, n - first) * 70 - 6, y = 10 + lvl * 52;
          var cls = state[node] === 'use' ? 'hot' : state[node] === 'split' ? 'hi' : state[node] === 'skip' ? 'mut' : '';
          s += V.rect(x, y, w, 40, cls, 6) + V.text(x + w / 2, y + 17, span === 1 ? 'a[' + first + ']' : first + '..' + Math.min(first + span - 1, n - 1), 'v-s') + V.text(x + w / 2, y + 34, t[node] === Infinity ? '∞' : String(t[node]), 'v-s');
        }
        return V.svg(W, 20 + levels * 52, s);
      };
      var best = Infinity;
      var go = function (node, lo, hi) {
        if (hi < ql || lo > qr || lo >= n) { state[node] = 'skip'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' is outside ' + ql + '..' + qr + ': ignore it.')); return; }
        if (ql <= lo && hi <= qr) { state[node] = 'use'; best = Math.min(best, t[node]); F.push(V.frame(pic(), 'Node ' + lo + '..' + Math.min(hi, n - 1) + ' lies inside the query: use its stored minimum ' + t[node] + '. Best so far: ' + best + '.')); return; }
        state[node] = 'split';
        F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' only partly overlaps ' + ql + '..' + qr + ': look at both children.'));
        var mid = (lo + hi) >> 1;
        go(2 * node, lo, mid); go(2 * node + 1, mid + 1, hi);
      };
      F.push(V.frame(pic(), 'Each node stores the minimum of its range. Query: the minimum of positions ' + ql + ' to ' + qr + '.'));
      go(1, 0, size - 1);
      F.push(V.frame(pic(), 'The orange nodes cover ' + ql + '..' + qr + ' exactly. The minimum is ' + best + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['lazy'] = {
    title: 'Lazy propagation: a range add, then a query',
    label: 'Add v to l..r, then query ql..qr, as "l r v ql qr" (8 positions):',
    run: function (args) {
      var t = V.nums(args);
      if (t.length !== 5) throw new Error('Give five numbers: l r v ql qr.');
      var l = t[0], r = t[1], v = t[2], ql = t[3], qr = t[4];
      var ok = function (a, b) { return Number.isInteger(a) && Number.isInteger(b) && 0 <= a && a <= b && b < 8; };
      if (!ok(l, r) || !ok(ql, qr) || !Number.isInteger(v)) throw new Error('Positions run from 0 to 7, with l ≤ r and ql ≤ qr.');
      var a = [1, 2, 3, 4, 5, 6, 7, 8], sum = [], lz = [], mark = {}, F = [];
      for (var i = 0; i < 16; i++) { sum.push(0); lz.push(0); }
      for (i = 0; i < 8; i++) sum[8 + i] = a[i];
      for (i = 7; i >= 1; i--) sum[i] = sum[2 * i] + sum[2 * i + 1];
      var pic = function () {
        var s = '';
        for (var node = 1; node < 16; node++) {
          var lvl = Math.floor(Math.log2(node)), span = 8 >> lvl, first = (node - (1 << lvl)) * span;
          var x = 10 + first * 62, w = span * 62 - 6, y = 10 + lvl * 52;
          var cls = mark[node] || (lz[node] ? 'hot' : '');
          s += V.rect(x, y, w, 40, cls, 6) + V.text(x + w / 2, y + 16, (span === 1 ? 'a' + first : first + '..' + (first + span - 1)) + (lz[node] ? ' owes ' + (lz[node] > 0 ? '+' : '') + lz[node] : ''), 'v-s') + V.text(x + w / 2, y + 33, String(sum[node]), 'v-s');
        }
        return V.svg(520, 220, s);
      };
      var apply = function (node, lo, hi, val) { sum[node] += val * (hi - lo + 1); if (node < 8) lz[node] += val; };
      var push = function (node, lo, hi) {
        if (!lz[node]) return;
        var mid = (lo + hi) >> 1, val = lz[node];
        apply(2 * node, lo, mid, val); apply(2 * node + 1, mid + 1, hi, val); lz[node] = 0;
        F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' must be looked inside, so it passes its note (' + (val > 0 ? '+' : '') + val + ') down to its two children first.'));
      };
      var add = function (node, lo, hi) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) { apply(node, lo, hi, v); mark = {}; mark[node] = 'hot'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' lies inside ' + l + '..' + r + ': its sum grows by ' + v + ' × ' + (hi - lo + 1) + (node < 8 ? ' and it remembers that its children are owed ' + (v > 0 ? '+' : '') + v : '') + '.')); return; }
        push(node, lo, hi);
        var mid = (lo + hi) >> 1;
        add(2 * node, lo, mid); add(2 * node + 1, mid + 1, hi);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
        mark = {}; mark[node] = 'hi';
        F.push(V.frame(pic(), 'Back at node ' + lo + '..' + hi + ': its sum is recomputed from its children, ' + sum[node] + '.'));
      };
      var total = 0;
      var query = function (node, lo, hi) {
        if (qr < lo || hi < ql) return;
        if (ql <= lo && hi <= qr) { total += sum[node]; mark = {}; mark[node] = 'ok'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' lies inside the query: take its sum ' + sum[node] + ' (total ' + total + ').')); return; }
        push(node, lo, hi);
        var mid = (lo + hi) >> 1;
        query(2 * node, lo, mid); query(2 * node + 1, mid + 1, hi);
      };
      F.push(V.frame(pic(), 'The array is 1 2 3 4 5 6 7 8. Each node stores the sum of its range. First: add ' + v + ' to positions ' + l + '..' + r + '.'));
      add(1, 0, 7);
      mark = {};
      F.push(V.frame(pic(), 'The update is done. Orange nodes still owe their children an addition. Now: the sum of positions ' + ql + '..' + qr + '.'));
      query(1, 0, 7);
      var check = 0; for (i = ql; i <= qr; i++) check += a[i] + (i >= l && i <= r ? v : 0);
      F.push(V.frame(pic(), 'The sum of positions ' + ql + '..' + qr + ' is ' + total + ' (checking by hand: ' + check + ').'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['lifting'] = {
    title: 'Binary lifting: the lowest common ancestor',
    label: 'Two nodes of the tree, 0 to 13, as "u v":',
    run: function (args) {
      var t = V.nums(args);
      var par = [-1, 0, 0, 1, 1, 2, 3, 3, 5, 6, 9, 9, 10, 12];
      var n = par.length;
      if (t.length !== 2 || !t.every(function (x) { return Number.isInteger(x) && x >= 0 && x < n; })) throw new Error('Give two nodes from 0 to ' + (n - 1) + '.');
      var pos = [[260, 30], [150, 90], [370, 90], [90, 150], [210, 150], [370, 150], [50, 210], [130, 210], [370, 210], [50, 270], [20, 330], [90, 330], [20, 390], [20, 450]];
      var depth = [0], up = [[]], LOG = 4, i, k;
      for (i = 1; i < n; i++) depth[i] = depth[par[i]] + 1;
      for (i = 0; i < n; i++) up[0][i] = par[i] < 0 ? 0 : par[i];
      for (k = 1; k < LOG; k++) { up[k] = []; for (i = 0; i < n; i++) up[k][i] = up[k - 1][up[k - 1][i]]; }
      var nodes = par.map(function (_, i) { return { id: i, x: pos[i][0], y: pos[i][1] }; });
      var edges = []; for (i = 1; i < n; i++) edges.push({ u: par[i], v: i });
      var F = [], u = t[0], v = t[1];
      var pic = function (a, b, done) {
        return V.graph(nodes, edges, { W: 420, H: 480, cls: function (nd) { return nd.id === done ? 'ok' : (nd.id === a || nd.id === b) ? 'hot' : ''; }, note: function (nd) { return nd.id === a || nd.id === b ? 'd' + depth[nd.id] : ''; } });
      };
      F.push(V.frame(pic(u, v), 'Find the lowest common ancestor of ' + u + ' (depth ' + depth[u] + ') and ' + v + ' (depth ' + depth[v] + '). Every node already knows its ancestors 1, 2, 4 and 8 levels up.'));
      if (depth[u] < depth[v]) { var tmp = u; u = v; v = tmp; }
      var diff = depth[u] - depth[v];
      if (diff) {
        F.push(V.frame(pic(u, v), 'First bring ' + u + ' up ' + diff + ' level' + (diff > 1 ? 's' : '') + ' to depth ' + depth[v] + '. In binary ' + diff + ' is ' + diff.toString(2) + ', so jump by each power of two that it contains.'));
        for (k = 0; diff; k++, diff >>= 1) if (diff & 1) { var w = up[k][u]; F.push(V.frame(pic(w, v), 'Jump ' + (1 << k) + ' level' + (k ? 's' : '') + ' up: ' + u + ' → ' + w + '.')); u = w; }
      }
      if (u === v) { F.push(V.frame(pic(-1, -1, u), 'They meet: ' + u + ' is the lowest common ancestor.')); return F; }
      for (k = LOG - 1; k >= 0; k--) {
        if (up[k][u] !== up[k][v]) { F.push(V.frame(pic(up[k][u], up[k][v]), 'Their ancestors ' + (1 << k) + ' up differ (' + up[k][u] + ' and ' + up[k][v] + '), so both jump: ' + u + ' → ' + up[k][u] + ', ' + v + ' → ' + up[k][v] + '.')); u = up[k][u]; v = up[k][v]; }
        else if ((1 << k) <= depth[u]) F.push(V.frame(pic(u, v), 'Their ancestors ' + (1 << k) + ' up are the same node (' + up[k][u] + '): that might be above the answer, so don\'t jump.'));
      }
      F.push(V.frame(pic(-1, -1, up[0][u]), u + ' and ' + v + ' now have the same parent, ' + up[0][u] + ', which is the lowest common ancestor.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['treap'] = {
    title: 'Treap: inserting keys with split and merge',
    label: 'Keys to insert, in order (up to 10, from 0 to 99):',
    run: function (args) {
      var keys = V.nums(args);
      if (!keys.length || keys.length > 10 || !keys.every(function (k) { return Number.isInteger(k) && k >= 0 && k < 100; })) throw new Error('Give 1 to 10 whole numbers from 0 to 99.');
      var pri = function (k) { return (k * 7919 + 13) % 97; };
      var split = function (t, key) {
        if (!t) return [null, null];
        if (t.key < key) { var r = split(t.right, key); t.right = r[0]; return [t, r[1]]; }
        var l = split(t.left, key); t.left = l[1]; return [l[0], t];
      };
      var merge = function (a, b) {
        if (!a) return b; if (!b) return a;
        if (a.p > b.p) { a.right = merge(a.right, b); return a; }
        b.left = merge(a, b.left); return b;
      };
      var draw = function (trees, hot) {
        var nodes = [], edges = [], col = 0;
        var walk = function (t, d) {
          if (!t) return;
          walk(t.left, d + 1);
          nodes.push({ id: t.key + '_' + col, key: t.key, p: t.p, x: 30 + col * 50, y: 40 + d * 62 }); t._id = nodes[nodes.length - 1].id; col++;
          walk(t.right, d + 1);
        };
        var link = function (t) { if (!t) return; [t.left, t.right].forEach(function (c) { if (c) { edges.push({ u: t._id, v: c._id }); link(c); } }); };
        trees.forEach(function (t) { walk(t, 0); col++; link(t); });
        var W = Math.max(320, 30 + col * 50), H = 40 + 62 * Math.max(1, Math.max.apply(null, nodes.map(function (n) { return (n.y - 40) / 62; }).concat([0])) + 1) + 10;
        return V.graph(nodes.map(function (n) { return { id: n.id, x: n.x, y: n.y, label: String(n.key), key: n.key, p: n.p }; }), edges, { W: W, H: H, cls: function (n) { return n.key === hot ? 'hot' : ''; }, note: function (n) { return 'p' + n.p; } });
      };
      var root = null, F = [];
      F.push(V.frame(V.svg(320, 60, V.text(160, 34, 'empty treap', 'v-s')), 'Each key gets a pseudo-random priority (shown as p). The tree keeps keys in search order and the highest priority at the top of every subtree.'));
      keys.forEach(function (k) {
        var node = { key: k, p: pri(k), left: null, right: null };
        var parts = split(root, k);
        F.push(V.frame(draw([parts[0], node, parts[1]], k), 'Insert ' + k + ' (p' + node.p + '): split the treap into keys below ' + k + ' and keys from ' + k + ' up, and put the new node between them.'));
        root = merge(merge(parts[0], node), parts[1]);
        F.push(V.frame(draw([root], k), 'Merge the three pieces back. Higher priorities end up nearer the top, so ' + k + ' sits wherever its priority puts it.'));
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['skiplist'] = {
    title: 'Skip list: searching from the top lane down',
    label: 'A key to look for (0 to 99):',
    run: function (args) {
      var t = V.nums(args);
      if (t.length !== 1 || !Number.isInteger(t[0]) || t[0] < 0 || t[0] > 99) throw new Error('Give one whole number from 0 to 99.');
      var key = t[0];
      var keys = [3, 7, 12, 19, 25, 31, 38, 44, 50, 57, 63, 71, 78, 86, 93];
      var lv = [1, 2, 1, 3, 1, 2, 1, 4, 1, 1, 2, 3, 1, 2, 1];
      var TOP = 4, X = function (i) { return 64 + i * 38; }, Y = function (l) { return 30 + (TOP - l) * 46; };
      var pic = function (at, lane, done) {
        var s = '';
        for (var l = 1; l <= TOP; l++) {
          s += V.rect(6, Y(l) - 13, 36, 26, at === -1 && lane === l ? 'hot' : 'mut', 4) + V.text(24, Y(l) + 4, 'L' + l, 'v-s');
          var px = 42;
          keys.forEach(function (k, i) { if (lv[i] >= l) { s += V.line(px, Y(l), X(i) - 15, Y(l), '', true); px = X(i) + 15; } });
          s += V.line(px, Y(l), 640, Y(l), '', true);
        }
        keys.forEach(function (k, i) {
          for (var l = 1; l <= lv[i]; l++) {
            var cls = (i === at && l === lane) ? (done || 'hot') : (l === 1 ? '' : 'hi');
            s += V.rect(X(i) - 15, Y(l) - 13, 30, 26, cls, 4) + V.text(X(i), Y(l) + 4, String(k), 'v-s');
          }
        });
        return V.svg(660, Y(1) + 26, s);
      };
      var F = [], at = -1, steps = 0;
      F.push(V.frame(pic(-1, TOP), 'Look for ' + key + '. Start at the head of the top lane, L' + TOP + '.'));
      for (var l = TOP; l >= 1; l--) {
        while (true) {
          var nx = -1;
          for (var j = at + 1; j < keys.length; j++) if (lv[j] >= l) { nx = j; break; }
          if (nx === -1 || keys[nx] >= key) {
            F.push(V.frame(pic(at, l), (nx === -1 ? 'L' + l + ' ends here' : 'The next key on L' + l + ' is ' + keys[nx] + ', not below ' + key) + (l > 1 ? ', so drop down to L' + (l - 1) + '.' : '.')));
            break;
          }
          at = nx; steps++;
          F.push(V.frame(pic(at, l), keys[at] + ' is below ' + key + ': move along L' + l + ' to it.'));
        }
      }
      var nxt = at + 1 < keys.length ? at + 1 : -1;
      if (nxt !== -1 && keys[nxt] === key) F.push(V.frame(pic(nxt, 1, 'ok'), 'Found ' + key + ' after ' + steps + ' move' + (steps === 1 ? '' : 's') + ' along the lanes. A plain linked list would have walked past ' + nxt + ' nodes first.'));
      else F.push(V.frame(pic(at, 1, 'bad'), key + ' is not in the list; it would go ' + (at === -1 ? 'at the front' : 'right after ' + keys[at]) + '. That took ' + steps + ' move' + (steps === 1 ? '' : 's') + ' along the lanes.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bloom'] = {
    title: 'Bloom filter: adding and asking',
    label: 'Numbers to add, then ";", then numbers to ask about (0 to 999):',
    run: function (args) {
      var parts = String(args).split(';');
      if (parts.length !== 2) throw new Error('Write the numbers to add, a semicolon, then the numbers to ask about.');
      var adds = V.nums(parts[0]), asks = V.nums(parts[1]);
      var okn = function (a) { return a.length >= 1 && a.length <= 8 && a.every(function (v) { return Number.isInteger(v) && v >= 0 && v < 1000; }); };
      if (!okn(adds) || !okn(asks)) throw new Error('Give 1 to 8 numbers on each side, from 0 to 999.');
      var M = 24, pos = function (v) { return [(v * 7 + 3) % M, (v * 13 + 5) % M, (v * 29 + 11) % M]; };
      var bits = [], i; for (i = 0; i < M; i++) bits.push(0);
      var pic = function (hl, cls) {
        var s = '';
        for (var j = 0; j < M; j++) {
          var c = hl.indexOf(j) >= 0 ? cls : (bits[j] ? 'hi' : '');
          s += V.rect(8 + j * 26, 20, 23, 30, c, 3) + V.text(19 + j * 26, 40, String(bits[j]), 'v-s') + V.text(19 + j * 26, 66, String(j), 'v-s');
        }
        return V.svg(640, 76, s);
      };
      var F = [V.frame(pic([], ''), 'An empty filter: ' + M + ' bits, all 0. Each number picks 3 bits with 3 different hash functions.')];
      adds.forEach(function (v) {
        var p = pos(v);
        p.forEach(function (j) { bits[j] = 1; });
        F.push(V.frame(pic(p, 'hot'), 'Add ' + v + ': set bits ' + p.join(', ') + ' to 1.'));
      });
      asks.forEach(function (v) {
        var p = pos(v), all = p.every(function (j) { return bits[j]; }), added = adds.indexOf(v) >= 0;
        var msg = 'Ask about ' + v + ': bits ' + p.join(', ') + '. ';
        if (!all) msg += 'At least one is 0, so ' + v + ' was certainly never added.';
        else if (added) msg += 'All are 1: "maybe", and ' + v + ' really was added.';
        else msg += 'All are 1, set by other numbers: "maybe", but ' + v + ' was never added. A false positive.';
        F.push(V.frame(pic(p, all ? (added ? 'ok' : 'bad') : 'ok'), msg));
      });
      var setb = bits.filter(function (b) { return b; }).length;
      F.push(V.frame(pic([], ''), setb + ' of ' + M + ' bits are set. The fuller the filter, the more often a new number finds all its bits already set.'));
      return F;
    },
  };
})();
