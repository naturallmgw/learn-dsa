// Animations for the String algorithms line.
(function () {
  var V = window.JViz;
  var cells = function (str, top, cls, label) {
    var s = label ? V.text(52, top + 21, label, 'v-s', 'end') : '';
    for (var i = 0; i < str.length; i++) s += V.rect(60 + i * 34, top, 30, 30, cls ? cls(i) : '', 4) + V.text(75 + i * 34, top + 20, str[i], 'v-s');
    return s;
  };
  V.kinds['prefix-fn'] = {
    title: 'The prefix function, one letter at a time',
    label: 'A word of up to 16 letters:',
    run: function (args) {
      var w = String(args).trim();
      if (!w || w.length > 16 || /\s/.test(w)) throw new Error('Give one word of 1 to 16 letters, with no spaces.');
      var pi = [0], k = 0, F = [];
      var pic = function (i, kk, note) {
        var s = '';
        for (var j = 0; j < w.length; j++) s += V.text(75 + j * 34, 16, String(j), 'v-s');
        s += cells(w, 24, function (j) { return j === i ? 'hot' : (j < kk ? 'ok' : ''); }, 'word');
        s += V.text(52, 86, 'π', 'v-s', 'end');
        for (j = 0; j < pi.length; j++) s += V.text(75 + j * 34, 86, String(pi[j]), j === i ? 'v-lab' : 'v-s');
        return V.svg(Math.max(300, 80 + w.length * 34), 100, s);
      };
      F.push(V.frame(pic(0, 0), 'π[0] is always 0: a single letter has no proper prefix that is also a suffix. k, the length of the border carried along, starts at 0.'));
      for (var i = 1; i < w.length; i++) {
        while (k > 0 && w[i] !== w[k]) {
          F.push(V.frame(pic(i, k), 'Letter ' + i + ' is "' + w[i] + '" but the border would need "' + w[k] + '". Fall back: k = π[' + (k - 1) + '] = ' + pi[k - 1] + '.'));
          k = pi[k - 1];
        }
        if (w[i] === w[k]) { k++; F.push(V.frame((pi.push(k), pic(i, k)), 'Letter ' + i + ' ("' + w[i] + '") extends the border: k = ' + k + ', so π[' + i + '] = ' + k + '. The first ' + k + ' letters (green) match the last ' + k + '.')); }
        else F.push(V.frame((pi.push(0), pic(i, 0)), 'Letter ' + i + ' ("' + w[i] + '") matches nothing: π[' + i + '] = 0.'));
      }
      var p = w.length - pi[w.length - 1];
      F.push(V.frame(pic(-1, 0), 'Done in ' + w.length + ' steps plus at most ' + w.length + ' fall-backs. The longest border is ' + pi[w.length - 1] + ', so the word repeats with period ' + p + (w.length % p === 0 && p < w.length ? ' (' + (w.length / p) + ' copies of "' + w.slice(0, p) + '").' : '.')));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['zbox'] = {
    title: 'The Z array with a Z-box',
    label: 'A word of up to 16 letters:',
    run: function (args) {
      var w = String(args).trim();
      if (!w || w.length > 16 || /\s/.test(w)) throw new Error('Give one word of 1 to 16 letters, with no spaces.');
      var n = w.length, z = [n], l = 0, r = 0, F = [];
      var pic = function (i, from) {
        var s = '';
        for (var j = 0; j < n; j++) {
          var cls = j === i ? 'hot' : j === from ? 'ok' : (j >= l && j < r && i > 0) ? 'hi' : '';
          s += V.text(75 + j * 34, 16, String(j), 'v-s') + V.rect(60 + j * 34, 24, 30, 30, cls, 4) + V.text(75 + j * 34, 44, w[j], 'v-s');
          if (j < z.length) s += V.text(75 + j * 34, 76, String(z[j]), j === i ? 'v-lab' : 'v-s');
        }
        s += V.text(52, 44, 'word', 'v-s', 'end') + V.text(52, 76, 'Z', 'v-s', 'end');
        if (r > l && i > 0) s += '<path d="M' + (60 + l * 34) + ' 90 L' + (60 + l * 34) + ' 96 L' + (56 + r * 34) + ' 96 L' + (56 + r * 34) + ' 90" class="v-edge hot" fill="none"/>';
        return V.svg(Math.max(300, 80 + n * 34), 104, s);
      };
      F.push(V.frame(pic(0, -1), 'Z[0] is the whole length, ' + n + '. The Z-box, the rightmost stretch known to match the prefix, starts empty.'));
      for (var i = 1; i < n; i++) {
        var start = 0, msg = '', fromIdx = -1;
        if (i < r) { fromIdx = i - l; start = Math.min(r - i, z[i - l]); msg = 'Position ' + i + ' is inside the box [' + l + ', ' + r + '), so start from min(' + (r - i) + ', Z[' + (i - l) + '] = ' + z[i - l] + ') = ' + start + '. '; }
        else msg = 'Position ' + i + ' is outside any box, so start from 0. ';
        var k = start;
        while (i + k < n && w[k] === w[i + k]) k++;
        z.push(k);
        var compared = k - start + (i + k < n ? 1 : 0);
        msg += compared ? 'Comparing letters past that gives Z[' + i + '] = ' + k + '.' : 'Nothing new to compare: Z[' + i + '] = ' + k + '.';
        if (i + k > r) { l = i; r = i + k; msg += ' The box moves to [' + l + ', ' + r + ').'; }
        F.push(V.frame(pic(i, fromIdx), msg));
      }
      F.push(V.frame(pic(-1, -1), 'Done. Z[i] says how many letters starting at i match the start of the word.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['rolling'] = {
    title: 'Rabin-Karp with a small modulus',
    label: 'A text and a pattern, as "text ; pattern" (letters a to z, text up to 18):',
    run: function (args) {
      var parts = String(args).split(';');
      if (parts.length !== 2) throw new Error('Write the text, a semicolon, then the pattern.');
      var t = parts[0].trim(), p = parts[1].trim();
      if (!/^[a-z]{1,18}$/.test(t) || !/^[a-z]+$/.test(p) || p.length > t.length) throw new Error('Use letters a to z: a text of up to 18 and a pattern no longer than the text.');
      var B = 26, MOD = 23, m = p.length, n = t.length, code = function (c) { return c.charCodeAt(0) - 96; };
      var hp = 0, ht = 0, pw = 1, i;
      for (i = 0; i < m - 1; i++) pw = pw * B % MOD;
      for (i = 0; i < m; i++) { hp = (hp * B + code(p[i])) % MOD; ht = (ht * B + code(t[i])) % MOD; }
      var hashes = [], F = [], found = 0, fake = 0;
      var pic = function (at, cls) {
        var s = V.text(52, 40, 'text', 'v-s', 'end');
        for (var j = 0; j < n; j++) s += V.rect(60 + j * 32, 20, 28, 30, j >= at && j < at + m ? cls : '', 4) + V.text(74 + j * 32, 40, t[j], 'v-s');
        s += V.text(52, 74, 'hash', 'v-s', 'end');
        for (j = 0; j < hashes.length; j++) s += V.text(74 + j * 32, 74, String(hashes[j]), j === at ? 'v-lab' : 'v-s');
        s += V.text(60, 104, 'pattern "' + p + '" hashes to ' + hp + ' (base 26, modulo 23)', 'v-s', 'start');
        return V.svg(Math.max(360, 80 + n * 32), 116, s);
      };
      F.push(V.frame(pic(-1, ''), 'Hash the pattern and the first window of ' + m + ' letters. Every later window comes from the one before it in O(1).'));
      for (i = 0; i + m <= n; i++) {
        hashes.push(ht);
        var real = t.substr(i, m) === p, msg;
        if (ht !== hp) msg = 'Window at ' + i + ' hashes to ' + ht + ', not ' + hp + ': skip it without comparing letters.';
        else if (real) { found++; msg = 'Window at ' + i + ' hashes to ' + hp + ' too. Comparing the letters confirms a match.'; }
        else { fake++; msg = 'Window at ' + i + ' also hashes to ' + hp + ', but the letters differ: a collision. That is why every hit is checked.'; }
        F.push(V.frame(pic(i, ht !== hp ? 'hi' : real ? 'ok' : 'bad'), msg));
        if (i + m < n) ht = (((ht - code(t[i]) * pw % MOD + MOD) % MOD) * B + code(t[i + m])) % MOD;
      }
      F.push(V.frame(pic(-1, ''), found + ' match' + (found === 1 ? '' : 'es') + ' and ' + fake + ' collision' + (fake === 1 ? '' : 's') + '. With a modulus of 23, about 1 window in 23 collides; real code uses one near a billion, or two of them.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['manacher'] = {
    title: 'Manacher\'s algorithm, centre by centre',
    label: 'A word of up to 10 letters:',
    run: function (args) {
      var w = String(args).trim();
      if (!w || w.length > 10 || /\s/.test(w)) throw new Error('Give one word of 1 to 10 letters, with no spaces.');
      var t = '#' + w.split('').join('#') + '#', n = t.length, P = [], c = 0, r = 0, F = [], best = 0, bestAt = 0;
      var pic = function (i, mirror) {
        var s = '';
        for (var j = 0; j < n; j++) {
          var inBox = r > 0 && j >= c - P[c] && j <= c + P[c];
          var cls = j === i ? 'hot' : j === mirror ? 'ok' : inBox ? 'hi' : '';
          s += V.rect(10 + j * 28, 10, 25, 28, cls, 3) + V.text(22 + j * 28, 29, t[j], 'v-s');
          if (j < P.length) s += V.text(22 + j * 28, 58, String(P[j]), j === i ? 'v-lab' : 'v-s');
        }
        return V.svg(Math.max(320, 20 + n * 28), 70, s);
      };
      F.push(V.frame(pic(-1, -1), 'Put # between the letters and at both ends, so every palindrome has a middle. P[i] will be the length of the palindrome centred at i, counted in letters of the word.'));
      for (var i = 0; i < n; i++) {
        var start = 0, mirror = -1, msg;
        if (i < r) { mirror = 2 * c - i; start = Math.min(r - i, P[mirror]); }
        var k = start;
        while (i - k - 1 >= 0 && i + k + 1 < n && t[i - k - 1] === t[i + k + 1]) k++;
        P.push(k);
        if (mirror >= 0) msg = 'Centre ' + i + ' is inside the palindrome around ' + c + ', so start from min(P[' + mirror + '] = ' + P[mirror] + ', ' + (r - i) + ') = ' + start + (k > start ? ', then grow past the edge to ' + k + '.' : '. Nothing to grow.');
        else msg = 'Centre ' + i + ' is past every palindrome seen so far, so expand from 0: P = ' + k + '.';
        if (i + k > r) { c = i; r = i + k; msg += ' This palindrome now reaches furthest right.'; }
        if (k > best) { best = k; bestAt = i; }
        F.push(V.frame(pic(i, mirror), msg));
      }
      var st = (bestAt - best) / 2;
      F.push(V.frame(pic(-1, -1), 'The longest palindrome is "' + w.substr(st, best) + '" (length ' + best + '), and there are ' + P.reduce(function (a, v) { return a + Math.floor((v + 1) / 2); }, 0) + ' palindromic substrings counted by position.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['doubling'] = {
    title: 'Sorting suffixes by doubling',
    label: 'A word of up to 10 letters:',
    run: function (args) {
      var w = String(args).trim();
      if (!w || w.length > 10 || /\s/.test(w)) throw new Error('Give one word of 1 to 10 letters, with no spaces.');
      var n = w.length, rank = [], sa = [], i, k = 1, F = [];
      for (i = 0; i < n; i++) { rank.push(w.charCodeAt(i)); sa.push(i); }
      var pic = function (rows, title) {
        var s = V.text(10, 16, title, 'v-s', 'start');
        rows.forEach(function (r, j) {
          var y = 26 + j * 26;
          s += V.text(30, y + 17, String(r.p), 'v-s') + V.text(70, y + 17, r.key, 'v-s');
          for (var c = 0; c < n - r.p; c++) s += V.rect(120 + c * 22, y, 20, 22, c < r.lit ? 'hi' : '', 3) + V.text(130 + c * 22, y + 15, w[r.p + c], 'v-s');
        });
        return V.svg(Math.max(320, 140 + n * 22), 36 + rows.length * 26, s);
      };
      var dense = function () { var order = sa.slice().sort(function (a, b) { return rank[a] - rank[b]; }); var r = []; var cur = 0; order.forEach(function (p, j) { if (j && rank[p] !== rank[order[j - 1]]) cur++; r[p] = cur; }); return r; };
      rank = dense();
      sa.sort(function (a, b) { return rank[a] - rank[b] || a - b; });
      F.push(V.frame(pic(sa.map(function (p) { return { p: p, key: String(rank[p]), lit: 1 }; }), 'start: sorted by first letter'), 'Round 0: each suffix gets a rank from its first letter alone. Equal letters share a rank.'));
      while (true) {
        var key = function (p) { return [rank[p], p + k < n ? rank[p + k] : -1]; };
        sa.sort(function (a, b) { var x = key(a), y = key(b); return x[0] - y[0] || x[1] - y[1]; });
        var nr = []; nr[sa[0]] = 0;
        for (i = 1; i < n; i++) { var x = key(sa[i]), y = key(sa[i - 1]); nr[sa[i]] = nr[sa[i - 1]] + (x[0] !== y[0] || x[1] !== y[1] ? 1 : 0); }
        var kk = k;
        F.push(V.frame(pic(sa.map(function (p) { var q = key(p); return { p: p, key: '(' + q[0] + ',' + q[1] + ')', lit: Math.min(2 * kk, n - p) }; }), 'sorted by the first ' + (2 * kk) + ' letters'), 'Sort by the pair (rank of the first ' + kk + ' letters, rank of the next ' + kk + ' letters, or −1 past the end). Both halves are already ranked, so each round sorts by ' + (2 * kk) + ' letters.'));
        rank = nr;
        if (rank[sa[n - 1]] === n - 1) break;
        k *= 2;
      }
      F.push(V.frame(pic(sa.map(function (p) { return { p: p, key: String(rank[p]), lit: 0 }; }), 'the suffix array: ' + sa.join(' ')), 'All ranks are different, so the order is final. Each round doubles the letters compared, so about log₂ n rounds suffice.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['aho'] = {
    title: 'Aho-Corasick: one pass over the text',
    label: 'Patterns, then ";", then the text (letters only, text up to 16):',
    run: function (args) {
      var parts = String(args).split(';');
      if (parts.length !== 2) throw new Error('Write the patterns, a semicolon, then the text.');
      var pats = parts[0].trim().split(/\s+/).filter(Boolean), text = parts[1].trim();
      if (!pats.length || pats.length > 6 || !pats.every(function (p) { return /^[a-z]{1,8}$/.test(p); }) || !/^[a-z]{1,16}$/.test(text)) throw new Error('Give 1 to 6 patterns of up to 8 letters, and a text of up to 16 letters.');
      var go = [{}], fail = [0], str = [''], out = [[]], i;
      pats.forEach(function (p) {
        var v = 0;
        for (var j = 0; j < p.length; j++) { var c = p[j]; if (go[v][c] === undefined) { go.push({}); fail.push(0); str.push(str[v] + c); out.push([]); go[v][c] = go.length - 1; } v = go[v][c]; }
        if (out[v].indexOf(p) < 0) out[v].push(p);
      });
      var q = Object.keys(go[0]).map(function (c) { return go[0][c]; });
      while (q.length) {
        var v = q.shift();
        Object.keys(go[v]).forEach(function (c) {
          var u = go[v][c], f = fail[v];
          while (f && go[f][c] === undefined) f = fail[f];
          fail[u] = (go[f][c] !== undefined && go[f][c] !== u) ? go[f][c] : 0;
          q.push(u);
        });
      }
      var F = [], node = 0, found = [];
      var pic = function (at, note) {
        var s = '';
        for (var j = 0; j < text.length; j++) s += V.rect(10 + j * 28, 10, 25, 28, j === at ? 'hot' : j < at ? 'hi' : '', 3) + V.text(22 + j * 28, 29, text[j], 'v-s');
        s += V.text(10, 62, 'state: "' + str[node] + '"', 'v-lab', 'start');
        s += V.text(10, 86, 'found so far: ' + (found.length ? found.join(', ') : 'nothing'), 'v-s', 'start');
        return V.svg(Math.max(360, 20 + text.length * 28), 98, s);
      };
      F.push(V.frame(pic(-1), 'The patterns ' + pats.join(', ') + ' are in one trie. The state is the longest end of the text read so far that is also the start of some pattern.'));
      for (i = 0; i < text.length; i++) {
        var c = text[i], steps = [];
        while (node && go[node][c] === undefined) { steps.push('"' + str[node] + '" → "' + str[fail[node]] + '"'); node = fail[node]; }
        node = go[node][c] !== undefined ? go[node][c] : 0;
        var hits = [];
        for (var u = node; u; u = fail[u]) out[u].forEach(function (p) { hits.push(p + ' at ' + (i - p.length + 1)); });
        found = found.concat(hits);
        var msg = 'Read "' + c + '"' + (steps.length ? ': no child, so follow failure links ' + steps.join(', ') + ', then step' : '') + ' to "' + str[node] + '".';
        if (hits.length) msg += ' Following links from here reports ' + hits.join(' and ') + '.';
        F.push(V.frame(pic(i), msg));
      }
      F.push(V.frame(pic(text.length), 'One pass: ' + found.length + ' match' + (found.length === 1 ? '' : 'es') + ', and the text pointer never moved back.'));
      return F;
    },
  };
})();
