// Built by tools/bundle-viz.mjs from viz/*.js. Edit those files, not this one.

// ===== 00-core.js
// Junction: step-through animations. Each kind turns its input into a list of frames;
// a frame is an SVG drawing plus a sentence saying what happened. No libraries.
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var V = window.JViz = { kinds: {}, esc: esc };

  // ---------- drawing helpers (all return SVG strings)
  V.svg = function (w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img">' + body + '</svg>'; };
  // put a finished drawing inside a bigger one at (x, y)
  V.place = function (svg, x, y) { return svg.replace('<svg ', '<svg x="' + x + '" y="' + y + '" ').replace(' role="img"', ''); };
  V.size = function (svg) { var m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); return m ? [+m[1], +m[2]] : [0, 0]; };
  V.text = function (x, y, t, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || 'v-t') + '" text-anchor="' + (anchor || 'middle') + '">' + esc(t) + '</text>'; };
  V.rect = function (x, y, w, h, cls, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx == null ? 6 : rx) + '" class="v-cell ' + (cls || '') + '"/>'; };
  V.circle = function (x, y, r, cls) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="v-cell ' + (cls || '') + '"/>'; };
  V.line = function (x1, y1, x2, y2, cls, arrow) {
    var s = '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="v-edge ' + (cls || '') + '"/>';
    if (arrow) {
      var a = Math.atan2(y2 - y1, x2 - x1), L = 10;
      var p = [[x2, y2], [x2 - L * Math.cos(a - 0.4), y2 - L * Math.sin(a - 0.4)], [x2 - L * Math.cos(a + 0.4), y2 - L * Math.sin(a + 0.4)]];
      s += '<polygon points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" class="v-arr"/>';
    }
    return s;
  };
  // A row of boxes. vals: array; cls(i) -> class; marks: {i: 'label'} drawn under (pointers); idx: show indices
  V.array = function (vals, o) {
    o = o || {};
    var w = o.w || 46, h = o.h || 42, x0 = o.x || 10, y0 = o.y || 22, s = '';
    if (o.title) s += V.text(x0, y0 - 8, o.title, 'v-lab', 'start');
    vals.forEach(function (v, i) {
      var x = x0 + i * w;
      s += V.rect(x, y0, w - 4, h, o.cls ? o.cls(i, v) : '');
      s += V.text(x + (w - 4) / 2, y0 + h / 2 + 5, v === null || v === undefined ? '' : v);
      if (o.idx !== false) s += V.text(x + (w - 4) / 2, y0 + h + 14, i, 'v-s');
    });
    var marks = o.marks || {}, stack = {};
    Object.keys(marks).forEach(function (k) {
      var i = +k; if (isNaN(i) || i < -1 || i > vals.length) return;
      var x = x0 + i * w + (w - 4) / 2, lvl = stack[i] = (stack[i] || 0) + 1;
      var y = y0 + h + 18 + lvl * 16;
      s += V.text(x, y, '▲ ' + marks[k], 'v-lab');
    });
    return s;
  };
  V.arrayH = function (n, o) { var nm = 0, m = (o && o.marks) || {}, c = {}; Object.keys(m).forEach(function (k) { c[k] = (c[k] || 0) + 1; nm = Math.max(nm, c[k]); }); return (o && o.y || 22) + (o && o.h || 42) + 24 + nm * 16; };
  // bars for sorting
  V.bars = function (vals, o) {
    o = o || {};
    var w = o.w || 34, H = o.h || 150, x0 = 10, y0 = 10, mx = Math.max.apply(null, vals.map(Math.abs).concat([1])), s = '';
    vals.forEach(function (v, i) {
      var bh = Math.max(4, H * Math.abs(v) / mx), x = x0 + i * w;
      s += V.rect(x, y0 + H - bh, w - 6, bh, o.cls ? o.cls(i, v) : '', 3);
      s += V.text(x + (w - 6) / 2, y0 + H + 16, v, 'v-s');
    });
    var marks = o.marks || {};
    Object.keys(marks).forEach(function (k) { var i = +k; s += V.text(x0 + i * w + (w - 6) / 2, y0 + H + 32, '▲ ' + marks[k], 'v-lab'); });
    return V.svg(x0 * 2 + vals.length * w, y0 + H + 42, s);
  };
  // binary tree from a heap-style array (null = empty). cls(i) per node; labels
  V.heapTree = function (arr, o) {
    o = o || {};
    var n = arr.length; if (!n) return V.svg(200, 40, V.text(100, 25, '(empty)', 'v-s'));
    var depth = Math.floor(Math.log2(n)) + 1, W = Math.max(300, Math.pow(2, depth - 1) * 52), H = depth * 64 + 10, s = '';
    var pos = function (i) { var d = Math.floor(Math.log2(i + 1)), k = i + 1 - Math.pow(2, d), slots = Math.pow(2, d); return [W * (k + 0.5) / slots, 30 + d * 64]; };
    for (var i = 1; i < n; i++) if (arr[i] !== null && arr[i] !== undefined) { var a = pos(i), b = pos((i - 1) >> 1); s += V.line(b[0], b[1], a[0], a[1], o.ecls ? o.ecls(i) : ''); }
    for (i = 0; i < n; i++) if (arr[i] !== null && arr[i] !== undefined) { var p = pos(i); s += V.circle(p[0], p[1], 20, o.cls ? o.cls(i) : ''); s += V.text(p[0], p[1] + 5, arr[i]); if (o.idx) s += V.text(p[0] + 24, p[1] - 16, i, 'v-s', 'start'); }
    return V.svg(W, H, s);
  };
  // pointer tree: node = {v, l, r, id}; layout by inorder position
  V.tree = function (root, o) {
    o = o || {};
    if (!root) return V.svg(200, 40, V.text(100, 25, '(empty tree)', 'v-s'));
    var xs = 0, nodes = [], maxd = 0;
    (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n._x = xs++; n._d = d; maxd = Math.max(maxd, d); nodes.push(n); walk(n.r, d + 1); })(root, 0);
    var gx = 48, gy = 62, W = Math.max(240, xs * gx + 20) + (o.note ? 40 : 0), H = (maxd + 1) * gy + 10, s = '';
    var P = function (n) { return [20 + n._x * gx + gx / 2 - 10, 30 + n._d * gy]; };
    nodes.forEach(function (n) { [n.l, n.r].forEach(function (c) { if (c) { var a = P(n), b = P(c); s += V.line(a[0], a[1], b[0], b[1], o.ecls ? o.ecls(n, c) : ''); } }); });
    nodes.forEach(function (n) { var p = P(n); s += V.circle(p[0], p[1], 19, o.cls ? o.cls(n) : ''); s += V.text(p[0], p[1] + 5, n.v); if (o.note) { var t = o.note(n); if (t !== null && t !== undefined && t !== '') s += V.text(p[0] + 22, p[1] - 14, t, 'v-s', 'start'); } });
    return V.svg(W, H, s);
  };
  // graph with given positions: nodes [{id, x, y}], edges [{u, v, w}]
  V.graph = function (nodes, edges, o) {
    o = o || {};
    var W = o.W || 520, H = o.H || 300, s = '', by = {};
    nodes.forEach(function (n) { by[n.id] = n; });
    edges.forEach(function (e, k) {
      var a = by[e.u], b = by[e.v], r = 21, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      var x1 = a.x + dx / d * r, y1 = a.y + dy / d * r, x2 = b.x - dx / d * r, y2 = b.y - dy / d * r;
      s += V.line(x1, y1, x2, y2, o.ecls ? o.ecls(e, k) : '', o.directed);
      if (e.w !== undefined && e.w !== null) { var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = -dy / d * 11, ny = dx / d * 11; var lw = Math.max(22, String(e.w).length * 7.5 + 6); s += '<rect x="' + (mx + nx - lw / 2) + '" y="' + (my + ny - 9) + '" width="' + lw + '" height="17" rx="4" class="v-cell mut"/>' + V.text(mx + nx, my + ny + 4, e.w, 'v-s'); }
    });
    nodes.forEach(function (n) { s += V.circle(n.x, n.y, 20, o.cls ? o.cls(n) : ''); s += V.text(n.x, n.y + 5, n.label !== undefined ? n.label : n.id); if (o.note) { var t = o.note(n); if (t !== null && t !== undefined && t !== '') s += V.text(n.x, n.y - 26, t, 'v-lab'); } });
    return V.svg(W, H, s);
  };
  // circle layout for n nodes
  V.ring = function (ids, W, H) { var n = ids.length; return ids.map(function (id, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; return { id: id, x: W / 2 + (W / 2 - 34) * Math.cos(a), y: H / 2 + (H / 2 - 34) * Math.sin(a) }; }); };
  // table / grid: rows of cells, optional headers
  V.grid = function (rows, o) {
    o = o || {};
    var cw = o.cw || 40, ch = o.ch || 34, x0 = o.rowHead ? 50 : 10, y0 = o.colHead ? 34 : 10, s = '';
    if (o.colHead) o.colHead.forEach(function (t, j) { s += V.text(x0 + j * cw + cw / 2, 24, t, 'v-s'); });
    rows.forEach(function (r, i) {
      if (o.rowHead) s += V.text(40, y0 + i * ch + ch / 2 + 5, o.rowHead[i], 'v-s', 'end');
      r.forEach(function (v, j) { s += V.rect(x0 + j * cw, y0 + i * ch, cw - 3, ch - 3, o.cls ? o.cls(i, j, v) : '', 3); s += V.text(x0 + j * cw + (cw - 3) / 2, y0 + i * ch + ch / 2 + 3, v === null || v === undefined ? '' : v, o.small ? 'v-s' : 'v-t'); });
    });
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }).concat([1]));
    return V.svg(x0 + cols * cw + 10, y0 + rows.length * ch + 10, s);
  };
  // linked list: vals, cls(i), labels {i: 'head'}, cyclicTo index or null
  V.list = function (vals, o) {
    o = o || {};
    var w = 78, x0 = 14, y0 = 26, s = '';
    vals.forEach(function (v, i) {
      var x = x0 + i * w;
      s += V.rect(x, y0, 42, 34, o.cls ? o.cls(i) : '', 5) + V.rect(x + 42, y0, 14, 34, 'mut', 3);
      s += V.text(x + 21, y0 + 22, v);
      if (i < vals.length - 1) s += V.line(x + 52, y0 + 17, x + w - 2, y0 + 17, o.ecls ? o.ecls(i) : '', true);
      else if (o.cycleTo === null || o.cycleTo === undefined) s += V.text(x + 70, y0 + 22, o.dbl ? '' : 'null', 'v-s');
    });
    if (o.cycleTo !== null && o.cycleTo !== undefined && vals.length) {
      var xa = x0 + (vals.length - 1) * w + 49, xb = x0 + o.cycleTo * w + 21;
      s += '<path d="M' + xa + ' ' + (y0 + 34) + ' C ' + xa + ' ' + (y0 + 80) + ', ' + xb + ' ' + (y0 + 80) + ', ' + xb + ' ' + (y0 + 40) + '" class="v-edge hot"/>' + V.line(xb, y0 + 46, xb, y0 + 36, 'hot', true);
    }
    var lab = o.labels || {}, st = {};
    Object.keys(lab).forEach(function (k) { var i = +k, lv = st[i] = (st[i] || 0) + 1; s += V.text(x0 + i * w + 21, y0 - 8 - (lv - 1) * 14 + (o.cycleTo != null ? 0 : 0), lab[k], 'v-lab'); });
    return V.svg(x0 + vals.length * w + 40, y0 + (o.cycleTo != null ? 90 : 50), s);
  };
  V.wrapArr = function (vals, o) { return V.svg(Math.max(240, 20 + vals.length * ((o && o.w) || 46)), V.arrayH(vals.length, o), V.array(vals, o)); };

  // ---------- input parsing helpers
  V.nums = function (s) { var a = String(s).trim().split(/[\s,]+/).filter(Boolean).map(Number); if (a.some(isNaN)) throw new Error('Use numbers separated by spaces.'); return a; };
  V.parts = function (s) { return String(s).split('|').map(function (x) { return x.trim(); }); };
  V.frame = function (svg, cap) { return { svg: svg, cap: cap }; };

  // ---------- the player
  function player(fig) {
    var kind = V.kinds[fig.dataset.kind];
    var stage = fig.querySelector('.vz-stage');
    if (!kind) { stage.innerHTML = '<p class="vz-cap">Animation "' + esc(fig.dataset.kind) + '" is missing.</p>'; return; }
    var top = document.createElement('div'); top.className = 'vz-top';
    top.innerHTML = '<span class="vz-t">' + esc(kind.title || 'Step through it') + '</span><button type="button" data-a="first" aria-label="First step">⏮</button><button type="button" data-a="prev" aria-label="Previous step">◀</button><button type="button" class="play" data-a="play">Play ▶</button><button type="button" data-a="next" aria-label="Next step">▶</button><button type="button" data-a="last" aria-label="Last step">⏭</button><span class="vz-n"></span>';
    var pic = document.createElement('div'); pic.className = 'vz-svg';
    var cap = document.createElement('p'); cap.className = 'vz-cap';
    stage.append(top, pic, cap);
    var form = null, inp = null, err = null;
    if (fig.dataset.input === '1' && kind.input !== false) {
      form = document.createElement('form'); form.className = 'vz-in';
      form.innerHTML = '<label>' + esc(kind.label || 'Try your own input:') + '</label><input type="text" spellcheck="false"><button type="submit" class="btn sm">Use it</button><span class="vz-err" hidden></span>';
      stage.append(form); inp = form.querySelector('input'); err = form.querySelector('.vz-err'); inp.value = fig.dataset.args;
    }
    var frames = [], i = 0, timer = null;
    var btn = function (a) { return top.querySelector('[data-a=' + a + ']'); };
    function show() {
      var f = frames[i] || { svg: '', cap: '' };
      pic.innerHTML = f.svg; cap.innerHTML = f.cap;
      top.querySelector('.vz-n').textContent = 'step ' + (i + 1) + ' / ' + frames.length;
      btn('first').disabled = btn('prev').disabled = i === 0;
      btn('next').disabled = btn('last').disabled = i >= frames.length - 1;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } btn('play').textContent = 'Play ▶'; }
    function load(args) {
      try { frames = kind.run(args); if (!frames.length) throw new Error('Nothing to show.'); i = 0; stop(); show(); if (err) err.hidden = true; return true; }
      catch (e) { if (err) { err.textContent = e.message; err.hidden = false; } return false; }
    }
    top.addEventListener('click', function (e) {
      var a = e.target.closest('button'); if (!a) return; a = a.dataset.a;
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i >= frames.length - 1) i = 0;
        btn('play').textContent = 'Pause ❚❚'; show();
        timer = setInterval(function () { if (i >= frames.length - 1) { stop(); return; } i++; show(); }, kind.speed || 900);
        return;
      }
      stop();
      if (a === 'first') i = 0; if (a === 'last') i = frames.length - 1;
      if (a === 'prev') i = Math.max(0, i - 1); if (a === 'next') i = Math.min(frames.length - 1, i + 1);
      show();
    });
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); load(inp.value); });
    if (!load(fig.dataset.args)) { pic.innerHTML = ''; cap.textContent = 'This animation could not start.'; }
  }
  V.start = function () { Array.prototype.forEach.call(document.querySelectorAll('.viz'), player); };
})();

// ===== a.js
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

// ===== b.js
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

// ===== c.js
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

// ===== d.js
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

// ===== e.js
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

// ===== f.js
// Animations for the Graphs line.
(function () {
  var V = window.JViz;
  // parse "0-1 0>2 a-b:4" into {ids, edges:[{u,v,w,dir}], directed}
  V.parseEdges = function (args, maxV) {
    var toks = String(args).trim().split(/\s+/).filter(Boolean), ids = [], edges = [], directed = false;
    if (!toks.length || toks.length > 30) throw new Error('Give 1 to 30 edges like 0-1, 0>1 or 0-1:4.');
    toks.forEach(function (t) {
      var m = /^([A-Za-z0-9]+)([->])([A-Za-z0-9]+)(?::(-?\d+))?$/.exec(t);
      if (!m) throw new Error('Could not read "' + t + '". Use u-v, u>v, or add :weight.');
      [m[1], m[3]].forEach(function (x) { if (ids.indexOf(x) < 0) ids.push(x); });
      if (m[2] === '>') directed = true;
      edges.push({ u: m[1], v: m[3], w: m[4] === undefined ? undefined : +m[4], dir: m[2] === '>' });
    });
    if (ids.length > (maxV || 12)) throw new Error('Use at most ' + (maxV || 12) + ' vertices.');
    ids.sort(function (a, b) { return isNaN(a) || isNaN(b) ? (a < b ? -1 : a > b ? 1 : 0) : a - b; });
    return { ids: ids, edges: edges, directed: directed };
  };
  V.kinds['graph-build'] = {
    title: 'From an edge list to an adjacency list',
    label: 'Edges (u-v undirected, u>v one-way):',
    run: function (args) {
      var g = V.parseEdges(args, 10), adj = {}, F = [];
      g.ids.forEach(function (id) { adj[id] = []; });
      var nodes = V.ring(g.ids, 300, 260);
      var pic = function (k) {
        var es = g.edges.slice(0, k).map(function (e) { return { u: e.u, v: e.v }; });
        var gr = V.graph(nodes, es, { W: 300, H: 260, directed: g.directed, ecls: function (e, i) { return i === k - 1 ? 'hot' : ''; } });
        var rows = '';
        g.ids.forEach(function (id, r) { rows += V.rect(0, r * 30, 30, 26, 'hot', 3) + V.text(15, r * 30 + 18, id); adj[id].forEach(function (v, c) { rows += V.rect(38 + c * 30, r * 30, 26, 26, 'hi', 3) + V.text(51 + c * 30, r * 30 + 18, v); }); });
        var lst = V.svg(260, g.ids.length * 30, rows);
        return V.svg(580, Math.max(260, g.ids.length * 30 + 10), V.place(gr, 0, 0) + V.place(lst, 310, 10));
      };
      F.push(V.frame(pic(0), 'Start with an empty list for each of the ' + g.ids.length + ' vertices.'));
      g.edges.forEach(function (e, i) {
        adj[e.u].push(e.v); if (!e.dir) adj[e.v].push(e.u);
        F.push(V.frame(pic(i + 1), 'Edge ' + e.u + (e.dir ? ' → ' : ' – ') + e.v + ': add ' + e.v + ' to ' + e.u + '\u2019s list' + (e.dir ? ' only (one-way).' : ', and ' + e.u + ' to ' + e.v + '\u2019s list.')));
      });
      var total = g.ids.reduce(function (a, id) { return a + adj[id].length; }, 0);
      F.push(V.frame(pic(g.edges.length), 'Done: ' + g.edges.length + ' edges gave ' + total + ' list entries.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bfs'] = {
    title: 'Breadth-first search',
    label: 'Edges, then "start" and a vertex:',
    run: function (args) {
      var m = /^(.*?)\s+start\s+(\S+)\s*$/i.exec(String(args));
      if (!m) throw new Error('End with: start 0');
      var g = V.parseEdges(m[1], 12), s = m[2];
      if (g.ids.indexOf(s) < 0) throw new Error('The start vertex is not in the graph.');
      var adj = {}; g.ids.forEach(function (id) { adj[id] = []; });
      g.edges.forEach(function (e) { adj[e.u].push(e.v); if (!e.dir) adj[e.v].push(e.u); });
      var nodes = V.ring(g.ids, 420, 300), es = g.edges.map(function (e) { return { u: e.u, v: e.v }; });
      var dist = {}, par = {}, q = [s], done = {}, F = [];
      dist[s] = 0;
      var pic = function (cur) {
        return V.graph(nodes, es, { W: 420, H: 300, directed: g.directed,
          cls: function (n) { return n.id === cur ? 'hot' : done[n.id] ? 'ok' : dist[n.id] !== undefined ? 'hi' : ''; },
          ecls: function (e) { return par[e.v] === e.u || (!g.directed && par[e.u] === e.v) ? 'hi' : ''; },
          note: function (n) { return dist[n.id] !== undefined ? dist[n.id] : ''; } });
      };
      F.push(V.frame(pic(null), 'Start at ' + s + ' with distance 0. The queue holds [' + s + '].'));
      while (q.length) {
        var u = q.shift(), found = [];
        adj[u].forEach(function (v) { if (dist[v] === undefined) { dist[v] = dist[u] + 1; par[v] = u; q.push(v); found.push(v); } });
        F.push(V.frame(pic(u), 'Take ' + u + ' (distance ' + dist[u] + ') from the queue. ' + (found.length ? 'New: ' + found.join(', ') + ' at distance ' + (dist[u] + 1) + '.' : 'No new neighbours.') + ' Queue: [' + q.join(', ') + '].'));
        done[u] = true;
      }
      var unreached = g.ids.filter(function (id) { return dist[id] === undefined; });
      F.push(V.frame(pic(null), 'Done. Blue edges form the shortest-path tree.' + (unreached.length ? ' Not reachable: ' + unreached.join(', ') + '.' : '')));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['dfs'] = {
    title: 'Depth-first search',
    label: 'Edges (u-v, or u>v for one-way):',
    run: function (args) {
      var g = V.parseEdges(args, 12), adj = {};
      g.ids.forEach(function (id) { adj[id] = []; });
      g.edges.forEach(function (e) { if (e.u === e.v) return; adj[e.u].push(e.v); if (!e.dir) adj[e.v].push(e.u); });
      var nodes = V.ring(g.ids, 420, 300), es = g.edges.filter(function (e) { return e.u !== e.v; }).map(function (e) { return { u: e.u, v: e.v }; });
      var tin = {}, tout = {}, comp = {}, par = {}, onPath = {}, clock = 0, c = -1, F = [];
      var cols = ['ok', 'mut', 'bad', 'hi'];
      var pic = function (cur) {
        return V.graph(nodes, es, { W: 420, H: 300, directed: g.directed,
          cls: function (n) { return n.id === cur ? 'hot' : onPath[n.id] ? 'hi' : tout[n.id] !== undefined ? cols[comp[n.id] % 4] : ''; },
          ecls: function (e) { return par[e.v] === e.u || (!g.directed && par[e.u] === e.v) ? 'hi' : ''; },
          note: function (n) { return tin[n.id] === undefined ? '' : tin[n.id] + '/' + (tout[n.id] === undefined ? '…' : tout[n.id]); } });
      };
      var go = function (u) {
        tin[u] = clock++; comp[u] = c; onPath[u] = true;
        F.push(V.frame(pic(u), 'Enter ' + u + ' at time ' + tin[u] + '.'));
        adj[u].forEach(function (v) {
          if (tin[v] === undefined) { par[v] = u; go(v); F.push(V.frame(pic(u), 'Back at ' + u + '; try its next neighbour.')); }
        });
        onPath[u] = false; tout[u] = clock++;
        F.push(V.frame(pic(null), 'All neighbours of ' + u + ' are done: leave it at time ' + tout[u] + '.'));
      };
      g.ids.forEach(function (s) { if (tin[s] === undefined) { c++; F.push(V.frame(pic(null), 'Start a new search from ' + s + ' (component ' + (c + 1) + ').')); go(s); } });
      F.push(V.frame(pic(null), 'Done: ' + (c + 1) + ' search' + (c ? 'es' : '') + ' from the outer loop, so ' + (c + 1) + ' component' + (c ? 's' : '') + (g.directed ? ' of reachability.' : '.')));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['kahn'] = {
    title: 'Topological sort with Kahn\u2019s algorithm',
    label: 'One-way edges u>v (u before v):',
    run: function (args) {
      var g = V.parseEdges(args, 12), adj = {}, ind = {}, F = [];
      if (g.edges.some(function (e) { return !e.dir; })) throw new Error('Use u>v edges: a topological order needs directions.');
      g.ids.forEach(function (id) { adj[id] = []; ind[id] = 0; });
      g.edges.forEach(function (e) { adj[e.u].push(e.v); ind[e.v]++; });
      var nodes = V.ring(g.ids, 420, 300), removed = {}, order = [];
      var pic = function (cur) {
        var es = g.edges.filter(function (e) { return !removed[e.u]; }).map(function (e) { return { u: e.u, v: e.v }; });
        return V.graph(nodes, es, { W: 420, H: 300, directed: true,
          cls: function (n) { return n.id === cur ? 'hot' : removed[n.id] ? 'ok' : ind[n.id] === 0 ? 'hi' : ''; },
          note: function (n) { return removed[n.id] ? '#' + (order.indexOf(n.id) + 1) : ind[n.id]; } });
      };
      var q = g.ids.filter(function (id) { return ind[id] === 0; });
      F.push(V.frame(pic(null), 'In-degrees counted. Ready (blue, in-degree 0): ' + (q.join(', ') || 'none') + '.'));
      while (q.length) {
        var u = q.shift(), freed = [];
        order.push(u);
        adj[u].forEach(function (v) { ind[v]--; if (ind[v] === 0) { q.push(v); freed.push(v); } });
        F.push(V.frame(pic(u), 'Output ' + u + ' and remove its edges.' + (freed.length ? ' Now ready: ' + freed.join(', ') + '.' : '') + ' Order so far: ' + order.join(' ')));
        removed[u] = true;
      }
      var stuck = g.ids.filter(function (id) { return !removed[id]; });
      F.push(V.frame(pic(null), stuck.length ? 'Stuck: ' + stuck.join(', ') + ' never reach in-degree 0, so the graph has a cycle and no topological order exists.' : 'Done. Topological order: ' + order.join(' ') + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['dsu'] = {
    title: 'Union-find: merging groups',
    label: 'Number of items, then pairs a-b to merge:',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/), n = +toks.shift();
      if (!(n >= 2 && n <= 14)) throw new Error('Start with the number of items, 2 to 14.');
      var pairs = toks.map(function (t) { var m = /^(\d+)-(\d+)$/.exec(t); if (!m || +m[1] >= n || +m[2] >= n) throw new Error('Pairs look like 0-1, with items below ' + n + '.'); return [+m[1], +m[2]]; });
      var parent = [], size = [], F = [];
      for (var i = 0; i < n; i++) { parent.push(i); size.push(1); }
      var pic = function (hl) {
        // lay out each tree: roots in a row, children below by depth
        var depth = function (x) { var d = 0; while (parent[x] !== x) { x = parent[x]; d++; } return d; };
        var cols = {}, col = 0, nodes = [], maxd = 0;
        var kids = {}; for (var x = 0; x < n; x++) { if (parent[x] !== x) (kids[parent[x]] = kids[parent[x]] || []).push(x); }
        var place = function (u, d) { maxd = Math.max(maxd, d); var ks = kids[u] || []; if (!ks.length) cols[u] = col++; else { ks.forEach(function (k) { place(k, d + 1); }); cols[u] = (cols[ks[0]] + cols[ks[ks.length - 1]]) / 2; } nodes.push({ id: u, x: 30 + cols[u] * 50, y: 30 + d * 64 }); };
        for (x = 0; x < n; x++) if (parent[x] === x) place(x, 0);
        var s = '', by = {}; nodes.forEach(function (m) { by[m.id] = m; });
        nodes.forEach(function (m) { if (parent[m.id] !== m.id) { var q = by[parent[m.id]]; s += V.line(m.x, m.y - 18, q.x, q.y + 18, hl && hl.indexOf(m.id) >= 0 ? 'hot' : '', true); } });
        nodes.forEach(function (m) { s += V.circle(m.x, m.y, 17, parent[m.id] === m.id ? 'hot' : hl && hl.indexOf(m.id) >= 0 ? 'ok' : 'hi') + V.text(m.x, m.y + 5, m.id); });
        return V.svg(Math.max(300, col * 50 + 20), (maxd + 1) * 64 + 10, s);
      };
      var groups = n;
      F.push(V.frame(pic(), n + ' items, each its own group (every node is a root).'));
      pairs.forEach(function (p) {
        var path = [];
        var find = function (x) { var r = x; while (parent[r] !== r) { path.push(r); r = parent[r]; } var y = x; while (parent[y] !== r) { var nx = parent[y]; parent[y] = r; y = nx; } return r; };
        var a = find(p[0]), b = find(p[1]);
        if (a === b) { F.push(V.frame(pic(path), 'union(' + p[0] + ', ' + p[1] + '): both roots are ' + a + ', so they are already together. (An edge here would close a cycle.)')); return; }
        if (size[a] < size[b]) { var t = a; a = b; b = t; }
        parent[b] = a; size[a] += size[b]; groups--;
        F.push(V.frame(pic([b]), 'union(' + p[0] + ', ' + p[1] + '): roots ' + a + ' and ' + b + '. The smaller tree (root ' + b + ') goes under ' + a + '. ' + groups + ' group' + (groups === 1 ? '' : 's') + ' left.'));
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['dijkstra'] = {
    title: 'Dijkstra\u2019s algorithm',
    label: 'Weighted edges u>v:w or u-v:w, then "start" and a vertex:',
    run: function (args) {
      var m = /^(.*?)\s+start\s+(\S+)\s*$/i.exec(String(args));
      if (!m) throw new Error('End with: start A');
      var g = V.parseEdges(m[1], 10), s = m[2], adj = {};
      if (g.ids.indexOf(s) < 0) throw new Error('The start vertex is not in the graph.');
      g.edges.forEach(function (e) { if (e.w === undefined) throw new Error('Give every edge a weight, like A>B:4.'); if (e.w < 0) throw new Error('Dijkstra needs non-negative weights.'); });
      g.ids.forEach(function (id) { adj[id] = []; });
      g.edges.forEach(function (e) { adj[e.u].push([e.v, e.w]); if (!e.dir) adj[e.v].push([e.u, e.w]); });
      var nodes = V.ring(g.ids, 440, 300), es = g.edges.map(function (e) { return { u: e.u, v: e.v, w: e.w }; });
      var dist = {}, par = {}, done = {}, F = [];
      dist[s] = 0;
      var pic = function (cur) {
        return V.graph(nodes, es, { W: 440, H: 300, directed: g.directed,
          cls: function (n) { return n.id === cur ? 'hot' : done[n.id] ? 'ok' : dist[n.id] !== undefined ? 'hi' : ''; },
          ecls: function (e) { return par[e.v] === e.u || (!g.directed && par[e.u] === e.v) ? 'hi' : ''; },
          note: function (n) { return dist[n.id] === undefined ? '∞' : dist[n.id]; } });
      };
      F.push(V.frame(pic(null), 'Start: ' + s + ' at distance 0, everything else at ∞.'));
      for (;;) {
        var u = null;
        g.ids.forEach(function (id) { if (!done[id] && dist[id] !== undefined && (u === null || dist[id] < dist[u])) u = id; });
        if (u === null) break;
        var changes = [];
        adj[u].forEach(function (p) { var v = p[0], w = p[1]; if (!done[v] && (dist[v] === undefined || dist[u] + w < dist[v])) { changes.push(v + ': ' + (dist[v] === undefined ? '∞' : dist[v]) + ' → ' + (dist[u] + w)); dist[v] = dist[u] + w; par[v] = u; } });
        done[u] = true;
        F.push(V.frame(pic(u), 'Settle ' + u + ' at ' + dist[u] + ', the closest unsettled vertex. ' + (changes.length ? 'Relax its edges: ' + changes.join(', ') + '.' : 'No distances improve.')));
      }
      F.push(V.frame(pic(null), 'All reachable vertices settled. Blue edges form the shortest-path tree from ' + s + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bellman-ford'] = {
    title: 'Bellman-Ford',
    label: 'Weighted one-way edges u>v:w, then "start" and a vertex:',
    run: function (args) {
      var m = /^(.*?)\s+start\s+(\S+)\s*$/i.exec(String(args));
      if (!m) throw new Error('End with: start S');
      var g = V.parseEdges(m[1], 8), s = m[2];
      if (g.ids.indexOf(s) < 0) throw new Error('The start vertex is not in the graph.');
      g.edges.forEach(function (e) { if (e.w === undefined || !e.dir) throw new Error('Use one-way weighted edges like S>A:6.'); });
      var nodes = V.ring(g.ids, 420, 300), es = g.edges.map(function (e) { return { u: e.u, v: e.v, w: e.w }; });
      var dist = {}, par = {}, F = [], n = g.ids.length;
      dist[s] = 0;
      var pic = function (k) {
        return V.graph(nodes, es, { W: 420, H: 300, directed: true,
          cls: function (nd) { return nd.id === s ? 'hot' : dist[nd.id] !== undefined ? 'hi' : ''; },
          ecls: function (e, i) { return i === k ? 'hot' : par[e.v] === e.u ? 'hi' : ''; },
          note: function (nd) { return dist[nd.id] === undefined ? '∞' : dist[nd.id]; } });
      };
      F.push(V.frame(pic(-1), 'Start at ' + s + ' = 0. Each round relaxes every edge in the listed order.'));
      var round;
      for (round = 1; round <= n - 1; round++) {
        var changed = false;
        es.forEach(function (e, i) {
          if (dist[e.u] !== undefined && (dist[e.v] === undefined || dist[e.u] + e.w < dist[e.v])) {
            var old = dist[e.v] === undefined ? '∞' : dist[e.v];
            dist[e.v] = dist[e.u] + e.w; par[e.v] = e.u; changed = true;
            F.push(V.frame(pic(i), 'Round ' + round + ': ' + e.u + '→' + e.v + ' (' + e.w + ') improves ' + e.v + ' from ' + old + ' to ' + dist[e.v] + '.'));
          }
        });
        if (!changed) { F.push(V.frame(pic(-1), 'Round ' + round + ' changed nothing, so the distances are final. Stop early.')); break; }
      }
      var bad = es.filter(function (e) { return dist[e.u] !== undefined && dist[e.u] + e.w < (dist[e.v] === undefined ? Infinity : dist[e.v]); });
      if (round > n - 1) F.push(V.frame(pic(-1), bad.length ? 'Extra check: ' + bad[0].u + '→' + bad[0].v + ' still improves things after ' + (n - 1) + ' rounds. A negative cycle is reachable: no shortest paths exist.' : 'Extra check over every edge: nothing improves, so there is no negative cycle.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  // draws a distance matrix; hot marks cells changed this step, k marks the "via" row and column
  V.distMatrix = function (ids, d, changed, k) {
    var n = ids.length, c = 34, s = '';
    ids.forEach(function (id, i) {
      s += V.text(40 + i * c + c / 2, 16, id, 'v-lab');
      s += V.text(14, 40 + i * c, id, 'v-lab');
    });
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var cls = changed && changed[i][j] ? 'hot' : (i === k || j === k) ? 'hi' : 'mut';
      s += V.rect(40 + j * c, 22 + i * c, c - 4, c - 4, cls, 4) + V.text(40 + j * c + (c - 4) / 2, 22 + i * c + 20, d[i][j] === Infinity ? '∞' : d[i][j]);
    }
    return V.svg(44 + n * c, 26 + n * c, s);
  };
  V.kinds['floyd-warshall'] = {
    title: 'Floyd-Warshall',
    label: 'Weighted edges (u>v:w one-way, u-v:w both ways):',
    run: function (args) {
      var g = V.parseEdges(args, 6), ids = g.ids, n = ids.length, F = [];
      var at = {}; ids.forEach(function (id, i) { at[id] = i; });
      var d = ids.map(function (_, i) { return ids.map(function (_, j) { return i === j ? 0 : Infinity; }); });
      g.edges.forEach(function (e) {
        if (e.w === undefined) throw new Error('Give every edge a weight, like A>B:3.');
        var u = at[e.u], v = at[e.v];
        d[u][v] = Math.min(d[u][v], e.w);
        if (!e.dir) d[v][u] = Math.min(d[v][u], e.w);
      });
      var nodes = V.ring(ids, 260, 240), es = g.edges.map(function (e) { return { u: e.u, v: e.v, w: e.w }; });
      var pic = function (k, ch) {
        var gr = V.graph(nodes, es, { W: 260, H: 240, directed: g.directed, cls: function (nd) { return k >= 0 && nd.id === ids[k] ? 'hot' : k >= 0 && at[nd.id] < k ? 'ok' : ''; } });
        var m = V.distMatrix(ids, d, ch, k);
        return V.svg(280 + 44 + n * 34, Math.max(240, 30 + n * 34), V.place(gr, 0, 0) + V.place(m, 280, 4));
      };
      F.push(V.frame(pic(-1, null), 'Start: the matrix holds only direct edges (∞ where there is none). Rows are "from", columns are "to".'));
      for (var k = 0; k < n; k++) {
        var ch = ids.map(function () { return ids.map(function () { return false; }); }), count = 0, ex = '';
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
          if (d[i][k] + d[k][j] < d[i][j]) {
            if (!count) ex = ' For example ' + ids[i] + '→' + ids[j] + ': ' + (d[i][j] === Infinity ? '∞' : d[i][j]) + ' becomes ' + d[i][k] + ' + ' + d[k][j] + ' = ' + (d[i][k] + d[k][j]) + '.';
            d[i][j] = d[i][k] + d[k][j]; ch[i][j] = true; count++;
          }
        }
        F.push(V.frame(pic(k, ch), 'Allow ' + ids[k] + ' as a stop in the middle: ' + (count ? count + ' entr' + (count === 1 ? 'y gets' : 'ies get') + ' shorter.' + ex : 'nothing gets shorter.')));
      }
      var neg = ids.filter(function (_, i) { return d[i][i] < 0; });
      F.push(V.frame(pic(-1, null), neg.length ? 'A negative number on the diagonal (' + neg.join(', ') + ') means a negative cycle: those distances are not real.' : 'Done: every entry is the shortest distance, using any vertices in between.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  function weighted(args, maxV) {
    var g = V.parseEdges(args, maxV);
    g.edges.forEach(function (e) { if (e.w === undefined || e.dir) throw new Error('Use two-way weighted edges like A-B:4.'); });
    return g;
  }
  V.kinds['kruskal'] = {
    title: 'Kruskal\u2019s algorithm',
    label: 'Two-way weighted edges (u-v:w):',
    run: function (args) {
      var g = weighted(args, 10), F = [], par = {}, taken = {}, total = 0, count = 0;
      g.ids.forEach(function (id) { par[id] = id; });
      var find = function (x) { while (par[x] !== x) x = par[x]; return x; };
      var nodes = V.ring(g.ids, 360, 280), es = g.edges.map(function (e, i) { return { u: e.u, v: e.v, w: e.w, i: i }; });
      var order = es.slice().sort(function (a, b) { return a.w - b.w || a.i - b.i; });
      var pic = function (cur, bad) {
        return V.graph(nodes, es, { W: 360, H: 280, cls: function (nd) { return cur && (nd.id === cur.u || nd.id === cur.v) ? (bad ? 'bad' : 'hot') : ''; },
          ecls: function (e) { return cur && e.i === cur.i ? (bad ? 'bad' : 'hot') : taken[e.i] ? 'hi' : ''; } });
      };
      F.push(V.frame(pic(null), 'Sort the ' + es.length + ' edges by weight: ' + order.map(function (e) { return e.u + '–' + e.v + ' ' + e.w; }).join(', ') + '.'));
      order.forEach(function (e) {
        if (count === g.ids.length - 1) return;
        var a = find(e.u), b = find(e.v);
        if (a === b) { F.push(V.frame(pic(e, true), e.u + '–' + e.v + ' (' + e.w + '): ' + e.u + ' and ' + e.v + ' are already connected, so this edge would make a cycle. Skip it.')); return; }
        par[a] = b; taken[e.i] = true; total += e.w; count++;
        F.push(V.frame(pic(e, false), e.u + '–' + e.v + ' (' + e.w + '): joins two separate groups. Take it. Tree so far: ' + count + ' edge' + (count === 1 ? '' : 's') + ', total ' + total + '.'));
      });
      F.push(V.frame(pic(null), count === g.ids.length - 1 ? 'Done: ' + count + ' edges connect all ' + g.ids.length + ' vertices for a total of ' + total + '.' : 'The graph is not connected: this is a minimum spanning forest of total ' + total + '.'));
      return F;
    },
  };
  V.kinds['prim'] = {
    title: 'Prim\u2019s algorithm',
    label: 'Two-way weighted edges, then "start" and a vertex:',
    run: function (args) {
      var m = /^(.*?)\s+start\s+(\S+)\s*$/i.exec(String(args));
      if (!m) throw new Error('End with: start A');
      var g = weighted(m[1], 10), s = m[2], F = [], inT = {}, taken = {}, total = 0;
      if (g.ids.indexOf(s) < 0) throw new Error('The start vertex is not in the graph.');
      var nodes = V.ring(g.ids, 360, 280), es = g.edges.map(function (e, i) { return { u: e.u, v: e.v, w: e.w, i: i }; });
      var pic = function (cur) {
        return V.graph(nodes, es, { W: 360, H: 280, cls: function (nd) { return inT[nd.id] ? 'hot' : ''; },
          ecls: function (e) { return cur && e.i === cur.i ? 'hot' : taken[e.i] ? 'hi' : ''; } });
      };
      inT[s] = true;
      F.push(V.frame(pic(null), 'Start the tree at ' + s + '. Each step adds the cheapest edge leaving the tree.'));
      for (;;) {
        var best = null;
        es.forEach(function (e) { if (!!inT[e.u] !== !!inT[e.v] && (!best || e.w < best.w)) best = e; });
        if (!best) break;
        var nv = inT[best.u] ? best.v : best.u;
        inT[nv] = true; taken[best.i] = true; total += best.w;
        F.push(V.frame(pic(best), 'Cheapest edge leaving the tree: ' + best.u + '–' + best.v + ' (' + best.w + '). Add ' + nv + '. Total ' + total + '.'));
      }
      var n = Object.keys(inT).length;
      F.push(V.frame(pic(null), n === g.ids.length ? 'Done: every vertex is in the tree, total ' + total + '.' : 'No edge leaves the tree, but ' + (g.ids.length - n) + ' vertices are missing: the graph is not connected.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['kosaraju'] = {
    title: 'Kosaraju\u2019s strongly connected components',
    label: 'One-way edges (u>v):',
    run: function (args) {
      var g = V.parseEdges(args, 10), adj = {}, radj = {}, F = [];
      g.edges.forEach(function (e) { if (!e.dir) throw new Error('Use one-way edges like 0>1.'); });
      g.ids.forEach(function (id) { adj[id] = []; radj[id] = []; });
      g.edges.forEach(function (e) { adj[e.u].push(e.v); radj[e.v].push(e.u); });
      var nodes = V.ring(g.ids, 400, 290), fwd = g.edges.map(function (e) { return { u: e.u, v: e.v }; });
      var rev = g.edges.map(function (e) { return { u: e.v, v: e.u }; });
      var seen = {}, order = [], comp = {}, cols = ['hot', 'hi', 'ok', 'bad', 'mut'];
      var pic = function (es, cur) {
        return V.graph(nodes, es, { W: 400, H: 290, directed: true,
          cls: function (n) { return comp[n.id] !== undefined ? cols[comp[n.id] % 5] : n.id === cur ? 'hot' : seen[n.id] ? 'mut' : ''; },
          note: function (n) { var i = order.indexOf(n.id); return comp[n.id] === undefined && i >= 0 ? '#' + (i + 1) : ''; } });
      };
      F.push(V.frame(pic(fwd, null), 'Pass 1: depth-first search the graph and number each vertex when it finishes.'));
      var d1 = function (u) {
        seen[u] = true;
        adj[u].forEach(function (v) { if (!seen[v]) d1(v); });
        order.push(u);
        F.push(V.frame(pic(fwd, u), u + ' finishes as number ' + order.length + '.'));
      };
      g.ids.forEach(function (u) { if (!seen[u]) d1(u); });
      F.push(V.frame(pic(rev, null), 'Pass 2: reverse every edge. Take vertices from the highest finish number down; each new search collects exactly one component.'));
      var c = 0;
      var d2 = function (u, list) { comp[u] = c; list.push(u); radj[u].forEach(function (v) { if (comp[v] === undefined) d2(v, list); }); };
      order.slice().reverse().forEach(function (u) {
        if (comp[u] !== undefined) return;
        var list = [];
        d2(u, list);
        F.push(V.frame(pic(rev, null), 'Search from ' + u + ' in the reversed graph reaches ' + list.join(', ') + ': component ' + (c + 1) + '.'));
        c++;
      });
      F.push(V.frame(pic(fwd, null), 'Done: ' + c + ' strongly connected component' + (c === 1 ? '' : 's') + '. Inside each, every vertex can reach every other.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bridges'] = {
    title: 'Bridges and cut vertices with low-links',
    label: 'Two-way edges (u-v):',
    run: function (args) {
      var g = V.parseEdges(args, 10), adj = {}, F = [];
      g.edges.forEach(function (e) { if (e.dir) throw new Error('Use two-way edges like 0-1.'); });
      g.ids.forEach(function (id) { adj[id] = []; });
      g.edges.forEach(function (e, i) { if (e.u !== e.v) { adj[e.u].push([e.v, i]); adj[e.v].push([e.u, i]); } });
      var nodes = V.ring(g.ids, 420, 300), es = g.edges.map(function (e, i) { return { u: e.u, v: e.v, i: i }; });
      var tin = {}, low = {}, tree = {}, bridge = {}, cut = {}, t = 0;
      var pic = function (cur, hot) {
        return V.graph(nodes, es, { W: 420, H: 300,
          cls: function (n) { return n.id === cur ? 'hi' : cut[n.id] ? 'hot' : tin[n.id] !== undefined ? 'mut' : ''; },
          ecls: function (e) { return e.i === hot ? 'hot' : bridge[e.i] ? 'bad' : tree[e.i] ? 'hi' : ''; },
          note: function (n) { return tin[n.id] === undefined ? '' : tin[n.id] + '/' + low[n.id]; } });
      };
      var dfs = function (u, pe) {
        tin[u] = low[u] = t++;
        var kids = 0;
        F.push(V.frame(pic(u, -1), 'Visit ' + u + ': discovery time ' + tin[u] + ', low-link starts at ' + low[u] + '.'));
        adj[u].forEach(function (p) {
          var v = p[0], i = p[1];
          if (i === pe) return;
          if (tin[v] === undefined) {
            tree[i] = true; kids++;
            dfs(v, i);
            low[u] = Math.min(low[u], low[v]);
            var msg = 'Back at ' + u + ' from ' + v + ': low[' + u + '] = ' + low[u] + '.';
            if (low[v] > tin[u]) { bridge[i] = true; msg += ' low[' + v + '] = ' + low[v] + ' > ' + tin[u] + ', so ' + u + '–' + v + ' is a bridge.'; }
            if (pe !== -1 && low[v] >= tin[u] && !cut[u]) { cut[u] = true; msg += ' low[' + v + '] ≥ ' + tin[u] + ', so ' + u + ' is a cut vertex.'; }
            F.push(V.frame(pic(u, i), msg));
          } else if (tin[v] < tin[u]) {
            low[u] = Math.min(low[u], tin[v]);
            F.push(V.frame(pic(u, i), 'Back edge ' + u + '–' + v + ' reaches time ' + tin[v] + ': low[' + u + '] = ' + low[u] + '.'));
          }
        });
        if (pe === -1 && kids > 1) { cut[u] = true; F.push(V.frame(pic(u, -1), u + ' is the root and has ' + kids + ' tree children, so it is a cut vertex.')); }
      };
      g.ids.forEach(function (u) { if (tin[u] === undefined) dfs(u, -1); });
      var nb = Object.keys(bridge).length, nc = Object.keys(cut).length;
      F.push(V.frame(pic(null, -1), 'Done: ' + nb + ' bridge' + (nb === 1 ? '' : 's') + ' (red) and ' + nc + ' cut vert' + (nc === 1 ? 'ex' : 'ices') + ' (orange).'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['max-flow'] = {
    title: 'Edmonds-Karp maximum flow',
    label: 'Pipes u>v:capacity, then "from" source "to" sink:',
    run: function (args) {
      var m = /^(.*?)\s+from\s+(\S+)\s+to\s+(\S+)\s*$/i.exec(String(args));
      if (!m) throw new Error('End with: from S to T');
      var g = V.parseEdges(m[1], 8), s = m[2], t = m[3], F = [];
      if (g.ids.indexOf(s) < 0 || g.ids.indexOf(t) < 0 || s === t) throw new Error('Source and sink must be two different vertices of the graph.');
      g.edges.forEach(function (e) { if (!e.dir || e.w === undefined || e.w < 0) throw new Error('Use one-way pipes with capacities, like S>A:10.'); });
      var es = g.edges.map(function (e, i) { return { u: e.u, v: e.v, c: e.w, f: 0, i: i }; });
      var nodes = V.ring(g.ids, 420, 300), total = 0;
      var view = function () { return es.map(function (e) { return { u: e.u, v: e.v, w: e.f + '/' + e.c, i: e.i }; }); };
      var pic = function (path, side) {
        return V.graph(nodes, view(), { W: 420, H: 300, directed: true,
          cls: function (n) { return side ? (side[n.id] ? 'hot' : 'hi') : n.id === s || n.id === t ? 'hot' : ''; },
          ecls: function (e) { return path && path[e.i] ? 'hot' : side && side[e.u] && !side[e.v] ? 'bad' : ''; } });
      };
      F.push(V.frame(pic(null, null), 'Every pipe starts empty. Labels show flow / capacity.'));
      for (var round = 0; round < 50; round++) {
        // BFS over residual moves: forward if f < c, backward if f > 0
        var prev = {}, q = [s];
        prev[s] = null;
        while (q.length && prev[t] === undefined) {
          var u = q.shift();
          es.forEach(function (e) {
            if (e.u === u && e.f < e.c && prev[e.v] === undefined) { prev[e.v] = { e: e, fwd: true, from: u }; q.push(e.v); }
            if (e.v === u && e.f > 0 && prev[e.u] === undefined) { prev[e.u] = { e: e, fwd: false, from: u }; q.push(e.u); }
          });
        }
        if (prev[t] === undefined) break;
        var b = Infinity, x = t, steps = [], used = {};
        while (x !== s) { var p = prev[x]; b = Math.min(b, p.fwd ? p.e.c - p.e.f : p.e.f); steps.unshift(p); x = p.from; }
        steps.forEach(function (p) { p.e.f += p.fwd ? b : -b; used[p.e.i] = true; });
        total += b;
        var names = [s].concat(steps.map(function (p) { return p.fwd ? p.e.v : p.e.u; }));
        var back = steps.some(function (p) { return !p.fwd; });
        F.push(V.frame(pic(used, null), 'Shortest path with room: ' + names.join(' → ') + '. Its tightest pipe allows ' + b + ', so push ' + b + '. Flow so far: ' + total + '.' + (back ? ' One step runs backwards along a pipe, taking back flow sent earlier.' : '')));
      }
      var side = {}, st = [s];
      side[s] = true;
      while (st.length) {
        var u2 = st.pop();
        es.forEach(function (e) {
          if (e.u === u2 && e.f < e.c && !side[e.v]) { side[e.v] = true; st.push(e.v); }
          if (e.v === u2 && e.f > 0 && !side[e.u]) { side[e.u] = true; st.push(e.u); }
        });
      }
      var cut = es.filter(function (e) { return side[e.u] && !side[e.v]; });
      F.push(V.frame(pic(null, side), 'No path with room is left: maximum flow ' + total + '. Orange vertices are still reachable from ' + s + '; the red pipes between the two sides form a minimum cut, capacity ' + cut.reduce(function (a, e) { return a + e.c; }, 0) + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['matching'] = {
    title: 'Matching with augmenting paths',
    label: 'Pairs left-right (the left name comes first):',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/).filter(Boolean), L = [], R = [], P = [], F = [];
      if (!toks.length || toks.length > 24) throw new Error('Give 1 to 24 pairs like Ana-cook.');
      toks.forEach(function (t) {
        var m = /^([A-Za-z0-9]+)-([A-Za-z0-9]+)$/.exec(t);
        if (!m) throw new Error('Could not read "' + t + '". Use left-right, like Ana-cook.');
        if (L.indexOf(m[1]) < 0) L.push(m[1]);
        if (R.indexOf(m[2]) < 0) R.push(m[2]);
        P.push([m[1], m[2]]);
      });
      if (L.some(function (x) { return R.indexOf(x) >= 0; })) throw new Error('A name cannot be on both sides.');
      if (L.length > 7 || R.length > 7) throw new Error('Use at most 7 names on each side.');
      var mL = {}, mR = {}, H = 40 + Math.max(L.length, R.length) * 46;
      var pic = function (path, cur) {
        var s = '', on = {};
        (path || []).forEach(function (e) { on[e[0] + '|' + e[1]] = true; });
        P.forEach(function (p) {
          var a = L.indexOf(p[0]), b = R.indexOf(p[1]);
          var cls = on[p[0] + '|' + p[1]] ? 'hot' : mL[p[0]] === p[1] ? 'hi' : '';
          s += V.line(116, 36 + a * 46, 300, 36 + b * 46, cls);
        });
        L.forEach(function (x, i) { s += V.rect(30, 18 + i * 46, 86, 34, x === cur ? 'hot' : mL[x] !== undefined ? 'hi' : 'mut', 8) + V.text(73, 40 + i * 46, x); });
        R.forEach(function (x, i) { s += V.rect(300, 18 + i * 46, 86, 34, mR[x] !== undefined ? 'hi' : 'mut', 8) + V.text(343, 40 + i * 46, x); });
        return V.svg(420, H, s);
      };
      F.push(V.frame(pic(null, null), 'Nobody is matched yet. Take the left side one at a time and look for an augmenting path.'));
      var size = 0;
      L.forEach(function (u) {
        var seen = {}, path = [];
        var tryU = function (x) {
          for (var i = 0; i < P.length; i++) {
            if (P[i][0] !== x || seen[P[i][1]]) continue;
            var v = P[i][1];
            seen[v] = true;
            path.push([x, v]);
            if (mR[v] === undefined || tryU(mR[v])) { mR[v] = x; mL[x] = v; return true; }
            path.pop();
          }
          return false;
        };
        var before = {}; Object.keys(mL).forEach(function (k) { before[k] = mL[k]; });
        if (tryU(u)) {
          size++;
          var moved = path.slice(1).map(function (e) { return e[0] + ' moves from ' + before[e[0]] + ' to ' + e[1]; });
          F.push(V.frame(pic(path, u), u + ' gets ' + path[0][1] + (moved.length ? ', because ' + moved.join(', and ') : '') + '. Matched: ' + size + '.'));
        } else {
          F.push(V.frame(pic(null, u), u + ' cannot be matched: every option is taken and nobody holding one can move. Matched: ' + size + '.'));
        }
      });
      F.push(V.frame(pic(null, null), 'Done: a maximum matching of ' + size + ' pair' + (size === 1 ? '' : 's') + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['euler'] = {
    title: 'Hierholzer\u2019s algorithm',
    label: 'Edges (u-v two-way, or u>v one-way, not mixed):',
    run: function (args) {
      var g = V.parseEdges(args, 10), F = [], adj = {}, deg = {}, indeg = {};
      var dirs = g.edges.filter(function (e) { return e.dir; }).length;
      if (dirs && dirs !== g.edges.length) throw new Error('Use only two-way edges or only one-way edges.');
      var D = dirs > 0;
      g.ids.forEach(function (id) { adj[id] = []; deg[id] = 0; indeg[id] = 0; });
      g.edges.forEach(function (e, i) { adj[e.u].push([e.v, i]); deg[e.u]++; indeg[e.v]++; if (!D) { adj[e.v].push([e.u, i]); deg[e.v]++; } });
      var start = g.ids[0], bad = [];
      if (D) {
        g.ids.forEach(function (v) { var d = deg[v] - indeg[v]; if (d === 1) start = v; if (d !== 0) bad.push(v); });
      } else {
        g.ids.forEach(function (v) { if (deg[v] % 2) bad.push(v); });
        if (bad.length) start = bad[0];
      }
      var nodes = V.ring(g.ids, 400, 300), used = {}, order = {}, ptr = {}, st = [start], out = [], step = 0;
      g.ids.forEach(function (v) { ptr[v] = 0; });
      var es = g.edges.map(function (e, i) { return { u: e.u, v: e.v, i: i }; });
      var pic = function (cur) {
        var view = es.map(function (e) { return { u: e.u, v: e.v, i: e.i, w: order[e.i] }; });
        return V.graph(nodes, view, { W: 400, H: 300, directed: D,
          cls: function (n) { return n.id === cur ? 'hot' : bad.indexOf(n.id) >= 0 ? 'hi' : ''; },
          ecls: function (e) { return used[e.i] ? 'hi' : ''; } });
      };
      var okCount = D ? bad.length === 0 || bad.length === 2 : bad.length === 0 || bad.length === 2;
      F.push(V.frame(pic(start), (D ? 'Compare out-degree and in-degree. ' : 'Count degrees: ' + (bad.length ? bad.join(', ') + ' are odd. ' : 'all are even. ')) + (okCount ? 'Start at ' + start + '.' : 'Too many unbalanced vertices: no Euler path exists, but watch what the walk does.')));
      while (st.length && step < 80) {
        var u = st[st.length - 1];
        while (ptr[u] < adj[u].length && used[adj[u][ptr[u]][1]]) ptr[u]++;
        if (ptr[u] === adj[u].length) {
          out.push(st.pop());
          F.push(V.frame(pic(st.length ? st[st.length - 1] : null), u + ' has no unused edges left: write it down. Route so far, from the end: ' + out.slice().reverse().join(' ') + '.'));
        } else {
          var p = adj[u][ptr[u]];
          used[p[1]] = true; order[p[1]] = ++step; st.push(p[0]);
          F.push(V.frame(pic(p[0]), 'Walk ' + u + (D ? ' → ' : ' – ') + p[0] + ' (edge ' + step + ').'));
        }
      }
      var all = Object.keys(used).length === g.edges.length;
      F.push(V.frame(pic(null), all && okCount ? 'Euler path: ' + out.slice().reverse().join(' ') + ', every edge exactly once.' : 'The walk could not use every edge, so this graph has no Euler path.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['astar'] = {
    title: 'A* on a grid',
    label: 'Grid rows separated by spaces (S start, E end, # wall); add "dijkstra" to compare:',
    run: function (args) {
      var toks = String(args).trim().split(/\s+/), plain = false;
      if (toks[toks.length - 1].toLowerCase() === 'dijkstra') { plain = true; toks.pop(); }
      var G = toks, R = G.length, C = R ? G[0].length : 0, s = null, e = null;
      if (R < 1 || R > 10 || C < 2 || C > 16 || G.some(function (r) { return r.length !== C || /[^.#SE]/.test(r); })) throw new Error('Give 1 to 10 rows of the same length (2 to 16), using only . # S E.');
      G.forEach(function (row, r) { for (var c = 0; c < C; c++) { if (row[c] === 'S') s = [r, c]; if (row[c] === 'E') e = [r, c]; } });
      if (!s || !e) throw new Error('Put one S and one E in the grid.');
      var h = function (r, c) { return plain ? 0 : Math.abs(r - e[0]) + Math.abs(c - e[1]); };
      var key = function (r, c) { return r * C + c; };
      var dist = {}, par = {}, done = {}, heap = [], F = [], count = 0, path = {};
      var push = function (it) { heap.push(it); heap.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1] || a[2] - b[2]; }); };
      var pic = function (cur) {
        var out = '';
        for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
          var ch = G[r][c], k = key(r, c);
          var cls = ch === '#' ? 'bad' : ch === 'S' || ch === 'E' ? 'ok' : path[k] ? 'hot' : k === cur ? 'hot' : done[k] ? 'hi' : dist[k] !== undefined ? 'mut' : '';
          out += V.rect(c * 30, r * 30, 27, 27, cls, 4);
          if (ch === 'S' || ch === 'E') out += V.text(c * 30 + 13.5, r * 30 + 19, ch);
          else if (dist[k] !== undefined && C <= 12) out += V.text(c * 30 + 13.5, r * 30 + 18, dist[k] + h(r, c), 'v-s');
        }
        return V.svg(C * 30, R * 30, out);
      };
      dist[key(s[0], s[1])] = 0;
      push([h(s[0], s[1]), 0, key(s[0], s[1])]);
      F.push(V.frame(pic(-1), (plain ? 'Dijkstra' : 'A*') + ': each number is ' + (plain ? 'the distance from S.' : 'distance so far + estimated distance left (f = g + h). The smallest f is taken next.')));
      var found = false, every = 1;
      while (heap.length) {
        var it = heap.shift(), k = it[2];
        if (done[k]) continue;
        done[k] = true; count++;
        var r = Math.floor(k / C), c = k % C;
        if (r === e[0] && c === e[1]) { found = true; break; }
        [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
          var nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nr >= R || nc < 0 || nc >= C || G[nr][nc] === '#') return;
          var nk = key(nr, nc), nd = dist[k] + 1;
          if (dist[nk] === undefined || nd < dist[nk]) { dist[nk] = nd; par[nk] = k; push([nd + h(nr, nc), nd, nk]); }
        });
        if (count % every === 0 && F.length < 45) F.push(V.frame(pic(k), 'Take ' + (plain ? 'the closest square' : 'the square with the smallest f') + ' (' + count + ' so far) and update its neighbours.'));
        if (F.length >= 20) every = 3;
      }
      if (found) {
        var x = key(e[0], e[1]), len = dist[x];
        while (x !== undefined) { path[x] = true; x = par[x]; }
        F.push(V.frame(pic(-1), 'Reached E after taking ' + count + ' squares from the queue. Shortest path: ' + len + ' steps.'));
      } else F.push(V.frame(pic(-1), 'The queue ran empty after ' + count + ' square' + (count === 1 ? '' : 's') + ': E cannot be reached.'));
      return F;
    },
  };
})();

// ===== g.js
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

// ===== h.js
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

// ===== i.js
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

// ===== j.js
// Animations for the Range queries and advanced structures line.
(function () {
  var V = window.JViz;
  V.kinds['sparse-table'] = {
    title: 'Building a sparse table, then one query',
    label: 'Query l r, then | and up to 12 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write l r | numbers, like 1 6 | 5 2 8 6 3 7 1 4.');
      var q = V.nums(p[0]), a = V.nums(p[1]), n = a.length, l = q[0], r = q[1];
      if (n < 2 || n > 12) throw new Error('Give 2 to 12 numbers after the bar.');
      if (!(Number.isInteger(l) && Number.isInteger(r) && 0 <= l && l <= r && r < n)) throw new Error('l and r must be positions with 0 ≤ l ≤ r < ' + n + '.');
      var rows = [a.slice()], F = [];
      var pic = function (hl) {
        var s = '';
        rows.forEach(function (row, j) {
          s += V.text(80, 34 + j * 44, 'len ' + (1 << j), 'v-s', 'end');
          row.forEach(function (v, i) {
            var cls = hl && hl.some(function (h) { return h[0] === j && h[1] === i; }) ? 'hot' : j === rows.length - 1 && !hl ? 'ok' : '';
            s += V.rect(90 + i * 48, 12 + j * 44, 42, 34, cls, 5) + V.text(111 + i * 48, 35 + j * 44, String(v), 'v-s');
          });
        });
        return V.svg(Math.max(360, 110 + n * 48), 24 + rows.length * 44, s);
      };
      F.push(V.frame(pic(null), 'Row 0 is the array itself: blocks of length 1.'));
      for (var j = 1; (1 << j) <= n; j++) {
        var prev = rows[j - 1], h = 1 << (j - 1), row = [];
        for (var i = 0; i + (1 << j) <= n; i++) row.push(Math.min(prev[i], prev[i + h]));
        rows.push(row);
        F.push(V.frame(pic(null), 'Row ' + j + ': each block of length ' + (1 << j) + ' is the min of two blocks of length ' + h + ' from the row above.'));
      }
      var k = Math.floor(Math.log2(r - l + 1)), A = rows[k][l], B = rows[k][r - (1 << k) + 1];
      F.push(V.frame(pic([[k, l], [k, r - (1 << k) + 1]]), 'Query ' + l + '..' + r + ' (length ' + (r - l + 1) + '): the largest power of two that fits is ' + (1 << k) + '. Blocks starting at ' + l + ' and at ' + (r - (1 << k) + 1) + ' cover the range: min(' + A + ', ' + B + ') = ' + Math.min(A, B) + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['fenwick'] = {
    title: 'Fenwick tree: a prefix sum and an update',
    label: 'Position i (1-based) for both, then | and up to 12 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write i | numbers, like 7 | 5 3 7 9 6 4 1 2.');
      var q = V.nums(p[0])[0], a = V.nums(p[1]), n = a.length;
      if (n < 1 || n > 12) throw new Error('Give 1 to 12 numbers after the bar.');
      if (!(Number.isInteger(q) && q >= 1 && q <= n)) throw new Error('i must be between 1 and ' + n + '.');
      var t = [0];
      for (var i = 1; i <= n; i++) t.push(0);
      for (i = 1; i <= n; i++) for (var j = i; j <= n; j += j & -j) t[j] += a[i - 1];
      var F = [];
      var pic = function (hot, blue) {
        var s = '';
        for (var k = 1; k <= n; k++) {
          var len = k & -k, x1 = 20 + (k - len) * 50, w = len * 50 - 6, lvl = Math.log2(len), y = 30 + (3 - lvl) * 40;
          var cls = hot.indexOf(k) >= 0 ? 'hot' : blue.indexOf(k) >= 0 ? 'hi' : '';
          s += V.rect(x1, y, w, 32, cls, 5) + V.text(x1 + w / 2, y + 21, String(t[k]), 'v-s');
          s += V.text(20 + (k - 1) * 50 + 22, 22, String(k), 'v-s');
        }
        return V.svg(Math.max(360, 40 + n * 50), 200, s);
      };
      F.push(V.frame(pic([], []), 'Each box is one cell t[i]: it covers the last (i AND −i) numbers ending at position i. Top row: position numbers.'));
      var path = [], sum = 0;
      for (i = q; i > 0; i -= i & -i) { path.push(i); sum += t[i]; F.push(V.frame(pic(path.slice(), []), 'Prefix sum up to ' + q + ': add t[' + i + '] = ' + t[i] + ' (total ' + sum + '), then remove the lowest bit of ' + i + ' to get ' + (i - (i & -i)) + '.')); }
      F.push(V.frame(pic(path, []), 'The first ' + q + ' numbers add up to ' + sum + ', using ' + path.length + ' cell' + (path.length === 1 ? '' : 's') + '.'));
      var up = [];
      for (i = q; i <= n; i += i & -i) { up.push(i); t[i] += 10; F.push(V.frame(pic([], up.slice()), 'Add 10 to position ' + q + ': t[' + i + '] covers it, so it grows by 10. Next: ' + i + ' + (' + i + ' AND −' + i + ') = ' + (i + (i & -i)) + '.')); }
      F.push(V.frame(pic([], up), 'The update touched ' + up.length + ' cell' + (up.length === 1 ? '' : 's') + ': every cell whose range includes position ' + q + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['segtree'] = {
    title: 'A segment tree answers a range-minimum query',
    label: 'Query l r, then | and 2 to 8 numbers:',
    run: function (args) {
      var p = V.parts(args);
      if (p.length !== 2) throw new Error('Write l r | numbers, like 2 6 | 5 3 7 9 6 4 1 2.');
      var q = V.nums(p[0]), a = V.nums(p[1]), n = a.length, ql = q[0], qr = q[1];
      if (n < 2 || n > 8) throw new Error('Give 2 to 8 numbers after the bar.');
      if (!(Number.isInteger(ql) && Number.isInteger(qr) && 0 <= ql && ql <= qr && qr < n)) throw new Error('Need 0 ≤ l ≤ r < ' + n + '.');
      var size = 1; while (size < n) size *= 2;
      var t = []; for (var i = 0; i < 2 * size; i++) t.push(Infinity);
      for (i = 0; i < n; i++) t[size + i] = a[i];
      for (i = size - 1; i >= 1; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
      var state = {}, F = [], levels = Math.log2(size) + 1, W = Math.max(360, size * 70 + 20);
      var pic = function () {
        var s = '';
        for (var node = 1; node < 2 * size; node++) {
          var lvl = Math.floor(Math.log2(node)), span = size >> lvl, first = (node - (1 << lvl)) * span;
          if (first >= n) continue;
          var x = 10 + first * 70, w = Math.min(span, n - first) * 70 - 6, y = 10 + lvl * 52;
          var cls = state[node] === 'use' ? 'hot' : state[node] === 'split' ? 'hi' : state[node] === 'skip' ? 'mut' : '';
          s += V.rect(x, y, w, 40, cls, 6) + V.text(x + w / 2, y + 17, span === 1 ? 'a[' + first + ']' : first + '..' + Math.min(first + span - 1, n - 1), 'v-s') + V.text(x + w / 2, y + 34, t[node] === Infinity ? '∞' : String(t[node]), 'v-s');
        }
        return V.svg(W, 20 + levels * 52, s);
      };
      var best = Infinity;
      var go = function (node, lo, hi) {
        if (hi < ql || lo > qr || lo >= n) { state[node] = 'skip'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' is outside ' + ql + '..' + qr + ': ignore it.')); return; }
        if (ql <= lo && hi <= qr) { state[node] = 'use'; best = Math.min(best, t[node]); F.push(V.frame(pic(), 'Node ' + lo + '..' + Math.min(hi, n - 1) + ' lies inside the query: use its stored minimum ' + t[node] + '. Best so far: ' + best + '.')); return; }
        state[node] = 'split';
        F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' only partly overlaps ' + ql + '..' + qr + ': look at both children.'));
        var mid = (lo + hi) >> 1;
        go(2 * node, lo, mid); go(2 * node + 1, mid + 1, hi);
      };
      F.push(V.frame(pic(), 'Each node stores the minimum of its range. Query: the minimum of positions ' + ql + ' to ' + qr + '.'));
      go(1, 0, size - 1);
      F.push(V.frame(pic(), 'The orange nodes cover ' + ql + '..' + qr + ' exactly. The minimum is ' + best + '.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['lazy'] = {
    title: 'Lazy propagation: a range add, then a query',
    label: 'Add v to l..r, then query ql..qr, as "l r v ql qr" (8 positions):',
    run: function (args) {
      var t = V.nums(args);
      if (t.length !== 5) throw new Error('Give five numbers: l r v ql qr.');
      var l = t[0], r = t[1], v = t[2], ql = t[3], qr = t[4];
      var ok = function (a, b) { return Number.isInteger(a) && Number.isInteger(b) && 0 <= a && a <= b && b < 8; };
      if (!ok(l, r) || !ok(ql, qr) || !Number.isInteger(v)) throw new Error('Positions run from 0 to 7, with l ≤ r and ql ≤ qr.');
      var a = [1, 2, 3, 4, 5, 6, 7, 8], sum = [], lz = [], mark = {}, F = [];
      for (var i = 0; i < 16; i++) { sum.push(0); lz.push(0); }
      for (i = 0; i < 8; i++) sum[8 + i] = a[i];
      for (i = 7; i >= 1; i--) sum[i] = sum[2 * i] + sum[2 * i + 1];
      var pic = function () {
        var s = '';
        for (var node = 1; node < 16; node++) {
          var lvl = Math.floor(Math.log2(node)), span = 8 >> lvl, first = (node - (1 << lvl)) * span;
          var x = 10 + first * 62, w = span * 62 - 6, y = 10 + lvl * 52;
          var cls = mark[node] || (lz[node] ? 'hot' : '');
          s += V.rect(x, y, w, 40, cls, 6) + V.text(x + w / 2, y + 16, (span === 1 ? 'a' + first : first + '..' + (first + span - 1)) + (lz[node] ? ' owes ' + (lz[node] > 0 ? '+' : '') + lz[node] : ''), 'v-s') + V.text(x + w / 2, y + 33, String(sum[node]), 'v-s');
        }
        return V.svg(520, 220, s);
      };
      var apply = function (node, lo, hi, val) { sum[node] += val * (hi - lo + 1); if (node < 8) lz[node] += val; };
      var push = function (node, lo, hi) {
        if (!lz[node]) return;
        var mid = (lo + hi) >> 1, val = lz[node];
        apply(2 * node, lo, mid, val); apply(2 * node + 1, mid + 1, hi, val); lz[node] = 0;
        F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' must be looked inside, so it passes its note (' + (val > 0 ? '+' : '') + val + ') down to its two children first.'));
      };
      var add = function (node, lo, hi) {
        if (r < lo || hi < l) return;
        if (l <= lo && hi <= r) { apply(node, lo, hi, v); mark = {}; mark[node] = 'hot'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' lies inside ' + l + '..' + r + ': its sum grows by ' + v + ' × ' + (hi - lo + 1) + (node < 8 ? ' and it remembers that its children are owed ' + (v > 0 ? '+' : '') + v : '') + '.')); return; }
        push(node, lo, hi);
        var mid = (lo + hi) >> 1;
        add(2 * node, lo, mid); add(2 * node + 1, mid + 1, hi);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
        mark = {}; mark[node] = 'hi';
        F.push(V.frame(pic(), 'Back at node ' + lo + '..' + hi + ': its sum is recomputed from its children, ' + sum[node] + '.'));
      };
      var total = 0;
      var query = function (node, lo, hi) {
        if (qr < lo || hi < ql) return;
        if (ql <= lo && hi <= qr) { total += sum[node]; mark = {}; mark[node] = 'ok'; F.push(V.frame(pic(), 'Node ' + lo + '..' + hi + ' lies inside the query: take its sum ' + sum[node] + ' (total ' + total + ').')); return; }
        push(node, lo, hi);
        var mid = (lo + hi) >> 1;
        query(2 * node, lo, mid); query(2 * node + 1, mid + 1, hi);
      };
      F.push(V.frame(pic(), 'The array is 1 2 3 4 5 6 7 8. Each node stores the sum of its range. First: add ' + v + ' to positions ' + l + '..' + r + '.'));
      add(1, 0, 7);
      mark = {};
      F.push(V.frame(pic(), 'The update is done. Orange nodes still owe their children an addition. Now: the sum of positions ' + ql + '..' + qr + '.'));
      query(1, 0, 7);
      var check = 0; for (i = ql; i <= qr; i++) check += a[i] + (i >= l && i <= r ? v : 0);
      F.push(V.frame(pic(), 'The sum of positions ' + ql + '..' + qr + ' is ' + total + ' (checking by hand: ' + check + ').'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['lifting'] = {
    title: 'Binary lifting: the lowest common ancestor',
    label: 'Two nodes of the tree, 0 to 13, as "u v":',
    run: function (args) {
      var t = V.nums(args);
      var par = [-1, 0, 0, 1, 1, 2, 3, 3, 5, 6, 9, 9, 10, 12];
      var n = par.length;
      if (t.length !== 2 || !t.every(function (x) { return Number.isInteger(x) && x >= 0 && x < n; })) throw new Error('Give two nodes from 0 to ' + (n - 1) + '.');
      var pos = [[260, 30], [150, 90], [370, 90], [90, 150], [210, 150], [370, 150], [50, 210], [130, 210], [370, 210], [50, 270], [20, 330], [90, 330], [20, 390], [20, 450]];
      var depth = [0], up = [[]], LOG = 4, i, k;
      for (i = 1; i < n; i++) depth[i] = depth[par[i]] + 1;
      for (i = 0; i < n; i++) up[0][i] = par[i] < 0 ? 0 : par[i];
      for (k = 1; k < LOG; k++) { up[k] = []; for (i = 0; i < n; i++) up[k][i] = up[k - 1][up[k - 1][i]]; }
      var nodes = par.map(function (_, i) { return { id: i, x: pos[i][0], y: pos[i][1] }; });
      var edges = []; for (i = 1; i < n; i++) edges.push({ u: par[i], v: i });
      var F = [], u = t[0], v = t[1];
      var pic = function (a, b, done) {
        return V.graph(nodes, edges, { W: 420, H: 480, cls: function (nd) { return nd.id === done ? 'ok' : (nd.id === a || nd.id === b) ? 'hot' : ''; }, note: function (nd) { return nd.id === a || nd.id === b ? 'd' + depth[nd.id] : ''; } });
      };
      F.push(V.frame(pic(u, v), 'Find the lowest common ancestor of ' + u + ' (depth ' + depth[u] + ') and ' + v + ' (depth ' + depth[v] + '). Every node already knows its ancestors 1, 2, 4 and 8 levels up.'));
      if (depth[u] < depth[v]) { var tmp = u; u = v; v = tmp; }
      var diff = depth[u] - depth[v];
      if (diff) {
        F.push(V.frame(pic(u, v), 'First bring ' + u + ' up ' + diff + ' level' + (diff > 1 ? 's' : '') + ' to depth ' + depth[v] + '. In binary ' + diff + ' is ' + diff.toString(2) + ', so jump by each power of two that it contains.'));
        for (k = 0; diff; k++, diff >>= 1) if (diff & 1) { var w = up[k][u]; F.push(V.frame(pic(w, v), 'Jump ' + (1 << k) + ' level' + (k ? 's' : '') + ' up: ' + u + ' → ' + w + '.')); u = w; }
      }
      if (u === v) { F.push(V.frame(pic(-1, -1, u), 'They meet: ' + u + ' is the lowest common ancestor.')); return F; }
      for (k = LOG - 1; k >= 0; k--) {
        if (up[k][u] !== up[k][v]) { F.push(V.frame(pic(up[k][u], up[k][v]), 'Their ancestors ' + (1 << k) + ' up differ (' + up[k][u] + ' and ' + up[k][v] + '), so both jump: ' + u + ' → ' + up[k][u] + ', ' + v + ' → ' + up[k][v] + '.')); u = up[k][u]; v = up[k][v]; }
        else if ((1 << k) <= depth[u]) F.push(V.frame(pic(u, v), 'Their ancestors ' + (1 << k) + ' up are the same node (' + up[k][u] + '): that might be above the answer, so don\'t jump.'));
      }
      F.push(V.frame(pic(-1, -1, up[0][u]), u + ' and ' + v + ' now have the same parent, ' + up[0][u] + ', which is the lowest common ancestor.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['treap'] = {
    title: 'Treap: inserting keys with split and merge',
    label: 'Keys to insert, in order (up to 10, from 0 to 99):',
    run: function (args) {
      var keys = V.nums(args);
      if (!keys.length || keys.length > 10 || !keys.every(function (k) { return Number.isInteger(k) && k >= 0 && k < 100; })) throw new Error('Give 1 to 10 whole numbers from 0 to 99.');
      var pri = function (k) { return (k * 7919 + 13) % 97; };
      var split = function (t, key) {
        if (!t) return [null, null];
        if (t.key < key) { var r = split(t.right, key); t.right = r[0]; return [t, r[1]]; }
        var l = split(t.left, key); t.left = l[1]; return [l[0], t];
      };
      var merge = function (a, b) {
        if (!a) return b; if (!b) return a;
        if (a.p > b.p) { a.right = merge(a.right, b); return a; }
        b.left = merge(a, b.left); return b;
      };
      var draw = function (trees, hot) {
        var nodes = [], edges = [], col = 0;
        var walk = function (t, d) {
          if (!t) return;
          walk(t.left, d + 1);
          nodes.push({ id: t.key + '_' + col, key: t.key, p: t.p, x: 30 + col * 50, y: 40 + d * 62 }); t._id = nodes[nodes.length - 1].id; col++;
          walk(t.right, d + 1);
        };
        var link = function (t) { if (!t) return; [t.left, t.right].forEach(function (c) { if (c) { edges.push({ u: t._id, v: c._id }); link(c); } }); };
        trees.forEach(function (t) { walk(t, 0); col++; link(t); });
        var W = Math.max(320, 30 + col * 50), H = 40 + 62 * Math.max(1, Math.max.apply(null, nodes.map(function (n) { return (n.y - 40) / 62; }).concat([0])) + 1) + 10;
        return V.graph(nodes.map(function (n) { return { id: n.id, x: n.x, y: n.y, label: String(n.key), key: n.key, p: n.p }; }), edges, { W: W, H: H, cls: function (n) { return n.key === hot ? 'hot' : ''; }, note: function (n) { return 'p' + n.p; } });
      };
      var root = null, F = [];
      F.push(V.frame(V.svg(320, 60, V.text(160, 34, 'empty treap', 'v-s')), 'Each key gets a pseudo-random priority (shown as p). The tree keeps keys in search order and the highest priority at the top of every subtree.'));
      keys.forEach(function (k) {
        var node = { key: k, p: pri(k), left: null, right: null };
        var parts = split(root, k);
        F.push(V.frame(draw([parts[0], node, parts[1]], k), 'Insert ' + k + ' (p' + node.p + '): split the treap into keys below ' + k + ' and keys from ' + k + ' up, and put the new node between them.'));
        root = merge(merge(parts[0], node), parts[1]);
        F.push(V.frame(draw([root], k), 'Merge the three pieces back. Higher priorities end up nearer the top, so ' + k + ' sits wherever its priority puts it.'));
      });
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['skiplist'] = {
    title: 'Skip list: searching from the top lane down',
    label: 'A key to look for (0 to 99):',
    run: function (args) {
      var t = V.nums(args);
      if (t.length !== 1 || !Number.isInteger(t[0]) || t[0] < 0 || t[0] > 99) throw new Error('Give one whole number from 0 to 99.');
      var key = t[0];
      var keys = [3, 7, 12, 19, 25, 31, 38, 44, 50, 57, 63, 71, 78, 86, 93];
      var lv = [1, 2, 1, 3, 1, 2, 1, 4, 1, 1, 2, 3, 1, 2, 1];
      var TOP = 4, X = function (i) { return 64 + i * 38; }, Y = function (l) { return 30 + (TOP - l) * 46; };
      var pic = function (at, lane, done) {
        var s = '';
        for (var l = 1; l <= TOP; l++) {
          s += V.rect(6, Y(l) - 13, 36, 26, at === -1 && lane === l ? 'hot' : 'mut', 4) + V.text(24, Y(l) + 4, 'L' + l, 'v-s');
          var px = 42;
          keys.forEach(function (k, i) { if (lv[i] >= l) { s += V.line(px, Y(l), X(i) - 15, Y(l), '', true); px = X(i) + 15; } });
          s += V.line(px, Y(l), 640, Y(l), '', true);
        }
        keys.forEach(function (k, i) {
          for (var l = 1; l <= lv[i]; l++) {
            var cls = (i === at && l === lane) ? (done || 'hot') : (l === 1 ? '' : 'hi');
            s += V.rect(X(i) - 15, Y(l) - 13, 30, 26, cls, 4) + V.text(X(i), Y(l) + 4, String(k), 'v-s');
          }
        });
        return V.svg(660, Y(1) + 26, s);
      };
      var F = [], at = -1, steps = 0;
      F.push(V.frame(pic(-1, TOP), 'Look for ' + key + '. Start at the head of the top lane, L' + TOP + '.'));
      for (var l = TOP; l >= 1; l--) {
        while (true) {
          var nx = -1;
          for (var j = at + 1; j < keys.length; j++) if (lv[j] >= l) { nx = j; break; }
          if (nx === -1 || keys[nx] >= key) {
            F.push(V.frame(pic(at, l), (nx === -1 ? 'L' + l + ' ends here' : 'The next key on L' + l + ' is ' + keys[nx] + ', not below ' + key) + (l > 1 ? ', so drop down to L' + (l - 1) + '.' : '.')));
            break;
          }
          at = nx; steps++;
          F.push(V.frame(pic(at, l), keys[at] + ' is below ' + key + ': move along L' + l + ' to it.'));
        }
      }
      var nxt = at + 1 < keys.length ? at + 1 : -1;
      if (nxt !== -1 && keys[nxt] === key) F.push(V.frame(pic(nxt, 1, 'ok'), 'Found ' + key + ' after ' + steps + ' move' + (steps === 1 ? '' : 's') + ' along the lanes. A plain linked list would have walked past ' + nxt + ' nodes first.'));
      else F.push(V.frame(pic(at, 1, 'bad'), key + ' is not in the list; it would go ' + (at === -1 ? 'at the front' : 'right after ' + keys[at]) + '. That took ' + steps + ' move' + (steps === 1 ? '' : 's') + ' along the lanes.'));
      return F;
    },
  };
})();
(function () {
  var V = window.JViz;
  V.kinds['bloom'] = {
    title: 'Bloom filter: adding and asking',
    label: 'Numbers to add, then ";", then numbers to ask about (0 to 999):',
    run: function (args) {
      var parts = String(args).split(';');
      if (parts.length !== 2) throw new Error('Write the numbers to add, a semicolon, then the numbers to ask about.');
      var adds = V.nums(parts[0]), asks = V.nums(parts[1]);
      var okn = function (a) { return a.length >= 1 && a.length <= 8 && a.every(function (v) { return Number.isInteger(v) && v >= 0 && v < 1000; }); };
      if (!okn(adds) || !okn(asks)) throw new Error('Give 1 to 8 numbers on each side, from 0 to 999.');
      var M = 24, pos = function (v) { return [(v * 7 + 3) % M, (v * 13 + 5) % M, (v * 29 + 11) % M]; };
      var bits = [], i; for (i = 0; i < M; i++) bits.push(0);
      var pic = function (hl, cls) {
        var s = '';
        for (var j = 0; j < M; j++) {
          var c = hl.indexOf(j) >= 0 ? cls : (bits[j] ? 'hi' : '');
          s += V.rect(8 + j * 26, 20, 23, 30, c, 3) + V.text(19 + j * 26, 40, String(bits[j]), 'v-s') + V.text(19 + j * 26, 66, String(j), 'v-s');
        }
        return V.svg(640, 76, s);
      };
      var F = [V.frame(pic([], ''), 'An empty filter: ' + M + ' bits, all 0. Each number picks 3 bits with 3 different hash functions.')];
      adds.forEach(function (v) {
        var p = pos(v);
        p.forEach(function (j) { bits[j] = 1; });
        F.push(V.frame(pic(p, 'hot'), 'Add ' + v + ': set bits ' + p.join(', ') + ' to 1.'));
      });
      asks.forEach(function (v) {
        var p = pos(v), all = p.every(function (j) { return bits[j]; }), added = adds.indexOf(v) >= 0;
        var msg = 'Ask about ' + v + ': bits ' + p.join(', ') + '. ';
        if (!all) msg += 'At least one is 0, so ' + v + ' was certainly never added.';
        else if (added) msg += 'All are 1: "maybe", and ' + v + ' really was added.';
        else msg += 'All are 1, set by other numbers: "maybe", but ' + v + ' was never added. A false positive.';
        F.push(V.frame(pic(p, all ? (added ? 'ok' : 'bad') : 'ok'), msg));
      });
      var setb = bits.filter(function (b) { return b; }).length;
      F.push(V.frame(pic([], ''), setb + ' of ' + M + ' bits are set. The fuller the filter, the more often a new number finds all its bits already set.'));
      return F;
    },
  };
})();

// ===== k.js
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

// ===== l.js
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

(function () { var V = window.JViz; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', V.start); else V.start(); })();
