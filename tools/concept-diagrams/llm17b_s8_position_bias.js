// §8.3 — position bias in a pairwise judge. The judge picks the first-shown answer 30% of the
// time regardless, and is right 90% of the time otherwise; NEW is truly better in 60% of pairs.
module.exports = {
  name: 'llm17b_s8_position_bias',
  title: 'Position bias: the order changes the verdict',
  desc: "The new prompt's win rate under an LLM judge, on the same pairs of answers. Always shown first: 0.71. Always shown second: 0.41. The average of both orders: 0.56. Only verdicts that survive swapping the order: 0.59. The truth: 0.60. The judge picks the first answer 30% of the time, and about 39% of verdicts flip.",
  width: 840,
  height: 420,
  draw(k) {
    k.title('Position bias: the order changes the verdict', 'The new prompt’s win rate, judged by an LLM on the same pairs of answers.', { size: 22 });
    const T = k.TONES;
    const rows = [
      { l: 'New prompt always shown first', v: 0.71, tone: 'red' },
      { l: 'New prompt always shown second', v: 0.41, tone: 'red' },
      { l: 'Average of both orders', v: 0.56, tone: 'gray' },
      { l: 'Only verdicts that survive the swap', v: 0.59, tone: 'green' },
      { l: 'The truth', v: 0.60, tone: 'blue', bold: true },
    ];
    const LX = 330, X1 = 790, MAX = 0.8, sc = (X1 - LX) / MAX, Y0 = 104, H = 34, G = 14;
    const tx = LX + 0.6 * sc;
    k.line(tx, Y0 - 10, tx, Y0 + 5 * (H + G) - 4, { color: T.blue.stroke, width: 2, dashed: true });
    rows.forEach((r, i) => {
      const y = Y0 + i * (H + G);
      k.text(LX - 12, y + H / 2, r.l, { size: 16, anchor: 'end', weight: r.bold ? 750 : 600 });
      k.rect(LX, y, r.v * sc, H, { fill: T[r.tone].stroke, opacity: 0.85, r: 5 });
      k.text(LX + r.v * sc - 10, y + H / 2, r.v.toFixed(2), { size: 16, weight: 700, anchor: 'end', color: '#ffffff' });
    });
    k.note(32, 352, 776, 56, 'The judge picks the first answer 30% of the time, whatever it says: a 30-point swing.\nFlip rate ≈ 39%. Judge both orders and count a win only if it survives the swap.', { tone: 'yellow', size: 15 });
  },
};
