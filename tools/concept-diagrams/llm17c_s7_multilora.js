// §7.2 — multi-LoRA serving: one 70B base (140 GB) loaded once; a batch mixes requests that use
// different adapters. W·x is shared; each request adds its own small B·A·x. 50 merged FP16 copies =
// 7 TB (100 H100s); one base + 50 rank-16 adapters (131 MB each) ≈ 140 GB + 6.6 GB.
module.exports = {
  name: 'llm17c_s7_multilora',
  title: 'Many LoRA adapters on one base model',
  desc: 'One 70B base model of 140 GB is loaded once. A batch mixes requests R1 to R5 that use adapters A, B, A, C and B. The base does one shared multiply, W·x, for the whole batch; each request adds its own small term, B·A·x, from an adapter of 33–131 MB. For 50 customers, 50 merged copies need 7 TB, about 100 H100s; one base plus 50 adapters needs 140 GB + about 6.6 GB, 2 H100s.',
  width: 840,
  height: 476,
  draw(k) {
    const T = k.TONES;
    k.title('Many LoRA adapters on one base model',
      '50 customers, each with a fine-tune of the same 70B model. One batch mixes their requests.', { size: 22, subSize: 15 });

    const ad = { A: 'blue', B: 'violet', C: 'teal' };
    const reqs = [['R1', 'A'], ['R2', 'B'], ['R3', 'A'], ['R4', 'C'], ['R5', 'B']];
    k.text(24, 112, 'one batch', { size: 15, weight: 700, color: k.MUTED });
    reqs.forEach(([r, a], i) => k.box(24 + i * 100, 126, 88, 40, { tone: ad[a], label: `${r} · ${a}`, size: 16 }));
    const base = k.box(24, 206, 488, 74, { tone: 'gray', label: 'Base model, loaded once: 70B, 140 GB', sub: 'W·x: one big multiply shared by the whole batch', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(268, 168, 268, base.y - 2, { width: 2.4 });
    const AY = 330;
    ['A', 'B', 'C'].forEach((a, i) => {
      const b = k.box(24 + i * 170, AY, 148, 72, { tone: ad[a], label: 'adapter ' + a, sub: 'adds its B·A·x\n33–131 MB', size: 16, subSize: 15 });
      k.arrow(b.cx, base.bottom + 2, b.cx, AY - 2, { color: T[ad[a]].stroke });
    });
    k.text(24, 432, 'Only the small B·A·x term differs per request, so different adapters share one batch.\nBusy adapters stay in GPU memory; the rest wait in CPU memory or on disk.', { size: 15, color: k.MUTED });

    k.text(548, 112, 'Memory for the weights', { size: 16, weight: 750 });
    k.box(548, 130, 268, 110, { tone: 'red', label: '50 merged copies', sub: '50 × 140 GB = 7 TB\n≈ 100 H100s\nbefore any cache', size: 17, subSize: 15, subColor: k.INK });
    k.box(548, 258, 268, 110, { tone: 'green', label: 'One base + 50 adapters', sub: '140 GB + ≈ 6.6 GB\n2 H100s, plus\ncopies for traffic', size: 17, subSize: 15, subColor: k.INK });
  },
};
