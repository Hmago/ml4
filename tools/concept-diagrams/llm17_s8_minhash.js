// §8.1 Near-duplicate detection on the chapter's A/B pair: shingles → Jaccard → MinHash.
// Numbers (recomputed): A and B have 15 three-word shingles each, share 14, union 16 →
// Jaccard 14/16 = 0.875; a 128-hash MinHash signature agrees in 110 slots → 0.859.
module.exports = {
  name: 'llm17_s8_minhash',
  title: 'Near-duplicates: shingles → Jaccard → MinHash',
  desc: 'Document A reads "the cat sat on the warm mat and watched the rain fall outside the window all day"; document B is identical except its last word is "night". Step 1, shingles: each document is cut into overlapping three-word chunks, 15 per document, such as "the cat sat", "cat sat on", "sat on the" and "the window all". 14 shingles are shared; only A has "window all day" and only B has "window all night". Step 2, Jaccard similarity: 14 shared divided by 16 distinct shingles = 0.875. Step 3, MinHash: 128 random hash functions; each document keeps the smallest hash value per function, giving a signature of 128 numbers. The two signatures agree in 110 of 128 slots, so the estimate is 110 / 128 = 0.859, above the 0.5 threshold: duplicate, keep one. Two signatures agree in a slot with probability equal to the Jaccard similarity.',
  width: 840,
  height: 520,
  draw(k) {
    k.title('Near-duplicates: shingles → Jaccard → MinHash',
      'Two documents that differ only in their last word.', { size: 22 });

    const doc = (y, tag, last) => {
      k.chip(32, y - 15, tag, { tone: 'gray', size: 16, w: 32, h: 30, r: 6 });
      const pre = 'the cat sat on the warm mat and watched the rain fall outside the window all ';
      k.raw(`<text x="76" y="${y}" font-family="${k.FONT}" font-size="16" fill="${k.INK}" dominant-baseline="central">${pre}<tspan font-weight="750" fill="${k.TONES.red.stroke}">${last}</tspan></text>`);
    };
    doc(106, 'A', 'day');
    doc(142, 'B', 'night');

    k.text(32, 190, '1 · Shingles: every run of 3 consecutive words (15 per document)', { size: 17, weight: 700 });
    k.tokens(32, 210, ['the cat sat', 'cat sat on', 'sat on the', '… 10 more …', 'the window all'], { tone: 'blue', size: 16, h: 34 });
    k.text(700, 227, '14 shared', { size: 17, weight: 700, color: k.TONES.blue.text });
    k.chip(32, 256, 'only in A: window all day', { tone: 'red', size: 16, h: 34, r: 8 });
    k.chip(290, 256, 'only in B: window all night', { tone: 'red', size: 16, h: 34, r: 8 });

    k.text(32, 326, '2 · Jaccard similarity = shared ÷ all distinct shingles', { size: 17, weight: 700 });
    k.box(32, 344, 420, 44, { tone: 'orange', label: '14 ÷ 16 = 0.875', size: 19 });
    k.text(468, 366, '0 = nothing shared · 1 = identical', { size: 16, color: k.MUTED });

    k.text(32, 418, '3 · MinHash: 128 random hash functions, keep each one’s smallest value', { size: 17, weight: 700 });
    const b1 = k.box(32, 436, 236, 52, { tone: 'violet', label: 'signatures agree', sub: 'in 110 of 128 slots', size: 16, subSize: 15, subColor: k.TONES.violet.text });
    const b2 = k.box(304, 436, 220, 52, { tone: 'orange', label: 'estimate 0.859', sub: '110 ÷ 128 ≈ true 0.875', size: 16, subSize: 15, subColor: k.TONES.orange.text });
    const b3 = k.box(560, 436, 248, 52, { tone: 'red', label: '≥ 0.5 → duplicate', sub: 'keep one of A and B', size: 16, subSize: 15, subColor: k.TONES.red.text });
    k.arrow(b1.right + 4, 462, b2.x - 4, 462, { color: '#4b5563', width: 2.2 });
    k.arrow(b2.right + 4, 462, b3.x - 4, 462, { color: '#4b5563', width: 2.2 });
  },
};
