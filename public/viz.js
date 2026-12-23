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
    var gx = 48, gy = 62, W = Math.max(240, xs * gx + 20), H = (maxd + 1) * gy + 10, s = '';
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
      if (e.w !== undefined && e.w !== null) { var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = -dy / d * 11, ny = dx / d * 11; s += '<rect x="' + (mx + nx - 11) + '" y="' + (my + ny - 9) + '" width="22" height="17" rx="4" class="v-cell mut"/>' + V.text(mx + nx, my + ny + 4, e.w, 'v-s'); }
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
})();

(function () { var V = window.JViz; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', V.start); else V.start(); })();
