// Junction: scripts for every page. No libraries.
// Theme, progress (localStorage 'dsa-done'), the map, search, three-language code blocks
// (Python runs in a Pyodide web worker, C and C++ on Compiler Explorer), challenges and quizzes.
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var html = document.documentElement;

  // ---------- theme
  var tg = $('#theme');
  function setLabel() { if (tg) tg.setAttribute('aria-label', html.dataset.theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'); }
  setLabel();
  if (tg) tg.addEventListener('click', function () {
    var t = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = t; store.set('dsa-theme', t);
    var m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0c1220' : '#f7f4ec';
    setLabel();
  });

  // ---------- progress
  function done() { try { var a = JSON.parse(store.get('dsa-done', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function paint() {
    var d = done();
    var tot = $('#tot'); if (tot) tot.textContent = d.length + ' / ' + tot.dataset.total + ' done';
    $$('.mod').forEach(function (el) { el.classList.toggle('done', d.indexOf(el.id.slice(2)) >= 0); });
    $$('.metro .stn, .strip li').forEach(function (el) { el.classList.toggle('done', d.indexOf(el.dataset.m) >= 0); });
    $$('.tline').forEach(function (w) {
      var mods = $$('.mod', w), n = mods.filter(function (m) { return m.classList.contains('done'); }).length;
      var bar = $('.prog .bar i', w), cnt = $('.prog .cnt', w);
      if (bar) bar.style.width = (mods.length ? 100 * n / mods.length : 0) + '%';
      if (cnt) cnt.textContent = n + ' of ' + mods.length + ' stops';
    });
    $$('.done[data-m]').forEach(function (b) {
      var on = d.indexOf(b.dataset.m) >= 0;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'Stop complete ✓' : 'Mark stop complete';
    });
  }
  $$('.done[data-m]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = done(), i = d.indexOf(b.dataset.m);
      if (i >= 0) d.splice(i, 1); else d.push(b.dataset.m);
      store.set('dsa-done', JSON.stringify(d)); paint();
    });
  });
  paint();
  window.addEventListener('storage', function (e) { if (e.key === 'dsa-done') paint(); });

  // ---------- map tooltip
  var tip = $('#maptip'), mapbox = $('.mapbox');
  if (tip && mapbox) $$('.metro .stn').forEach(function (s) {
    var t = $('title', s).textContent;
    var show = function () {
      var c = $('circle', s).getBoundingClientRect(), b = mapbox.getBoundingClientRect();
      tip.textContent = t; tip.style.left = (c.left - b.left + mapbox.scrollLeft + c.width / 2) + 'px'; tip.style.top = (c.top - b.top) + 'px'; tip.classList.add('on');
    };
    s.addEventListener('mouseenter', show); s.addEventListener('focus', show);
    s.addEventListener('mouseleave', function () { tip.classList.remove('on'); }); s.addEventListener('blur', function () { tip.classList.remove('on'); });
  });

  // ---------- search
  var find = $('#find'), out = $('#findResults'), fc = $('#findCount');
  if (find && out) {
    var mods = $$('.mod[data-find]');
    find.addEventListener('input', function () {
      var words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
      out.innerHTML = '';
      if (!words.length) { out.hidden = true; fc.textContent = ''; return; }
      var hits = mods.filter(function (m) { return words.every(function (w) { return m.dataset.find.indexOf(w) >= 0; }); });
      var inTitle = function (m) { var t = m.dataset.title.toLowerCase(); return words.every(function (w) { return t.indexOf(w) >= 0; }) ? 0 : 1; };
      hits.sort(function (a, b) { return inTitle(a) - inTitle(b); });
      hits.slice(0, 12).forEach(function (m) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = m.dataset.href || ('#' + m.id);
        a.textContent = m.dataset.title + (m.dataset.href ? '' : ' (coming soon)');
        var p = $('.topics', m); if (p) { var s = document.createElement('span'); s.textContent = p.textContent; a.appendChild(s); }
        li.appendChild(a); out.appendChild(li);
      });
      fc.textContent = hits.length + (hits.length === 1 ? ' lesson' : ' lessons');
      out.hidden = !hits.length;
    });
  }

  // ---------- Python in a web worker (Pyodide). A run that takes too long is stopped.
  var CDN = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
  // JUNCTION-HARNESS-START
  var HARNESS = [
    'def _j_fmt(e):',
    '    return type(e).__name__ + ": " + str(e)',
    'def _j_short(x, n=300):',
    '    s = repr(x)',
    '    return s if len(s) <= n else s[:n] + " ..."',
    'def _j_check(_src, _tests):',
    '    _g = {"__name__": "__main__"}',
    '    try:',
    '        exec(_src, _g)',
    '    except Exception as e:',
    '        return [["err", "Your code stopped before the tests ran", _j_fmt(e)]]',
    '    res = []',
    '    for _line in _tests.split("\\n"):',
    '        s = _line.strip()',
    '        if not s or s.startswith("#"):',
    '            continue',
    '        op = next((o for o in (" ==> ", " ~~> ", " ~=> ") if o in s), None)',
    '        if op is None:',
    '            try:',
    '                exec(s, _g)',
    '            except Exception as e:',
    '                res.append(["err", s, _j_fmt(e)])',
    '                return res',
    '            continue',
    '        lhs, rhs = s.split(op, 1)',
    '        try:',
    '            got = eval(lhs, _g)',
    '        except Exception as e:',
    '            res.append(["bad", lhs, rhs, "raised " + _j_fmt(e)])',
    '            continue',
    '        want = eval(rhs, _g)',
    '        try:',
    '            if op == " ==> ":',
    '                ok = got == want',
    '            elif op == " ~~> ":',
    '                ok = sorted(got) == sorted(want)',
    '            else:',
    '                ok = abs(got - want) <= 1e-6 * max(1.0, abs(want))',
    '        except Exception:',
    '            ok = False',
    '        res.append(["ok" if ok else "bad", lhs, rhs, _j_short(got)])',
    '    return res',
  ].join('\n');
  // JUNCTION-HARNESS-END
  var WORKER_SRC = [
    "importScripts('" + CDN + "pyodide.js');",
    "var py, out = [];",
    "var ready = loadPyodide({ indexURL: '" + CDN + "' }).then(function (p) { py = p;",
    "  py.setStdout({ batched: function (s) { out.push(s); } }); py.setStderr({ batched: function (s) { out.push(s); } });",
    "  py.runPython(" + JSON.stringify(HARNESS) + "); postMessage({ ready: true }); });",
    "onmessage = async function (e) {",
    "  await ready; var m = e.data; out = []; var res = null, err = null;",
    "  try {",
    "    var g = py.globals.get('dict')(); g.set('__name__', '__main__');",
    "    py.runPython('import sys, io\\nsys.stdin = io.StringIO(' + JSON.stringify(m.stdin || '') + ')\\nsys.setrecursionlimit(10000)');",
    "    if (m.kind === 'run') { await py.loadPackagesFromImports(m.code); await py.runPythonAsync(m.code, { globals: g }); }",
    "    else { var f = py.globals.get('_j_check'); var r = f(m.code, m.tests); res = r.toJs(); r.destroy(); }",
    "    g.destroy();",
    "  } catch (x) { err = String(x.message || x); }",
    "  postMessage({ id: m.id, out: out.join('\\n'), res: res, err: err });",
    "};"
  ].join('\n');
  var worker = null, wReady = null, pending = null, seq = 0;
  function startWorker() {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));
    wReady = new Promise(function (res, rej) {
      worker.onerror = function () { rej(new Error('Python could not be downloaded. Check your connection and try again.')); worker = null; };
      worker.onmessage = function (e) {
        if (e.data.ready) { res(); return; }
        if (pending && e.data.id === pending.id) { clearTimeout(pending.t); var p = pending; pending = null; p.res(e.data); }
      };
    });
  }
  function py(msg, onStage) {
    if (!worker) startWorker();
    var first = !worker.started; worker.started = true;
    onStage && onStage(first ? 'Downloading Python (first run only, about 10 MB)…' : 'Running…');
    return wReady.then(function () {
      onStage && onStage('Running…');
      return new Promise(function (res) {
        msg.id = ++seq;
        pending = { id: msg.id, res: res, t: setTimeout(function () {
          worker.terminate(); worker = null; pending = null;
          res({ out: '', err: 'Stopped after 10 seconds. Is there a loop that never ends?' });
        }, 10000) };
        worker.postMessage(msg);
      });
    }, function (e) { worker = null; return { out: '', err: e.message }; });
  }

  // ---------- small Python highlighter for the challenge editors
  var KW = 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' ');
  var BI = 'print len range list dict set tuple int float str bool min max abs sum sorted reversed enumerate zip map filter any all isinstance object iter next ord chr divmod pow'.split(' ');
  function hl(src) {
    var re = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbf]?"(?:\\.|[^"\\\n])*"?|[rbf]?'(?:\\.|[^'\\\n])*'?)|(@\w+)|(\b\d[\d_]*\.?\d*\b)|([A-Za-z_]\w*)/g, o = '', last = 0, m;
    while ((m = re.exec(src))) {
      o += esc(src.slice(last, m.index)); last = re.lastIndex; var t = m[0];
      if (m[1]) o += '<span class="tk-c">' + esc(t) + '</span>';
      else if (m[2]) o += '<span class="tk-s">' + esc(t) + '</span>';
      else if (m[3]) o += '<span class="tk-d">' + t + '</span>';
      else if (m[4]) o += '<span class="tk-n">' + t + '</span>';
      else if (KW.indexOf(t) >= 0) o += '<span class="tk-k">' + t + '</span>';
      else if (t === 'self') o += '<span class="tk-self">' + t + '</span>';
      else if (BI.indexOf(t) >= 0) o += '<span class="tk-b">' + t + '</span>';
      else if (/^\s*\(/.test(src.slice(last))) o += '<span class="tk-f">' + t + '</span>';
      else o += t;
    }
    return o + esc(src.slice(last)) + '\n';
  }

  // ---------- three-language code blocks
  var LANGS = [['c', 'C'], ['cpp', 'C++'], ['python', 'Python']];
  var CE = { c: { id: 'cg132', lang: 'c', opt: '-std=c17 -O2 -lm' }, cpp: { id: 'g132', lang: 'c++', opt: '-std=c++20 -O2' } };
  function setLang(l) { html.dataset.lang = l; store.set('dsa-lang', l); $$('.code3').forEach(function (b) { b.show && b.show(l); }); }
  function code3(box) {
    var body = $('.c3-body', box), pres = {};
    $$('pre', body).forEach(function (p) { pres[p.dataset.language] = p; });
    var outPre = pres.text, have = LANGS.filter(function (l) { return pres[l[0]]; });
    if (!have.length) return;
    var orig = {}; have.forEach(function (l) { orig[l[0]] = pres[l[0]].innerHTML; });
    var head = $('.c3-h', box);
    var tabs = document.createElement('div'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist');
    have.forEach(function (l) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.l = l[0]; b.textContent = l[1]; b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { setLang(l[0]); }); tabs.appendChild(b);
    });
    var act = document.createElement('div'); act.className = 'c3-act';
    act.innerHTML = '<button type="button" class="run">Run ▶</button><button type="button" class="edit">Edit</button><button type="button" class="copy">Copy</button>';
    head.insertBefore(tabs, head.children[1] || null); head.appendChild(act);
    var o = document.createElement('div'); o.className = 'c3-out';
    o.innerHTML = '<div class="oh"><span>Output</span><span class="st">' + (box.dataset.sample ? 'A sample run; the times change on every run' : 'What all three versions print') + '</span></div><pre></pre>';
    body.after(o);
    var oPre = $('pre', o), st = $('.st', o), expected = outPre ? outPre.textContent.replace(/\n$/, '') : '';
    oPre.textContent = expected || '(prints nothing)';
    var cur = null;
    box.show = function (l) {
      if (!pres[l]) l = have[0][0];
      cur = l;
      have.forEach(function (x) { pres[x[0]].classList.toggle('on', x[0] === l); });
      $$('button', tabs).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.l === l ? 'true' : 'false'); });
    };
    box.show(html.dataset.lang);
    var src = function () { return pres[cur].innerText.replace(/\u00a0/g, ' ').replace(/\n$/, ''); };
    var bRun = $('.run', act), bEdit = $('.edit', act), bCopy = $('.copy', act);
    bCopy.addEventListener('click', function () {
      var say = function (t) { bCopy.textContent = t; setTimeout(function () { bCopy.textContent = 'Copy'; }, 1500); };
      try { navigator.clipboard.writeText(src()).then(function () { say('Copied'); }, function () { say('Select it'); }); } catch (e) { say('Select it'); }
    });
    bEdit.addEventListener('click', function () {
      var p = pres[cur];
      if (p.isContentEditable) { p.contentEditable = 'false'; bEdit.textContent = 'Reset'; bEdit.dataset.mode = 'reset'; return; }
      if (bEdit.dataset.mode === 'reset') { have.forEach(function (l) { pres[l[0]].innerHTML = orig[l[0]]; pres[l[0]].contentEditable = 'false'; }); bEdit.textContent = 'Edit'; bEdit.dataset.mode = ''; oPre.textContent = expected; o.classList.remove('err'); st.textContent = 'What all three versions print'; return; }
      p.contentEditable = 'plaintext-only'; if (p.contentEditable !== 'plaintext-only') p.contentEditable = 'true';
      p.focus(); bEdit.textContent = 'Done editing';
    });
    body.addEventListener('keydown', function (e) { if (e.key === 'Tab' && e.target.isContentEditable) { e.preventDefault(); document.execCommand('insertText', false, '    '); } });
    bRun.addEventListener('click', function () {
      var lang = cur, code = src(); bRun.disabled = true; o.classList.remove('err');
      var finish = function (text, isErr, note) { oPre.textContent = text || '(no output)'; o.classList.toggle('err', !!isErr); st.textContent = note; bRun.disabled = false; };
      if (lang === 'python') {
        py({ kind: 'run', code: code, stdin: (box.dataset.stdin || '').replace(/\\n/g, '\n') }, function (s) { st.textContent = s; }).then(function (r) {
          var t = r.out || ''; if (r.err) t += (t ? '\n' : '') + r.err.replace(/^[\s\S]*?(Traceback)/, '$1').replace(/  File "\/lib\/[\s\S]*?(?=  File "<exec>")/g, '');
          finish(t, !!r.err, r.err ? 'Python stopped with an error' : 'Python ran in your browser');
        });
        return;
      }
      var cfg = CE[lang]; st.textContent = 'Compiling on Compiler Explorer…';
      fetch('https://godbolt.org/api/compiler/' + cfg.id + '/compile', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ source: code, lang: cfg.lang, allowStoreCodeDebug: false, options: { userArguments: cfg.opt, executeParameters: { args: [], stdin: (box.dataset.stdin || '').replace(/\\n/g, '\n') }, compilerOptions: { executorRequest: true }, filters: { execute: true }, tools: [], libraries: [] } }) })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (j) {
          var t = function (a) { return (a || []).map(function (x) { return x.text; }).join('\n').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/<source>/g, 'main'); };
          var b = j.buildResult || {};
          if (j.didExecute === false || (b.code && b.code !== 0)) { finish(t(b.stderr) || t(j.stderr) || 'It did not compile.', true, 'It did not compile'); return; }
          var text = t(j.stdout), e = t(j.stderr); if (e) text += (text ? '\n' : '') + e;
          finish(text, j.code !== 0, 'Ran on Compiler Explorer, exit code ' + j.code);
        })
        .catch(function () { finish(expected, false, 'Compiler Explorer could not be reached; this is the output from our own run'); });
    });
  }
  $$('.code3').forEach(code3);

  // ---------- challenges
  function challenge(box) {
    var body = $('.ch-body', box);
    var ps = $$(':scope > pre', body);
    if (ps.length < 2) return;
    var starter = ps[0].textContent.replace(/\n$/, ''), tests = ps[1].textContent;
    ps[1].classList.add('tests');
    var key = 'dsa-ch:' + location.pathname + ':' + $('h3', box).textContent;
    var ed = document.createElement('div'); ed.className = 'ed';
    ed.innerHTML = '<pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your Python code"></textarea>';
    var ta = $('textarea', ed), hc = $('pre code', ed);
    var fit = function () { hc.innerHTML = hl(ta.value); ed.style.height = 'auto'; ed.style.height = ($('pre', ed).scrollHeight + 4) + 'px'; };
    ta.value = store.get(key, starter); ps[0].replaceWith(ed); fit();
    ta.addEventListener('input', function () { fit(); store.set(key, ta.value); });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); var s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); fit(); }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); check(); }
    });
    var bar = document.createElement('div'); bar.className = 'ch-bar';
    bar.innerHTML = '<button type="button" class="btn pri sm">Check my answer</button><button type="button" class="btn sm">Start again</button><span class="msg">Write Python here. The tests run in your browser.</span>';
    ed.after(bar);
    var res = document.createElement('ul'); res.className = 'ch-res'; bar.after(res);
    var stat = document.createElement('span'); stat.className = 'ch-st'; $('.ch-h', box).appendChild(stat);
    var solved = store.get(key + ':ok', '') === '1';
    if (solved) { stat.textContent = 'Solved ✓'; stat.classList.add('ok'); }
    var bs = $$('button', bar), msg = $('.msg', bar);
    bs[1].addEventListener('click', function () { ta.value = starter; fit(); store.set(key, starter); res.innerHTML = ''; });
    function check() {
      bs[0].disabled = true; res.innerHTML = '';
      py({ kind: 'test', code: ta.value, tests: tests }, function (s) { msg.textContent = s; }).then(function (r) {
        bs[0].disabled = false;
        if (r.err || !r.res) { msg.textContent = 'Could not check'; res.innerHTML = '<li class="err">' + esc(r.err || 'Something went wrong.') + '</li>'; return; }
        var rows = r.res, n = rows.filter(function (x) { return x[0] !== 'err'; }).length, ok = rows.filter(function (x) { return x[0] === 'ok'; }).length;
        var allOk = rows.length && ok === rows.length;
        var shown = 0;
        rows.forEach(function (x) {
          if (x[0] === 'ok' && rows.length > 6 && shown >= 3) return;
          var li = document.createElement('li'); li.className = x[0];
          if (x[0] === 'err') li.textContent = x[1] + '\n' + x[2];
          else if (x[0] === 'ok') { li.innerHTML = '<span class="ok-mark">✓</span> ' + esc(x[1].length > 160 ? x[1].slice(0, 160) + '…' : x[1]); shown++; }
          else li.innerHTML = '<span class="bad-mark">✗</span> ' + esc(x[1].length > 160 ? x[1].slice(0, 160) + '…' : x[1]) + '\n  expected ' + esc(x[2]) + '\n  got      ' + esc(x[3]);
          res.appendChild(li);
        });
        var hidden = rows.length - res.children.length;
        if (hidden > 0) { var more = document.createElement('li'); more.className = 'ok'; more.innerHTML = '<span class="ok-mark">✓</span> and ' + hidden + ' more tests'; res.appendChild(more); }
        if (r.out) { var li = document.createElement('li'); li.textContent = 'Your code printed:\n' + r.out.slice(0, 1500); res.appendChild(li); }
        msg.textContent = allOk ? 'All ' + n + ' tests pass. Well done.' : ok + ' of ' + n + ' tests pass.';
        if (allOk) { stat.textContent = 'Solved ✓'; stat.classList.add('ok'); store.set(key + ':ok', '1'); }
      });
    }
    bs[0].addEventListener('click', check);
  }
  $$('.chal').forEach(challenge);

  // ---------- quizzes
  $$('.quiz').forEach(function (el) {
    var qs; try { qs = JSON.parse(el.dataset.json || '[]'); } catch (e) { return; }
    var right = 0, answered = 0;
    var score = document.createElement('p'); score.className = 'qscore';
    function upd() { score.textContent = answered < qs.length ? answered + ' of ' + qs.length + ' answered' : 'Score: ' + right + ' of ' + qs.length; }
    qs.forEach(function (q, qi) {
      var box = document.createElement('div'); box.className = 'qq';
      var p = document.createElement('p'); p.textContent = (qi + 1) + '. ' + q.q; box.appendChild(p);
      var opts = document.createElement('div'); opts.className = 'qo'; box.appendChild(opts);
      var why = document.createElement('p'); why.className = 'qw'; why.hidden = true;
      q.o.forEach(function (o, oi) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o;
        b.addEventListener('click', function () {
          $$('button', opts).forEach(function (x, xi) { x.disabled = true; if (xi === q.a) x.classList.add('right'); });
          if (oi !== q.a) b.classList.add('wrong'); else right++;
          answered++; why.textContent = (oi === q.a ? 'Right. ' : 'Not quite. ') + q.w; why.hidden = false; upd();
        });
        opts.appendChild(b);
      });
      box.appendChild(why); el.appendChild(box);
    });
    upd(); el.appendChild(score);
  });

  // YouTube: load the player only when the reader presses play
  $$('.video[data-yt]').forEach(function (v) {
    var btn = $('.yt-face', v); if (!btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1&rel=0';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.title = btn.getAttribute('aria-label').replace(/^Play the video: /, '');
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });
})();
