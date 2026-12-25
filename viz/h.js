// Animations for the Dynamic programming line.
(function () {
  var V = window.JViz;
  V.kinds['stairs'] = {
    title: 'Filling a DP table: ways to climb stairs',
    label: 'Number of stairs (1 to 12), then the allowed step sizes:',
    run: function (args) {
      var t = String(args).trim().split(/\s+/).map(Number);
      var n = t[0], steps = t.slice(1);
      if (!(Number.isInteger(n) && n >= 1 && n <= 12)) throw new Error('Start with a number of stairs from 1 to 12.');
      if (!steps.length || steps.some(function (x) { return !Number.isInteger(x) || x < 1 || x > 12; })) throw new Error('Then give step sizes from 1 to 12, like 1 2.');
      var f = [1], F = [];
      var pic = function (i, from) {
        var vals = []; for (var k = 0; k <= n; k++) vals.push(k < f.length ? f[k] : '');
        var s = V.array(vals, { title: 'ways[k] = number of ways to reach stair k', cls: function (k) { return k === i ? 'hot' : from && from.indexOf(k) >= 0 ? 'hi' : k < f.length ? 'ok' : ''; } });
        return V.svg(Math.max(340, 20 + (n + 1) * 46), V.arrayH(n + 1), s);
      };
      F.push(V.frame(pic(0, null), 'ways[0] = 1: standing at the bottom is one way to "reach" stair 0. Allowed steps: ' + steps.join(', ') + '.'));
      for (var i = 1; i <= n; i++) {
        var from = steps.filter(function (s) { return s <= i; }).map(function (s) { return i - s; });
        var v = from.reduce(function (a, k) { return a + f[k]; }, 0);
        f.push(v);
        F.push(V.frame(pic(i, from), from.length ? 'Stair ' + i + ': the last step came from stair ' + from.join(' or ') + ', so ways[' + i + '] = ' + from.map(function (k) { return f[k]; }).join(' + ') + ' = ' + v + '.' : 'Stair ' + i + ': no allowed step lands here, so ways[' + i + '] = 0.'));
      }
      F.push(V.frame(pic(-1, null), 'There are ' + f[n] + ' ways to climb ' + n + ' stairs. Each entry was computed once, from entries already in the table.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['coin-change'] = {
    title: 'Fewest coins, one amount at a time',
    label: 'Amount (1 to 14), then the coin values:',
    run: function (args) {
      var t = String(args).trim().split(/\s+/).map(Number), amt = t[0], coins = t.slice(1);
      if (!(Number.isInteger(amt) && amt >= 1 && amt <= 14)) throw new Error('Start with an amount from 1 to 14.');
      if (!coins.length || coins.some(function (c) { return !Number.isInteger(c) || c < 1 || c > 50; })) throw new Error('Then give coin values from 1 to 50.');
      var best = [0], F = [];
      var show = function (v) { return v === undefined ? '' : v === Infinity ? '∞' : v; };
      var pic = function (i, from) {
        var vals = []; for (var k = 0; k <= amt; k++) vals.push(show(best[k]));
        var s = V.array(vals, { title: 'fewest[k] = fewest coins that make k', cls: function (k) { return k === i ? 'hot' : from && from.indexOf(k) >= 0 ? 'hi' : k < best.length ? (best[k] === Infinity ? 'bad' : 'ok') : ''; } });
        return V.svg(Math.max(340, 20 + (amt + 1) * 46), V.arrayH(amt + 1), s);
      };
      F.push(V.frame(pic(0, null), 'fewest[0] = 0: no coins make 0. Coins: ' + coins.join(', ') + '.'));
      for (var i = 1; i <= amt; i++) {
        var from = coins.filter(function (c) { return c <= i; }).map(function (c) { return i - c; });
        var v = Infinity, used = null;
        from.forEach(function (k) { if (best[k] + 1 < v) { v = best[k] + 1; used = i - k; } });
        best.push(v);
        F.push(V.frame(pic(i, from), from.length ? 'Amount ' + i + ': try each coin as the last one, from amounts ' + from.join(', ') + '. ' + (v === Infinity ? 'None of them can be made, so ' + i + ' cannot either.' : 'Best: a ' + used + ' coin after making ' + (i - used) + ', so ' + v + ' coin' + (v === 1 ? '' : 's') + '.') : 'Amount ' + i + ': every coin is too big, so it cannot be made (∞).'));
      }
      F.push(V.frame(pic(-1, null), best[amt] === Infinity ? 'The amount ' + amt + ' cannot be made with these coins.' : 'The fewest coins for ' + amt + ' is ' + best[amt] + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['grid-paths'] = {
    title: 'Counting paths through a grid',
    label: 'Rows and columns (2 to 6), then any blocked cells as row,col:',
    run: function (args) {
      var t = String(args).trim().split(/\s+/), R = +t[0], C = +t[1];
      if (!(R >= 2 && R <= 6 && C >= 2 && C <= 6 && Number.isInteger(R) && Number.isInteger(C))) throw new Error('Start with rows and columns from 2 to 6.');
      var blk = {};
      t.slice(2).forEach(function (p) {
        var m = p.match(/^(\d+),(\d+)$/);
        if (!m || +m[1] >= R || +m[2] >= C) throw new Error('Blocked cells look like 1,2 (row,col), counted from 0.');
        blk[+m[1] * C + +m[2]] = 1;
      });
      var w = [], F = [];
      for (var i = 0; i < R; i++) { w.push([]); for (var j = 0; j < C; j++) w[i].push(undefined); }
      var pic = function (ci, cj) {
        var rows = w.map(function (r, i) { return r.map(function (v, j) { return blk[i * C + j] ? '#' : v === undefined ? '' : v; }); });
        return V.grid(rows, { cw: 52, ch: 44, cls: function (i, j) { return blk[i * C + j] ? 'bad' : i === ci && j === cj ? 'hot' : (i === ci - 1 && j === cj) || (i === ci && j === cj - 1) ? 'hi' : w[i][j] !== undefined ? 'ok' : ''; } });
      };
      for (i = 0; i < R; i++) for (j = 0; j < C; j++) {
        var cap;
        if (blk[i * C + j]) { w[i][j] = 0; cap = 'Cell ' + i + ',' + j + ' is blocked: no path goes through it, so it counts 0.'; }
        else if (i === 0 && j === 0) { w[i][j] = 1; cap = 'The start: one way to be here (do nothing).'; }
        else {
          var up = i ? w[i - 1][j] : 0, left = j ? w[i][j - 1] : 0;
          w[i][j] = up + left;
          cap = 'Cell ' + i + ',' + j + ': you arrive from above (' + up + ') or from the left (' + left + '), so ' + w[i][j] + ' way' + (w[i][j] === 1 ? '' : 's') + '.';
        }
        F.push(V.frame(pic(i, j), cap));
      }
      F.push(V.frame(pic(-9, -9), 'There ' + (w[R - 1][C - 1] === 1 ? 'is 1 path' : 'are ' + w[R - 1][C - 1] + ' paths') + ' from the top-left to the bottom-right corner.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['subset-sum'] = {
    title: 'Which sums can a subset make?',
    label: 'Target (1 to 15), then the numbers:',
    run: function (args) {
      var t = V.nums(args), T = t[0], xs = t.slice(1);
      if (!(Number.isInteger(T) && T >= 1 && T <= 15)) throw new Error('Start with a target from 1 to 15.');
      if (!xs.length || xs.length > 8 || xs.some(function (x) { return !Number.isInteger(x) || x < 1 || x > 15; })) throw new Error('Then give up to 8 numbers from 1 to 15.');
      var can = [true], F = [];
      for (var s = 1; s <= T; s++) can.push(false);
      var pic = function (fresh, from) {
        var vals = can.map(function (c) { return c ? '✓' : ''; });
        var a = V.array(vals, { title: 'can[s]: some subset adds up to s', idx: true, cls: function (k) { return fresh && fresh.indexOf(k) >= 0 ? 'hot' : from && from.indexOf(k) >= 0 ? 'hi' : can[k] ? 'ok' : ''; } });
        return V.svg(Math.max(340, 20 + (T + 1) * 46), V.arrayH(T + 1), a);
      };
      F.push(V.frame(pic(null, null), 'With no numbers yet, only the empty subset exists, so only 0 can be made.'));
      xs.forEach(function (x) {
        var fresh = [], from = [];
        for (var s = T; s >= x; s--) if (!can[s] && can[s - x]) { can[s] = true; fresh.push(s); from.push(s - x); }
        F.push(V.frame(pic(fresh, from), 'Add ' + x + ', going from s = ' + T + ' down to ' + x + ': ' + (fresh.length ? 'every sum s − ' + x + ' already possible (blue) makes s possible too (orange): ' + fresh.slice().reverse().join(', ') + '.' : 'no new sums.') + ' Going downwards means each number is used at most once.'));
      });
      F.push(V.frame(pic(null, null), can[T] ? 'Yes: some of the numbers add up to exactly ' + T + '.' : 'No subset of these numbers adds up to ' + T + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['edit-distance'] = {
    title: 'Edit distance, cell by cell',
    label: 'Two short words, separated by |:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2 || !p[0] || !p[1] || p[0].length > 7 || p[1].length > 7) throw new Error('Give two words of 1 to 7 letters, like kitten | sitting.');
      var a = p[0], b = p[1], n = a.length, m = b.length, D = [], F = [];
      for (var i = 0; i <= n; i++) { D.push([]); for (var j = 0; j <= m; j++) D[i].push(i === 0 ? j : j === 0 ? i : undefined); }
      var pic = function (ci, cj, look) {
        return V.grid(D.map(function (r) { return r.map(function (v) { return v === undefined ? '' : v; }); }), { cw: 42, ch: 36, colHead: [''].concat(b.split('')), rowHead: [''].concat(a.split('')), cls: function (i, j) { return i === ci && j === cj ? 'hot' : look && look.some(function (q) { return q[0] === i && q[1] === j; }) ? 'hi' : i === 0 || j === 0 ? 'mut' : D[i][j] !== undefined ? 'ok' : ''; } });
      };
      F.push(V.frame(pic(-1, -1), 'Row 0 and column 0: turning a prefix into the empty word (or back) takes one edit per letter.'));
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
        var cap;
        if (a[i - 1] === b[j - 1]) { D[i][j] = D[i - 1][j - 1]; cap = a[i - 1] + ' = ' + b[j - 1] + ': no edit needed, copy the diagonal (' + D[i][j] + ').'; F.push(V.frame(pic(i, j, [[i - 1, j - 1]]), cap)); }
        else {
          var r = D[i - 1][j - 1], d = D[i - 1][j], ins = D[i][j - 1], mn = Math.min(r, d, ins);
          D[i][j] = 1 + mn;
          var how = mn === r ? 'replace ' + a[i - 1] + ' with ' + b[j - 1] : mn === d ? 'delete ' + a[i - 1] : 'insert ' + b[j - 1];
          F.push(V.frame(pic(i, j, [[i - 1, j - 1], [i - 1, j], [i, j - 1]]), a[i - 1] + ' ≠ ' + b[j - 1] + ': 1 + min(replace ' + r + ', delete ' + d + ', insert ' + ins + ') = ' + D[i][j] + ', best is to ' + how + '.'));
        }
      }
      F.push(V.frame(pic(n, m, null), 'Turning ' + a + ' into ' + b + ' takes ' + D[n][m] + ' edit' + (D[n][m] === 1 ? '' : 's') + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['matrix-chain'] = {
    title: 'Matrix chain order, range by range',
    label: 'Matrix sizes as a list of dimensions (3 to 7 numbers):',
    run: function (args) {
      var d = V.nums(args);
      if (d.length < 3 || d.length > 7 || d.some(function (x) { return !Number.isInteger(x) || x < 1 || x > 99; })) throw new Error('Give 3 to 7 whole numbers from 1 to 99: matrix i is d[i-1] × d[i].');
      var n = d.length - 1, C = [], S = [], F = [];
      for (var i = 0; i < n; i++) { C.push([]); S.push([]); for (var j = 0; j < n; j++) { C[i].push(j === i ? 0 : undefined); S[i].push(-1); } }
      var hd = []; for (i = 0; i < n; i++) hd.push('A' + (i + 1));
      var pic = function (ci, cj, look) {
        var rows = C.map(function (r, i) { return r.map(function (v, j) { return j < i ? null : v === undefined ? '' : v; }); });
        return V.grid(rows, { cw: 64, ch: 34, small: true, colHead: hd, rowHead: hd, cls: function (i, j) { return j < i ? 'mut dim' : i === ci && j === cj ? 'hot' : look && look.some(function (q) { return q[0] === i && q[1] === j; }) ? 'hi' : j === i ? 'mut' : C[i][j] !== undefined ? 'ok' : ''; } });
      };
      var name = function (i, j) { return i === j ? 'A' + (i + 1) : '(' + name(i, S[i][j]) + ' ' + name(S[i][j] + 1, j) + ')'; };
      F.push(V.frame(pic(-1, -1), 'A single matrix costs nothing. Sizes: ' + hd.map(function (h, i) { return h + ' ' + d[i] + '×' + d[i + 1]; }).join(', ') + '.'));
      for (var L = 2; L <= n; L++) for (i = 0; i + L - 1 < n; i++) {
        j = i + L - 1;
        var best = Infinity, bk = -1, tries = [];
        for (var k = i; k < j; k++) {
          var c = C[i][k] + C[k + 1][j] + d[i] * d[k + 1] * d[j + 1];
          tries.push('split after A' + (k + 1) + ': ' + c);
          if (c < best) { best = c; bk = k; }
        }
        C[i][j] = best; S[i][j] = bk;
        F.push(V.frame(pic(i, j, [[i, bk], [bk + 1, j]]), 'A' + (i + 1) + '…A' + (j + 1) + ': ' + tries.join(', ') + '. Best: ' + best + ' (blue parts).'));
      }
      F.push(V.frame(pic(0, n - 1, null), 'Cheapest order: ' + name(0, n - 1) + ', ' + C[0][n - 1] + ' multiplications.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['submasks'] = {
    title: 'Every subset of a set, with one line of bit tricks',
    label: 'A set as a binary mask (up to 6 bits):',
    run: function (args) {
      var t = String(args).trim();
      if (!/^[01]{1,6}$/.test(t)) throw new Error('Type up to 6 binary digits, like 1101.');
      var w = t.length, m = parseInt(t, 2), F = [], seen = [];
      var bits = function (x) { var s = x.toString(2); while (s.length < w) s = '0' + s; return s; };
      var pic = function (s) {
        var a = V.array(bits(m).split(''), { title: 'the set m = ' + bits(m), cls: function (i) { return bits(m)[i] === '1' ? 'hi' : 'mut'; } });
        var b = V.array(bits(s).split(''), { title: 'current subset s = ' + bits(s), y: 110, cls: function (i) { return bits(s)[i] === '1' ? 'hot' : 'mut'; } });
        var list = seen.map(bits).join('  ');
        return V.svg(Math.max(420, 40 + w * 46), 250, a + b + V.text(10, 230, 'so far: ' + list, 'v-s', 'start'));
      };
      var s = m;
      for (;;) {
        seen.push(s);
        F.push(V.frame(pic(s), s === m ? 'Start with s = m itself, the whole set.' : s === 0 ? 's = 0, the empty set: the last subset. That makes ' + seen.length + ' subsets, 2 to the power of the number of 1s.' : 's = (s − 1) AND m: subtracting 1 flips the lowest 1 and the 0s below it, and AND m keeps only bits of the set. Next subset: ' + bits(s) + '.'));
        if (s === 0) break;
        s = (s - 1) & m;
      }
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['tree-robber'] = {
    title: 'House robber on a tree, from the leaves up',
    label: 'Node values, level by level (a heap-shaped tree of 2 to 15 nodes):',
    run: function (args) {
      var v = V.nums(args), n = v.length;
      if (n < 2 || n > 15 || v.some(function (x) { return !Number.isInteger(x) || x < 0 || x > 99; })) throw new Error('Give 2 to 15 whole numbers from 0 to 99.');
      var take = [], skip = [], done = [], F = [];
      var pic = function (cur, chosen) {
        var t = V.heapTree(v, { cls: function (i) { return chosen ? (chosen[i] ? 'hot' : '') : i === cur ? 'hot' : done[i] ? 'ok' : ''; } });
        var sz = V.size(t), lab = '';
        for (var i = 0; i < n; i++) if (done[i]) {
          var d = Math.floor(Math.log2(i + 1)), k = i + 1 - Math.pow(2, d), slots = Math.pow(2, d);
          lab += V.text(sz[0] * (k + 0.5) / slots, 30 + d * 64 + 36, take[i] + '/' + skip[i], 'v-s');
        }
        return V.svg(sz[0], sz[1] + 20, V.place(t, 0, 0) + lab);
      };
      for (var i = n - 1; i >= 0; i--) {
        take[i] = v[i]; skip[i] = 0;
        var kids = [2 * i + 1, 2 * i + 2].filter(function (c) { return c < n; });
        kids.forEach(function (c) { take[i] += skip[c]; skip[i] += Math.max(take[c], skip[c]); });
        done[i] = true;
        F.push(V.frame(pic(i), 'Node ' + v[i] + (kids.length ? ': take it = ' + v[i] + ' + its children skipped (' + kids.map(function (c) { return skip[c]; }).join(' + ') + ') = ' + take[i] + '; skip it = each child\'s better option (' + kids.map(function (c) { return Math.max(take[c], skip[c]); }).join(' + ') + ') = ' + skip[i] + '.' : ' is a leaf: take it = ' + v[i] + ', skip it = 0.')));
      }
      var ch = [];
      for (i = 0; i < n; i++) ch[i] = (i === 0 || !ch[(i - 1) >> 1]) && take[i] >= skip[i];
      F.push(V.frame(pic(-1, ch), 'Best total: max(' + take[0] + ', ' + skip[0] + ') = ' + Math.max(take[0], skip[0]) + '. Orange: the nodes taken, no two joined by an edge.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['dice-sums'] = {
    title: 'Ways to roll each total, one die at a time',
    label: 'Number of dice (1 to 5), then the target total:',
    run: function (args) {
      var t = V.nums(args), n = t[0], target = t[1];
      if (!(Number.isInteger(n) && n >= 1 && n <= 5)) throw new Error('Start with 1 to 5 dice.');
      if (!(Number.isInteger(target))) throw new Error('Then give a target total.');
      var ways = [1], F = [];
      var pic = function (k) {
        var shown = ways.slice(k), b = V.bars(shown, { w: Math.max(18, Math.min(34, Math.floor(620 / Math.max(1, shown.length)))), h: 130, cls: function (i) { return i + k === target ? 'hot' : 'hi'; } });
        var sz = V.size(b), lab = '';
        return V.svg(Math.max(320, sz[0]), sz[1] + 22, V.place(b, 0, 0) + V.text(10, sz[1] + 16, 'totals ' + k + ' to ' + (ways.length - 1) + ' (bar = number of ways)', 'v-s', 'start') + lab);
      };
      for (var k = 1; k <= n; k++) {
        var next = [];
        for (var s = 0; s < ways.length + 6; s++) next.push(0);
        ways.forEach(function (w, s) { for (var f = 1; f <= 6; f++) next[s + f] += w; });
        ways = next;
        var tot = Math.pow(6, k), hit = target < ways.length && target >= 0 ? ways[target] : 0;
        F.push(V.frame(pic(k), k + ' ' + (k === 1 ? 'die' : 'dice') + ': ways[s] = the sum of ways[s − 1] … ways[s − 6] from one die fewer. ' + (k === n ? 'Total ' + target + ' can be rolled ' + hit + ' way' + (hit === 1 ? '' : 's') + ' out of ' + tot + ', a probability of ' + (hit / tot).toFixed(4) + '.' : '')));
      }
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['window-min'] = {
    title: 'Sliding-window minimum with a deque',
    label: 'Window size k, then up to 12 numbers:',
    run: function (args) {
      var t = V.nums(args), k = t[0], a = t.slice(1);
      if (!(Number.isInteger(k) && k >= 1 && k <= 6)) throw new Error('Start with a window size from 1 to 6.');
      if (!a.length || a.length > 12) throw new Error('Then give 1 to 12 numbers.');
      var dq = [], F = [];
      var pic = function (i) {
        var arr = V.array(a, { title: 'values (window of ' + k + ' ending at the orange cell)', idx: true, cls: function (j) { return j === i ? 'hot' : dq.indexOf(j) >= 0 ? 'ok' : j > i - k && j <= i ? 'hi' : 'mut'; } });
        var q = V.array(dq.length ? dq.map(function (j) { return a[j]; }) : [''], { title: 'deque (front on the left): values kept, always rising', y: 120, cls: function (j) { return dq.length && j === 0 ? 'ok' : ''; } });
        return V.svg(Math.max(360, 20 + a.length * 46), 240, arr + q);
      };
      a.forEach(function (x, i) {
        var popped = [];
        while (dq.length && a[dq[dq.length - 1]] >= x) popped.push(a[dq.pop()]);
        dq.push(i);
        var dropped = null;
        if (dq[0] <= i - k) dropped = a[dq.shift()];
        F.push(V.frame(pic(i), 'Add ' + x + (popped.length ? ': drop ' + popped.join(', ') + ' from the back (never the minimum again while ' + x + ' is around)' : '') + (dropped !== null ? '; drop ' + dropped + ' from the front (it left the window)' : '') + '. ' + (i >= k - 1 ? 'Minimum of this window: ' + a[dq[0]] + '.' : 'The window is not full yet.')));
      });
      return F;
    },
  };
})();
