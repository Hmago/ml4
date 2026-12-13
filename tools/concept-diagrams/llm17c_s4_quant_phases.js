// §4.1 — which phase quantisation speeds up (rough, ignoring overheads). Decode time ∝ weight bytes
// read (BF16 140 GB, INT4 35 GB, FP8 70 GB → 1, ¼, ½). Prefill time ∝ maths ÷ FLOP/s: INT4 weight-only
// still multiplies in BF16 (989 TFLOPS on an H100) → 1; FP8 W8A8 runs on FP8 tensor cores (1,979) → ½.
module.exports = {
  name: 'llm17c_s4_quant_phases',
  title: 'Which phase does quantisation speed up?',
  desc: 'Grouped bars of rough time per step for a 70B model on H100s, relative to 16-bit weights; lower is faster. BF16: decode 1×, prefill 1×. INT4 weight-only: decode about a quarter, but prefill 1×, because the maths still runs in BF16. FP8 W8A8: decode and prefill both about a half, because the multiply runs on 8-bit tensor cores at 1,979 instead of 989 TFLOPS. Notes: decode time follows the bytes read; prefill time follows maths ÷ FLOP/s.',
  width: 840,
  height: 440,
  draw(k) {
    const T = k.TONES;
    k.title('Which phase does quantisation speed up?',
      '70B model on H100s · rough time per step, relative to 16-bit weights · lower is faster', { size: 22, subSize: 15 });

    const BASE = 346, HMAX = 200, BW = 62, X0 = 70;
    const groups = [
      { name: '16-bit (BF16)', d: 1, p: 1, dl: '1×', pl: '1×' },
      { name: 'INT4 weight-only', d: 0.25, p: 1, dl: '¼×', pl: '1×' },
      { name: 'FP8 W8A8', d: 0.5, p: 0.5, dl: '½×', pl: '½×' },
    ];
    k.line(X0 - 20, BASE, X0 + 3 * 170 - 30, BASE, { color: '#d1d5db', width: 1.5 });
    groups.forEach((g, i) => {
      const gx = X0 + i * 170;
      [[g.d, g.dl, T.teal], [g.p, g.pl, T.orange]].forEach(([v, l, t], j) => {
        const x = gx + j * (BW + 8), h = v * HMAX;
        k.rect(x, BASE - h, BW, h, { fill: t.stroke, opacity: 0.85, r: 4 });
        k.text(x + BW / 2, BASE - h - 14, l, { size: 17, weight: 750, anchor: 'middle', color: t.text });
      });
      k.text(gx + BW + 4, BASE + 22, g.name, { size: 15, weight: 650, anchor: 'middle' });
    });
    k.text(X0 + 170 + BW + 8 + BW / 2, BASE - HMAX / 2, 'maths\nstill\nBF16', { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    k.legend(X0 - 10, 404, [{ tone: 'teal', label: 'decode step' }, { tone: 'orange', label: 'prefill' }], { size: 15 });

    k.note(580, 112, 236, 112, 'Decode time follows\nthe bytes read.\nFewer bits per weight\n→ faster decode.', { tone: 'teal', size: 15 });
    k.note(580, 238, 236, 134, 'Prefill time follows\nmaths ÷ FLOP/s.\nOnly 8-bit maths helps:\nFP8 1,979 vs BF16 989\nTFLOPS on an H100.', { tone: 'orange', size: 15 });
  },
};
