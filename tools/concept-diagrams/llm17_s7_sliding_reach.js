// Sliding-window attention with W = 3 (a token sees itself and the 2 before it).
// Token 0's information reaches positions 0–2 after layer 1, 0–4 after layer 2 and 0–6 after
// layer 3: reach = L × (W − 1) + 1 = 3, 5, 7. Arrows show t4's window in layer 2 (t2, t3, t4).
module.exports = {
  name: 'llm17_s7_sliding_reach',
  title: 'Sliding-window attention: stacking layers extends the reach',
  desc: 'Eight token positions t0 to t7 across the top and three layers below them. With a window of W = 3, each token in a layer reads itself and the 2 tokens before it in the layer below. Shaded cells show which positions carry information from token 0: positions 0 to 2 after layer 1 (reach 3), 0 to 4 after layer 2 (reach 5), and 0 to 6 after layer 3 (reach 7). Arrows show one example: in layer 2, position 4 reads positions 2, 3 and 4 of layer 1, and position 2 already carries token 0. Rule: reach after L layers = L × (W − 1) + 1. Mistral 7B uses W = 4,096 and 32 layers, so its theoretical reach is 32 × 4,095 + 1 = 131,041 tokens.',
  width: 840,
  height: 540,
  draw(k) {
    k.title('Sliding window: each layer reaches W − 1 tokens further',
      'W = 3: a token reads itself and the 2 tokens before it. Shaded = carries information from t0.', { size: 22 });
    const X0 = 190, CW = 66, N = 8;
    const cx = i => X0 + i * CW + CW / 2;
    // Input tokens.
    for (let i = 0; i < N; i++) {
      k.box(X0 + i * CW + 5, 104, CW - 10, 38, { tone: i === 0 ? 'blue' : 'white', label: 't' + i, size: 17 });
    }
    k.text(30, 123, 'input', { size: 17, weight: 700 });
    const rows = [{ y: 178, reach: 3 }, { y: 278, reach: 5 }, { y: 378, reach: 7 }];
    const H = 52;
    rows.forEach((r, li) => {
      k.text(30, r.y + H / 2, 'layer ' + (li + 1), { size: 17, weight: 700 });
      for (let i = 0; i < N; i++) {
        const on = i < r.reach;
        k.rect(X0 + i * CW + 3, r.y, CW - 6, H, {
          fill: on ? k.TONES.orange.fill : '#f9fafb', stroke: on ? k.TONES.orange.stroke : '#e5e7eb', sw: on ? 2 : 1.2, r: 6,
        });
      }
      k.text(X0 + N * CW + 14, r.y + H / 2, 'reach ' + r.reach, { size: 17, weight: 750, color: k.TONES.orange.text });
    });
    // t4 in layer 2 reads t2, t3, t4 of layer 1.
    const yFrom = rows[0].y + H, yTo = rows[1].y;
    [2, 3, 4].forEach(j => k.arrow(cx(j), yFrom + 2, cx(4) - (4 - j) * 8, yTo - 2, { color: '#4b5563', width: 2 }));
    k.text(cx(5) + 6, (yFrom + yTo) / 2, 't4 reads t2, t3, t4', { size: 15, weight: 600, color: '#374151' });
    k.text(cx(4), rows[1].y + H / 2, 't4', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.text(cx(2), rows[0].y + H / 2, 't2', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.orange.text });

    k.note(30, 452, 780, 72,
      'Reach after L layers = L × (W − 1) + 1  →  3, 5, 7 here.\nMistral 7B: W = 4,096 and 32 layers → 32 × 4,095 + 1 = 131,041 tokens, in theory.',
      { tone: 'yellow', size: 16 });
  },
};
