// Multi-head attention as slices: Q/K/V (n × 512) are cut into 8 slices of 64,
// each head attends on its own slice, the 8 results are glued back (concat) and
// mixed by W_O. Parameter count 4 · 512² = 1,048,576 does not depend on the head count.
module.exports = {
  name: 'llm17_multi_head',
  title: 'Multi-head attention: split, attend per head, concat, mix',
  desc: 'Multi-head attention in the original Transformer (d_model = 512, 8 heads). Row 1: the queries, keys and values, each n × 512, are cut into 8 slices of 64 numbers. Row 2: each slice goes to its own head, which runs attention on its own and makes its own n × n weight table. Row 3: the 8 head outputs (64 numbers each) are glued back together into n × 512. Row 4: the output matrix W_O (512 × 512) mixes what the heads found. Row 5: the output is n × 512, the same width as the input. Parameters: 4 × 512 × 512 = 1,048,576, the same whether there are 1, 8 or 16 heads.',
  width: 840,
  height: 650,
  draw(k) {
    k.title('Multi-head attention: split → attend → concat → mix',
      'Original Transformer: d_model = 512 and 8 heads, so each head gets 512 ÷ 8 = 64 numbers.', { size: 22 });
    const X0 = 170, SEG = 80, N = 8, W = SEG * N;
    const gutter = (y, a, b) => {
      k.text(30, y, a, { size: 17, weight: 700 });
      if (b) k.text(30, y + 14, b, { size: 15, color: k.MUTED, baseline: 'top' });
    };
    const segRow = (y, h, tone, label) => {
      for (let i = 0; i < N; i++) k.box(X0 + i * SEG, y, SEG, h, { tone, label, size: 16, r: 4, sw: 1.5 });
    };

    // Row 1: Q, K, V (drawn as three stacked bars), cut into 8 slices of 64.
    const t = k.TONES.violet;
    k.rect(X0 + 12, 102, W, 44, { fill: t.fill, stroke: t.stroke, sw: 1.5, r: 4 });
    k.rect(X0 + 6, 108, W, 44, { fill: t.fill, stroke: t.stroke, sw: 1.5, r: 4 });
    segRow(114, 44, 'violet', '64');
    gutter(124, 'Q, K, V', 'n × 512 each');

    // Row 2: one head per slice.
    for (let i = 0; i < N; i++) {
      const cx = X0 + i * SEG + SEG / 2;
      k.arrow(cx, 162, cx, 200, { color: '#9ca3af', width: 1.8 });
      k.box(X0 + i * SEG + 4, 202, SEG - 8, 70, { tone: 'orange', label: 'head ' + (i + 1), sub: 'own n×n', size: 16, subSize: 15 });
      k.arrow(cx, 276, cx, 310, { color: '#9ca3af', width: 1.8 });
    }
    gutter(222, '8 heads', 'each attends\nalone');

    // Row 3: concat the 8 results.
    segRow(312, 44, 'orange', '64');
    gutter(322, 'concat', 'n × 512');

    // Row 4: W_O mixes the heads.
    k.arrow(X0 + W / 2, 360, X0 + W / 2, 396, { color: '#4b5563', width: 2.2 });
    k.box(X0, 398, W, 58, { tone: 'gray', label: 'W_O  (512 × 512)', sub: 'mixes what the 8 heads found', size: 18, subSize: 16 });
    gutter(410, 'mix', 'W_O');

    // Row 5: output, same width as the input.
    k.arrow(X0 + W / 2, 460, X0 + W / 2, 494, { color: '#4b5563', width: 2.2 });
    k.box(X0, 496, W, 46, { tone: 'green', label: 'n × 512 — same width as the input', size: 18 });
    gutter(519, 'output', '');

    k.note(30, 566, 780, 66,
      'Parameters: 4 matrices (W_Q, W_K, W_V, W_O) × 512 × 512 = 1,048,576\nThe same whether you use 1, 8 or 16 heads: heads are slices, not copies.',
      { tone: 'yellow', size: 16 });
  },
};
