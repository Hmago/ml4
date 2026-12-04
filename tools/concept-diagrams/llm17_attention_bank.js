// Self-attention resolving "bank": the looking token spreads its attention over
// the sentence. Arc thickness ∝ weight; the % sits under each target word so no
// label ever fights an arc. Illustrative weights (they sum to 100 %).
module.exports = {
  name: 'llm17_attention_bank',
  title: 'Self-attention: how “bank” decides what it means',
  desc: 'The token "bank" in "The bank by the river was steep." sends an arrow to every other word; arrow thickness is how much attention it pays: river 60%, steep 17%, by 8%, The 5%, the 5%, was 5% (illustrative, summing to 100%). The new vector for "bank" is the weighted mix 0.60 × river + 0.17 × steep + 0.08 × by + 0.05 × (The + the + was), so it now leans towards "river bank", not "money bank".',
  width: 820,
  height: 454,
  draw(k) {
    k.title('Self-attention: how “bank” decides what it means',
      'Arrow thickness and the % under each word = how much “bank” attends to it.', { size: 22 });
    const words = ['The', 'bank', 'by', 'the', 'river', 'was', 'steep.'];
    const weights = { 0: 5, 2: 8, 3: 5, 4: 60, 5: 5, 6: 17 };
    const toks = k.tokens(31, 272, words.map((w, i) => ({ label: w, tone: i === 1 ? 'yellow' : 'blue' })), { w: 98, h: 50, gap: 12, size: 19 });
    const q = toks[1];
    // Start points spread along the top of "bank": the farthest target leaves
    // from the left, so the arcs nest and never cross.
    const startX = { 0: q.x + 12, 6: q.x + 22, 5: q.x + 40, 4: q.x + 58, 3: q.x + 76, 2: q.x + 90 };
    Object.entries(weights).forEach(([i, w]) => {
      const t = toks[+i];
      const leftward = t.cx < q.cx;
      const sx = startX[i];
      const ex = t.cx + (leftward ? 10 : -10);
      const strong = w >= 15;
      k.arrow(sx, q.y - 2, ex, t.y - 3, {
        color: strong ? '#ea580c' : '#9ca3af', width: 1.6 + w * 0.1,
        bend: (leftward ? -1 : 1) * (34 + Math.abs(ex - sx) * 0.44),
      });
    });
    Object.entries(weights).forEach(([i, w]) => {
      const t = toks[+i];
      k.text(t.cx, t.bottom + 24, w + '%', { size: w >= 15 ? 20 : 17, weight: 700, anchor: 'middle', color: w >= 15 ? '#c2410c' : k.MUTED });
    });
    k.text(q.cx, q.bottom + 24, 'looking', { size: 15, anchor: 'middle', color: '#a16207', weight: 600, italic: true });
    k.note(31, 368, 758, 66,
      'New “bank” = 0.60 × river + 0.17 × steep + 0.08 × by + 0.05 × (The + the + was)\n→ it now leans to “river bank”, not “money bank”.',
      { tone: 'green', size: 17 });
  },
};
