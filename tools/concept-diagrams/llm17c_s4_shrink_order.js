// §4.3 — three ways to shrink a model, in the order to try them, plus the 2:4 sparsity pattern.
module.exports = {
  name: 'llm17c_s4_shrink_order',
  title: 'Shrink a model: quantise first, distil next, prune last',
  desc: 'Three cards in order. 1, quantise: the same model with fewer bits; hours, no training; 2–4× smaller; reversible. 2, distil: a small student learns from a big teacher\'s answers; one training run; 5–10× smaller; best on narrow tasks. 3, prune: delete the least useful weights, then fine-tune; days; 1.5–2× when structured. Below, 2:4 sparsity: two zeros in every group of four weights, the one pattern GPU tensor cores skip.',
  width: 840,
  height: 486,
  draw(k) {
    const T = k.TONES;
    k.title('Shrink a model: quantise first, distil next, prune last',
      'Each step costs more effort than the one before. Stop when the model is cheap enough.', { size: 22, subSize: 15 });

    const cards = [
      { n: 1, t: 'Quantise', tone: 'green', lines: ['same model,', 'fewer bits per weight', 'hours · no training', '2–4× smaller', 'reversible'] },
      { n: 2, t: 'Distil', tone: 'blue', lines: ['train a small student', 'on a big teacher\u2019s answers', 'one training run', '5–10× smaller', 'best on narrow tasks'] },
      { n: 3, t: 'Prune', tone: 'orange', lines: ['delete the least useful', 'weights, then fine-tune', 'days', '1.5–2× (structured)', 'only GPU-friendly patterns'] },
    ];
    const W = 240, G = 36, Y = 104, H = 214;
    cards.forEach((c, i) => {
      const x = 24 + i * (W + G), t = T[c.tone];
      k.rect(x, Y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 28, Y + 28, 16, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 28, Y + 28, String(c.n), { size: 17, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 54, Y + 28, c.t, { size: 19, weight: 750, color: t.text });
      c.lines.forEach((l, j) => k.text(x + 20, Y + 70 + j * 28, l, { size: 15, weight: j >= 2 ? 650 : 400 }));
      if (i < 2) k.arrow(x + W + 4, Y + H / 2, x + W + G - 4, Y + H / 2, { width: 2.4 });
    });

    k.text(24, 352, '2:4 sparsity: two zeros in every four weights, the one pattern GPU tensor cores skip', { size: 16, weight: 700 });
    const vals = ['0.4', '0', '0', '−0.7', '0', '0.2', '0.9', '0'];
    vals.forEach((v, i) => {
      const x = 24 + i * 66 + (i >= 4 ? 24 : 0), zero = v === '0';
      k.box(x, 374, 58, 44, { tone: zero ? 'white' : 'orange', label: v, size: 16, dashed: zero, color: zero ? '#9ca3af' : undefined });
    });
    k.brace(24, 24 + 3 * 66 + 58, 426, 'group of 4', { size: 15 });
    k.brace(24 + 4 * 66 + 24, 24 + 7 * 66 + 82, 426, 'group of 4', { size: 15 });
    k.note(600, 370, 216, 92, 'Any other pattern\nruns at dense speed:\n"50% sparse" can\nmean 0% faster.', { tone: 'yellow', size: 15 });
  },
};
