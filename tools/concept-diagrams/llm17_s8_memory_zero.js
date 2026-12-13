// Q38 — where the ~16 bytes per parameter of mixed-precision Adam training go, what that
// means for a 7B model (112 GB), and ZeRO-3 / FSDP splitting it across 8 GPUs (14 GB each).
module.exports = {
  name: 'llm17_s8_memory_zero',
  title: 'Training memory: about 16 bytes per parameter',
  desc: 'One row of 16 boxes, one per byte of training memory per parameter with mixed precision and the Adam optimiser: 2 bytes of 16-bit weights, 2 bytes of gradients, 4 bytes for a 32-bit copy of the weights, and 4 bytes each for Adam\'s two running averages. The last 12 bytes, three quarters, are optimiser state. A 7B-parameter model needs 7 billion × 16 bytes = 112 GB, which overflows one 80 GB GPU by 32 GB. Split with ZeRO-3 or FSDP across 8 GPUs, each holds 14 GB. Activations come on top.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('Training memory: about 16 bytes per parameter', 'Mixed precision with Adam. Each box = 1 byte per parameter. Activations come on top.', { size: 22 });
    const groups = [
      { n: 2, tone: 'blue', label: 'weights · 2' },
      { n: 2, tone: 'violet', label: 'grads · 2' },
      { n: 4, tone: 'orange', label: '32-bit copy · 4' },
      { n: 4, tone: 'teal', label: 'Adam average 1 · 4' },
      { n: 4, tone: 'green', label: 'Adam average 2 · 4' },
    ];
    const X0 = 40, CW = 44, CG = 4, Y = 128;
    let i = 0;
    groups.forEach(g => {
      const t = k.TONES[g.tone], x1 = X0 + i * (CW + CG);
      for (let j = 0; j < g.n; j++, i++) k.rect(X0 + i * (CW + CG), Y, CW, 46, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      const x2 = X0 + i * (CW + CG) - CG;
      k.brace(x1, x2, Y + 54, null, { color: t.stroke });
      k.text((x1 + x2) / 2, Y + 86, g.label, { size: 15, weight: 650, anchor: 'middle', color: t.text });
    });
    k.brace(X0 + 4 * (CW + CG), X0 + 16 * (CW + CG) - CG, Y - 8, 'optimiser state: 12 of the 16 bytes', { up: true, size: 15 });

    k.text(40, 262, 'A 7B model: 7 billion × 16 bytes = 112 GB', { size: 17, weight: 750 });
    const PX = 5.25;  // px per GB
    k.rect(40, 282, 80 * PX, 40, { fill: k.TONES.teal.fill, stroke: k.TONES.teal.stroke, sw: 2, r: 6 });
    k.text(40 + 40 * PX, 302, 'one 80 GB GPU', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.teal.text });
    k.rect(40 + 80 * PX, 282, 32 * PX, 40, { fill: k.TONES.red.fill, stroke: k.TONES.red.stroke, sw: 2, r: 6 });
    k.text(40 + 96 * PX, 302, '32 GB too much', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.red.text });

    k.text(40, 362, 'ZeRO-3 / FSDP: split it across 8 GPUs → 14 GB each', { size: 17, weight: 750 });
    for (let g = 0; g < 8; g++) {
      const x = 40 + g * 96;
      k.rect(x, 382, 86, 40, { fill: '#ffffff', stroke: k.TONES.teal.stroke, sw: 2, r: 6 });
      k.rect(x + 2, 384, (14 / 80) * 82, 36, { fill: k.TONES.teal.stroke, opacity: 0.8, r: 4 });
      k.text(x + 54, 402, '14 GB', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.teal.text });
    }
    k.text(40, 448, 'Each box is one 80 GB GPU; the shaded part is used.', { size: 15, color: k.MUTED, italic: true });
  },
};
