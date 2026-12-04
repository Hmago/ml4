// §4.1 — what quantising the weights of a 70B model (Llama-3-70B shape) does to the room
// left for the KV cache on H100s. Usable memory = 90% of each H100's 80 GiB = 72 GiB.
// Weights: 140 GB = 130.4 GiB (FP16), 70 GB = 65.2 GiB (FP8), 35 GB = 32.6 GiB (INT4/FP4).
// KV cache per 8K-token request = 320 KiB × 8,192 = 2.5 GiB (FP16 cache).
//   FP16 · 2 GPUs: 144 − 130.4 = 13.6 GiB → 5 requests
//   FP8  · 1 GPU :  72 −  65.2 =  6.8 GiB → 2
//   FP8  · 2 GPUs: 144 −  65.2 = 78.8 GiB → 31
//   INT4 · 1 GPU :  72 −  32.6 = 39.4 GiB → 15
const GIB = 2 ** 30;
const ROWS = [
  { label: 'FP16 · 2 × H100', sub: '140 GB of weights', usable: 144, weightsGB: 140 },
  { label: 'FP8 · 1 × H100', sub: '70 GB of weights', usable: 72, weightsGB: 70 },
  { label: 'FP8 · 2 × H100', sub: '70 GB of weights', usable: 144, weightsGB: 70 },
  { label: 'INT4 / FP4 · 1 × H100', sub: '35 GB of weights', usable: 72, weightsGB: 35, best: true },
].map(r => {
  const w = (r.weightsGB * 1e9) / GIB;
  const kv = r.usable - w;
  return { ...r, w, kv, n: Math.floor(kv / 2.5) };
});

module.exports = {
  name: 'llm17c_s4_kv_room',
  title: 'Smaller weights leave more room for the KV cache',
  desc: 'Stacked bars of usable GPU memory for a 70B model on H100s, 72 GiB usable per GPU (90% of 80 GiB). Gray = weights, teal = room left for the KV cache, with the number of 8K-token requests that fit at 2.5 GiB each. FP16 on 2 H100s: 130 GiB of weights, 14 GiB left, 5 requests. FP8 on 1 H100: 65 GiB of weights, 7 GiB left, 2 requests. FP8 on 2 H100s: 65 GiB of weights, 79 GiB left, 31 requests. INT4 or FP4 on 1 H100: 33 GiB of weights, 39 GiB left, 15 requests. Freed memory buys concurrency: on one GPU, 4-bit weights hold 15 conversations where FP8 weights hold 2.',
  width: 860,
  height: 500,
  draw(k) {
    k.title('Smaller weights leave more room for the KV cache',
      '70B model (Llama-3-70B shape) on H100s · 72 GiB usable per GPU · 8K-token requests at 2.5 GiB each', { size: 22, subSize: 15 });

    const X0 = 236, SCALE = 380 / 144, TOP = 132, RH = 64, BH = 36;
    k.text(X0, 106, 'usable GPU memory (GiB)', { size: 14, color: k.MUTED, weight: 600 });
    k.text(684, 106, 'KV room → requests', { size: 14, color: k.MUTED, weight: 600 });

    ROWS.forEach((r, i) => {
      const y = TOP + i * RH;
      k.text(222, y + 10, r.label, { size: 16, weight: 700, anchor: 'end' });
      k.text(222, y + 30, r.sub, { size: 14, anchor: 'end', color: k.MUTED });
      const ww = r.w * SCALE, kw = r.kv * SCALE;
      k.rect(X0, y, ww, BH, { fill: k.TONES.gray.stroke, opacity: 0.8, r: 5 });
      k.text(X0 + ww / 2, y + BH / 2, `${Math.round(r.w)} GiB`, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
      k.rect(X0 + ww, y, kw, BH, { fill: k.TONES.teal.stroke, opacity: 0.85, r: 5 });
      if (kw > 60) k.text(X0 + ww + kw / 2, y + BH / 2, `${Math.round(r.kv)} GiB`, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
      const tone = r.best ? k.TONES.green.text : k.TONES.teal.text;
      k.text(684, y + BH / 2, `${Math.round(r.kv)} GiB → ${r.n}`, { size: 18, weight: 750, color: tone });
    });

    k.legend(X0, TOP + 4 * RH + 10, [
      { tone: 'gray', label: 'weights' },
      { tone: 'teal', label: 'room for the KV cache' },
    ]);

    k.note(24, 424, 812, 60,
      'Usable = 90% of each H100’s 80 GiB. KV per 8K-token request = 320 KiB × 8,192 = 2.5 GiB (§1.2).\nFreed memory buys concurrency: on one GPU, 4-bit weights hold 15 conversations; FP8 weights hold 2.',
      { tone: 'yellow', size: 15 });
  },
};
