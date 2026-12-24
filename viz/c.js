// Animations for the Hashing line.
(function () {
  var V = window.JViz;
  var fnv1a = function (s) {
    var bytes = unescape(encodeURIComponent(s)), h = 2166136261;
    for (var i = 0; i < bytes.length; i++) { h ^= bytes.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  };
  V.fnv1a = fnv1a;

  V.kinds['probe'] = {
    title: 'Linear probing',
    label: 'Words to insert (up to 10):',
    run: function (args) {
      var words = String(args).trim().toLowerCase().split(/\s+/).filter(Boolean), CAP = 11, F = [];
      if (!words.length || words.length > 10) throw new Error('Use 1 to 10 words.');
      var slot = []; for (var i = 0; i < CAP; i++) slot.push('');
      var total = 0, n = 0;
      var draw = function (cur, path) {
        var s = '';
        for (var i = 0; i < CAP; i++) {
          var y = 10 + i * 28, cls = i === cur ? 'ok' : path.indexOf(i) >= 0 ? 'hot' : slot[i] ? 'hi' : '';
          s += V.rect(10, y, 30, 24, 'mut', 3) + V.text(25, y + 17, i, 'v-s') + V.rect(46, y, 96, 24, cls, 3) + V.text(94, y + 17, slot[i], 'v-s');
        }
        s += V.text(160, 24, 'load factor ' + n + ' / ' + CAP + ' = ' + (n / CAP).toFixed(2), 'v-s', 'start');
        if (n) s += V.text(160, 44, 'average probes per insert ' + (total / n).toFixed(2), 'v-s', 'start');
        return V.svg(420, 20 + CAP * 28, s);
      };
      F.push(V.frame(draw(-1, []), '11 empty slots. Each word goes to fnv1a(word) % 11, or the next free slot after it.'));
      words.forEach(function (w) {
        var h = fnv1a(w), home = h % CAP, i = home, path = [];
        if (slot.indexOf(w) >= 0) { F.push(V.frame(draw(slot.indexOf(w), []), '<b>' + w + '</b> is already in the table: nothing to add.')); return; }
        while (slot[i]) { path.push(i); i = (i + 1) % CAP; }
        slot[i] = w; n++; total += path.length + 1;
        F.push(V.frame(draw(i, path), '<b>' + w + '</b>: fnv1a = ' + h + ', home slot ' + home + '. ' + (path.length ? 'Taken, so it steps past ' + path.length + ' full slot' + (path.length > 1 ? 's' : '') + ' to slot ' + i + ' (' + (path.length + 1) + ' probes).' : 'Free: 1 probe.')));
      });
      F.push(V.frame(draw(-1, []), 'Done. ' + n + ' words, ' + total + ' probes in all. Fuller tables make longer runs, so real tables resize long before they fill up.'));
      return F;
    },
  };
  V.kinds['two-sum'] = {
    title: 'Two-sum with a map',
    label: 'Numbers | target:',
    run: function (args) {
      var p = V.parts(args), a = V.nums(p[0]), t = +p[1], F = [];
      if (isNaN(t) || a.length < 2 || a.length > 12) throw new Error('Use 2 to 12 numbers, a bar, then a target.');
      var map = {}, keys = [];
      var draw = function (j, hit) {
        var body = V.array(a, { w: 46, h: 36, cls: function (i) { return i === j ? (hit !== undefined ? 'ok' : 'hot') : i === hit ? 'ok' : i < j ? 'hi' : ''; } });
        return V.svg(Math.max(340, 20 + a.length * 46), 120, body + V.text(10, 106, 'map (value → index): ' + (keys.length ? keys.map(function (k) { return k + '→' + map[k]; }).join('  ') : 'empty'), 'v-s', 'start'));
      };
      F.push(V.frame(draw(-1), 'Target ' + t + '. One pass; the map remembers the numbers already seen.'));
      for (var j = 0; j < a.length; j++) {
        var need = t - a[j];
        if (map.hasOwnProperty(need)) { F.push(V.frame(draw(j, map[need]), 'At ' + a[j] + ': need ' + t + ' − ' + a[j] + ' = ' + need + ', and the map has it at index ' + map[need] + '. <b>Pair (' + map[need] + ', ' + j + ')</b> after ' + (j + 1) + ' look-ups.')); return F; }
        var cap = 'At ' + a[j] + ': need ' + need + ', not seen yet.';
        if (!map.hasOwnProperty(a[j])) { map[a[j]] = j; keys.push(a[j]); cap += ' Remember ' + a[j] + ' → ' + j + '.'; }
        F.push(V.frame(draw(j), cap));
      }
      F.push(V.frame(draw(-1), 'No pair adds up to ' + t + '. Still only ' + a.length + ' look-ups.'));
      return F;
    },
  };
  V.kinds['lru'] = {
    title: 'An LRU cache of capacity 3',
    label: 'Operations (put k, get k), separated by commas:',
    run: function (args) {
      var ops = String(args).split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean), CAP = 3, F = [], order = [], hits = 0, misses = 0;
      if (!ops.length || ops.length > 14) throw new Error('Use 1 to 14 operations.');
      var draw = function (hl, gone) {
        var s = V.text(10, 20, 'front (most recent) → back (least recent)', 'v-s', 'start');
        for (var i = 0; i < CAP; i++) {
          var k = order[i];
          s += V.rect(10 + i * 78, 32, 70, 38, k === undefined ? 'mut' : k === hl ? 'ok' : '', 6) + V.text(45 + i * 78, 57, k === undefined ? '' : k);
        }
        if (gone !== undefined) s += V.rect(270, 32, 70, 38, 'hot', 6) + V.text(305, 57, gone) + V.text(305, 88, 'evicted', 'v-s');
        s += V.text(10, 112, 'hits ' + hits + ', misses ' + misses, 'v-s', 'start');
        return V.svg(360, 124, s);
      };
      F.push(V.frame(draw(), 'An empty cache with room for 3 keys.'));
      ops.forEach(function (op) {
        var m = op.match(/^(put|get) (-?\d+)$/);
        if (!m) throw new Error('Unknown operation: ' + op + '. Use put k or get k.');
        var k = +m[2], at = order.indexOf(k), gone;
        if (m[1] === 'get') {
          if (at < 0) { misses++; F.push(V.frame(draw(), 'get ' + k + ': not in the map, a <b>miss</b>.')); return; }
          hits++; order.splice(at, 1); order.unshift(k);
          F.push(V.frame(draw(k), 'get ' + k + ': the map finds its node, a <b>hit</b>. It moves to the front.'));
        } else {
          if (at >= 0) { order.splice(at, 1); order.unshift(k); F.push(V.frame(draw(k), 'put ' + k + ': already cached; update the value and move it to the front.')); return; }
          if (order.length === CAP) gone = order.pop();
          order.unshift(k);
          F.push(V.frame(draw(k, gone), 'put ' + k + ': new key at the front.' + (gone !== undefined ? ' The cache was full, so ' + gone + ' at the back (least recently used) is evicted and removed from the map.' : '')));
        }
      });
      F.push(V.frame(draw(), 'Done: ' + hits + ' hit' + (hits === 1 ? '' : 's') + ' and ' + misses + ' miss' + (misses === 1 ? '' : 'es') + '. Every step was O(1).'));
      return F;
    },
  };
})();
