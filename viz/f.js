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
