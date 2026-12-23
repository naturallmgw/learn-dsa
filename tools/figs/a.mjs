// Figures for the Foundations line.
export default {
  'a1-three-ways': (V) => {
    const a = [7, 3, 9, 4, 3];
    let s = '';
    // panel 1: every pair, as an upper-triangle grid
    s += V.title(10, 18, '1. Compare every pair: O(n²)');
    s += V.place(V.svg(260, 70, V.array(a, { x: 10, y: 8, w: 44, cls: (i) => (i === 1 || i === 4 ? 'hot' : '') })), 0, 24);
    const rows = a.map((_, i) => a.map((_, j) => (j > i ? (a[i] === a[j] ? '=' : '≠') : '')));
    s += V.place(V.grid(rows, { cw: 34, ch: 28, colHead: a.map(String), rowHead: a.map(String), cls: (i, j) => (j <= i ? 'mut dim' : a[i] === a[j] ? 'hot' : '') , small: false }), 8, 98);
    s += V.note(14, 300, '10 pairs for 5 items; n(n−1)/2 in general');
    // panel 2: sort then neighbours
    const b = [...a].sort((x, y) => x - y);
    s += V.title(300, 18, '2. Sort, then check neighbours: O(n log n)');
    s += V.place(V.svg(260, 70, V.array(a, { x: 10, y: 8, w: 44 })), 290, 24);
    s += V.note(420, 112, 'sort ↓', 'middle');
    s += V.place(V.svg(260, 110, V.array(b, { x: 10, y: 8, w: 44, cls: (i) => (i < 2 ? 'hot' : '') })), 290, 122);
    s += V.note(304, 214, 'equal twins sit side by side');
    s += V.note(304, 270, 'after sorting, one pass of');
    s += V.note(304, 286, 'n − 1 neighbour checks');
    // panel 3: set of seen values
    s += V.title(640, 18, '3. Remember what you have seen: O(n)');
    s += V.place(V.svg(260, 90, V.array(a, { x: 10, y: 8, w: 44, cls: (i) => (i < 4 ? 'ok' : i === 4 ? 'hot' : ''), marks: { 4: 'seen it!' } })), 630, 24);
    s += V.rect(650, 150, 220, 74, 'mut', 12);
    s += V.note(660, 168, 'set of seen values');
    [7, 3, 9, 4].forEach((v, i) => { s += V.circle(680 + i * 50, 198, 17, v === 3 ? 'hot' : 'ok') + V.text(680 + i * 50, 203, v); });
    s += V.line(800, 122, 740, 178, 'hot', true);
    s += V.note(650, 250, 'one quick question per item:');
    s += V.note(650, 266, '"is it already in the set?"');
    s += V.note(650, 286, 'costs O(n) extra memory');
    return V.svg(920, 310, s);
  },
};
