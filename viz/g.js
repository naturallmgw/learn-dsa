// Animations for the Paradigms line.
(function () {
  var V = window.JViz;
  V.kinds['subsets'] = {
    title: 'Every subset by counting in binary',
    label: 'Items (up to 5, separated by spaces), then optionally "sum" and a target:',
    run: function (args) {
      var t = String(args).trim().split(/\s+/).filter(Boolean), target = null;
      var si = t.indexOf('sum');
      if (si >= 0) { target = +t[si + 1]; if (isNaN(target)) throw new Error('Write "sum" followed by a number.'); t = t.slice(0, si); }
      if (t.length < 1 || t.length > 5) throw new Error('Give 1 to 5 items.');
      if (target !== null && t.some(function (x) { return isNaN(+x); })) throw new Error('To use "sum", every item must be a number.');
      var n = t.length, F = [], hits = [];
      for (var m = 0; m < (1 << n); m++) {
        var pick = t.filter(function (_, j) { return (m >> j) & 1; });
        var tot = pick.reduce(function (a, x) { return a + (+x); }, 0);
        var ok = target !== null && tot === target;
        if (ok) hits.push('{' + pick.join(' ') + '}');
        var s = V.array(t, { title: 'mask ' + m + ' = ' + (m.toString(2).padStart(n, '0')) + ' in binary', cls: function (j) { return (m >> j) & 1 ? (ok ? 'ok' : 'hot') : 'mut'; } });
        var svg = V.svg(Math.max(300, 20 + n * 46), V.arrayH(n), s);
        F.push(V.frame(svg, 'Bit j of the mask says whether item j is in. Subset ' + (m + 1) + ' of ' + (1 << n) + ': {' + pick.join(' ') + '}' + (target !== null ? ', sum ' + tot + (ok ? ' = ' + target + ', a match!' : '') : '') + '.'));
      }
      F.push(V.frame(V.svg(320, 40, V.text(10, 26, (1 << n) + ' subsets checked', 'v-lab', 'start')), target !== null ? (hits.length ? 'Subsets that add up to ' + target + ': ' + hits.join(', ') + '.' : 'No subset adds up to ' + target + '.') : 'Every one of the 2^' + n + ' = ' + (1 << n) + ' subsets appeared exactly once.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['queens'] = {
    title: 'Backtracking: N queens',
    label: 'Board size (4 to 8):',
    run: function (args) {
      var n = parseInt(String(args).trim(), 10);
      if (!(n >= 4 && n <= 8)) throw new Error('Choose a board size from 4 to 8.');
      var q = [], F = [], tries = 0, c = n <= 6 ? 40 : 32;
      var safe = function (r, col) { for (var i = 0; i < r; i++) if (q[i] === col || Math.abs(q[i] - col) === r - i) return false; return true; };
      var pic = function (bad, done) {
        var s = '';
        for (var r = 0; r < n; r++) for (var col = 0; col < n; col++) {
          var has = q[r] === col, cls = has ? (done ? 'ok' : 'hot') : bad && bad[0] === r && bad[1] === col ? 'bad' : 'mut';
          s += V.rect(col * c, r * c, c - 3, c - 3, cls, 4);
          if (has) s += V.text(col * c + (c - 3) / 2, r * c + c / 2 + 3, 'Q');
        }
        return V.svg(n * c, n * c, s);
      };
      var go = function (r) {
        if (r === n) { F.push(V.frame(pic(null, true), 'All ' + n + ' queens placed after ' + tries + ' tries. No two share a row, column or diagonal.')); return true; }
        for (var col = 0; col < n; col++) {
          tries++;
          if (!safe(r, col)) { if (F.length < 70) F.push(V.frame(pic([r, col]), 'Row ' + r + ', column ' + col + ': attacked by an earlier queen. Skip it.')); continue; }
          q[r] = col;
          if (F.length < 70) F.push(V.frame(pic(null), 'Row ' + r + ': place a queen in column ' + col + '.'));
          if (go(r + 1)) return true;
          q.length = r;
          if (F.length < 70) F.push(V.frame(pic(null), 'Nothing works below row ' + r + ' with that queen. Take it back and try the next column.'));
        }
        return false;
      };
      F.push(V.frame(pic(null), 'An empty ' + n + ' × ' + n + ' board. Fill it row by row.'));
      var before = F.length;
      go(0);
      if (F.length >= 70 && F[F.length - 1].cap.indexOf('All') !== 0) F.push(V.frame(pic(null, true), 'Solved after ' + tries + ' tries (only the first steps are shown).'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['fast-power'] = {
    title: 'Fast exponentiation by squaring',
    label: 'Base, exponent and modulus (e.g. 3 13 1000):',
    run: function (args) {
      var t = String(args).trim().split(/\s+/).map(Number);
      if (t.length !== 3 || t.some(function (x) { return !Number.isInteger(x) || x < 0; }) || t[2] < 2 || t[2] > 100000 || t[1] > 1e9) throw new Error('Give three whole numbers: base, exponent (up to a billion) and modulus (2 to 100000).');
      var a = t[0] % t[2], b = t[1], m = t[2], r = 1 % m, bits = b.toString(2).split('').reverse(), F = [], mults = 0;
      var pic = function (k) {
        var s = V.array(bits.slice().reverse(), { title: 'exponent ' + b + ' in binary (lowest bit on the right)', idx: false, cls: function (i) { var j = bits.length - 1 - i; return j === k ? 'hot' : j < k ? 'mut' : bits[j] === '1' ? 'hi' : ''; } });
        s += V.text(10, 110, 'result = ' + r + '     current power = ' + a + '     multiplications = ' + mults, 'v-lab', 'start');
        return V.svg(Math.max(420, 20 + bits.length * 46), 124, s);
      };
      F.push(V.frame(pic(-1), 'Write the exponent in binary. Each bit decides whether the current power goes into the result.'));
      for (var k = 0; k < bits.length; k++) {
        var p = a;
        if (bits[k] === '1') { r = (r * a) % m; mults++; }
        var msg = 'Bit ' + k + ' is ' + bits[k] + (bits[k] === '1' ? ': multiply the result by ' + p + ' (that is ' + t[0] + '^' + Math.pow(2, k) + ' mod ' + m + ').' : ': skip it.');
        if (k < bits.length - 1) { a = (a * a) % m; mults++; msg += ' Square the power for the next bit.'; }
        F.push(V.frame(pic(k), msg));
      }
      F.push(V.frame(pic(bits.length), t[0] + '^' + b + ' mod ' + m + ' = ' + r + ', using ' + mults + ' multiplications instead of ' + Math.max(0, b - 1) + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['huffman'] = {
    title: 'Building a Huffman code',
    label: 'Some text (2 to 40 characters):',
    run: function (args) {
      var text = String(args);
      if (text.length < 2 || text.length > 40) throw new Error('Type 2 to 40 characters.');
      var freq = {};
      text.split('').forEach(function (ch) { freq[ch] = (freq[ch] || 0) + 1; });
      var keys = Object.keys(freq).sort();
      if (keys.length < 2) throw new Error('Use at least two different characters.');
      if (keys.length > 12) throw new Error('Use at most 12 different characters.');
      var uid = 0, nodes = keys.map(function (k) { return { w: freq[k], id: uid++, label: k === ' ' ? '␣' : k, kids: null }; }), F = [];
      var order = function () { nodes.sort(function (a, b) { return a.w - b.w || a.id - b.id; }); };
      var pic = function (hot) {
        var s = '';
        nodes.forEach(function (nd, i) {
          var isHot = hot && (nd === hot[0] || nd === hot[1]);
          s += V.rect(10 + i * 64, 20, 58, 46, isHot ? 'hot' : nd.kids ? 'hi' : 'mut', 8);
          s += V.text(39 + i * 64, 40, nd.label.length > 6 ? nd.label.slice(0, 5) + '…' : nd.label);
          s += V.text(39 + i * 64, 58, String(nd.w), 'v-s');
        });
        return V.svg(Math.max(360, 20 + nodes.length * 64), 80, s);
      };
      order();
      F.push(V.frame(pic(null), 'Count each character: ' + keys.map(function (k) { return (k === ' ' ? '␣' : k) + ' ' + freq[k]; }).join(', ') + '. Every character starts as its own little tree.'));
      while (nodes.length > 1) {
        var a = nodes[0], b = nodes[1];
        F.push(V.frame(pic([a, b]), 'Take the two lightest trees, ' + a.label + ' (' + a.w + ') and ' + b.label + ' (' + b.w + ').'));
        nodes = nodes.slice(2);
        nodes.push({ w: a.w + b.w, id: uid++, label: a.label + b.label, kids: [a, b] });
        order();
        F.push(V.frame(pic(null), 'Join them under a new node of weight ' + (a.w + b.w) + '. ' + nodes.length + ' tree' + (nodes.length === 1 ? '' : 's') + ' left.'));
      }
      var codes = {};
      var walk = function (nd, c) { if (!nd.kids) { codes[nd.label] = c || '0'; return; } walk(nd.kids[0], c + '0'); walk(nd.kids[1], c + '1'); };
      walk(nodes[0], '');
      var bits = keys.reduce(function (t, k) { return t + freq[k] * codes[k === ' ' ? '␣' : k].length; }, 0);
      F.push(V.frame(pic(null), 'Read the codes off the tree (left 0, right 1): ' + keys.map(function (k) { var l = k === ' ' ? '␣' : k; return l + '=' + codes[l]; }).join(', ') + '. Total ' + bits + ' bits instead of ' + 8 * text.length + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['shuffle'] = {
    title: 'The Fisher-Yates shuffle',
    label: 'Items to shuffle (2 to 10, separated by spaces):',
    run: function (args) {
      var a = String(args).trim().split(/\s+/).filter(Boolean);
      if (a.length < 2 || a.length > 10) throw new Error('Give 2 to 10 items.');
      var seed = 0;
      a.join(' ').split('').forEach(function (ch) { seed = (seed * 31 + ch.charCodeAt(0)) % 2147483648; });
      var rnd = function (n) { seed = (seed * 69069 + 1) % 4294967296; return Math.floor(seed / 4294967296 * n); };
      var F = [], n = a.length;
      var pic = function (i, j) {
        var marks = {};
        if (i >= 0) { marks[i] = 'i'; if (j !== i) marks[j] = 'j'; else marks[i] = 'i = j'; }
        var s = V.array(a, { cls: function (k) { return k === i || k === j ? 'hot' : k > i && i >= 0 ? 'ok' : ''; }, marks: marks });
        return V.svg(Math.max(320, 20 + n * 46), V.arrayH(n, { marks: marks }), s);
      };
      F.push(V.frame(pic(-1, -1), 'Work from the last position down. Each position gets a random item from those not yet placed.'));
      for (var i = n - 1; i >= 1; i--) {
        var j = rnd(i + 1);
        var t = a[i]; a[i] = a[j]; a[j] = t;
        F.push(V.frame(pic(i, j), 'Pick j at random from 0 to ' + i + ': j = ' + j + '. Swap positions ' + j + ' and ' + i + '. Position ' + i + ' is now final (green).'));
      }
      F.push(V.frame(pic(-1, -1), 'Done after ' + (n - 1) + ' swaps. Each of the ' + n + '! orders was equally likely: ' + n + ' choices, then ' + (n - 1) + ', then ' + (n - 2) + ', and so on.'));
      return F;
    },
  };
})();
