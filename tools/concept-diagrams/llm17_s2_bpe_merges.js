// Q6 — BPE on a two-word toy text, "newest" ×6 and "widest" ×3: count neighbouring pairs,
// merge the most common, repeat. Ties go to the pair seen first.
module.exports = {
  name: 'llm17_s2_bpe_merges',
  title: 'BPE: merge the most common pair, again and again',
  desc: 'BPE on a toy text with two words, "newest" 6 times and "widest" 3 times. Start: every word is single letters. Merge 1: e + s, seen 9 times, becomes "es". Merge 2: es + t, seen 9 times, becomes "est". Merges 3 to 5: n + e, then ne + w, then new + est, seen 6 times each, make "newest" one token. Result: "newest" is one token, and "widest" is w, i, d and est, reusing the shared ending "est".',
  width: 840,
  height: 470,
  draw(k) {
    k.title('BPE: merge the most common pair, again and again', 'Toy text: “newest” ×6 and “widest” ×3. Each box is one token.', { size: 22 });
    const steps = [
      { head: 'Start', sub: 'single letters', a: ['n', 'e', 'w', 'e', 's', 't'], b: ['w', 'i', 'd', 'e', 's', 't'], hot: '' },
      { head: 'Merge 1', sub: 'e + s → es  (seen 9×)', a: ['n', 'e', 'w', 'es', 't'], b: ['w', 'i', 'd', 'es', 't'], hot: 'es' },
      { head: 'Merge 2', sub: 'es + t → est  (9×)', a: ['n', 'e', 'w', 'est'], b: ['w', 'i', 'd', 'est'], hot: 'est' },
      { head: 'Merges 3–5', sub: 'n+e, ne+w, new+est  (6× each)', a: ['newest'], b: ['w', 'i', 'd', 'est'], hot: 'newest' },
    ];
    const AX = 330, BX = 590;
    k.text(AX, 100, '“newest” ×6', { size: 16, weight: 700, color: k.MUTED });
    k.text(BX, 100, '“widest” ×3', { size: 16, weight: 700, color: k.MUTED });
    const row = (x, y, list, hot) => {
      list.forEach(t => {
        const w = 18 + 11.5 * t.length;
        k.box(x, y, w, 44, { tone: t === hot ? 'orange' : 'blue', label: t, size: 18, mono: true, r: 8 });
        x += w + 6;
      });
    };
    steps.forEach((s, i) => {
      const y = 122 + i * 74;
      k.text(32, y + 12, s.head, { size: 17, weight: 750 });
      k.text(32, y + 34, s.sub, { size: 15, color: k.MUTED });
      row(AX, y, s.a, s.hot);
      row(BX, y, s.b, s.hot === 'newest' ? '' : s.hot);
    });
    k.note(32, 414, 776, 46, '“newest” is now one token. “widest” is w · i · d · est — it reuses “est”.', { tone: 'yellow', size: 16 });
  },
};
