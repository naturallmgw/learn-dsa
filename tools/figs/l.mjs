export default {
  'l7-engine': (V) => {
    let s = V.title(10, 18, 'from documents to ranked results');
    const box = (x, y, w, h, head, lines, cls) => {
      let b = V.rect(x, y, w, h, cls, 8) + V.text(x + 10, y + 22, head, 'v-lab', 'start');
      lines.forEach((l, i) => { b += V.text(x + 10, y + 44 + i * 18, l, 'v-s', 'start'); });
      return b;
    };
    s += box(10, 34, 210, 130, 'documents', ['0: Dijkstra finds the', '   shortest path ...', '1: A heap gives the ...', '2: Binary search finds ...', '... 6 in all'], 'mut');
    s += V.line(222, 99, 252, 99, 'arr', true);
    s += box(256, 34, 200, 130, 'tokens', ['lower case, letters only,', 'common words dropped:', 'dijkstra finds shortest', 'path graph weights'], 'hi');
    s += V.line(458, 99, 488, 99, 'arr', true);
    s += box(492, 34, 218, 130, 'inverted index', ['finds   -> 0, 2, 3, 5', 'search  -> 2 (1), 5 (2)', 'heap    -> 1 (2)', 'word -> (document, count)'], 'hi');
    s += V.line(600, 166, 600, 196, 'arr', true);
    s += box(492, 200, 218, 130, 'TF-IDF score', ['for each query word:', 'count / document length', '  x log(6 / documents', '        with the word)'], 'hi');
    s += V.line(490, 265, 460, 265, 'arr', true);
    s += box(256, 200, 200, 130, 'heap of the best k', ['keep the top 3 scores', 'seen so far; O(n log k)', '', 'heap item -> 1, 2, 4'], 'ok');
    s += box(10, 200, 210, 130, 'trie of words', ['as the user types,', 'suggest the most', 'frequent words with', 'that prefix: s -> search,', 'shortest, smallest'], 'mut');
    return V.svg(720, 340, s);
  },
  'l6-map': (V) => {
    const names = ['Station', 'Market', 'Library', 'Park', 'School', 'Museum', 'Harbour', 'Hospital', 'Stadium', 'Airport'];
    const xy = [[0, 0], [2, 0], [4, 0], [0, 2], [2, 2], [4, 2], [0, 4], [2, 4], [4, 4], [6, 4]];
    const roads = [[0, 1, 20], [1, 2, 21], [0, 3, 19], [1, 4, 27], [2, 5, 22], [3, 4, 23], [4, 5, 20], [3, 6, 21], [4, 7, 22], [5, 8, 24], [6, 7, 25], [7, 8, 20], [8, 9, 23], [5, 9, 31], [1, 5, 30]];
    const route = new Set(['0-1', '1-5', '5-9']);
    const P = (i) => [70 + xy[i][0] * 80, 330 - xy[i][1] * 70];
    let s = V.title(10, 18, 'the city map: lengths in hundreds of metres');
    roads.forEach(([a, b, w]) => {
      const [x1, y1] = P(a), [x2, y2] = P(b);
      const on = route.has(a + '-' + b);
      s += V.line(x1, y1, x2, y2, on ? 'hot' : '');
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      s += V.rect(mx - 14, my - 10, 28, 18, on ? 'hot' : 'mut', 4) + V.text(mx, my + 4, String(w), 'v-s');
    });
    names.forEach((n, i) => {
      const [x, y] = P(i);
      s += V.circle(x, y, 9, i === 0 || i === 9 ? 'ok' : 'hi');
      s += [1, 4, 5].includes(i) ? V.text(x - 12, y - 12, n, 'v-s', 'end') : V.text(x, y - 16, n, 'v-s');
    });
    s += V.note(590, 200, 'green: start, end', 'start') + V.note(590, 220, 'orange: the', 'start') + V.note(590, 240, 'shortest route', 'start');
    s += V.note(10, 384, 'Station to Airport: 2.0 + 3.0 + 3.1 = 8.1 km via Market and Museum', 'start');
    return V.svg(720, 396, s);
  },
  'l5-set': (V) => {
    const items = [
      ['tree depth', 'recursion'], ['valid BST', 'bounds passed down'], ['common ancestor', 'BST ordering'],
      ['level order', 'BFS with a queue'], ['components', 'union-find'], ['course order', 'topological sort'],
      ['grid escape', 'BFS'], ['network delay', 'Dijkstra'], ['stairs', '1-D DP'],
      ['house robber', 'take or skip DP'], ['increasing run', 'patience sorting'], ['edit distance', '2-D DP'],
    ];
    let s = V.title(10, 18, 'practice set 2: twelve problems and the idea behind each');
    items.forEach(([n, p], i) => {
      const x = 10 + (i % 4) * 177, y = 32 + Math.floor(i / 4) * 64;
      s += V.rect(x, y, 167, 54, Math.floor(i / 4) % 2 === i % 2 ? 'hi' : 'mut', 6);
      s += V.text(x + 10, y + 22, (i + 1) + '. ' + n, 'v-lab', 'start') + V.text(x + 10, y + 42, p, 'v-s', 'start');
    });
    return V.svg(720, 232, s);
  },
  'l4-set': (V) => {
    const items = [
      ['two sum', 'hash map'], ['anagram check', 'counting'], ['group anagrams', 'hash map of keys'],
      ['product of others', 'prefix and suffix'], ['best subarray', 'Kadane'], ['longest run', 'hash set'],
      ['brackets', 'stack'], ['merge intervals', 'sort, then sweep'], ['rotate', 'three reversals'],
      ['first unique', 'counting'], ['most water', 'two pointers'], ['compress', 'run lengths'],
    ];
    let s = V.title(10, 18, 'practice set 1: twelve problems and the idea behind each');
    items.forEach(([n, p], i) => {
      const x = 10 + (i % 4) * 177, y = 32 + Math.floor(i / 4) * 64;
      s += V.rect(x, y, 167, 54, i % 2 ? 'mut' : 'hi', 6);
      s += V.text(x + 10, y + 22, (i + 1) + '. ' + n, 'v-lab', 'start') + V.text(x + 10, y + 42, p, 'v-s', 'start');
    });
    return V.svg(720, 232, s);
  },
  'l3-designs': (V) => {
    let s = V.title(10, 18, 'four small systems, each built around one or two structures');
    const panel = (x, y, name, sub, body) => {
      s += V.rect(x, y, 340, 170, '', 8) + V.text(x + 12, y + 22, name, 'v-lab', 'start') + V.text(x + 12, y + 40, sub, 'v-s', 'start');
      s += body(x, y);
    };
    panel(10, 32, 'rate limiter', 'a queue of recent request times', (x, y) => {
      let b = '';
      [3, 7, 9].forEach((t, i) => { b += V.rect(x + 20 + i * 52, y + 64, 44, 32, 'hi', 4) + V.text(x + 42 + i * 52, y + 85, String(t), 'v-t'); });
      b += V.text(x + 20, y + 120, 'at time 12 with a 10-second window,', 'v-s', 'start');
      b += V.text(x + 20, y + 138, 'drop times up to 2, then allow the', 'v-s', 'start');
      b += V.text(x + 20, y + 156, 'request if fewer than the limit remain', 'v-s', 'start') + V.text(x + 190, y + 85, 'oldest first', 'v-s', 'start');
      return b;
    });
    panel(370, 32, 'min stack', 'values, plus the minimum so far beside each', (x, y) => {
      let b = '';
      [[5, 5], [3, 3], [7, 3], [1, 1]].forEach(([v, m], i) => {
        const yy = y + 142 - i * 22;
        b += V.rect(x + 40, yy, 60, 20, i === 3 ? 'ok' : 'hi', 3) + V.text(x + 70, yy + 15, String(v), 'v-t');
        b += V.rect(x + 110, yy, 60, 20, i === 3 ? 'ok' : 'mut', 3) + V.text(x + 140, yy + 15, String(m), 'v-t');
      });
      b += V.text(x + 70, y + 72, 'value', 'v-s') + V.text(x + 140, y + 72, 'min', 'v-s');
      b += V.text(x + 190, y + 100, 'top: min is 1,', 'v-s', 'start') + V.text(x + 190, y + 118, 'every operation O(1)', 'v-s', 'start');
      return b;
    });
    panel(10, 214, 'time-based store', 'a hash map from key to a list sorted by time', (x, y) => {
      let b = V.rect(x + 20, y + 64, 70, 30, 'mut', 4) + V.text(x + 55, y + 84, 'price', 'v-t');
      b += V.line(x + 92, y + 79, x + 112, y + 79, 'arr', true);
      [['1', '10'], ['5', '12'], ['9', '9']].forEach(([t, v], i) => { b += V.rect(x + 116 + i * 70, y + 64, 64, 30, i === 1 ? 'ok' : 'hi', 4) + V.text(x + 148 + i * 70, y + 84, 't' + t + ': ' + v, 'v-t'); });
      b += V.text(x + 20, y + 124, 'get price at time 8: binary search for the', 'v-s', 'start');
      b += V.text(x + 20, y + 142, 'last time at or before 8, which is t5: 12', 'v-s', 'start');
      return b;
    });
    panel(370, 214, 'leaderboard', 'a hash map of scores plus a sorted set', (x, y) => {
      let b = '';
      [['cy', 95], ['ann', 90], ['ed', 88], ['bo', 85]].forEach(([n, sc], i) => {
        b += V.rect(x + 20, y + 56 + i * 22, 120, 20, i < 3 ? 'hi' : 'mut', 3) + V.text(x + 30, y + 71 + i * 22, (i + 1) + '. ' + n, 'v-s', 'start') + V.text(x + 130, y + 71 + i * 22, String(sc), 'v-s', 'end');
      });
      b += V.text(x + 160, y + 80, 'to update a score,', 'v-s', 'start') + V.text(x + 160, y + 98, 'remove the old entry,', 'v-s', 'start') + V.text(x + 160, y + 116, 'insert the new one:', 'v-s', 'start') + V.text(x + 160, y + 134, 'both O(log n)', 'v-s', 'start');
      return b;
    });
    return V.svg(720, 394, s);
  },
  'l2-costs': (V) => {
    const head = ['', 'find by key', 'insert', 'delete', 'min / max', 'in order'];
    const rows = [
      ['array (unsorted)', 'O(n)', 'O(1) end', 'O(n)', 'O(n)', 'sort first'],
      ['sorted array', 'O(log n)', 'O(n)', 'O(n)', 'O(1)', 'yes'],
      ['linked list', 'O(n)', 'O(1) at a node', 'O(1) at a node', 'O(n)', 'no'],
      ['hash table', 'O(1) avg', 'O(1) avg', 'O(1) avg', 'O(n)', 'no'],
      ['balanced tree', 'O(log n)', 'O(log n)', 'O(log n)', 'O(log n)', 'yes'],
      ['binary heap', 'O(n)', 'O(log n)', 'O(log n) top', 'O(1)', 'no'],
      ['trie', 'O(key length)', 'O(key length)', 'O(key length)', 'O(key length)', 'yes'],
    ];
    const libs = [
      ['hash table', 'write your own', 'unordered_map, unordered_set', 'dict, set'],
      ['balanced tree', 'write your own', 'map, set', 'bisect on a sorted list'],
      ['heap', 'write your own', 'priority_queue', 'heapq'],
      ['stack, queue, deque', 'arrays + indices', 'stack, queue, deque', 'list, collections.deque'],
    ];
    const cw = [150, 110, 110, 120, 110, 100];
    let s = V.title(10, 18, 'what each structure costs, and where to find it');
    let x = 10;
    head.forEach((h, j) => { s += V.text(x + 6, 44, h, 'v-s', 'start'); x += cw[j]; });
    rows.forEach((r, i) => {
      const y = 52 + i * 30;
      s += V.rect(8, y, 704, 26, i % 2 ? '' : 'mut', 4);
      let xx = 10;
      r.forEach((c, j) => { s += V.text(xx + 6, y + 18, c, j === 0 ? 'v-lab' : 'v-s', 'start'); xx += cw[j]; });
    });
    const y0 = 52 + rows.length * 30 + 34;
    const lw = [150, 140, 220, 200];
    let lx = 10;
    ['', 'C', 'C++', 'Python'].forEach((h, j) => { s += V.text(lx + 6, y0 - 8, h, 'v-s', 'start'); lx += lw[j]; });
    libs.forEach((r, i) => {
      const y = y0 + i * 30;
      s += V.rect(8, y, 704, 26, i % 2 ? '' : 'mut', 4);
      let xx = 10;
      r.forEach((c, j) => { s += V.text(xx + 6, y + 18, c, j === 0 ? 'v-lab' : 'v-s', 'start'); xx += lw[j]; });
    });
    return V.svg(720, y0 + libs.length * 30 + 10, s);
  },
  'l1-map': (V) => {
    const rows = [
      ['n ≤ 10', 'O(n!)', 'try every order'],
      ['n ≤ 20', 'O(2ⁿ)', 'subsets, bitmask DP'],
      ['n ≤ 500', 'O(n³)', 'interval DP, Floyd–Warshall'],
      ['n ≤ 5 000', 'O(n²)', 'two nested loops, 2-D DP'],
      ['n ≤ 10⁶', 'O(n log n)', 'sorting, heaps, binary search'],
      ['n ≤ 10⁸', 'O(n)', 'one pass, two pointers, hashing'],
      ['bigger', 'O(log n) or O(1)', 'maths, binary search on the answer'],
    ];
    const clues = [
      ['sorted array, pair or triple', 'two pointers'],
      ['longest / shortest stretch with a rule', 'sliding window'],
      ['sum of a range, count of subarrays', 'prefix sums + hash map'],
      ['next bigger / smaller', 'monotonic stack'],
      ['smallest value that still works', 'binary search on the answer'],
      ['k largest, k most frequent', 'heap'],
      ['grid, steps, fewest moves', 'BFS'],
      ['all combinations, all layouts', 'backtracking'],
      ['best way, count of ways', 'dynamic programming'],
      ['groups, connected or not', 'union-find'],
    ];
    let s = V.title(10, 18, 'from the problem statement to a technique');
    s += V.text(20, 46, 'input size', 'v-s', 'start') + V.text(170, 46, 'fits about', 'v-s', 'start') + V.text(360, 46, 'typical tools', 'v-s', 'start');
    rows.forEach((r, i) => {
      const y = 56 + i * 34;
      s += V.rect(14, y, 730, 28, i % 2 ? '' : 'mut', 4);
      s += V.text(24, y + 19, r[0], 'v-t', 'start') + V.text(170, y + 19, r[1], 'v-lab', 'start') + V.text(360, y + 19, r[2], 'v-s', 'start');
    });
    const y0 = 56 + rows.length * 34 + 30;
    s += V.text(20, y0 - 8, 'clue in the question', 'v-s', 'start') + V.text(520, y0 - 8, 'reach for', 'v-s', 'start');
    clues.forEach((c, i) => {
      const y = y0 + i * 30;
      s += V.text(20, y + 17, c[0], 'v-s', 'start') + V.line(440, y + 12, 500, y + 12, '', true) + V.rect(506, y, 238, 24, 'hi', 4) + V.text(625, y + 17, c[1], 'v-s');
    });
    const yn = y0 + clues.length * 30 + 20;
    s += V.note(14, yn, 'About 10⁸ simple steps run in a second. The size limit usually tells you which row a problem', 'start');
    s += V.note(14, yn + 18, 'expects, and the wording suggests the tool. Neither is a rule, but together they narrow the search.', 'start');
    return V.svg(760, yn + 30, s);
  },
};
