// Scaled dot-product attention on the chapter's 3-token example, followed for the
// first token: score (q·k) → scale (÷√d_k) → softmax → weighted sum of values.
// Numbers (checked by hand): dots 2,1,1 → 1,0.5,0.5 → 0.452,0.274,0.274 → [0.726, 0.548].
module.exports = {
  name: 'llm17_qkv_pipeline',
  title: 'Q, K, V by hand: score → scale → softmax → mix',
  desc: 'Worked attention for the token "The" in the three-token text "The cat sat", with d_k = 4. Its query q = [1, 1, 0, 0] is compared with each key: The [1, 1, 0, 0], cat [0, 1, 1, 0], sat [1, 0, 0, 1]. Step 1, dot products: 2, 1, 1. Step 2, divide by the square root of 4, which is 2: 1, 0.5, 0.5. Step 3, softmax: weights 0.452, 0.274, 0.274, which sum to 1. Step 4, multiply each value vector by its weight and add: values [1, 0], [0, 1], [1, 1] give 0.452·[1, 0] + 0.274·[0, 1] + 0.274·[1, 1] = [0.726, 0.548], the new vector for "The".',
  width: 840,
  height: 472,
  draw(k) {
    k.title('Q, K, V by hand: score → scale → softmax → mix',
      'Follow the token “The” in “The cat sat”. Tiny made-up vectors: d_k = 4.', { size: 22 });

    // The query being followed.
    k.text(40, 117, 'Query of “The”', { size: 17, weight: 700 });
    k.chip(190, 97, 'q = [1, 1, 0, 0]', { tone: 'orange', size: 17, mono: true, w: 196, h: 40, r: 8 });
    k.text(402, 117, 'is compared with every key ↓', { size: 16, color: k.MUTED });

    const rows = [
      { tok: 'The', key: '[1, 1, 0, 0]', dot: '2', sc: '1', w: 0.452, val: '[1, 0]' },
      { tok: 'cat', key: '[0, 1, 1, 0]', dot: '1', sc: '0.5', w: 0.274, val: '[0, 1]' },
      { tok: 'sat', key: '[1, 0, 0, 1]', dot: '1', sc: '0.5', w: 0.274, val: '[1, 1]' },
    ];
    const C = { key: [105, 160], dot: [297, 70], sc: [399, 70], sm: [501, 150], val: [690, 108] };
    const head = (col, a, b) => {
      const [x, w] = C[col];
      k.text(x + w / 2, 166, a, { size: 16, weight: 700, anchor: 'middle' });
      k.text(x + w / 2, 188, b, { size: 15, anchor: 'middle', color: k.MUTED });
    };
    k.text(40, 166, 'token', { size: 16, weight: 700 });
    head('key', 'key k', 'one per token');
    head('dot', '1 · score', 'q · k');
    head('sc', '2 · scale', '÷ √4 = ÷ 2');
    head('sm', '3 · softmax', 'weight');
    head('val', '4 · mix', 'weight × value v');

    rows.forEach((r, i) => {
      const y = 208 + i * 56, h = 44, cy = y + h / 2;
      k.text(40, cy, r.tok, { size: 18, weight: 700, color: k.TONES.blue.text });
      k.box(C.key[0], y, C.key[1], h, { tone: 'violet', label: r.key, mono: true, size: 16, weight: 600 });
      k.box(C.dot[0], y, C.dot[1], h, { tone: 'gray', label: r.dot, size: 19 });
      k.box(C.sc[0], y, C.sc[1], h, { tone: 'gray', label: r.sc, size: 19 });
      const barW = r.w * 160;
      k.rect(C.sm[0], y + 8, barW, h - 16, { fill: k.TONES.orange.stroke, opacity: 0.85, r: 4 });
      k.text(C.sm[0] + barW + 8, cy, r.w.toFixed(3), { size: 18, weight: 700, color: k.TONES.orange.text });
      k.text(C.val[0] - 18, cy, '×', { size: 20, weight: 700, anchor: 'middle', color: k.MUTED });
      k.box(C.val[0], y, C.val[1], h, { tone: 'violet', label: r.val, mono: true, size: 16, weight: 600 });
      const arr = (a, b) => k.arrow(C[a][0] + C[a][1] + 5, cy, C[b][0] - 5, cy, { color: '#9ca3af', width: 1.8 });
      arr('key', 'dot'); arr('dot', 'sc'); arr('sc', 'sm');
    });
    k.text(C.sm[0] + 60, 382, 'sum = 1.000', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });

    k.arrow(C.val[0] + C.val[1] / 2, 366, C.val[0] + C.val[1] / 2, 402, { color: k.TONES.green.stroke, width: 2.4 });
    k.box(40, 404, 760, 52, {
      tone: 'green', size: 18, weight: 650,
      label: 'new “The” = 0.452·[1, 0] + 0.274·[0, 1] + 0.274·[1, 1] = [0.726, 0.548]',
    });
  },
};
