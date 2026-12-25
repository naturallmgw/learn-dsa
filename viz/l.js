// Animations for the Interview practice and projects line.
(function () {
  var V = window.JViz;
  V.kinds['window'] = {
    title: 'Sliding window: the longest stretch with no repeated letter',
    label: 'A word of up to 18 letters:',
    run: function (args) {
      var w = String(args).trim();
      if (!w || w.length > 18 || /\s/.test(w)) throw new Error('Give one word of 1 to 18 letters, with no spaces.');
      var last = {}, lo = 0, best = 0, bestLo = 0, F = [];
      var pic = function (hi) {
        var s = '';
        for (var j = 0; j < w.length; j++) {
          var cls = j >= lo && j <= hi ? 'hi' : (j >= bestLo && j < bestLo + best && hi >= w.length ? 'ok' : '');
          if (j === hi) cls = 'hot';
          s += V.rect(10 + j * 30, 10, 27, 30, cls, 4) + V.text(23 + j * 30, 30, w[j], 'v-s') + V.text(23 + j * 30, 56, String(j), 'v-s');
        }
        return V.svg(Math.max(320, 20 + w.length * 30), 66, s);
      };
      F.push(V.frame(pic(-1), 'The window [lo, hi] always holds distinct letters. Move hi right one letter at a time; when the new letter is already inside, move lo just past its last copy.'));
      for (var hi = 0; hi < w.length; hi++) {
        var c = w[hi], msg = 'Add "' + c + '" at ' + hi + '. ';
        if (last[c] !== undefined && last[c] >= lo) { msg += '"' + c + '" was already at ' + last[c] + ', so lo jumps to ' + (last[c] + 1) + '. '; lo = last[c] + 1; }
        last[c] = hi;
        if (hi - lo + 1 > best) { best = hi - lo + 1; bestLo = lo; msg += 'New best: ' + best + ' letters.'; }
        else msg += 'Window length ' + (hi - lo + 1) + ', best still ' + best + '.';
        F.push(V.frame(pic(hi), msg));
      }
      F.push(V.frame(pic(w.length), 'Longest stretch with no repeat: "' + w.substr(bestLo, best) + '". Each letter entered and left the window at most once, so this took O(n), not the O(n²) of checking every start.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['lru'] = {
    title: 'An LRU cache with room for 3',
    label: 'Keys to look up, in order (letters or numbers, up to 14):',
    run: function (args) {
      var keys = String(args).trim().split(/\s+/).filter(Boolean);
      if (!keys.length || keys.length > 14 || !keys.every(function (k) { return /^[A-Za-z0-9]{1,3}$/.test(k); })) throw new Error('Give 1 to 14 short keys separated by spaces.');
      var order = [], F = [], hits = 0, CAP = 3;
      var pic = function (hl, cls, gone) {
        var s = V.text(10, 18, 'most recent', 'v-s', 'start') + V.text(10 + CAP * 70, 18, 'least recent', 'v-s', 'end');
        for (var j = 0; j < CAP; j++) {
          var k = order[j];
          s += V.rect(10 + j * 70, 28, 60, 40, k === hl ? cls : (k ? 'hi' : ''), 6) + V.text(40 + j * 70, 54, k || '', 'v-t');
        }
        if (gone) s += V.text(10 + CAP * 70 + 20, 54, gone + ' dropped', 'v-s', 'start');
        return V.svg(400, 80, s);
      };
      F.push(V.frame(pic(null, ''), 'A hash map finds a key in O(1); a linked list keeps keys in order of use, so the least recently used one is at the end, ready to drop.'));
      keys.forEach(function (k) {
        var at = order.indexOf(k), gone = null, msg;
        if (at >= 0) { hits++; order.splice(at, 1); order.unshift(k); msg = k + ' is in the cache: a hit. Move it to the front.'; }
        else {
          order.unshift(k);
          if (order.length > CAP) gone = order.pop();
          msg = k + ' is not in the cache: a miss. Load it and put it at the front' + (gone ? '; the cache is full, so ' + gone + ', used least recently, is dropped.' : '.');
        }
        F.push(V.frame(pic(k, at >= 0 ? 'ok' : 'hot', gone), msg));
      });
      F.push(V.frame(pic(null, ''), hits + ' hit' + (hits === 1 ? '' : 's') + ' out of ' + keys.length + ' lookups. Every lookup and update was O(1).'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['ratelimit'] = {
    title: 'A rate limiter: 3 requests per 10 seconds',
    label: 'Request times in seconds, in order (up to 14):',
    run: function (args) {
      var ts = V.nums(args);
      if (!ts.length || ts.length > 14) throw new Error('Give 1 to 14 times.');
      for (var i = 1; i < ts.length; i++) if (ts[i] < ts[i - 1]) throw new Error('Give the times in order.');
      var LIMIT = 3, WIN = 10, q = [], done = [], F = [];
      var pic = function (cur, cls) {
        var s = V.text(10, 18, 'allowed in the last 10 seconds', 'v-s', 'start');
        for (var j = 0; j < LIMIT; j++) s += V.rect(10 + j * 56, 28, 48, 34, q[j] !== undefined ? 'hi' : '', 6) + V.text(34 + j * 56, 51, q[j] !== undefined ? String(q[j]) : '', 'v-t');
        done.forEach(function (d, k) { s += V.rect(10 + k * 38, 84, 32, 26, d[1] ? 'ok' : 'hot', 4) + V.text(26 + k * 38, 102, String(d[0]), 'v-s'); });
        s += V.text(10, 128, 'green allowed, red refused', 'v-s', 'start');
        return V.svg(560, 140, s);
      };
      F.push(V.frame(pic(), 'The queue holds the times of allowed requests from the last 10 seconds, oldest first.'));
      ts.forEach(function (t) {
        var dropped = [];
        while (q.length && q[0] <= t - WIN) dropped.push(q.shift());
        var ok = q.length < LIMIT;
        if (ok) q.push(t);
        done.push([t, ok]);
        var msg = 'Request at ' + t + '. ' + (dropped.length ? 'Times ' + dropped.join(', ') + ' are 10 or more seconds old, so they leave the front. ' : '') +
          (ok ? 'Fewer than 3 remain, so it is allowed and joins the back.' : 'Three requests already fall in the window, so it is refused.');
        F.push(V.frame(pic(), msg));
      });
      var n = done.filter(function (d) { return d[1]; }).length;
      F.push(V.frame(pic(), n + ' of ' + ts.length + ' allowed. Each time enters and leaves the queue once, so each request costs O(1) on average.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['kadane'] = {
    title: 'The best subarray (Kadane)',
    label: 'Numbers, positive or negative (2 to 12):',
    run: function (args) {
      var a = V.nums(args);
      if (a.length < 2 || a.length > 12) throw new Error('Give 2 to 12 numbers.');
      var F = [], cur = 0, start = 0, best = -Infinity, bs = 0, be = 0;
      var pic = function (i) {
        var s = '';
        a.forEach(function (x, j) {
          var cls = j >= bs && j <= be && best > -Infinity ? 'ok' : (j >= start && j <= i ? 'hi' : '');
          s += V.rect(10 + j * 46, 24, 40, 34, cls, 5) + V.text(30 + j * 46, 46, String(x), 'v-t');
        });
        s += V.text(10, 16, 'blue: the run ending here   green: the best so far', 'v-s', 'start');
        s += V.text(10, 84, 'run sum ' + cur + '    best ' + (best > -Infinity ? best : '-'), 'v-s', 'start');
        return V.svg(Math.max(420, 20 + a.length * 46), 96, s);
      };
      a.forEach(function (x, i) {
        var msg;
        if (cur > 0) { cur += x; msg = 'The run so far is positive, so extend it with ' + x + '.'; }
        else { cur = x; start = i; msg = 'The run so far adds nothing, so start a new run at ' + x + '.'; }
        if (cur > best) { best = cur; bs = start; be = i; msg += ' New best: ' + best + '.'; }
        F.push(V.frame(pic(i), msg));
      });
      F.push(V.frame(pic(a.length - 1), 'The best subarray adds up to ' + best + ', found in one pass.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['patience'] = {
    title: 'Longest increasing subsequence by patience sorting',
    label: 'Numbers (2 to 12):',
    run: function (args) {
      var a = V.nums(args);
      if (a.length < 2 || a.length > 12) throw new Error('Give 2 to 12 numbers.');
      var tails = [], F = [];
      var pic = function (hl, x) {
        var s = V.text(10, 16, 'tails[k] = smallest end of an increasing run of length k + 1', 'v-s', 'start');
        tails.forEach(function (t, k) { s += V.rect(10 + k * 52, 26, 44, 34, k === hl ? 'ok' : 'hi', 5) + V.text(32 + k * 52, 48, String(t), 'v-t') + V.text(32 + k * 52, 76, 'len ' + (k + 1), 'v-s'); });
        if (x !== undefined) s += V.text(10, 100, 'next number: ' + x, 'v-s', 'start');
        return V.svg(Math.max(460, 20 + tails.length * 52), 110, s);
      };
      F.push(V.frame(pic(-1), 'Keep the smallest possible last number for a run of each length. That list is always increasing, so binary search finds where each new number goes.'));
      a.forEach(function (x) {
        var lo = 0, hi = tails.length;
        while (lo < hi) { var m = (lo + hi) >> 1; if (tails[m] < x) lo = m + 1; else hi = m; }
        var msg;
        if (lo === tails.length) { tails.push(x); msg = x + ' is bigger than every tail, so it makes a run one longer: length ' + tails.length + '.'; }
        else { var old = tails[lo]; tails[lo] = x; msg = x + ' replaces ' + old + ' as the end of a run of length ' + (lo + 1) + ': same length, smaller end, more room to grow.'; }
        F.push(V.frame(pic(lo, x), msg));
      });
      F.push(V.frame(pic(-1), 'The longest increasing subsequence has length ' + tails.length + '. Each number cost one binary search: O(n log n).'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  var MAP = ['..........', '..........', '....#.....', '....#.....', '....#.....', '..........', '..........'];
  V.kinds['astar'] = {
    title: 'Dijkstra and A* on a city grid',
    label: 'Type astar or dijkstra:',
    run: function (args) {
      var mode = String(args).trim().toLowerCase();
      if (mode !== 'astar' && mode !== 'dijkstra') throw new Error('Type astar or dijkstra.');
      var R = MAP.length, C = MAP[0].length, S = [3, 1], T = [3, 8];
      var h = function (r, c) { return mode === 'astar' ? Math.abs(r - T[0]) + Math.abs(c - T[1]) : 0; };
      var dist = {}, done = {}, pq = [[h(S[0], S[1]), S[0], S[1]]], F = [], settled = 0, prev = {};
      dist[S] = 0;
      var pic = function (path) {
        var s = '';
        for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
          var k = r + ',' + c, cls = MAP[r][c] === '#' ? 'mut' : (path && path[k] ? 'hot' : (done[k] ? 'hi' : ''));
          if ((r === S[0] && c === S[1]) || (r === T[0] && c === T[1])) cls = 'ok';
          s += V.rect(10 + c * 34, 10 + r * 34, 30, 30, cls, 4);
          if (MAP[r][c] === '#') s += V.text(25 + c * 34, 31 + r * 34, '#', 'v-s');
        }
        return V.svg(360, 260, s);
      };
      F.push(V.frame(pic(), (mode === 'astar' ? 'A* orders cells by distance so far plus a straight-line guess of the distance left.' : 'Dijkstra orders cells by distance so far only, so it spreads out evenly in every direction.') + ' Start on the left, exit on the right, a wall between.'));
      while (pq.length) {
        pq.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
        var top = pq.shift(), r = top[1], c = top[2], k = r + ',' + c;
        if (done[k]) continue;
        done[k] = 1; settled++;
        if (r === T[0] && c === T[1]) break;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || MAP[nr][nc] === '#') return;
          var nk = nr + ',' + nc, nd = dist[k] + 1;
          if (dist[nk] === undefined || nd < dist[nk]) { dist[nk] = nd; prev[nk] = k; pq.push([nd + h(nr, nc), nr, nc]); }
        });
        if (settled % 4 === 0) F.push(V.frame(pic(), settled + ' cells settled so far.'));
      }
      var path = {}, cur = T[0] + ',' + T[1];
      while (cur) { path[cur] = 1; cur = prev[cur]; }
      F.push(V.frame(pic(path), 'Exit reached in ' + dist[T[0] + ',' + T[1]] + ' steps after settling ' + settled + ' cells. ' + (mode === 'astar' ? 'Now try dijkstra: same route, many more cells.' : 'Now try astar: same route, far fewer cells.')));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['topk'] = {
    title: 'Keeping the best 3 scores with a min-heap',
    label: 'Scores as they arrive (3 to 14 numbers):',
    run: function (args) {
      var a = V.nums(args), K = 3;
      if (a.length < 3 || a.length > 14) throw new Error('Give 3 to 14 numbers.');
      var heap = [], F = [];
      var up = function (i) { while (i && heap[(i - 1) >> 1] > heap[i]) { var p = (i - 1) >> 1, t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
      var down = function (i) { for (;;) { var c = 2 * i + 1; if (c >= heap.length) return; if (c + 1 < heap.length && heap[c + 1] < heap[c]) c++; if (heap[c] >= heap[i]) return; var t = heap[c]; heap[c] = heap[i]; heap[i] = t; i = c; } };
      var pic = function (x, cls) {
        var s = V.text(10, 16, 'heap (smallest of the kept scores at the root)', 'v-s', 'start');
        var pos = [[150, 46], [90, 106], [210, 106]];
        if (heap[1] !== undefined) s += V.line(150, 46, 90, 106);
        if (heap[2] !== undefined) s += V.line(150, 46, 210, 106);
        heap.forEach(function (v, i) { s += V.circle(pos[i][0], pos[i][1], 20, i === 0 ? 'ok' : 'hi') + V.text(pos[i][0], pos[i][1] + 5, String(v), 'v-t'); });
        if (x !== undefined) s += V.rect(300, 30, 60, 34, cls, 6) + V.text(330, 52, String(x), 'v-t') + V.text(330, 84, 'incoming', 'v-s');
        return V.svg(420, 140, s);
      };
      F.push(V.frame(pic(), 'Keep at most 3 scores. The root is the weakest of them, so a newcomer only has to beat the root.'));
      a.forEach(function (x) {
        var msg;
        if (heap.length < K) { heap.push(x); up(heap.length - 1); msg = x + ' joins: fewer than 3 kept so far.'; F.push(V.frame(pic(x, 'ok'), msg)); return; }
        if (x > heap[0]) { var old = heap[0]; heap[0] = x; down(0); msg = x + ' beats the weakest kept score, ' + old + ', which is dropped; the heap reorders in O(log k).'; F.push(V.frame(pic(x, 'ok'), msg)); }
        else F.push(V.frame(pic(x, 'hot'), x + ' is no better than the weakest kept score, ' + heap[0] + ', so it is ignored in O(1).'));
      });
      var best = heap.slice().sort(function (p, q) { return q - p; });
      F.push(V.frame(pic(), 'The best 3 are ' + best.join(', ') + '. Each score cost at most O(log k), and only k scores were ever stored.'));
      return F;
    },
  };
})();
