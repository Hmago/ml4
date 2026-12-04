// The FFN then and now, at d = 4,096: the 2017 ReLU FFN (2 matrices, 4,096 → 16,384 → 4,096,
// 134.2M parameters) vs the Llama 2 SwiGLU FFN (3 matrices, hidden 11,008, 135.3M parameters).
// The gate example: Swish(2.0) = 1.76 → 0.88 passes; Swish(−2.0) = −0.24 → −0.12 passes.
module.exports = {
  name: 'llm17_s7_swiglu',
  title: 'The FFN then and now: ReLU with 2 matrices vs SwiGLU with 3',
  desc: 'Two feed-forward networks for a model width of d = 4,096. Top, the 2017 ReLU FFN: x (4,096 numbers) goes through W1 (4,096 to 16,384), a ReLU, and W2 (16,384 back to 4,096); 2 matrices, 2 × 4,096 × 16,384 = 134.2 million parameters. Bottom, the SwiGLU FFN used by Llama 2: x goes through two matrices side by side, W_gate and W_up (each 4,096 to 11,008); the gate path passes through Swish; the two results are multiplied element by element and W_down maps 11,008 back to 4,096; 3 matrices, 3 × 4,096 × 11,008 = 135.3 million parameters, because the hidden width shrinks to about 8d/3 = 10,923, rounded up to 11,008. A note shows the gate at work: Swish(z) = z × sigmoid(z); a gate value of 2.0 gives 1.76, so an up value of 0.5 passes as 0.88; a gate value of −2.0 gives −0.24, so only −0.12 passes.',
  width: 860,
  height: 616,
  draw(k) {
    k.title('The FFN then and now: ReLU vs SwiGLU',
      'Model width d = 4,096. SwiGLU adds a gate, so it narrows the middle to keep the same size.', { size: 22 });
    const grayArrow = { color: '#4b5563', width: 2.2 };

    // Top: 2017 ReLU FFN.
    k.group(20, 102, 820, 146, { tone: 'gray', label: '2017 · ReLU FFN — 2 matrices', labelSize: 15 });
    const yT = 160;
    k.box(40, yT - 26, 80, 52, { tone: 'violet', label: 'x', sub: '4,096', size: 18, subSize: 15 });
    k.arrow(122, yT, 168, yT, grayArrow);
    k.box(170, yT - 26, 170, 52, { tone: 'blue', label: 'W₁', sub: '4,096 → 16,384', size: 18, subSize: 15 });
    k.arrow(342, yT, 378, yT, grayArrow);
    k.box(380, yT - 24, 90, 48, { tone: 'orange', label: 'ReLU', size: 17 });
    k.arrow(472, yT, 558, yT, grayArrow);
    k.box(560, yT - 26, 150, 52, { tone: 'blue', label: 'W₂', sub: '16,384 → 4,096', size: 18, subSize: 15 });
    k.arrow(712, yT, 748, yT, grayArrow);
    k.box(750, yT - 26, 80, 52, { tone: 'green', label: 'out', sub: '4,096', size: 17, subSize: 15 });
    k.chip(430, 200, '2 × 4,096 × 16,384 = 134.2M parameters', { tone: 'yellow', size: 16, h: 32, anchor: 'middle' });

    // Bottom: SwiGLU FFN.
    k.group(20, 268, 820, 222, { tone: 'gray', label: 'Llama 2 · SwiGLU FFN — 3 matrices', labelSize: 15 });
    const yG = 316, yU = 404, yX = 360, cx = 515, cr = 18;
    k.box(40, yX - 26, 80, 52, { tone: 'violet', label: 'x', sub: '4,096', size: 18, subSize: 15 });
    k.line(122, yX, 145, yX, { color: '#4b5563', width: 2.2 });
    k.line(145, yG, 145, yU, { color: '#4b5563', width: 2.2 });
    k.arrow(145, yG, 168, yG, grayArrow);
    k.arrow(145, yU, 168, yU, grayArrow);
    k.box(170, yG - 26, 170, 52, { tone: 'blue', label: 'W_gate', sub: '4,096 → 11,008', size: 18, subSize: 15 });
    k.box(170, yU - 26, 170, 52, { tone: 'blue', label: 'W_up', sub: '4,096 → 11,008', size: 18, subSize: 15 });
    k.arrow(342, yG, 378, yG, grayArrow);
    k.box(380, yG - 24, 90, 48, { tone: 'orange', label: 'Swish', size: 17 });
    k.line(472, yG, cx, yG, { color: '#4b5563', width: 2.2 });
    k.arrow(cx, yG, cx, yX - cr, grayArrow);
    k.line(342, yU, cx, yU, { color: '#4b5563', width: 2.2 });
    k.arrow(cx, yU, cx, yX + cr, grayArrow);
    k.circle(cx, yX, cr, { fill: '#ffffff', stroke: k.TONES.orange.stroke, sw: 2.5 });
    k.text(cx, yX + 1, '×', { size: 22, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.text(cx - 26, yX, 'multiply', { size: 15, anchor: 'end', color: k.MUTED, italic: true });
    k.arrow(cx + cr + 2, yX, 558, yX, grayArrow);
    k.box(560, yX - 26, 150, 52, { tone: 'blue', label: 'W_down', sub: '11,008 → 4,096', size: 18, subSize: 15 });
    k.arrow(712, yX, 748, yX, grayArrow);
    k.box(750, yX - 26, 80, 52, { tone: 'green', label: 'out', sub: '4,096', size: 17, subSize: 15 });
    k.chip(430, 444, '3 × 4,096 × 11,008 = 135.3M parameters  (8d/3 = 10,923 → 11,008)', { tone: 'yellow', size: 16, h: 32, anchor: 'middle' });

    k.note(20, 508, 820, 92,
      'The gate decides what passes. Swish(z) = z × sigmoid(z).\nGate 2.0 → Swish 1.76, so an up value of 0.5 passes as 0.88.\nGate −2.0 → Swish −0.24, so the same 0.5 passes as only −0.12: the gate is nearly closed.',
      { tone: 'yellow', size: 16 });
  },
};
