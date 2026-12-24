// Animations for the Linear structures line.
(function () {
  var V = window.JViz;

  V.kinds['array-insert'] = {
    title: 'Shifting items',
    label: 'Numbers | insert I X, delete I or swapremove I:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), op = (p[1] || '').split(/\s+/), F = [];
      if (a.length > 12) throw new Error('Use at most 12 numbers.');
      var draw = function (arr, cls, marks) { return V.wrapArr(arr, { cls: cls, marks: marks }); };
      var i = +op[1], moves = 0;
      if (op[0] === 'insert') {
        var x = +op[2]; if (!(i >= 0 && i <= a.length) || isNaN(x)) throw new Error('insert needs an index from 0 to ' + a.length + ' and a value.');
        a.push('');
        F.push(V.frame(draw(a, function (k) { return k === a.length - 1 ? 'mut' : ''; }), 'Insert ' + x + ' at index ' + i + '. First make room: the array gains one empty slot at the end.'));
        for (var k = a.length - 1; k > i; k--) {
          a[k] = a[k - 1]; a[k - 1] = ''; moves++;
          F.push(V.frame(draw(a, function (q) { return q === k ? 'hot' : q === k - 1 ? 'mut' : ''; }), 'Move a[' + (k - 1) + '] to a[' + k + ']. Moves so far: ' + moves + '.'));
        }
        a[i] = x;
        F.push(V.frame(draw(a, function (q) { return q === i ? 'ok' : ''; }), 'Write ' + x + ' into the gap at index ' + i + '. Done with <b>' + moves + ' moves</b>.'));
      } else if (op[0] === 'delete' || op[0] === 'swapremove') {
        if (!(i >= 0 && i < a.length)) throw new Error('The index must be from 0 to ' + (a.length - 1) + '.');
        F.push(V.frame(draw(a, function (q) { return q === i ? 'bad' : ''; }), (op[0] === 'delete' ? 'Delete' : 'Swap-remove') + ' index ' + i + ' (value ' + a[i] + ').'));
        if (op[0] === 'swapremove') {
          a[i] = a[a.length - 1]; a.pop();
          F.push(V.frame(draw(a, function (q) { return q === i ? 'ok' : ''; }), 'Copy the last item into the hole and shrink by one: <b>1 move</b>, but the order changed.'));
        } else {
          for (var j = i; j < a.length - 1; j++) {
            a[j] = a[j + 1]; a[j + 1] = ''; moves++;
            F.push(V.frame(draw(a, function (q) { return q === j ? 'hot' : q === j + 1 ? 'mut' : ''; }), 'Move a[' + (j + 1) + '] to a[' + j + ']. Moves so far: ' + moves + '.'));
          }
          a.pop();
          F.push(V.frame(draw(a), 'Shrink by one. Done with <b>' + moves + ' moves</b>; the order is kept.'));
        }
      } else throw new Error('After the bar write insert I X, delete I or swapremove I.');
      return F;
    },
  };

  V.kinds['reverse-words'] = {
    title: 'Reverse words in place',
    label: 'A sentence (letters and single spaces):',
    run: function (args) {
      var t = String(args).trim().toLowerCase();
      if (!/^[a-z]+( [a-z]+)*$/.test(t) || t.length > 22) throw new Error('Use up to 22 lowercase letters and single spaces.');
      var a = t.split(''), F = [], swaps = 0;
      var draw = function (cls) { return V.svg(Math.max(300, 20 + a.length * 32), 80, V.array(a.map(function (c) { return c === ' ' ? '␣' : c; }), { w: 32, h: 34, cls: cls })); };
      F.push(V.frame(draw(), 'Goal: the same words in reverse order, using no second array.'));
      var rev = function (lo, hi, why) {
        while (lo < hi) {
          var x = a[lo]; a[lo] = a[hi]; a[hi] = x; swaps++;
          var L = lo, H = hi;
          F.push(V.frame(draw(function (k) { return k === L || k === H ? 'hot' : k > L && k < H ? 'hi' : ''; }), why + ': swap positions ' + L + ' and ' + H + '. Swaps so far: ' + swaps + '.'));
          lo++; hi--;
        }
      };
      rev(0, a.length - 1, 'Step 1, reverse everything');
      F.push(V.frame(draw(), 'The words are now in the right order, but each one is spelled backwards.'));
      var st = 0;
      for (var i = 0; i <= a.length; i++) if (i === a.length || a[i] === ' ') { rev(st, i - 1, 'Step 2, reverse the word at ' + st + '..' + (i - 1)); st = i + 1; }
      F.push(V.frame(draw(function () { return 'ok'; }), 'Done: <b>' + a.join('') + '</b> after ' + swaps + ' swaps, each character moved at most twice.'));
      return F;
    },
  };

  V.kinds['two-pointer-sum'] = {
    title: 'Pair sum with two pointers',
    label: 'Sorted numbers | target:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), t = +p[1], F = [];
      if (isNaN(t) || a.length < 2 || a.length > 14) throw new Error('Use 2 to 14 sorted numbers, a bar, then a target.');
      for (var k = 1; k < a.length; k++) if (a[k] < a[k - 1]) throw new Error('The numbers must be sorted.');
      var lo = 0, hi = a.length - 1, steps = 0;
      var draw = function (hit) { return V.wrapArr(a, { cls: function (i) { return i < lo || i > hi ? 'dim mut' : (i === lo || i === hi) ? (hit ? 'ok' : 'hot') : ''; }, marks: (function () { var m = {}; m[lo] = 'lo'; if (hi !== lo) m[hi] = 'hi'; return m; })() }); };
      F.push(V.frame(draw(false), 'Target ' + t + '. Start with the smallest and largest numbers.'));
      while (lo < hi) {
        steps++;
        var s = a[lo] + a[hi];
        if (s === t) { F.push(V.frame(draw(true), 'Step ' + steps + ': ' + a[lo] + ' + ' + a[hi] + ' = ' + s + '. <b>Found it.</b> A brute force could have checked up to ' + a.length * (a.length - 1) / 2 + ' pairs.')); return F; }
        var cap = 'Step ' + steps + ': ' + a[lo] + ' + ' + a[hi] + ' = ' + s + (s < t ? ' is too small, and ' + a[hi] + ' is the biggest partner ' + a[lo] + ' has left, so <b>' + a[lo] + ' is ruled out</b>: move lo.' : ' is too big, and ' + a[lo] + ' is the smallest partner ' + a[hi] + ' has left, so <b>' + a[hi] + ' is ruled out</b>: move hi.');
        if (s < t) lo++; else hi--;
        F.push(V.frame(draw(false), cap));
      }
      F.push(V.frame(draw(false), 'The pointers met: no pair adds up to ' + t + '. That took ' + steps + ' steps.'));
      return F;
    },
  };
  V.kinds['window-unique'] = {
    title: 'Longest stretch without a repeat',
    label: 'A word (letters only):',
    run: function (args) {
      var t = String(args).trim().toLowerCase();
      if (!/^[a-z]{1,16}$/.test(t)) throw new Error('Use 1 to 16 lowercase letters.');
      var a = t.split(''), F = [], last = {}, left = 0, best = 0, bl = 0, br = -1;
      var draw = function (r, hit) {
        var m = {}; m[left] = 'left'; if (r !== left) m[r] = 'right';
        return V.wrapArr(a, { w: 40, cls: function (i) { return i === hit ? 'hot' : i >= left && i <= r ? 'hi' : i >= bl && i <= br ? 'ok' : i < left ? 'dim mut' : ''; }, marks: r >= 0 ? m : {} });
      };
      F.push(V.frame(V.wrapArr(a, { w: 40 }), 'The window starts empty. The right edge will move one letter each step.'));
      for (var r = 0; r < a.length; r++) {
        var c = a[r], cap;
        if (last[c] !== undefined && last[c] >= left) {
          var old = last[c];
          left = old + 1;
          cap = '<b>' + c + '</b> is already in the window at ' + old + ', so left jumps to ' + left + '.';
        } else cap = '<b>' + c + '</b> is new to the window.';
        last[c] = r;
        if (r - left + 1 > best) { best = r - left + 1; bl = left; br = r; cap += ' Length ' + best + ' is the best so far.'; }
        else cap += ' Window length ' + (r - left + 1) + ', best still ' + best + '.';
        F.push(V.frame(draw(r, -1), cap));
      }
      left = bl;
      F.push(V.frame(V.wrapArr(a, { w: 40, cls: function (i) { return i >= bl && i <= br ? 'ok' : 'dim'; } }), 'Done: <b>' + (best ? t.slice(bl, br + 1) : '(empty)') + '</b>, length ' + best + ', in one pass of ' + a.length + ' steps.'));
      return F;
    },
  };
  V.kinds['prefix-count'] = {
    title: 'Counting subarrays that sum to k',
    label: 'Numbers | k:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), k = +p[1], F = [];
      if (isNaN(k) || !a.length || a.length > 12) throw new Error('Use 1 to 12 numbers, a bar, then k.');
      var seen = { 0: 1 }, total = 0, count = 0;
      var mapTxt = function () { return Object.keys(seen).map(function (x) { return x + '×' + seen[x]; }).join('  '); };
      var draw = function (i, from) {
        var body = V.array(a, { w: 44, h: 36, cls: function (j) { return j === i ? 'hot' : from.indexOf(j) >= 0 ? 'ok' : j < i ? 'hi' : ''; } });
        return V.svg(Math.max(320, 20 + a.length * 44), 120, body + V.text(10, 104, 'totals seen: ' + mapTxt(), 'v-s', 'start'));
      };
      F.push(V.frame(draw(-1, []), 'Looking for subarrays summing to ' + k + '. The map starts with total 0 seen once: the empty prefix.'));
      var P = [0];
      for (var i = 0; i < a.length; i++) {
        total += a[i]; P.push(total);
        var want = total - k, hits = seen[want] || 0, starts = [];
        for (var j = 0; j <= i; j++) if (P[j] === want) starts.push(j);
        count += hits;
        var cap = 'Add ' + a[i] + ': total ' + total + '. Need an earlier total of ' + total + ' − ' + k + ' = ' + want + '; seen <b>' + hits + '</b> time' + (hits === 1 ? '' : 's') + '.';
        if (hits) cap += ' New subarrays: ' + starts.map(function (s) { return 'a[' + s + '..' + i + ']'; }).join(', ') + '.';
        cap += ' Count: ' + count + '.';
        var cells = []; if (starts.length) for (var q = starts[0]; q < i; q++) cells.push(q);
        seen[total] = (seen[total] || 0) + 1;
        F.push(V.frame(draw(i, cells), cap));
      }
      F.push(V.frame(draw(-1, []), 'Done: <b>' + count + '</b> subarrays sum to ' + k + ', found in one pass.'));
      return F;
    },
  };
  V.kinds['spiral'] = {
    title: 'Spiral order',
    label: 'Rows and columns:',
    run: function (args) {
      var n = V.nums(args), R = n[0], C = n[1], F = [];
      if (!(R >= 1 && R <= 6 && C >= 1 && C <= 7)) throw new Error('Use 1 to 6 rows and 1 to 7 columns.');
      var g = [], order = [], step = {};
      for (var r = 0; r < R; r++) { g.push([]); for (var c = 0; c < C; c++) g[r].push(r * C + c + 1); }
      var draw = function (cur) {
        return V.grid(g, { cw: 46, ch: 46, cls: function (r, c) { var k = r * C + c; return k === cur ? 'hot' : step[k] ? 'ok' : ''; } });
      };
      F.push(V.frame(draw(-1), 'Walls: top 0, bottom ' + (R - 1) + ', left 0, right ' + (C - 1) + '.'));
      var top = 0, bottom = R - 1, left = 0, right = C - 1;
      var visit = function (r, c, why) { var k = r * C + c; step[k] = 1; order.push(g[r][c]); F.push(V.frame(draw(k), why + ': visit ' + g[r][c] + '. Order so far: ' + order.join(' '))); };
      while (top <= bottom && left <= right) {
        for (var c1 = left; c1 <= right; c1++) visit(top, c1, 'Right along row ' + top);
        top++;
        for (var r1 = top; r1 <= bottom; r1++) visit(r1, right, 'Down column ' + right);
        right--;
        if (top <= bottom) { for (var c2 = right; c2 >= left; c2--) visit(bottom, c2, 'Left along row ' + bottom); bottom--; }
        if (left <= right) { for (var r2 = bottom; r2 >= top; r2--) visit(r2, left, 'Up column ' + left); left++; }
      }
      F.push(V.frame(draw(-1), 'Done: all ' + R * C + ' cells, each visited once.'));
      return F;
    },
  };
  V.kinds['list-ops'] = {
    title: 'Linked list operations',
    label: 'Operations, separated by commas:',
    run: function (args) {
      var ops = String(args).split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean), F = [], L = [];
      if (ops.length > 12) throw new Error('Use at most 12 operations.');
      var draw = function (hl, edges) {
        if (!L.length) return V.svg(300, 60, V.text(14, 34, 'head → null (empty list)', 'v-t', 'start'));
        var lab = { 0: 'head' }; if (L.length > 1) lab[L.length - 1] = 'tail'; else lab[0] = 'head, tail';
        return V.list(L, { labels: lab, cls: function (i) { return i === hl ? 'ok' : ''; }, ecls: function (i) { return edges.indexOf(i) >= 0 ? 'hot' : ''; } });
      };
      F.push(V.frame(draw(-1, []), 'Start with an empty list: head is null.'));
      ops.forEach(function (op) {
        var m, cap;
        if ((m = op.match(/^push (-?\d+)$/))) { L.unshift(+m[1]); cap = 'push ' + m[1] + ': the new node points at the old head, then head moves to it. O(1).'; F.push(V.frame(draw(0, [0]), cap)); }
        else if ((m = op.match(/^append (-?\d+)$/))) { L.push(+m[1]); cap = 'append ' + m[1] + ': the old tail points at the new node, then tail moves. O(1) because we keep a tail pointer.'; F.push(V.frame(draw(L.length - 1, [L.length - 2]), cap)); }
        else if ((m = op.match(/^insert (-?\d+) after (-?\d+)$/))) {
          var i = L.indexOf(+m[2]);
          if (i < 0) { F.push(V.frame(draw(-1, []), 'insert after ' + m[2] + ': walked the whole list, ' + m[2] + ' is not there. Nothing changes.')); return; }
          L.splice(i + 1, 0, +m[1]);
          F.push(V.frame(draw(i + 1, [i, i + 1]), 'insert ' + m[1] + ' after ' + m[2] + ': walk ' + i + ' step' + (i === 1 ? '' : 's') + ' to find it, then new.next = its next, and its next = new.'));
        } else if ((m = op.match(/^delete (-?\d+)$/))) {
          var j = L.indexOf(+m[1]);
          if (j < 0) { F.push(V.frame(draw(-1, []), 'delete ' + m[1] + ': not in the list. Nothing changes.')); return; }
          L.splice(j, 1);
          F.push(V.frame(draw(-1, j > 0 ? [j - 1] : []), 'delete ' + m[1] + ': ' + (j === 0 ? 'it was the head, so head moves to the next node.' : 'the node before it now skips over it.') + ' The node is freed.'));
        } else throw new Error('Unknown operation: ' + op + '. Use push x, append x, insert x after y, delete x.');
      });
      F.push(V.frame(draw(-1, []), 'Final list: ' + (L.length ? L.join(' → ') + ' → null' : 'empty') + '. No existing node ever moved in memory.'));
      return F;
    },
  };
  V.kinds['list-reverse'] = {
    title: 'Reverse a linked list in place',
    label: 'Values (up to 7):',
    run: function (args) {
      var v = V.nums(args), F = [];
      if (!v.length || v.length > 7) throw new Error('Use 1 to 7 numbers.');
      var n = v.length, nx = [];
      for (var i = 0; i < n; i++) nx.push(i + 1 < n ? i + 1 : -1);
      var prev = -1, cur = 0;
      var draw = function (note) {
        var s = '', w = 84, y = 40;
        for (var i = 0; i < n; i++) {
          var x = 16 + i * w, cls = i === cur ? 'hot' : (prev >= 0 && i <= prev) ? 'ok' : '';
          s += V.rect(x, y, 48, 36, cls, 6) + V.text(x + 24, y + 23, v[i]);
          if (nx[i] === i + 1) s += V.line(x + 50, y + 18, x + w - 2, y + 18, '', true);
          else if (nx[i] === i - 1) s += V.line(x - 2, y + 18, x - w + 50, y + 18, 'hot', true);
          else s += V.text(x + 24, y + 54, '→ null', 'v-s');
        }
        if (prev >= 0) s += V.text(16 + prev * w + 24, y - 10, 'prev', 'v-lab');
        else s += V.text(16, y - 10, 'prev = null', 'v-lab', 'start');
        if (cur >= 0) s += V.text(16 + cur * w + 24, y - 24 + (prev === cur ? -14 : 0) + 14, 'cur', 'v-lab');
        return V.svg(30 + n * w, 110, s);
      };
      F.push(V.frame(draw(), 'prev starts as null, cur at the head. Every arrow still points right.'));
      while (cur >= 0) {
        var nxt = nx[cur];
        nx[cur] = prev;
        var c = cur;
        prev = cur; cur = nxt;
        F.push(V.frame(draw(), 'Save next (' + (nxt >= 0 ? v[nxt] : 'null') + '), point ' + v[c] + ' back at ' + (nx[c] >= 0 ? v[nx[c]] : 'null') + ', then move prev and cur forward.'));
      }
      F.push(V.frame(draw(), 'cur is null: done. prev (' + v[n - 1] + ') is the new head: ' + v.slice().reverse().join(' → ') + ' → null. No node moved, ' + n + ' arrows turned.'));
      return F;
    },
  };
  V.kinds['shunting'] = {
    title: 'Evaluating with two stacks',
    label: 'An expression (whole numbers, + − * /, brackets):',
    run: function (args) {
      var src = String(args).replace(/\s+/g, ''), toks = src.match(/\d+|[-+*/()]/g) || [];
      if (toks.join('') !== src || !toks.length || toks.length > 24) throw new Error('Use whole numbers, + - * /, brackets; at most 24 tokens.');
      var vals = [], ops = [], F = [], P = { '+': 1, '-': 1, '*': 2, '/': 2, '(': 0 };
      var draw = function (k) {
        var s = '', x = 10;
        toks.forEach(function (t, i) { s += V.rect(x, 10, 12 + t.length * 10, 30, i === k ? 'hot' : i < k ? 'dim mut' : '', 4) + V.text(x + 6 + t.length * 5, 31, t); x += 16 + t.length * 10; });
        s += V.text(10, 70, 'values', 'v-s', 'start') + V.text(260, 70, 'operators', 'v-s', 'start');
        vals.forEach(function (v, i) { s += V.rect(10, 200 - i * 30, 90, 26, i === vals.length - 1 ? 'ok' : 'hi', 3) + V.text(55, 218 - i * 30, v); });
        ops.forEach(function (o, i) { s += V.rect(260, 200 - i * 30, 50, 26, i === ops.length - 1 ? 'hot' : 'mut', 3) + V.text(285, 218 - i * 30, o); });
        return V.svg(Math.max(360, x + 10), 236, s);
      };
      var apply = function (k) {
        var b = vals.pop(), a = vals.pop(), op = ops.pop(), r;
        if (a === undefined || b === undefined) throw new Error('That expression is missing a number.');
        r = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : (b === 0 ? NaN : Math.trunc(a / b));
        if (isNaN(r)) throw new Error('Division by zero.');
        vals.push(r);
        F.push(V.frame(draw(k), 'Apply ' + a + ' ' + op + ' ' + b + ' = <b>' + r + '</b> and push the result.'));
      };
      F.push(V.frame(draw(-1), 'Read the tokens left to right.'));
      toks.forEach(function (t, k) {
        if (/\d/.test(t)) { vals.push(+t); F.push(V.frame(draw(k), 'A number: push ' + t + ' onto the value stack.')); }
        else if (t === '(') { ops.push(t); F.push(V.frame(draw(k), 'An opening bracket waits on the operator stack.')); }
        else if (t === ')') {
          while (ops.length && ops[ops.length - 1] !== '(') apply(k);
          if (!ops.length) throw new Error('Unmatched closing bracket.');
          ops.pop(); F.push(V.frame(draw(k), 'Reached the matching bracket: drop it.'));
        } else {
          while (ops.length && P[ops[ops.length - 1]] >= P[t]) apply(k);
          ops.push(t); F.push(V.frame(draw(k), 'Operator ' + t + ': nothing waiting has higher or equal precedence now, so it waits on the stack.'));
        }
      });
      while (ops.length) { if (ops[ops.length - 1] === '(') throw new Error('Unmatched opening bracket.'); apply(toks.length); }
      if (vals.length !== 1) throw new Error('That expression is missing an operator.');
      F.push(V.frame(draw(toks.length), 'End of input, all operators applied. Result: <b>' + vals[0] + '</b>.'));
      return F;
    },
  };
  V.kinds['next-greater'] = {
    title: 'Next greater element with a stack',
    label: 'Numbers (up to 10):',
    run: function (args) {
      var a = V.nums(args), F = [], n = a.length;
      if (!n || n > 10) throw new Error('Use 1 to 10 numbers.');
      var ans = a.map(function () { return '?'; }), st = [], pops = 0;
      var draw = function (cur) {
        var body = V.array(a, { w: 46, h: 36, cls: function (i) { return i === cur ? 'hot' : st.indexOf(i) >= 0 ? 'hi' : ans[i] !== '?' ? 'ok' : ''; } });
        var s = body + V.text(10, 104, 'answer:', 'v-s', 'start');
        ans.forEach(function (x, i) { s += V.text(33 + i * 46, 124, x, 'v-s'); });
        s += V.text(10, 150, 'stack (bottom → top): ' + (st.length ? st.map(function (i) { return a[i]; }).join(', ') : 'empty'), 'v-s', 'start');
        return V.svg(Math.max(340, 20 + n * 46), 166, s);
      };
      F.push(V.frame(draw(-1), 'Scan left to right. The stack (blue) holds items still waiting for a bigger value.'));
      for (var i = 0; i < n; i++) {
        var popped = [];
        while (st.length && a[st[st.length - 1]] < a[i]) { var t = st.pop(); ans[t] = a[i]; popped.push(a[t]); pops++; }
        st.push(i);
        F.push(V.frame(draw(i), 'Read ' + a[i] + '. ' + (popped.length ? 'It is bigger than ' + popped.join(', ') + ' on top of the stack, so it answers ' + (popped.length > 1 ? 'them' : 'it') + ' (popped). ' : 'Nothing smaller is waiting on top. ') + 'Push ' + a[i] + '.'));
      }
      st.forEach(function (i) { ans[i] = -1; });
      var left = st.length; st = [];
      F.push(V.frame(draw(-1), 'End: the ' + left + ' item' + (left === 1 ? '' : 's') + ' still waiting have no bigger value, answer −1. ' + n + ' pushes and ' + pops + ' pops in total.'));
      return F;
    },
  };
  V.kinds['window-max'] = {
    title: 'Sliding window maximum with a deque',
    label: 'Numbers | k:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), k = +p[1], F = [], n = a.length;
      if (!(k >= 1) || k > n || n > 12) throw new Error('Use up to 12 numbers, a bar, then a window size k between 1 and their count.');
      var dq = [], out = [];
      var draw = function (i) {
        var body = V.array(a, { w: 46, h: 36, cls: function (j) { return j === i ? 'hot' : dq.indexOf(j) >= 0 ? 'hi' : (j > i - k && j <= i) ? '' : 'dim mut'; } });
        var s = body + V.text(10, 106, 'deque: ' + (dq.length ? dq.map(function (j) { return a[j] + ' (i' + j + ')'; }).join(', ') : 'empty'), 'v-s', 'start');
        s += V.text(10, 128, 'maximums: ' + (out.length ? out.join(' ') : '—'), 'v-s', 'start');
        return V.svg(Math.max(360, 20 + n * 46), 140, s);
      };
      F.push(V.frame(draw(-1), 'Window size ' + k + '. The deque holds candidate indices, values decreasing from front to back.'));
      for (var i = 0; i < n; i++) {
        var dropped = [];
        while (dq.length && a[dq[dq.length - 1]] <= a[i]) dropped.push(a[dq.pop()]);
        dq.push(i);
        var left = '';
        if (dq[0] <= i - k) { left = ' Index ' + dq[0] + ' slid out of the window, so it leaves from the front.'; dq.shift(); }
        var cap = 'Read ' + a[i] + '. ' + (dropped.length ? 'It drops ' + dropped.join(', ') + ' from the back: they can never be a maximum again. ' : '') + 'Add it at the back.' + left;
        if (i >= k - 1) { out.push(a[dq[0]]); cap += ' Window ' + (i - k + 1) + '..' + i + ': maximum <b>' + a[dq[0]] + '</b> (the front).'; }
        F.push(V.frame(draw(i), cap));
      }
      F.push(V.frame(draw(-1), 'Done: ' + out.join(' ') + '. Each index entered and left the deque at most once.'));
      return F;
    },
  };
})();
