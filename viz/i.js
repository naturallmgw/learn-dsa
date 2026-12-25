// Animations for the Bits and maths line.
(function () {
  var V = window.JViz;
  V.kinds['popcount'] = {
    title: 'Counting 1 bits by clearing the lowest one',
    label: 'A whole number from 1 to 255:',
    run: function (args) {
      var x = V.nums(args)[0];
      if (!(Number.isInteger(x) && x >= 1 && x <= 255)) throw new Error('Give a whole number from 1 to 255.');
      var F = [], count = 0;
      var pic = function (v, low) {
        var bits = []; for (var b = 7; b >= 0; b--) bits.push((v >> b) & 1);
        return V.wrapArr(bits, { title: 'x = ' + v + ' (count so far: ' + count + ')', cls: function (i) { return 7 - i === low ? 'hot' : bits[i] ? 'hi' : 'mut'; } });
      };
      var v = x;
      F.push(V.frame(pic(v, -1), 'Start with x = ' + x + '. Each step does x = x AND (x − 1), which clears the lowest 1 bit.'));
      while (v) {
        var low = Math.log2(v & -v);
        F.push(V.frame(pic(v, low), 'The lowest 1 is the ' + (1 << low) + 's bit (orange). x − 1 turns it to 0 and the 0s below it to 1s; AND x clears them all.'));
        v = v & (v - 1); count++;
        F.push(V.frame(pic(v, -1), 'Now x = ' + v + ', and that is ' + count + ' bit' + (count === 1 ? '' : 's') + ' cleared.' + (v ? '' : ' x is 0, so ' + x + ' has ' + count + ' one bit' + (count === 1 ? '' : 's') + ': one step per 1, not per bit.')));
      }
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['euclid'] = {
    title: 'Euclid\'s algorithm for the greatest common divisor',
    label: 'Two whole numbers from 1 to 100000:',
    run: function (args) {
      var t = V.nums(args), a = t[0], b = t[1];
      if (!(Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b >= 1 && a <= 100000 && b <= 100000)) throw new Error('Give two whole numbers from 1 to 100000.');
      var F = [], hist = [];
      var pic = function (x, y) {
        var rows = hist.map(function (h) { return [h[0], h[1], h[2], h[3]]; });
        if (!rows.length) rows = [['', '', '', '']];
        return V.grid(rows.map(function (r) { return r.map(String); }), { cw: 96, ch: 34, colHead: ['a', 'b', 'a ÷ b', 'remainder'], cls: function (i, j) { return i === rows.length - 1 ? (j === 3 ? 'hot' : 'hi') : 'mut'; } });
      };
      F.push(V.frame(V.grid([[String(a), String(b), '', '']], { cw: 96, ch: 34, colHead: ['a', 'b', 'a ÷ b', 'remainder'] }), 'gcd(a, b) = gcd(b, a mod b): any number that divides a and b also divides the remainder.'));
      var x = a, y = b;
      while (y) {
        hist.push([x, y, Math.floor(x / y), x % y]);
        F.push(V.frame(pic(x, y), x + ' = ' + Math.floor(x / y) + ' × ' + y + ' + ' + (x % y) + '. Carry on with ' + y + ' and ' + (x % y) + '.'));
        var r = x % y; x = y; y = r;
      }
      F.push(V.frame(pic(x, y), 'The remainder is 0, so gcd(' + a + ', ' + b + ') = ' + x + ', found in ' + hist.length + ' division' + (hist.length === 1 ? '' : 's') + '. lcm = ' + a + ' × ' + b + ' ÷ ' + x + ' = ' + (a / x * b) + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['pascal'] = {
    title: "Building Pascal's triangle row by row",
    label: 'n and k (0 ≤ k ≤ n ≤ 10):',
    run: function (args) {
      var t = V.nums(args), n = t[0], k = t[1];
      if (!(Number.isInteger(n) && Number.isInteger(k) && n >= 0 && n <= 10 && k >= 0 && k <= n)) throw new Error('Give n from 0 to 10 and k from 0 to n.');
      var rows = [[1]], F = [];
      var pic = function (upto, hr, hk) {
        var W = Math.max(360, (upto + 1) * 52 + 40), s = '';
        for (var r = 0; r <= upto; r++) for (var j = 0; j <= r; j++) {
          var x = W / 2 + (j - r / 2) * 52, y = 10 + r * 40;
          var cls = r === hr && j === hk ? 'hot' : r === hr - 1 && (j === hk - 1 || j === hk) ? 'hi' : r === upto ? 'ok' : '';
          s += V.rect(x - 24, y, 48, 32, cls, 6) + V.text(x, y + 21, String(rows[r][j]), 'v-s');
        }
        return V.svg(W, 20 + (upto + 1) * 40, s);
      };
      F.push(V.frame(pic(0, -1, -1), 'Row 0 is a single 1: there is one way to choose nothing from nothing.'));
      for (var r = 1; r <= n; r++) {
        var row = [1];
        for (var j = 1; j < r; j++) row.push(rows[r - 1][j - 1] + rows[r - 1][j]);
        row.push(1); rows.push(row);
        F.push(V.frame(pic(r, r === n ? n : -1, r === n ? k : -1), 'Row ' + r + ': each inside number adds the two above it; the ends are 1.' + (r === n ? ' C(' + n + ', ' + k + ') = ' + rows[n][k] + (k > 0 && k < n ? ' = ' + rows[n - 1][k - 1] + ' + ' + rows[n - 1][k] + ' (blue)' : '') + ': the ways to choose ' + k + ' of ' + n + '.' : '')));
      }
      if (n === 0) F.push(V.frame(pic(0, 0, 0), 'C(0, 0) = 1.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['hull'] = {
    title: 'Convex hull by the monotone chain',
    label: 'Up to 16 points as x,y with coordinates 0 to 9:',
    run: function (args) {
      var raw = String(args).trim().split(/\s+/), pts = [];
      raw.forEach(function (t) {
        var m = t.match(/^(\d),(\d)$/);
        if (!m) throw new Error('Write points like 3,4 with coordinates from 0 to 9.');
        if (!pts.some(function (p) { return p[0] === +m[1] && p[1] === +m[2]; })) pts.push([+m[1], +m[2]]);
      });
      if (pts.length < 3 || pts.length > 16) throw new Error('Give 3 to 16 different points.');
      pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      var cross = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
      var X = function (p) { return 30 + p[0] * 40; }, Y = function (p) { return 390 - p[1] * 40; };
      var F = [];
      var pic = function (lower, upper, cur, popped) {
        var s = '';
        for (var g = 0; g <= 9; g++) { s += V.text(X([g, 0]), 414, String(g), 'v-s') + V.text(12, Y([0, g]) + 4, String(g), 'v-s'); }
        var path = function (ch, cls) { for (var i = 0; i + 1 < ch.length; i++) s += V.line(X(ch[i]), Y(ch[i]), X(ch[i + 1]), Y(ch[i + 1]), cls); };
        path(lower, 'hot'); path(upper, 'ok');
        if (popped) s += V.line(X(popped[0]), Y(popped[0]), X(popped[1]), Y(popped[1]), 'bad');
        pts.forEach(function (p) {
          var inCh = lower.concat(upper).some(function (q) { return q[0] === p[0] && q[1] === p[1]; });
          s += V.circle(X(p), Y(p), 8, cur && cur[0] === p[0] && cur[1] === p[1] ? 'hi' : inCh ? 'hot' : '');
        });
        return V.svg(420, 424, s);
      };
      var lower = [], upper = [];
      F.push(V.frame(pic(lower, upper, null, null), 'Sort the points by x (then y). The lower hull is built left to right, the upper hull right to left.'));
      var build = function (order, chain, name, other, isLower) {
        order.forEach(function (p) {
          while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 0) {
            var gone = chain.pop();
            F.push(V.frame(pic(isLower ? chain : other, isLower ? other : chain, p, [chain[chain.length - 1], gone]), 'Adding (' + p + ') would not turn left at (' + gone + '), so (' + gone + ') is dropped from the ' + name + ' hull.'));
          }
          chain.push(p);
          F.push(V.frame(pic(isLower ? chain : other, isLower ? other : chain, p, null), 'Add (' + p + ') to the ' + name + ' hull.'));
        });
      };
      build(pts, lower, 'lower', upper, true);
      build(pts.slice().reverse(), upper, 'upper', lower, false);
      var hull = lower.slice(0, -1).concat(upper.slice(0, -1)), a2 = 0;
      for (var i = 0; i < hull.length; i++) { var p = hull[i], q = hull[(i + 1) % hull.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
      F.push(V.frame(pic(lower, upper, null, null), 'Done: the hull has ' + hull.length + ' corners and area ' + (Math.abs(a2) / 2) + ' by the shoelace formula.'));
      return F;
    },
  };
})();
