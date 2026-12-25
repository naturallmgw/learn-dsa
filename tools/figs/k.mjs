export default {
  'k6-aho': (V) => {
    const pos = { 0: [330, 60], 3: [110, 140], 4: [110, 220], 5: [110, 300], 1: [420, 140], 2: [340, 220], 8: [340, 300], 9: [340, 380], 6: [540, 220], 7: [540, 300] };
    const lab = { 0: 'root', 1: 'h', 2: 'e', 3: 's', 4: 'h', 5: 'e', 6: 'i', 7: 's', 8: 'r', 9: 's' };
    const edges = [[0, 1], [1, 2], [2, 8], [8, 9], [1, 6], [6, 7], [0, 3], [3, 4], [4, 5]];
    const fail = { 4: 1, 5: 2 };
    const ends = { 2: 'he', 5: 'she, he', 7: 'his', 9: 'hers' };
    let s = V.title(10, 18, 'Aho-Corasick: a trie of the patterns, plus failure links');
    edges.forEach(([a, b]) => { s += V.line(pos[a][0], pos[a][1] + 20, pos[b][0], pos[b][1] - 20, ''); });
    Object.entries(fail).forEach(([a, b]) => {
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      s += V.line(x1 + ux * 22, y1 + uy * 22, x2 - ux * 24, y2 - uy * 24, 'hot', true).replace('class="v-edge hot"', 'class="v-edge hot" stroke-dasharray="6 4"');
    });
    Object.entries(pos).forEach(([k, [x, y]]) => {
      s += V.circle(x, y, 20, ends[k] ? 'ok' : k === '0' ? 'mut' : '') + V.text(x, y + 5, lab[k], k === '0' ? 'v-s' : 'v-t');
      if (ends[k]) s += V.text(x + (k === '2' ? -26 : 26), y + (k === '2' ? -22 : 5), ends[k], 'v-s', k === '2' ? 'end' : 'start');
    });
    s += V.note(10, 418, 'Patterns he, she, his, hers. Green nodes end a pattern. A dashed failure link goes to the longest', 'start');
    s += V.note(10, 436, 'proper suffix that is also in the trie: "sh" → "h", "she" → "he" (drawn); "his", "hers" → "s".', 'start');
    s += V.note(10, 454, 'Reading "ushers": u stays at the root, s-h-e reaches "she", which also reports "he" through its link;', 'start');
    s += V.note(10, 472, 'r has no child there, so follow the link to "he" and continue to "her", then "hers".', 'start');
    return V.svg(720, 486, s);
  },
  'k5-suffix': (V) => {
    const w = 'banana', n = w.length;
    const sa = [5, 3, 1, 0, 4, 2], lcp = [0, 1, 3, 0, 0, 2];
    let s = V.title(10, 18, 'the suffix array of "banana": every suffix, in alphabetical order');
    s += V.text(60, 46, 'SA', 'v-s') + V.text(120, 46, 'LCP', 'v-s') + V.text(170, 46, 'suffix', 'v-s', 'start');
    sa.forEach((p, i) => {
      const y = 56 + i * 38, suf = w.slice(p);
      s += V.rect(40, y, 40, 30, 'mut', 4) + V.text(60, y + 20, String(p), 'v-t');
      s += V.text(120, y + 20, String(lcp[i]), lcp[i] ? 'v-lab' : 'v-s');
      [...suf].forEach((c, j) => { s += V.rect(170 + j * 32, y, 28, 30, j < lcp[i] ? 'hi' : '', 4) + V.text(184 + j * 32, y + 20, c, 'v-s'); });
    });
    const x2 = 400;
    s += V.note(x2, 70, 'SA lists the starting positions of the', 'start') + V.note(x2, 88, 'suffixes in sorted order.', 'start');
    s += V.note(x2, 118, 'LCP: how many first letters a row shares', 'start') + V.note(x2, 136, 'with the row above it (blue).', 'start');
    s += V.note(x2, 166, 'Distinct substrings: 21 prefixes of suffixes', 'start') + V.note(x2, 184, 'minus Σ LCP = 6 repeats → 15.', 'start');
    s += V.note(x2, 214, 'Longest repeat: the largest LCP,', 'start') + V.note(x2, 232, '3, for "ana" (at 1 and 3).', 'start');
    s += V.note(x2, 262, 'Every occurrence of a pattern is a run', 'start') + V.note(x2, 280, 'of neighbours: "an" is the 2nd and 3rd rows.', 'start');
    return V.svg(720, 290, s);
  },
  'k4-manacher': (V) => {
    const w = 'abacabacaba', t = '#' + w.split('').join('#') + '#';
    const n = t.length, P = [];
    for (let i = 0; i < n; i++) { let k = 0; while (i - k - 1 >= 0 && i + k + 1 < n && t[i - k - 1] === t[i + k + 1]) k++; P.push(k); }
    const cw = 30, x0 = 60, c = 7, i = 11, m = 2 * c - i;
    let s = V.title(10, 18, 'Manacher: inside a big palindrome, the right half mirrors the left');
    s += V.text(x0 - 10, 64, 'with #', 'v-s', 'end') + V.text(x0 - 10, 104, 'P', 'v-s', 'end');
    for (let j = 0; j < n; j++) {
      const inside = j >= c - P[c] && j <= c + P[c];
      const cls = j === i ? 'hot' : j === m ? 'ok' : j === c ? 'bad' : inside ? 'hi' : '';
      s += V.rect(x0 + j * cw, 44, cw - 3, 30, cls, 3) + V.text(x0 + j * cw + 13, 64, t[j], t[j] === '#' ? 'v-s' : 'v-t');
      s += V.text(x0 + j * cw + 13, 104, String(P[j]), 'v-s');
    }
    s += '<path d="M' + (x0 + (c - P[c]) * cw) + ' 128 l0 8 L' + (x0 + (c + P[c] + 1) * cw - 3) + ' 136 l0 -8" class="v-edge hot" fill="none"/>';
    s += V.text(x0 + (c + 0.5) * cw, 154, 'the palindrome around centre ' + c + ' (red): "abacaba", reaching to position ' + (c + P[c]), 'v-s');
    s += V.note(10, 188, 'Position ' + i + ' (orange) is inside it, so it mirrors position ' + m + ' (green), where P = ' + P[m] + '.', 'start');
    s += V.note(10, 206, 'P[' + i + '] starts at min(P[' + m + '], ' + (c + P[c]) + ' − ' + i + ') = ' + Math.min(P[m], c + P[c] - i) + ' for free; comparing past the right edge then grows it to ' + P[i] + '.', 'start');
    s += V.note(10, 224, 'The "#"s make even and odd palindromes alike: P[j] is the palindrome\'s length in the word.', 'start');
    return V.svg(760, 238, s);
  },
  'k3-rolling': (V) => {
    const t = 'gattacaga', cw = 46, x0 = 30, code = { a: 1, c: 2, g: 3, t: 4 };
    let s = V.title(10, 18, 'a rolling hash: slide the window by updating one number');
    for (let i = 0; i < t.length; i++) {
      s += V.rect(x0 + i * cw, 64, cw - 4, 34, i === 0 ? 'bad' : i === 4 ? 'ok' : i < 4 ? 'hi' : '', 4) + V.text(x0 + i * cw + 21, 87, t[i], 'v-t');
      s += V.text(x0 + i * cw + 21, 116, String(code[t[i]]), 'v-s');
    }
    const br = (a, b, y, cls, lab) => '<path d="M' + (x0 + a * cw) + ' ' + y + ' l0 -8 L' + (x0 + b * cw - 4) + ' ' + (y - 8) + ' l0 8" class="v-edge ' + cls + '" fill="none"/>' + V.text(x0 + (a + b) * cw / 2, y - 14, lab, 'v-s');
    s += br(0, 4, 60, '', 'window at 0: "gatt"');
    s += '<path d="M' + (x0 + 1 * cw) + ' 126 l0 8 L' + (x0 + 5 * cw - 4) + ' 134 l0 -8" class="v-edge hot" fill="none"/>' + V.text(x0 + 3 * cw, 152, 'window at 1: "atta"', 'v-s');
    s += V.note(10, 186, 'With letters as numbers (a 1, c 2, g 3, t 4) and base B = 10, a window\'s hash reads like a number:', 'start');
    s += V.note(10, 204, '  "gatt" → 3·10³ + 1·10² + 4·10 + 4 = 3144.', 'start');
    s += V.note(10, 228, 'Slide one place: remove the letter leaving (red), shift, add the letter arriving (green):', 'start');
    s += V.note(10, 246, '  (3144 − 3·10³) · 10 + 1 = 1441, the hash of "atta", in O(1) instead of O(m).', 'start');
    s += V.note(10, 270, 'Real code uses a larger base and keeps everything modulo a big prime, so the numbers stay small;', 'start');
    s += V.note(10, 288, 'equal hashes then only probably mean equal windows, so a match is confirmed by comparing letters.', 'start');
    return V.svg(720, 302, s);
  },
  'k2-z': (V) => {
    const w = 'aabxaabxaa', n = w.length, z = [n];
    for (let i = 1; i < n; i++) { let k = 0; while (i + k < n && w[k] === w[i + k]) k++; z.push(k); }
    const cw = 44, x0 = 90;
    let s = V.title(10, 18, 'the Z array: how long a prefix of the string starts at each position');
    for (let i = 0; i < n; i++) s += V.text(x0 + i * cw + 20, 44, String(i), 'v-s');
    s += V.text(x0 - 12, 74, 'string', 'v-s', 'end') + V.text(x0 - 12, 120, 'Z', 'v-s', 'end');
    for (let i = 0; i < n; i++) {
      const inBox = i >= 4 && i < 10, pre = i < 6;
      s += V.rect(x0 + i * cw, 52, cw - 4, 34, i === 5 ? 'hot' : i === 1 ? 'ok' : inBox ? 'hi' : pre ? 'mut' : '', 4) + V.text(x0 + i * cw + 20, 75, w[i], 'v-t');
      s += V.text(x0 + i * cw + 20, 120, String(z[i]), 'v-t');
    }
    s += '<path d="M' + (x0 + 4 * cw) + ' 150 L' + (x0 + 4 * cw) + ' 160 L' + (x0 + 10 * cw - 4) + ' 160 L' + (x0 + 10 * cw - 4) + ' 150" class="v-edge hot" fill="none"/>';
    s += V.text(x0 + 4 * cw, 182, 'the Z-box [4, 10): s[4..9] equals the prefix s[0..5] (dashed)', 'v-s', 'start');
    s += '<path d="M' + (x0 + 0) + ' 150 L' + (x0 + 0) + ' 140 L' + (x0 + 6 * cw - 4) + ' 140 L' + (x0 + 6 * cw - 4) + ' 150" class="v-edge" fill="none" stroke-dasharray="4 4"/>';
    s += V.note(10, 214, 'At i = 5 (orange) the box says s[5..9] = s[1..5], so Z[5] starts from Z[1] = 1 (green),', 'start');
    s += V.note(10, 232, 'capped at the box\'s end. Only letters past the box are compared, and the box\'s end', 'start');
    s += V.note(10, 250, 'only moves right, so the whole array takes O(n).', 'start');
    return V.svg(720, 262, s);
  },
  'k1-kmp': (V) => {
    const text = 'ababababca', pat = 'ababaca', pi = [0, 0, 1, 2, 3, 0, 1];
    const cw = 40, x0 = 120;
    const row = (y, chars, off, cls, label) => {
      let s = V.text(x0 - 14, y + 22, label, 'v-s', 'end');
      [...chars].forEach((c, i) => { s += V.rect(x0 + (off + i) * cw, y, cw - 4, 32, cls(i), 4) + V.text(x0 + (off + i) * cw + 18, y + 22, c, 'v-t'); });
      return s;
    };
    let s = V.title(10, 18, 'KMP: after a mismatch, slide the pattern using what already matched');
    s += row(40, pat, 0, () => 'mut', 'pattern') + V.text(x0 - 14, 104, 'π', 'v-s', 'end');
    pi.forEach((v, i) => { s += V.text(x0 + i * cw + 18, 104, String(v), 'v-t'); });
    s += V.note(x0 + 7 * cw + 10, 62, 'π[i]: length of the longest proper prefix', 'start') + V.note(x0 + 7 * cw + 10, 80, 'of pattern[0..i] that is also its suffix', 'start');
    for (let i = 0; i < text.length; i++) s += V.text(x0 + i * cw + 18, 140, String(i), 'v-s');
    s += row(148, text, 0, (i) => (i < 5 ? 'hi' : i === 5 ? 'bad' : ''), 'text');
    s += row(194, pat, 0, (i) => (i < 5 ? 'hi' : i === 5 ? 'bad' : ''), 'before');
    s += row(258, pat, 2, (i) => (i < 3 ? 'ok' : i === 3 ? 'hot' : ''), 'after');
    s += V.line(x0 + 5 * cw + 18, 300, x0 + 5 * cw + 18, 290, 'hot', true);
    s += V.note(10, 322, 'They agree on "ababa", then differ at position 5 (b against c). π[4] = 3: the last 3', 'start');
    s += V.note(10, 340, 'matched letters, "aba", are also the pattern\'s first 3. Slide the pattern 2 places and', 'start');
    s += V.note(10, 358, 'compare text[5] with pattern[3] next. The text pointer never moves back.', 'start');
    return V.svg(720, 372, s);
  },
};
