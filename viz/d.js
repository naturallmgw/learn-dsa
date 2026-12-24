// Animations for the Searching and sorting line.
(function () {
  var V = window.JViz;

  V.kinds['lower-bound'] = {
    title: 'Lower bound step by step',
    label: 'Sorted numbers | target:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), x = +p[1], F = [];
      if (isNaN(x) || !a.length || a.length > 14) throw new Error('Use 1 to 14 sorted numbers, a bar, then a target.');
      for (var k = 1; k < a.length; k++) if (a[k] < a[k - 1]) throw new Error('The numbers must be sorted.');
      var lo = 0, hi = a.length, step = 0;
      var draw = function (mid) {
        var m = {}; if (lo < a.length) m[lo] = 'lo'; if (mid >= 0 && mid !== lo) m[mid] = 'mid';
        var body = V.array(a, { w: 46, h: 36, cls: function (i) { return i === mid ? 'hot' : i < lo || i >= hi ? 'dim mut' : 'hi'; }, marks: m });
        return V.svg(Math.max(340, 30 + a.length * 46), V.arrayH(a.length, { marks: m }) + 10, body + V.text(10 + a.length * 46 + 4, 50, hi === a.length ? '| hi = end' : '', 'v-s', 'start'));
      };
      F.push(V.frame(draw(-1), 'Looking for the first value ≥ ' + x + '. The answer is somewhere in [lo, hi) = [0, ' + a.length + '].'));
      while (lo < hi) {
        var mid = (lo + hi) >> 1; step++;
        var cap = 'Step ' + step + ': mid = ' + mid + ', a[mid] = ' + a[mid] + '. ';
        if (a[mid] < x) { cap += a[mid] + ' < ' + x + ', so it and everything left of it are too small: lo = ' + (mid + 1) + '.'; F.push(V.frame(draw(mid), cap)); lo = mid + 1; }
        else { cap += a[mid] + ' ≥ ' + x + ', so it could be the answer: hi = ' + mid + '.'; F.push(V.frame(draw(mid), cap)); hi = mid; }
      }
      var res = lo === a.length ? 'every value is smaller, so the answer is ' + lo + ' (the end): insert ' + x + ' there.' : 'lower bound is index ' + lo + ' (value ' + a[lo] + '). ' + (a[lo] === x ? x + ' is present.' : x + ' is not present; it would be inserted here.');
      F.push(V.frame(draw(-1), 'lo = hi after ' + step + ' steps: ' + res));
      return F;
    },
  };
  V.kinds['answer-search'] = {
    title: 'Binary search on the answer',
    label: 'Numbers | parts:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), k = +p[1], F = [];
      if (!(k >= 1) || k > a.length || a.length > 12 || a.some(function (x) { return x < 0; })) throw new Error('Use up to 12 non-negative numbers, a bar, then a number of parts between 1 and their count.');
      var greedy = function (L) { var parts = [[]], cur = 0; a.forEach(function (x) { if (cur + x > L) { parts.push([]); cur = 0; } parts[parts.length - 1].push(x); cur += x; }); return parts; };
      var lo = Math.max.apply(null, a), hi = a.reduce(function (s, x) { return s + x; }, 0), step = 0;
      var draw = function (parts, L) {
        var s = V.text(10, 20, 'answer is somewhere in [' + lo + ', ' + hi + ']', 'v-s', 'start'), x = 10;
        if (parts) parts.forEach(function (g, gi) {
          var sum = g.reduce(function (u, v) { return u + v; }, 0);
          g.forEach(function (v) { s += V.rect(x, 34, 40, 34, gi % 2 ? 'hi' : 'ok', 4) + V.text(x + 20, 56, v); x += 42; });
          s += V.text(x - 21 * g.length, 88, 'sum ' + sum, 'v-s'); x += 14;
        });
        else a.forEach(function (v) { s += V.rect(x, 34, 40, 34, '', 4) + V.text(x + 20, 56, v); x += 42; });
        return V.svg(Math.max(360, x + 10), 100, s);
      };
      F.push(V.frame(draw(null), 'The largest part sum is at least the biggest number (' + lo + ') and at most the total (' + hi + '). Guess in between and check.'));
      while (lo < hi) {
        var mid = Math.floor((lo + hi) / 2), parts = greedy(mid); step++;
        var ok = parts.length <= k;
        F.push(V.frame(draw(parts, mid), 'Guess ' + step + ': limit ' + mid + '. Greedy parts never pass it and need ' + parts.length + ' part' + (parts.length > 1 ? 's' : '') + '. ' + (ok ? 'That is at most ' + k + ', so ' + mid + ' works: try smaller.' : 'That is more than ' + k + ', so ' + mid + ' is too small.')));
        if (ok) hi = mid; else lo = mid + 1;
      }
      F.push(V.frame(draw(greedy(lo), lo), 'Range down to one value after ' + step + ' guesses: the smallest possible largest part is <b>' + lo + '</b>.'));
      return F;
    },
  };
  V.kinds['insertion-sort'] = {
    title: 'Insertion sort',
    label: 'Numbers (up to 10):',
    run: function (args) {
      var v = V.nums(args), F = [], shifts = 0;
      if (!v.length || v.length > 10) throw new Error('Use 1 to 10 numbers.');
      var a = v.map(function (x, i) { return { v: x, id: i }; });
      var dup = {}; v.forEach(function (x) { dup[x] = (dup[x] || 0) + 1; });
      var seen = {};
      a.forEach(function (o) { seen[o.v] = (seen[o.v] || 0) + 1; o.lab = dup[o.v] > 1 ? o.v + ['ᵃ', 'ᵇ', 'ᶜ', 'ᵈ'][seen[o.v] - 1] : '' + o.v; });
      var draw = function (sorted, cur) { return V.wrapArr(a.map(function (o) { return o.lab; }), { cls: function (i) { return i === cur ? 'hot' : i < sorted ? 'ok' : ''; } }); };
      F.push(V.frame(draw(1, -1), 'The first value on its own is a sorted part. Equal values are tagged ᵃ, ᵇ so you can watch their order.'));
      for (var i = 1; i < a.length; i++) {
        var x = a[i], j = i - 1, moved = [];
        while (j >= 0 && a[j].v > x.v) { a[j + 1] = a[j]; moved.push(a[j].lab); j--; shifts++; }
        a[j + 1] = x;
        F.push(V.frame(draw(i + 1, j + 1), 'Insert ' + x.lab + ': ' + (moved.length ? 'shift ' + moved.join(', ') + ' one place right, then drop it into slot ' + (j + 1) + '.' : 'nothing on its left is bigger, so it stays.') + ' Shifts so far: ' + shifts + '.'));
      }
      F.push(V.frame(draw(a.length, -1), 'Sorted with ' + shifts + ' shifts, which is exactly the number of out-of-order pairs in the input.'));
      return F;
    },
  };
  V.kinds['merge'] = {
    title: 'Merging two sorted runs',
    label: 'Left run | right run:',
    run: function (args) {
      var p = V.parts(args), L = V.nums(p[0] || ''), R = V.nums(p[1] || ''), F = [];
      if (!L.length || !R.length || L.length + R.length > 12) throw new Error('Use two sorted runs separated by a bar, 12 numbers at most.');
      [L, R].forEach(function (r) { for (var k = 1; k < r.length; k++) if (r[k] < r[k - 1]) throw new Error('Each run must be sorted.'); });
      var i = 0, j = 0, out = [], inv = 0, comps = 0;
      var draw = function (hl) {
        var s = V.text(10, 18, 'left', 'v-s', 'start') + V.text(10 + (L.length + 1) * 40, 18, 'right', 'v-s', 'start');
        L.forEach(function (v, k) { s += V.rect(10 + k * 40, 26, 36, 32, k < i ? 'dim mut' : k === i ? (hl === 'L' ? 'ok' : 'hi') : '', 4) + V.text(28 + k * 40, 47, v); });
        R.forEach(function (v, k) { var x = 10 + (L.length + 1 + k) * 40; s += V.rect(x, 26, 36, 32, k < j ? 'dim mut' : k === j ? (hl === 'R' ? 'hot' : 'hi') : '', 4) + V.text(x + 18, 47, v); });
        s += V.text(10, 86, 'output', 'v-s', 'start');
        out.forEach(function (v, k) { s += V.rect(10 + k * 40, 94, 36, 32, k === out.length - 1 && hl ? (hl === 'L' ? 'ok' : 'hot') : 'ok', 4) + V.text(28 + k * 40, 115, v); });
        s += V.text(10, 146, 'comparisons ' + comps + ', inversions counted ' + inv, 'v-s', 'start');
        return V.svg(Math.max(360, 20 + (L.length + R.length + 1) * 40), 156, s);
      };
      F.push(V.frame(draw(), 'Both runs are sorted. Compare their fronts, take the smaller, repeat.'));
      while (i < L.length && j < R.length) {
        comps++;
        if (L[i] <= R[j]) { out.push(L[i]); var a = L[i]; i++; F.push(V.frame(draw('L'), a + ' ≤ ' + R[j] + ': take ' + a + ' from the left.')); }
        else { var b = R[j], left = L.length - i; inv += left; out.push(b); j++; F.push(V.frame(draw('R'), b + ' < ' + L[i] + ': take ' + b + ' from the right. It jumps over the ' + left + ' left item' + (left > 1 ? 's' : '') + ' still waiting: ' + left + ' inversion' + (left > 1 ? 's' : '') + '.')); }
      }
      var rest = i < L.length ? L.slice(i) : R.slice(j);
      out = out.concat(rest); i = L.length; j = R.length;
      F.push(V.frame(draw(), 'One run is used up, so copy the rest (' + rest.join(', ') + ') with no more comparisons. Done: ' + comps + ' comparisons, ' + inv + ' inversions between the runs.'));
      return F;
    },
  };
  V.kinds['lomuto'] = {
    title: 'Lomuto partition',
    label: 'Numbers (up to 10; the last is the pivot):',
    run: function (args) {
      var a = V.nums(args), F = [], n = a.length;
      if (n < 2 || n > 10) throw new Error('Use 2 to 10 numbers.');
      var p = a[n - 1], i = 0;
      var draw = function (j, sw) {
        var m = {}; m[i] = 'i'; if (j >= 0 && j < n - 1) m[j] = (m[j] ? 'i, ' : '') + 'j';
        return V.wrapArr(a, { cls: function (k) { return k === n - 1 ? 'hot' : sw && sw.indexOf(k) >= 0 ? 'ok' : k < i ? 'ok' : j >= 0 && k < j ? 'hi' : ''; }, marks: m });
      };
      F.push(V.frame(draw(0), 'Pivot ' + p + ' (orange). Zone a[0..i) will hold items smaller than ' + p + '; it starts empty.'));
      for (var j = 0; j < n - 1; j++) {
        if (a[j] < p) {
          var t = a[i]; a[i] = a[j]; a[j] = t;
          var cap = a[i] + ' < ' + p + ': swap it into the zone at ' + i + (i !== j ? ' (with ' + a[j] + ')' : '') + ' and grow the zone.';
          i++;
          F.push(V.frame(draw(j + 1, [i - 1]), cap));
        } else F.push(V.frame(draw(j + 1), a[j] + ' ≥ ' + p + ': leave it; it belongs on the right.'));
      }
      var t2 = a[i]; a[i] = a[n - 1]; a[n - 1] = t2;
      F.push(V.frame(V.wrapArr(a, { cls: function (k) { return k < i ? 'ok' : k === i ? 'hot' : 'hi'; } }), 'Swap the pivot to index ' + i + ', just after the zone. It is now in its final place; sort each side the same way.'));
      return F;
    },
  };
  V.kinds['counting-sort'] = {
    title: 'Counting sort',
    label: 'Whole numbers from 0 to 9 (up to 12):',
    run: function (args) {
      var a = V.nums(args), F = [], n = a.length;
      if (!n || n > 12 || a.some(function (x) { return x < 0 || x > 9 || x % 1; })) throw new Error('Use 1 to 12 whole numbers from 0 to 9.');
      var k = Math.max.apply(null, a) + 1, subs = '₁₂₃₄₅₆₇₈₉', seen = {};
      var lab = a.map(function (x) { seen[x] = (seen[x] || 0) + 1; return x + subs[seen[x] - 1]; });
      var count = []; for (var v = 0; v < k; v++) count.push(0);
      var out = a.map(function () { return ''; });
      var draw = function (hi, row, extra) {
        var s = V.text(10, 18, 'input', 'v-s', 'start');
        lab.forEach(function (t, i) { s += V.rect(70 + i * 42, 4, 38, 28, i === hi ? 'hot' : '', 3) + V.text(89 + i * 42, 23, t, 'v-s'); });
        s += V.text(10, 60, row, 'v-s', 'start');
        extra.forEach(function (c, v) { s += V.rect(70 + v * 42, 46, 38, 28, 'hi', 3) + V.text(89 + v * 42, 65, v + ':' + c, 'v-s'); });
        s += V.text(10, 102, 'output', 'v-s', 'start');
        out.forEach(function (t, i) { s += V.rect(70 + i * 42, 88, 38, 28, t ? 'ok' : 'mut', 3) + V.text(89 + i * 42, 107, t, 'v-s'); });
        return V.svg(Math.max(380, 80 + Math.max(n, k) * 42), 126, s);
      };
      F.push(V.frame(draw(-1, 'counts', count.slice()), 'Keys go from 0 to ' + (k - 1) + '. First, count each key.'));
      a.forEach(function (x, i) { count[x]++; F.push(V.frame(draw(i, 'counts', count.slice()), 'Key ' + x + ': its count becomes ' + count[x] + '.')); });
      var pos = [], run = 0; count.forEach(function (c) { pos.push(run); run += c; });
      F.push(V.frame(draw(-1, 'starts', pos.slice()), 'A running total turns the counts into the first output slot for each key.'));
      a.forEach(function (x, i) { var slot = pos[x]++; out[slot] = lab[i]; F.push(V.frame(draw(i, 'next', pos.slice()), lab[i] + ' goes to slot ' + slot + '; the next ' + x + ' will go to ' + pos[x] + '.')); });
      F.push(V.frame(draw(-1, 'next', pos.slice()), 'Sorted with no comparisons at all. Equal keys kept their input order (see the subscripts): the sort is stable.'));
      return F;
    },
  };
  V.kinds['merge-intervals'] = {
    title: 'Merging intervals',
    label: 'Intervals like 1-3, 2-6 (whole numbers 0 to 30):',
    run: function (args) {
      var iv = String(args).split(',').map(function (t) { var m = t.trim().match(/^(\d+)\s*-\s*(\d+)$/); if (!m || +m[1] > +m[2] || +m[2] > 30) throw new Error('Write intervals like 1-3, 2-6 with whole numbers up to 30.'); return [+m[1], +m[2]]; });
      if (!iv.length || iv.length > 8) throw new Error('Use 1 to 8 intervals.');
      var F = [], u = 20, out = [];
      var draw = function (list, cur, merged) {
        var s = '';
        list.forEach(function (p, i) { s += V.rect(10 + p[0] * u, 10 + i * 20, Math.max(4, (p[1] - p[0]) * u), 14, i === cur ? 'hot' : i < cur ? 'dim mut' : 'hi', 3); });
        var y = 20 + list.length * 20;
        s += V.text(10, y + 12, 'merged:', 'v-s', 'start');
        merged.forEach(function (p, i) { s += V.rect(10 + p[0] * u, y + 18, Math.max(4, (p[1] - p[0]) * u), 14, i === merged.length - 1 ? 'ok' : 'hi', 3); });
        for (var t = 0; t <= 30; t += 5) s += V.text(10 + t * u, y + 50, t, 'v-s');
        return V.svg(640, y + 58, s);
      };
      F.push(V.frame(draw(iv, -1, []), 'The intervals as given.'));
      var sorted = iv.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      F.push(V.frame(draw(sorted, -1, []), 'Sorted by start. Now any interval that overlaps the current block must come right after it.'));
      sorted.forEach(function (p, i) {
        var last = out[out.length - 1], cap;
        if (last && p[0] <= last[1]) { var old = last[1]; last[1] = Math.max(last[1], p[1]); cap = p[0] + '-' + p[1] + ' starts at or before ' + old + ', where the block ends: extend the block to ' + last[0] + '-' + last[1] + '.'; }
        else { out.push([p[0], p[1]]); cap = p[0] + '-' + p[1] + (last ? ' starts after ' + last[1] + ': start a new block.' : ' opens the first block.'); }
        F.push(V.frame(draw(sorted, i, out.map(function (q) { return q.slice(); })), cap));
      });
      F.push(V.frame(draw(sorted, sorted.length, out), 'Done: ' + out.map(function (q) { return q[0] + '-' + q[1]; }).join(', ') + '. One sort, then one pass.'));
      return F;
    },
  };
})();
