// Ch 20 §8.2 — TPU generations per chip (Google Cloud TPU7x documentation, updated 18 November 2026).
//   Peak FP8 TFLOPS: v5p 459 · v6e (Trillium) 918 · TPU7x (Ironwood) 4,614 (BF16 2,307)
//   HBM: 95 GiB · 32 GiB · 192 GiB     Chips per pod: 8,960 · 256 · 9,216
//   Ironwood pod = 9,216 × 4,614 TFLOPS ≈ 42.5 exaFLOPS (FP8); 4,614 / 459 ≈ 10×; 192 / 32 = 6×.
const CHIPS = [
  { label: 'v5p', fp8: 459, hbm: 95, pod: '8,960' },
  { label: 'v6e Trillium', fp8: 918, hbm: 32, pod: '256' },
  { label: 'TPU7x Ironwood', fp8: 4614, hbm: 192, pod: '9,216' },
];
const POD_EF = (9216 * 4614 / 1e6).toFixed(1);

module.exports = {
  name: 'ls20_s8_tpu',
  title: 'TPU generations per chip: compute and memory',
  desc: 'Per-chip TPU specs, November 2026. Peak FP8 TFLOPS: v5p 459, v6e Trillium 918, TPU7x Ironwood 4,614. Memory: 95, 32 and 192 GiB. An Ironwood pod of 9,216 chips gives about 42.5 exaFLOPS at FP8; its BF16 peak is half the FP8 figure.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('TPU generations, per chip', 'Google Cloud TPU documentation, updated 18 November 2026', { size: 22, subSize: 15 });

    const panel = (x, head, key, fmt, tone) => {
      k.group(x, 96, 384, 280, { tone, label: head, labelSize: 15 });
      k.bars(x + 30, 140, 324, 170, CHIPS.map((c, i) => ({ label: c.label, value: c[key], tone, dim: i < 2, bold: i === 2 })),
        { format: fmt, labelSize: 15, valueSize: 15, gap: 24 });
    };
    panel(24, 'Peak FP8 TFLOPS', 'fp8', v => v.toLocaleString('en-US'), 'blue');
    panel(432, 'Memory (HBM), GiB', 'hbm', v => String(v), 'teal');
    k.text(54, 354, 'chips per pod: 8,960 · 256 · 9,216', { size: 15, color: k.MUTED });

    k.note(24, 394, 792, 62,
      `Ironwood pod: 9,216 × 4,614 TFLOPS ≈ ${POD_EF} exaFLOPS (FP8).\nIts BF16 peak is 2,307 TFLOPS a chip, half the FP8 figure: compare chips at the same precision.`,
      { tone: 'yellow', size: 15 });
  },
};
