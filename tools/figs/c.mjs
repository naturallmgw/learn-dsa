// Figures for the Hashing line.
export default {
  'c1-hash': (V) => {
    let s = V.title(10, 16, 'key → hash → slot');
    s += V.rect(10, 28, 90, 36, 'hi', 6) + V.text(55, 51, '"apple"');
    s += V.line(104, 46, 150, 46, '', true) + V.text(127, 38, 'fnv1a', 'v-s');
    s += V.rect(154, 28, 120, 36, 'mut', 6) + V.text(214, 51, '280767167');
    s += V.line(278, 46, 324, 46, '', true) + V.text(301, 38, '% 8', 'v-s');
    s += V.rect(328, 28, 70, 36, 'ok', 6) + V.text(363, 51, 'slot 7');
    const y = 100;
    s += V.title(10, y, 'chaining: a short list per bucket');
    const chains = [[], ['kiwi', 'date'], [], ['plum'], ['lime'], ['pear', 'fig'], [], ['apple']];
    chains.forEach((c, i) => {
      const yy = y + 14 + i * 34;
      s += V.rect(10, yy, 34, 28, c.length ? 'hi' : 'mut', 3) + V.text(27, yy + 19, i, 'v-s');
      c.forEach((w, k) => {
        const x = 64 + k * 84;
        s += V.line(k ? x - 12 : 46, yy + 14, x - 2, yy + 14, '', true) + V.rect(x, yy, 64, 28, k ? 'hot' : '', 4) + V.text(x + 32, yy + 19, w, 'v-s');
      });
    });
    s += V.note(10, y + 300, 'orange: keys that collided with the first one', 'start');
    s += V.title(420, y, 'linear probing, 11 slots: step forward on a collision');
    const slots = ['plum', '', 'fig', 'kiwi', '', 'lime', '', '', 'pear', 'date', 'apple'];
    slots.forEach((w, i) => {
      const yy = y + 14 + i * 26;
      s += V.rect(420, yy, 34, 22, 'mut', 3) + V.text(437, yy + 16, i, 'v-s');
      s += V.rect(460, yy, 80, 22, w ? (i === 9 ? 'hot' : 'hi') : '', 3) + V.text(500, yy + 16, w, 'v-s');
    });
    s += V.note(552, y + 236, 'date hashes to 8, taken by pear,', 'start');
    s += V.note(552, y + 252, 'so it steps on to 9', 'start');
    s += V.note(552, y + 276, 'slots 8, 9, 10 and 0 form one run', 'start');
    s += V.note(552, y + 292, '(it wraps round): a cluster', 'start');
    return V.svg(800, 410, s);
  },
  'c2-uses': (V) => {
    const box = (x, y, k, v, cls) => V.rect(x, y, 92, 26, cls || 'hi', 3) + V.text(x + 46, y + 18, k, 'v-s') + V.rect(x + 96, y, 150, 26, '', 3) + V.text(x + 104, y + 18, v, 'v-s', 'start');
    let s = V.title(10, 16, 'count: word → times seen');
    [['the', '4'], ['cat', '2'], ['sat', '1']].forEach(([k, v], i) => { s += box(10, 26 + i * 30, k, v); });
    s += V.title(410, 16, 'group: sorted letters → words');
    [['aet', 'eat, tea, ate'], ['ant', 'tan, nat'], ['abt', 'bat']].forEach(([k, v], i) => { s += box(410, 26 + i * 30, k, v, 'ok'); });
    s += V.title(10, 150, 'remember: a set of values already seen');
    [4, 1, 4, 3, 1, 5].forEach((v, i) => { const dup = i === 2 || i === 4; s += V.rect(10 + i * 44, 162, 40, 32, dup ? 'hot' : 'hi', 4) + V.text(30 + i * 44, 183, v); });
    s += V.note(10, 214, 'orange: already in the set, so a duplicate', 'start');
    s += V.note(10, 232, 'seen = {4, 1, 3, 5}', 'start');
    s += V.title(410, 150, 'two-sum, target 9: look up 9 − x');
    [2, 7, 11, 15].forEach((v, i) => { s += V.rect(410 + i * 48, 162, 44, 32, i === 1 ? 'ok' : i === 0 ? 'hi' : '', 4) + V.text(432 + i * 48, 183, v); });
    s += V.note(410, 214, 'at 7: is 9 − 7 = 2 in the map {2: 0}?', 'start');
    s += V.note(410, 232, 'yes, so the pair is indices (0, 1)', 'start');
    return V.svg(800, 246, s);
  },
  'c3-lru': (V) => {
    let s = V.title(10, 16, 'hash map: key → node');
    const keys = [7, 3, 9, 4];
    keys.forEach((k, i) => { s += V.rect(10, 30 + i * 40, 50, 32, 'hi', 4) + V.text(35, 51 + i * 40, k); });
    s += V.title(300, 16, 'doubly linked list in order of use');
    const xs = [220, 330, 440, 550, 660, 770];
    const lab = ['head', 3, 9, 4, 7, 'tail'];
    xs.forEach((x, i) => {
      const sent = i === 0 || i === 5;
      s += V.rect(x - 40, 210, 80, 36, sent ? 'mut' : i === 1 ? 'ok' : i === 4 ? 'hot' : '', 6) + V.text(x, 233, lab[i], sent ? 'v-s' : 'v-t');
      if (i < 5) { s += V.line(x + 42, 222, xs[i + 1] - 42, 222, '', true) + V.line(xs[i + 1] - 42, 236, x + 42, 236, '', true); }
    });
    const nodeX = { 3: 330, 9: 440, 4: 550, 7: 660 };
    keys.forEach((k, i) => { s += `<path d="M62 ${46 + i * 40} C 160 ${46 + i * 40}, ${nodeX[k]} 150, ${nodeX[k]} 206" class="v-edge"/>`; });
    s += V.note(330, 276, 'most recent', 'middle') + V.note(660, 276, 'least recent: evicted next', 'middle');
    s += V.note(10, 308, 'get 7: the map finds its node, which is unlinked and relinked after head.', 'start');
    s += V.note(10, 326, 'put 5 when full: evict 7 at the back, and delete key 7 from the map.', 'start');
    return V.svg(830, 340, s);
  },
};
