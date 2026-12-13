// §11.3 — word-overlap metrics against the reference "The cat is on the mat":
// paraphrase BLEU-3 0.61 / ROUGE-1 1.00; reversed 0.58 / 1.00; "A cat sits on the rug" 0 / 0.50.
module.exports = {
  name: 'llm17b_s11_bleu',
  title: 'Word overlap can’t see meaning',
  desc: "Three outputs scored against \"The cat is on the mat\". \"The cat is sitting on the mat\", same meaning: BLEU-3 0.61, ROUGE-1 recall 1.00. \"The mat is on the cat\", reversed meaning: 0.58 and 1.00. \"A cat sits on the rug\", same meaning: 0 and 0.50. The reversed sentence beats a correct paraphrase on both.",
  width: 840,
  height: 450,
  draw(k) {
    k.title('Word overlap can’t see meaning', 'Reference answer: “The cat is on the mat”.', { size: 22 });
    const T = k.TONES;
    const rows = [
      { o: '“The cat is sitting on the mat”', m: '✓ same meaning', mt: 'green', b: 0.61, r: 1.0 },
      { o: '“The mat is on the cat”', m: '✗ reversed', mt: 'red', b: 0.58, r: 1.0 },
      { o: '“A cat sits on the rug”', m: '✓ same meaning', mt: 'green', b: 0, r: 0.5 },
    ];
    const LX = 330, X1 = 760, sc = X1 - LX, Y0 = 104, BH = 26, RG = 96;
    k.legend(LX, Y0 - 12, [{ tone: 'blue', label: 'BLEU-3' }, { tone: 'orange', label: 'ROUGE-1 recall' }], { size: 15 });
    rows.forEach((row, i) => {
      const y = Y0 + 16 + i * RG;
      k.text(LX - 14, y + BH - 6, row.o, { size: 16, anchor: 'end', weight: 650 });
      k.text(LX - 14, y + BH + 18, row.m, { size: 15, anchor: 'end', weight: 700, color: T[row.mt].text });
      [[row.b, 'blue'], [row.r, 'orange']].forEach(([v, tone], j) => {
        const yy = y + j * (BH + 6), w = Math.max(3, v * sc);
        k.rect(LX, yy, w, BH, { fill: T[tone].stroke, opacity: 0.85, r: 4 });
        k.text(LX + w + 8, yy + BH / 2, v === 0 ? '0' : v.toFixed(2), { size: 15, weight: 700, color: T[tone].text });
      });
    });
    k.note(32, 392, 776, 44, 'The reversed sentence beats a correct paraphrase on both: word overlap can’t see who sat on whom.', { tone: 'yellow', size: 15 });
  },
};
