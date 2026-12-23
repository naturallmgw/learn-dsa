// Animations for the Foundations line.
(function () {
  var V = window.JViz;

  V.kinds['dup-three-ways'] = {
    title: 'Pairs versus a set',
    label: 'Numbers to search for a repeat:',
    run: function (args) {
      var a = V.nums(args); if (a.length > 14) throw new Error('Keep it to 14 numbers or fewer so it fits.');
      var F = [], checks = 0, found = false;
      var draw = function (cls, marks, extra) { return V.svg(Math.max(320, 20 + a.length * 46), 150 + (extra ? 70 : 0), V.array(a, { cls: cls, marks: marks }) + (extra || '')); };
      F.push(V.frame(draw(), '<b>Method 1, every pair.</b> Compare item 0 with every later item, then item 1 with every later item, and so on.'));
      outer: for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) {
        checks++;
        var same = a[i] === a[j];
        F.push(V.frame(draw(function (k) { return k === i ? 'hi' : k === j ? (same ? 'hot' : 'hi') : k < i ? 'dim' : ''; }, (function () { var m = {}; m[i] = 'i'; m[j] = 'j'; return m; })()),
          'Check ' + checks + ': is a[' + i + '] = ' + a[i] + ' equal to a[' + j + '] = ' + a[j] + '? ' + (same ? '<b>Yes, a repeat.</b> The pair method needed ' + checks + ' checks.' : 'No.')));
        if (same) { found = true; break outer; }
      }
      if (!found) F.push(V.frame(draw(), 'No repeat. The pair method made all ' + checks + ' checks, n(n − 1)/2 for n = ' + a.length + '.'));
      var pairChecks = checks;
      var seen = []; checks = 0;
      F.push(V.frame(draw(), '<b>Method 2, a set of seen values.</b> Walk once, asking the set one question per item.'));
      for (i = 0; i < a.length; i++) {
        checks++;
        var hit = seen.indexOf(a[i]) >= 0;
        var setRow = V.place(V.svg(Math.max(320, 20 + seen.length * 46), 90, V.array(seen.length ? seen : [''], { title: 'set of seen values', y: 26, idx: false, cls: function (k, v) { return v === a[i] && hit ? 'hot' : 'ok'; } })), 0, 112);
        F.push(V.frame(draw(function (k) { return k === i ? (hit ? 'hot' : 'hi') : k < i ? 'dim' : ''; }, (function () { var m = {}; m[i] = 'x'; return m; })(), setRow),
          'Question ' + checks + ': is ' + a[i] + ' in the set? ' + (hit ? '<b>Yes, a repeat</b>, found with ' + checks + ' questions (the pair method used ' + pairChecks + ').' : 'No, so add it.')));
        if (hit) return F;
        seen.push(a[i]);
      }
      F.push(V.frame(draw(), 'No repeat. The set method asked ' + checks + ' questions, one per item; the pair method made ' + pairChecks + ' checks.'));
      return F;
    },
  };

  V.kinds['growth-doubling'] = {
    title: 'Doubling n',
    label: 'Starting n (1 to 64):',
    run: function (args) {
      var n0 = V.nums(args)[0]; if (!(n0 >= 1 && n0 <= 64)) throw new Error('Pick a starting n from 1 to 64.');
      var fns = [['1', function () { return 1; }], ['log n', function (n) { return Math.log2(n); }], ['n', function (n) { return n; }],
        ['n log n', function (n) { return n * Math.log2(n); }], ['n²', function (n) { return n * n; }], ['2ⁿ', function (n) { return Math.pow(2, n); }]];
      var fmt = function (x) { if (x >= 1e6) { var e = Math.floor(Math.log10(x)); return (x / Math.pow(10, e)).toFixed(1) + 'e' + e; } return x >= 100 ? Math.round(x).toString() : (Math.round(x * 10) / 10).toString(); };
      var F = [], ns = [];
      for (var k = 0; k < 6; k++) {
        ns.push(n0 * Math.pow(2, k));
        var rows = fns.map(function (f) { return ns.map(function (n) { return fmt(f[1](n)); }); });
        var svg = V.grid(rows, { cw: 74, ch: 34, colHead: ns.map(function (n) { return 'n = ' + n; }), rowHead: fns.map(function (f) { return f[0]; }), small: true,
          cls: function (i, j) { return j === ns.length - 1 ? (i >= 4 ? 'hot' : 'hi') : ''; } });
        var cap;
        if (k === 0) cap = 'Start at <b>n = ' + n0 + '</b>. Each row is how many steps that running time needs.';
        else {
          var a = ns[k - 1], b = ns[k];
          cap = 'Double to <b>n = ' + b + '</b>. log n grew by 1, n by ×2, n log n by ×' + (b * Math.log2(b) / (a * Math.log2(a) || 1)).toFixed(2) + ', n² by ×4, and 2ⁿ was multiplied by 2^' + a + '.';
        }
        F.push(V.frame(svg, cap));
      }
      return F;
    },
  };

  V.kinds['recursion-tree'] = {
    title: 'Recursion tree',
    label: 'n, a, b, k for T(n) = a·T(n/b) + nᵏ:',
    run: function (args) {
      var p = V.nums(args), n = p[0], a = p[1], b = p[2], k = p[3];
      if (p.length !== 4 || !(n >= 2 && n <= 4096 && a >= 1 && a <= 9 && b >= 2 && b <= 9 && k >= 0 && k <= 3)) throw new Error('Use four numbers: n (2 to 4096), a (1 to 9), b (2 to 9), k (0 to 3).');
      var levels = [], size = n, count = 1;
      while (true) { levels.push({ size: size, count: count, work: count * Math.pow(size, k) }); if (size < b) break; size = size / b; count *= a; if (levels.length > 12) break; }
      var c = Math.log(a) / Math.log(b), F = [], total = 0;
      var fmt = function (x) { return x >= 1e5 ? x.toExponential(2) : Math.round(x * 100) / 100 + ''; };
      for (var L = 0; L < levels.length; L++) {
        total += levels[L].work;
        var s = '', W = 560;
        for (var j = 0; j <= L; j++) {
          var lv = levels[j], shown = Math.min(lv.count, 16), y = 26 + j * 46;
          for (var i = 0; i < shown; i++) {
            var w = Math.min(60, (W - 20) / shown - 4), x = 10 + i * (w + 4);
            s += V.rect(x, y, w, 30, j === L ? 'hot' : 'hi', 4) + (w > 24 ? V.text(x + w / 2, y + 20, fmt(lv.size), 'v-s') : '');
          }
          if (lv.count > 16) s += V.text(W - 10, y + 20, '… ' + lv.count + ' calls', 'v-s', 'end');
          s += V.text(W + 20, y + 20, 'level ' + j + ': ' + fmt(lv.work), 'v-lab', 'start');
        }
        var cap = 'Level ' + L + ' has <b>' + levels[L].count + '</b> call' + (levels[L].count > 1 ? 's' : '') + ' of size ' + fmt(levels[L].size) + ', doing ' + fmt(levels[L].work) + ' work in total. Running total: ' + fmt(total) + '.';
        if (L === levels.length - 1) {
          var kind = Math.abs(k - c) < 1e-9 ? 'every level does the same work, so the total is nᵏ × (number of levels): Θ(nᵏ log n)' : k > c ? 'the levels shrink, so the root dominates: Θ(nᵏ)' : 'the levels grow, so the leaves dominate: Θ(n^' + c.toFixed(2) + ')';
          cap += ' Here log_b a = ' + c.toFixed(2) + ' and k = ' + k + ': ' + kind + '.';
        }
        F.push(V.frame(V.svg(W + 180, 40 + (L + 1) * 46, s), cap));
      }
      return F;
    },
  };

  V.kinds['dynamic-array'] = {
    title: 'Dynamic array',
    label: 'Items to append, then growth (2, 1.5 or +k):',
    run: function (args) {
      var p = String(args).trim().split(/\s+/), n = +p[0], g = p[1] || '2';
      var add = /^\+\d+$/.test(g) ? +g.slice(1) : 0, mul = add ? 0 : +g;
      if (!(n >= 1 && n <= 40) || !(add >= 1 || mul > 1) || mul > 4) throw new Error('Use a count from 1 to 40 and a growth like 2, 1.5 or +3.');
      var cap = 1, size = 0, total = 0, items = [], F = [];
      var draw = function (cls, note) {
        var cells = []; for (var i = 0; i < cap; i++) cells.push(i < items.length ? items[i] : '');
        return V.svg(Math.max(360, 20 + cap * 34), 96, V.array(cells, { w: 34, h: 34, cls: cls, idx: false }) + V.text(10, 86, note, 'v-s', 'start'));
      };
      F.push(V.frame(draw(function () { return 'mut'; }, 'capacity 1, size 0'), 'An empty dynamic array with room for one item.'));
      for (var i = 1; i <= n; i++) {
        var cost = 1, resized = false;
        if (size === cap) { var nc = add ? cap + add : Math.max(cap + 1, Math.floor(cap * mul)); cost += size; cap = nc; resized = true; }
        items.push(i); size++; total += cost;
        F.push(V.frame(draw(function (k) { return k === size - 1 ? 'hot' : k < size ? (resized ? 'ok' : 'hi') : 'mut'; }, 'capacity ' + cap + ', size ' + size),
          'Append ' + i + ': ' + (resized ? '<b>full, so allocate ' + cap + ' slots and copy ' + (size - 1) + ' items</b>, then write: cost ' + cost : 'room to spare, cost 1') + '. Total ' + total + ', average <b>' + (total / i).toFixed(2) + '</b> per append.'));
      }
      return F;
    },
  };

  V.kinds['call-stack'] = {
    title: 'The call stack',
    label: 'fact n, fib n or sum followed by numbers:',
    run: function (args) {
      var p = String(args).trim().split(/\s+/), kind = p[0], nums = p.slice(1).map(Number), ev = [];
      if (nums.some(isNaN)) throw new Error('Use numbers after the function name.');
      if (kind === 'fact') {
        var n = nums[0]; if (!(n >= 0 && n <= 8)) throw new Error('Use fact with n from 0 to 8.');
        (function f(k) { ev.push(['call', 'fact(' + k + ')']); var r = k === 0 ? 1 : k * f(k - 1); ev.push(['ret', 'fact(' + k + ')', r, k ? k + ' × ' + r / k : 'base case']); return r; })(n);
      } else if (kind === 'fib') {
        var m = nums[0]; if (!(m >= 0 && m <= 5)) throw new Error('Use fib with n from 0 to 5.');
        (function f(k) { ev.push(['call', 'fib(' + k + ')']); var r = k < 2 ? k : f(k - 1) + f(k - 2); ev.push(['ret', 'fib(' + k + ')', r, k < 2 ? 'base case' : 'fib(' + (k - 1) + ') + fib(' + (k - 2) + ')']); return r; })(m);
      } else if (kind === 'sum') {
        if (nums.length > 8) throw new Error('Use at most 8 numbers.');
        (function f(i) { var lab = 'sum([' + nums.slice(i).join(', ') + '])'; ev.push(['call', lab]); var r = i === nums.length ? 0 : nums[i] + f(i + 1); ev.push(['ret', lab, r, i === nums.length ? 'empty list' : nums[i] + ' + ' + (r - nums[i])]); return r; })(0);
      } else throw new Error('Start with fact, fib or sum.');
      var stack = [], F = [], calls = 0, maxd = 0;
      ev.forEach(function (e) {
        var top;
        if (e[0] === 'call') { stack.push({ lab: e[1], v: '' }); calls++; maxd = Math.max(maxd, stack.length); }
        else { top = stack.pop(); }
        var H = 40 + Math.max(stack.length, 1) * 38, s = '';
        stack.forEach(function (fr, i) {
          var y = H - 30 - i * 38, last = i === stack.length - 1;
          s += V.rect(10, y - 4, 260, 32, last && e[0] === 'call' ? 'hot' : 'hi', 5) + V.text(22, y + 17, fr.lab, 'v-t', 'start');
        });
        if (e[0] === 'ret') s += V.rect(290, H - 34 - stack.length * 38, 220, 32, 'ok', 5) + V.text(300, H - 13 - stack.length * 38, e[1] + ' → ' + e[2], 'v-t', 'start');
        var cap = e[0] === 'call' ? 'Call <b>' + e[1] + '</b>: a new frame goes on top. Depth ' + stack.length + '.' : '<b>' + e[1] + ' returns ' + e[2] + '</b> (' + e[3] + '). Its frame is popped; depth ' + stack.length + '.';
        if (e[0] === 'ret' && !stack.length) cap += ' Done: ' + calls + ' calls, deepest stack ' + maxd + ' frames.';
        F.push(V.frame(V.svg(530, H, s), cap));
      });
      return F;
    },
  };

  V.kinds['cache-walk'] = {
    title: 'A tiny LRU cache',
    label: 'seq N, stride S N, or random N (N reads, up to 64):',
    run: function (args) {
      var p = String(args).trim().split(/\s+/), mode = p[0], idx = [], i;
      var LINE = 4, CAP = 4, MEM = 64;
      if (mode === 'seq') { var n = +p[1]; for (i = 0; i < n; i++) idx.push(i % MEM); }
      else if (mode === 'stride') { var st = +p[1], n2 = +p[2]; for (i = 0; idx.length < n2; i++) idx.push((i * st + Math.floor(i * st / MEM)) % MEM); }
      else if (mode === 'random') { var n3 = +p[1], x = 7; for (i = 0; i < n3; i++) { x = (x * 1103515245 + 12345) % 2147483648; idx.push(Math.floor(x / 65536) % MEM); } }
      else throw new Error('Start with seq, stride or random.');
      if (!idx.length || idx.length > 64 || idx.some(isNaN)) throw new Error('Use between 1 and 64 reads.');
      var cache = [], F = [], hits = 0, misses = 0;
      var draw = function (cur, hit) {
        var s = V.text(10, 14, 'memory: 64 numbers in 16 lines of 4', 'v-lab', 'start');
        for (var k = 0; k < MEM; k++) {
          var line = Math.floor(k / LINE), inCache = cache.indexOf(line) >= 0;
          var x = 10 + k * 14 + line * 4, cls = k === cur ? (hit ? 'ok' : 'hot') : inCache ? 'hi' : 'mut';
          s += V.rect(x, 22, 12, 30, cls, 2);
        }
        s += V.text(10, 80, 'cache (most recent first):', 'v-lab', 'start');
        cache.forEach(function (l, j) { s += V.rect(200 + j * 90, 64, 84, 26, j === 0 ? (hit ? 'ok' : 'hot') : 'hi', 4) + V.text(242 + j * 90, 82, 'line ' + l, 'v-s'); });
        return V.svg(980, 100, s);
      };
      F.push(V.frame(draw(-1, false), 'The cache starts empty. It holds 4 lines of 4 numbers.'));
      idx.forEach(function (k, step) {
        var line = Math.floor(k / LINE), pos = cache.indexOf(line), hit = pos >= 0, ev = '';
        if (hit) { hits++; cache.splice(pos, 1); }
        else { misses++; if (cache.length === CAP) ev = ' Line ' + cache.pop() + ' was least recently used, so it is evicted.'; }
        cache.unshift(line);
        F.push(V.frame(draw(k, hit), 'Read ' + (step + 1) + ': number ' + k + ' is in line ' + line + '. ' + (hit ? '<b>Hit.</b>' : '<b>Miss</b>: fetch the whole line.' + ev) + ' Hits ' + hits + ', misses ' + misses + '.'));
      });
      return F;
    },
  };

  V.kinds['stress-test'] = {
    title: 'Stress test',
    label: 'Random seed (any whole number):',
    run: function (args) {
      var seed = V.nums(args)[0]; if (!(seed >= 0)) throw new Error('Use a whole number seed.');
      var st = Math.floor(seed) % 2147483647 || 1;
      var rnd = function (b) { st = (st * 48271) % 2147483647; return st % b; };
      var fast = function (a) { var best = 0, here = 0; a.forEach(function (x) { here = Math.max(0, here + x); best = Math.max(best, here); }); return best; };
      var slow = function (a) { var best = -Infinity; for (var i = 0; i < a.length; i++) { var s = 0; for (var j = i; j < a.length; j++) { s += a[j]; best = Math.max(best, s); } } return best; };
      var F = [];
      F.push(V.frame(V.svg(360, 60, V.text(10, 34, 'fast: best starts at 0   slow: try every run', 'v-s', 'start')), 'Both functions should return the largest sum of a non-empty run of consecutive numbers. The tester will try random lists.'));
      for (var t = 1; t <= 40; t++) {
        var n = 1 + rnd(5), a = [];
        for (var i = 0; i < n; i++) a.push(rnd(9) - 6);
        var f = fast(a), s = slow(a), ok = f === s;
        var svg = V.svg(Math.max(360, 20 + n * 46), 110, V.array(a, { cls: function () { return ok ? 'ok' : 'bad'; } }) + V.text(10, 100, 'fast ' + f + '   slow ' + s, ok ? 'v-s' : 'v-lab', 'start'));
        F.push(V.frame(svg, 'Test ' + t + ': ' + (ok ? 'both say ' + f + '. Agree.' : '<b>They disagree.</b> Every number is negative, so no run sums to 0, but the fast version never lets its total drop below 0. Found after ' + t + ' tests.')));
        if (!ok) return F;
      }
      F.push(V.frame(F[F.length - 1].svg, 'No disagreement in 40 tests with this seed. Try another.'));
      return F;
    },
  };
})();
