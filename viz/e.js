// Animations for the Trees line.
(function () {
  var V = window.JViz;
  // parse a level-order list like "1 2 3 # 4" into {v, l, r} nodes
  V.levelTree = function (args, max) {
    var toks = String(args).trim().split(/[\s,]+/).filter(Boolean);
    if (!toks.length || toks.length > (max || 15)) throw new Error('Use 1 to ' + (max || 15) + ' values; # for a missing node.');
    var vals = toks.map(function (t) { if (t === '#' || t.toLowerCase() === 'none') return null; if (isNaN(+t)) throw new Error('Use numbers and # only.'); return +t; });
    if (vals[0] === null) return { root: null, order: [], vals: vals };
    var root = { v: vals[0], l: null, r: null, id: 0 }, q = [root], i = 1, order = [root], id = 1;
    while (q.length && i < vals.length) {
      var cur = q.shift();
      if (i < vals.length && vals[i] !== null) { cur.l = { v: vals[i], l: null, r: null, id: id++ }; q.push(cur.l); order.push(cur.l); }
      i++;
      if (i < vals.length && vals[i] !== null) { cur.r = { v: vals[i], l: null, r: null, id: id++ }; q.push(cur.r); order.push(cur.r); }
      i++;
    }
    return { root: root, order: order, vals: vals };
  };

  V.kinds['build-tree'] = {
    title: 'Building a tree from a level-order list',
    label: 'Values in level order (# for missing):',
    run: function (args) {
      var toks = String(args).trim().split(/[\s,]+/).filter(Boolean);
      if (!toks.length || toks.length > 15) throw new Error('Use 1 to 15 values; # for a missing node.');
      var vals = toks.map(function (t) { if (t === '#') return null; if (isNaN(+t)) throw new Error('Use numbers and # only.'); return +t; });
      var F = [];
      if (vals[0] === null) return [V.frame(V.tree(null), 'The first value is missing, so the tree is empty.')];
      var root = { v: vals[0], l: null, r: null }, q = [root], i = 1;
      var draw = function (cur, added) { return V.tree(root, { cls: function (n) { return n === cur ? 'hot' : n === added ? 'ok' : q.indexOf(n) >= 0 ? 'hi' : ''; } }); };
      F.push(V.frame(draw(null, root), 'The first value, ' + vals[0] + ', is the root. It waits in the queue (blue) for its children.'));
      while (q.length && i < vals.length) {
        var cur = q.shift(), parts = [];
        ['l', 'r'].forEach(function (side) {
          if (i < vals.length) {
            if (vals[i] !== null) { cur[side] = { v: vals[i], l: null, r: null }; q.push(cur[side]); parts.push((side === 'l' ? 'left' : 'right') + ' child ' + vals[i]); }
            else parts.push('no ' + (side === 'l' ? 'left' : 'right') + ' child (#)');
          }
          i++;
        });
        F.push(V.frame(draw(cur, null), 'Take ' + cur.v + ' from the queue: ' + parts.join(', ') + '. New nodes join the queue.'));
      }
      F.push(V.frame(V.tree(root), 'All values used. The queue made sure children were attached level by level, left to right.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['traverse'] = {
    title: 'Tree traversal',
    label: 'Order (pre, in, post, level) then values in level order:',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/);
      var order = (toks.shift() || '').toLowerCase();
      if (['pre', 'in', 'post', 'level'].indexOf(order) < 0) throw new Error('Start with pre, in, post or level.');
      var t = V.levelTree(toks.join(' '), 15), root = t.root;
      if (!root) return [V.frame(V.tree(null), 'The tree is empty.')];
      var seq = [], why = [];
      (function go(n, d) {
        if (!n) return;
        if (order === 'pre') { seq.push(n); why.push('before its subtrees'); }
        go(n.l); if (order === 'in') { seq.push(n); why.push(n.l ? 'its left subtree is done' : 'it has no left subtree'); }
        go(n.r); if (order === 'post') { seq.push(n); why.push('both subtrees are done'); }
      })(root);
      if (order === 'level') { var q = [root]; while (q.length) { var n = q.shift(); seq.push(n); why.push('next in the queue'); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } }
      var F = [], done = [];
      F.push(V.frame(V.tree(root), 'A ' + (order === 'level' ? 'level-order' : order + 'order') + ' traversal of ' + seq.length + ' nodes.'));
      seq.forEach(function (n, i) {
        F.push(V.frame(V.tree(root, { cls: function (m) { return m === n ? 'hot' : done.indexOf(m) >= 0 ? 'ok' : ''; }, note: function (m) { var k = done.indexOf(m); return m === n ? '#' + (i + 1) : k >= 0 ? '#' + (k + 1) : ''; } }),
          'Visit ' + n.v + ' (' + why[i] + '). So far: ' + done.concat([n]).map(function (m) { return m.v; }).join(' ')));
        done.push(n);
      });
      F.push(V.frame(V.tree(root, { cls: function () { return 'ok'; }, note: function (m) { return '#' + (done.indexOf(m) + 1); } }), 'Done: ' + done.map(function (m) { return m.v; }).join(' ')));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['diameter'] = {
    title: 'Diameter: heights up, best bend on the side',
    label: 'Values in level order (# for missing):',
    run: function (args) {
      var root = V.levelTree(args, 15).root;
      if (!root) return [V.frame(V.tree(null), 'The tree is empty: diameter 0.')];
      var H = {}, F = [], best = 0, bestAt = null;
      var draw = function (cur) { return V.tree(root, { cls: function (m) { return m === cur ? 'hot' : m === bestAt ? 'ok' : H[m.id] !== undefined ? 'hi' : ''; }, note: function (m) { return H[m.id] !== undefined ? 'h=' + H[m.id] : ''; } }); };
      F.push(V.frame(draw(null), 'Postorder: a node is finished only after both children have reported their heights.'));
      (function go(n) {
        if (!n) return 0;
        var l = go(n.l), r = go(n.r);
        H[n.id] = 1 + Math.max(l, r);
        var msg = 'Node ' + n.v + ': left height ' + l + ', right height ' + r + ', so a path bending here has ' + (l + r) + ' edges. ';
        if (l + r > best) { best = l + r; bestAt = n; msg += 'New best!'; } else msg += 'Best stays ' + best + '.';
        F.push(V.frame(draw(n), msg + ' Return height ' + H[n.id] + '.'));
        return H[n.id];
      })(root);
      F.push(V.frame(draw(null), 'Done. The diameter is ' + best + ' edges, bending at node ' + bestAt.v + ' (green).'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bst'] = {
    title: 'Binary search tree: insert, find, delete',
    label: 'Keys to insert, then optional "find" and "del" lists:',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/).filter(Boolean), mode = 'ins', ops = [];
      toks.forEach(function (t) { var w = t.toLowerCase(); if (w === 'find' || w === 'del' || w === 'ins') { mode = w; return; } if (isNaN(+t)) throw new Error('Use numbers and the words find, del, ins.'); ops.push([mode, +t]); });
      if (!ops.length || ops.length > 24) throw new Error('Give 1 to 24 keys.');
      var root = null, F = [], id = 0;
      var draw = function (path, hl, cls2) { return V.tree(root, { cls: function (n) { return n === hl ? (cls2 || 'hot') : path.indexOf(n) >= 0 ? 'hi' : ''; } }); };
      ops.forEach(function (op) {
        var k = op[1], path = [], t = root;
        while (t && t.v !== k) { path.push(t); t = k < t.v ? t.l : t.r; }
        var route = path.map(function (n) { return k < n.v ? k + ' < ' + n.v + ': left' : k + ' > ' + n.v + ': right'; }).join('; ');
        if (op[0] === 'ins') {
          if (t) { F.push(V.frame(draw(path, t), k + ' is already in the tree; nothing to do.')); return; }
          var nn = { v: k, l: null, r: null, id: id++ };
          if (!path.length) root = nn; else { var p = path[path.length - 1]; if (k < p.v) p.l = nn; else p.r = nn; }
          F.push(V.frame(draw(path, nn, 'ok'), 'Insert ' + k + (route ? ': ' + route + '; ' : ': ') + 'empty spot found.'));
        } else if (op[0] === 'find') {
          F.push(V.frame(draw(path, t, 'ok'), 'Find ' + k + (route ? ': ' + route : '') + (t ? '. Found after ' + (path.length + 1) + ' comparisons.' : '. Fell off the tree: not present.')));
        } else {
          if (!t) { F.push(V.frame(draw(path, null), 'Delete ' + k + ': not in the tree.')); return; }
          var parent = path[path.length - 1] || null;
          var setChild = function (c) { if (!parent) root = c; else if (parent.l === t) parent.l = c; else parent.r = c; };
          if (t.l && t.r) {
            var sp = t, s = t.r; while (s.l) { sp = s; s = s.l; }
            F.push(V.frame(draw(path.concat([s]), t), 'Delete ' + k + ': it has two children. Its successor is ' + s.v + ', the leftmost key in its right subtree.'));
            if (sp === t) sp.r = s.r; else sp.l = s.r;
            t.v = s.v;
            F.push(V.frame(draw([], t, 'ok'), 'Copy ' + s.v + ' up into the node and remove the successor\u2019s old spot (it had at most a right child).'));
          } else {
            var c = t.l || t.r;
            F.push(V.frame(draw(path, t), 'Delete ' + k + ': it has ' + (c ? 'one child, which takes its place.' : 'no children, so just remove it.')));
            setChild(c);
            F.push(V.frame(draw([], c, 'ok'), k + ' is gone.'));
          }
        }
      });
      var h = (function hh(n) { return n ? 1 + Math.max(hh(n.l), hh(n.r)) : 0; })(root);
      F.push(V.frame(V.tree(root), 'Final tree, height ' + h + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['avl'] = {
    title: 'AVL tree: insert and rebalance',
    label: 'Keys to insert, in order:',
    run: function (args) {
      var keys = V.nums(args, 1, 20);
      var root = null, F = [], id = 0;
      var h = function (t) { return t ? t.h : 0; };
      var up = function (t) { t.h = 1 + Math.max(h(t.l), h(t.r)); };
      var bf = function (t) { return h(t.l) - h(t.r); };
      var rr = function (y) { var x = y.l; y.l = x.r; x.r = y; up(y); up(x); return x; };
      var rl = function (x) { var y = x.r; x.r = y.l; y.l = x; up(x); up(y); return y; };
      var draw = function (hot, ok) { return V.tree(root, { cls: function (n) { return n === hot ? 'hot' : n === ok ? 'ok' : ''; }, note: function (n) { var b = bf(n); return b ? (b > 0 ? '+' + b : '' + b) : '0'; } }); };
      keys.forEach(function (k) {
        var nn = null, fixes = [];
        var ins = function (t) {
          if (!t) { nn = { v: k, l: null, r: null, h: 1, id: id++ }; return nn; }
          if (k < t.v) t.l = ins(t.l); else if (k > t.v) t.r = ins(t.r); else return t;
          up(t);
          var b = bf(t);
          if (b > 1) { var c1 = bf(t.l) >= 0 ? 'left-left' : 'left-right'; fixes.push([t.v, c1]); if (c1 === 'left-right') t.l = rl(t.l); return rr(t); }
          if (b < -1) { var c2 = bf(t.r) <= 0 ? 'right-right' : 'right-left'; fixes.push([t.v, c2]); if (c2 === 'right-left') t.r = rr(t.r); return rl(t); }
          return t;
        };
        // show the plain BST insert first, then the fix
        var before = JSON.stringify(root);
        root = ins(root);
        if (!nn) { F.push(V.frame(draw(null, null), k + ' is already present.')); return; }
        if (fixes.length) {
          var plain = JSON.parse(before), pn = { v: k, l: null, r: null, h: 1 };
          if (!plain) plain = pn; else { var t = plain; for (;;) { if (k < t.v) { if (!t.l) { t.l = pn; break; } t = t.l; } else { if (!t.r) { t.r = pn; break; } t = t.r; } } }
          var fx = function (t) { if (!t) return 0; t.h = 1 + Math.max(fx(t.l), fx(t.r)); return t.h; }; fx(plain);
          var bad = null; (function find(t) { if (!t) return; find(t.l); find(t.r); if (!bad && Math.abs(h(t.l) - h(t.r)) > 1) bad = t; })(plain);
          var saved = root; root = plain;
          F.push(V.frame(V.tree(plain, { cls: function (n) { return n === bad ? 'hot' : n === pn ? 'ok' : ''; }, note: function (n) { var b = bf(n); return b ? (b > 0 ? '+' + b : '' + b) : '0'; } }), 'Insert ' + k + ' as in a plain BST. Walking back up, node ' + fixes[0][0] + ' has balance factor ' + (bf(bad) > 0 ? '+' : '') + bf(bad) + '.'));
          root = saved;
          F.push(V.frame(draw(null, nn), 'A ' + fixes[0][1] + ' case at ' + fixes[0][0] + ': ' + (fixes[0][1] === 'left-right' || fixes[0][1] === 'right-left' ? 'two rotations' : 'one rotation') + '. Every factor is back in −1..+1; height ' + h(root) + '.'));
        } else {
          F.push(V.frame(draw(null, nn), 'Insert ' + k + '. All balance factors are within −1..+1, so no rotation. Height ' + h(root) + '.'));
        }
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  // draw a B-tree: node = {keys, kids}
  V.btree = function (root, o) {
    o = o || {};
    var levels = [], lv = [root];
    while (lv.length) { levels.push(lv); var nx = []; lv.forEach(function (n) { nx = nx.concat(n.kids); }); lv = nx; }
    var cw = 30, gap = 14, widths = levels.map(function (l) { return l.reduce(function (a, n) { return a + Math.max(1, n.keys.length) * cw + 8 + gap; }, -gap); });
    var W = Math.max(260, Math.max.apply(null, widths) + 20), H = levels.length * 70 + 10, s = '', pos = new Map();
    levels.forEach(function (l, d) {
      var x = (W - widths[d]) / 2;
      l.forEach(function (n) { var w = Math.max(1, n.keys.length) * cw + 8; pos.set(n, [x, 14 + d * 70, w]); x += w + gap; });
    });
    levels.forEach(function (l) { l.forEach(function (n) { var p = pos.get(n); n.kids.forEach(function (c, i) { var q = pos.get(c), px = p[0] + 4 + i * cw; s += V.line(px, p[1] + 30, q[0] + q[2] / 2, q[1], ''); }); }); });
    levels.forEach(function (l) { l.forEach(function (n) { var p = pos.get(n); s += V.rect(p[0], p[1], p[2], 30, o.cls ? o.cls(n) : 'hi', 5); n.keys.forEach(function (k, i) { s += V.text(p[0] + 4 + cw / 2 + i * cw, p[1] + 20, k); }); }); });
    return V.svg(W, H, s);
  };
  V.kinds['btree'] = {
    title: 'B-tree insert (minimum degree 2)',
    label: 'Keys to insert, in order:',
    run: function (args) {
      var keys = V.nums(args, 1, 24), T = 2, F = [];
      var root = { keys: [], kids: [] };
      var split = function (x, i) {
        var y = x.kids[i], z = { keys: y.keys.slice(T), kids: y.kids.length ? y.kids.slice(T) : [] }, mid = y.keys[T - 1];
        y.keys = y.keys.slice(0, T - 1); if (y.kids.length) y.kids = y.kids.slice(0, T);
        x.kids.splice(i + 1, 0, z); x.keys.splice(i, 0, mid); return mid;
      };
      keys.forEach(function (k) {
        var notes = [];
        if (root.keys.length === 2 * T - 1) { var s = { keys: [], kids: [root] }; var m = split(s, 0); root = s; notes.push('the root was full, so ' + m + ' moved up into a new root (the tree grew a level)'); }
        var x = root;
        while (x.kids.length) {
          var i = 0; while (i < x.keys.length && k > x.keys[i]) i++;
          if (x.kids[i].keys.length === 2 * T - 1) { var m2 = split(x, i); notes.push('a full child was split on the way down and ' + m2 + ' moved up'); if (k > x.keys[i]) i++; }
          x = x.kids[i];
        }
        if (x.keys.indexOf(k) >= 0) { F.push(V.frame(V.btree(root), k + ' is already present.')); return; }
        var j = 0; while (j < x.keys.length && x.keys[j] < k) j++; x.keys.splice(j, 0, k);
        var leaf = x;
        F.push(V.frame(V.btree(root, { cls: function (n) { return n === leaf ? 'ok' : 'hi'; } }), 'Insert ' + k + (notes.length ? ': ' + notes.join('; ') + '; then' : ':') + ' it goes into a leaf (green).'));
      });
      var depth = 1, n = root; while (n.kids.length) { n = n.kids[0]; depth++; }
      F.push(V.frame(V.btree(root), 'Done: ' + keys.length + ' keys in ' + depth + ' levels, every leaf at the same depth.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  var heapPic = function (a, hot, ok) {
    var tree = V.heapTree(a.length ? a : [], { cls: function (i) { return i === hot ? 'hot' : i === ok ? 'ok' : ''; } });
    var row = '', W = Math.max(300, a.length * 40 + 20);
    a.forEach(function (v, i) { row += V.rect(10 + i * 40, 4, 36, 30, i === hot ? 'hot' : i === ok ? 'ok' : 'mut', 4) + V.text(28 + i * 40, 24, v) + V.text(28 + i * 40, 48, i, 'v-s'); });
    var m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(tree), tw = +m[1], th = +m[2], w = Math.max(tw, W);
    return V.svg(w, th + 60, V.place(tree, (w - tw) / 2, 0) + V.place(V.svg(W, 56, row), 0, th + 4));
  };
  V.kinds['heap'] = {
    title: 'Min-heap: sift up and sift down',
    label: 'Numbers to push; the word pop removes the minimum:',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/).filter(Boolean), a = [], F = [];
      if (!toks.length || toks.length > 20) throw new Error('Give 1 to 20 numbers or pops.');
      toks.forEach(function (t) {
        if (t.toLowerCase() === 'pop') {
          if (!a.length) { F.push(V.frame(heapPic(a), 'The heap is empty: nothing to pop.')); return; }
          var top = a[0], last = a.pop();
          if (!a.length) { F.push(V.frame(heapPic(a), 'Pop ' + top + '. The heap is now empty.')); return; }
          a[0] = last;
          F.push(V.frame(heapPic(a, 0), 'Pop ' + top + '. Move the last value, ' + last + ', to the root.'));
          var i = 0;
          for (;;) {
            var l = 2 * i + 1, m = i;
            if (l < a.length && a[l] < a[m]) m = l;
            if (l + 1 < a.length && a[l + 1] < a[m]) m = l + 1;
            if (m === i) break;
            var tmp = a[i]; a[i] = a[m]; a[m] = tmp;
            F.push(V.frame(heapPic(a, m), 'Its smaller child ' + a[i] + ' is less, so swap: ' + a[m] + ' moves down to index ' + m + '.'));
            i = m;
          }
          F.push(V.frame(heapPic(a, -1, i), 'No child is smaller: sift down stops. The new minimum is ' + a[0] + '.'));
        } else {
          if (isNaN(+t)) throw new Error('Use numbers and the word pop.');
          var x = +t; a.push(x);
          var j = a.length - 1, moves = 0;
          F.push(V.frame(heapPic(a, j), 'Push ' + x + ' at the end, index ' + j + '.'));
          while (j > 0 && a[(j - 1) >> 1] > a[j]) { var p = (j - 1) >> 1, pv = a[p]; a[p] = a[j]; a[j] = pv; j = p; moves++; F.push(V.frame(heapPic(a, j), 'Parent ' + pv + ' > ' + x + ', so swap: ' + x + ' moves up to index ' + j + '.')); }
          F.push(V.frame(heapPic(a, -1, j), x + ' stops at index ' + j + ' after ' + moves + ' swap' + (moves === 1 ? '' : 's') + '. Minimum: ' + a[0] + '.'));
        }
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  var siftUp = function (a, less) { var i = a.length - 1; while (i > 0 && less(a[i], a[(i - 1) >> 1])) { var p = (i - 1) >> 1, t = a[p]; a[p] = a[i]; a[i] = t; i = p; } };
  var popTop = function (a, less) {
    var top = a[0], last = a.pop();
    if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, m = i; if (l < a.length && less(a[l], a[m])) m = l; if (l + 1 < a.length && less(a[l + 1], a[m])) m = l + 1; if (m === i) break; var t = a[m]; a[m] = a[i]; a[i] = t; i = m; } }
    return top;
  };
  var gt = function (x, y) { return x > y; }, lt = function (x, y) { return x < y; };
  var pic = function (lo, hi) {
    var L = V.heapTree(lo, { cls: function (i) { return i === 0 ? 'hot' : 'hi'; } }), R = V.heapTree(hi, { cls: function (i) { return i === 0 ? 'ok' : 'hi'; } });
    var dim = function (s) { var m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s); return [+m[1], +m[2]]; };
    var a = dim(L), b = dim(R), H = Math.max(a[1], b[1]) + 30;
    return V.svg(a[0] + b[0] + 20, H, V.text(a[0] / 2, 16, 'lower half (max-heap)', 'v-lab') + V.text(a[0] + 20 + b[0] / 2, 16, 'upper half (min-heap)', 'v-lab') + V.place(L, 0, 22) + V.place(R, a[0] + 20, 22));
  };
  V.kinds['medians'] = {
    title: 'Running median with two heaps',
    label: 'A stream of numbers:',
    run: function (args) {
      var xs = V.nums(args, 1, 15), lo = [], hi = [], F = [];
      xs.forEach(function (x) {
        var side;
        if (!lo.length || x <= lo[0]) { lo.push(x); siftUp(lo, gt); side = 'lower'; } else { hi.push(x); siftUp(hi, lt); side = 'upper'; }
        var moved = '';
        if (lo.length > hi.length + 1) { var v = popTop(lo, gt); hi.push(v); siftUp(hi, lt); moved = ' The lower half got too big, so its top ' + v + ' moved across.'; }
        else if (hi.length > lo.length) { var w = popTop(hi, lt); lo.push(w); siftUp(lo, gt); moved = ' The upper half got bigger, so its top ' + w + ' moved across.'; }
        var med = lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2;
        F.push(V.frame(pic(lo, hi), x + ' goes into the ' + side + ' half.' + moved + ' Median of ' + (lo.length + hi.length) + ' values: ' + (lo.length > hi.length ? 'top of lower = ' + med : '(' + lo[0] + ' + ' + hi[0] + ') / 2 = ' + med) + '.'));
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  var drawTrie = function (root, cls) {
    var col = 0, s = '', gx = 40, gy = 46, maxd = 0;
    var place = function (n, d) { maxd = Math.max(maxd, d); var ks = Object.keys(n.kids).sort(); if (!ks.length) n.x = 20 + col++ * gx; else { ks.forEach(function (k) { place(n.kids[k], d + 1); }); n.x = (n.kids[ks[0]].x + n.kids[ks[ks.length - 1]].x) / 2; } n.y = 18 + d * gy; };
    place(root, 0);
    var walk = function (n) { Object.keys(n.kids).forEach(function (k) { var c = n.kids[k]; s += V.line(n.x, n.y, c.x, c.y, ''); s += V.text((n.x + c.x) / 2 - 8, (n.y + c.y) / 2 + 4, k, 'v-lab'); walk(c); }); };
    walk(root);
    var dots = function (n) { s += V.circle(n.x, n.y, 9, cls(n)); Object.keys(n.kids).forEach(function (k) { dots(n.kids[k]); }); };
    dots(root);
    return V.svg(Math.max(260, col * gx + 20), maxd * gy + 40, s);
  };
  V.kinds['trie'] = {
    title: 'Trie: insert, then search by prefix',
    label: 'Words to insert, then optionally "find" and a prefix:',
    run: function (args) {
      var toks = String(args).trim().toLowerCase().split(/\s+/).filter(Boolean), F = [], root = { kids: {}, end: false }, find = null;
      var fi = toks.indexOf('find'); if (fi >= 0) { find = toks[fi + 1] || ''; toks = toks.slice(0, fi); }
      if (!toks.length || toks.length > 12) throw new Error('Give 1 to 12 words.');
      toks.forEach(function (w) { if (!/^[a-z]{1,10}$/.test(w)) throw new Error('Use words of 1 to 10 letters a to z.'); });
      toks.forEach(function (w) {
        var t = root, fresh = [], reused = [];
        for (var i = 0; i < w.length; i++) { var ch = w[i]; if (!t.kids[ch]) { t.kids[ch] = { kids: {}, end: false }; fresh.push(t.kids[ch]); } else reused.push(t.kids[ch]); t = t.kids[ch]; }
        var was = t.end; t.end = true;
        F.push(V.frame(drawTrie(root, function (n) { return fresh.indexOf(n) >= 0 ? 'ok' : reused.indexOf(n) >= 0 ? 'hi' : n.end ? 'mut' : ''; }),
          'Insert "' + w + '": ' + reused.length + ' existing node' + (reused.length === 1 ? '' : 's') + ' reused, ' + fresh.length + ' new' + (was ? ' (it was already stored).' : '.')));
      });
      if (find !== null) {
        var t = root, path = [];
        for (var i = 0; i < find.length && t; i++) { t = t.kids[find[i]]; if (t) path.push(t); }
        if (!t) { F.push(V.frame(drawTrie(root, function (n) { return path.indexOf(n) >= 0 ? 'hot' : ''; }), 'No path spells "' + find + '", so no word starts with it.')); return F; }
        var found = [], under = [];
        (function dfs(n, buf) { under.push(n); if (n.end) found.push(buf); Object.keys(n.kids).sort().forEach(function (k) { dfs(n.kids[k], buf + k); }); })(t, find);
        F.push(V.frame(drawTrie(root, function (n) { return path.indexOf(n) >= 0 ? 'hot' : under.indexOf(n) >= 0 ? 'ok' : ''; }), 'Walk "' + find + '" (orange), then collect every word in the subtree below (green), A to Z: ' + found.join(', ') + '.'));
      }
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['rebuild'] = {
    title: 'Rebuilding a tree from preorder and inorder',
    label: 'pre … in … (distinct values):',
    run: function (args) {
      var m = /^\s*pre\s+(.+?)\s+in\s+(.+)$/i.exec(String(args));
      if (!m) throw new Error('Write: pre 3 9 20 in 9 3 20');
      var pre = V.nums(m[1], 1, 12), ino = V.nums(m[2], 1, 12);
      if (pre.length !== ino.length || pre.slice().sort(function (a, b) { return a - b; }).join() !== ino.slice().sort(function (a, b) { return a - b; }).join()) throw new Error('Both lists must hold the same values.');
      if (new Set(pre).size !== pre.length) throw new Error('Values must be distinct.');
      var where = {}; ino.forEach(function (v, i) { where[v] = i; });
      var F = [], next = 0, root = null, done = new Set();
      var row = function (lo, hi, cur) {
        var s = '';
        pre.forEach(function (v, i) { s += V.rect(10 + i * 40, 4, 36, 28, i === next - 1 ? 'hot' : i < next - 1 ? 'mut' : '', 4) + V.text(28 + i * 40, 23, v); });
        ino.forEach(function (v, i) { s += V.rect(10 + i * 40, 50, 36, 28, v === cur ? 'hot' : i >= lo && i <= hi ? (i < where[cur] ? 'hi' : 'ok') : 'mut', 4) + V.text(28 + i * 40, 69, v); });
        return V.svg(Math.max(260, pre.length * 40 + 20), 84, V.text(10, 0, '', 'v-s') + s);
      };
      var stack = function (top, cur) {
        var t = V.tree(root, { cls: function (n) { return n.v === cur ? 'hot' : ''; } });
        var a = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(top), b = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(t);
        var w = Math.max(+a[1], +b[1]);
        return V.svg(w, +a[2] + +b[2] + 8, V.place(top, 0, 0) + V.place(t, 0, +a[2] + 8));
      };
      var go = function (lo, hi, attach) {
        if (lo > hi) return null;
        var v = pre[next++], n = { v: v, l: null, r: null }, k = where[v];
        attach(n);
        F.push(V.frame(stack(row(lo, hi, v), v), 'Next preorder value ' + v + ' is the root of inorder slice ' + lo + '..' + hi + '. In inorder it splits ' + (k - lo) + ' value' + (k - lo === 1 ? '' : 's') + ' to the left (blue) and ' + (hi - k) + ' to the right (green).'));
        go(lo, k - 1, function (c) { n.l = c; });
        go(k + 1, hi, function (c) { n.r = c; });
        return n;
      };
      go(0, ino.length - 1, function (n) { root = n; });
      F.push(V.frame(V.tree(root), 'Done: every preorder value used once, each placed by its inorder position.'));
      return F;
    },
  };
})();
