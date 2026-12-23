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
