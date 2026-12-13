// §1.1 — decode's speed limit for one request: memory bandwidth per GPU ÷ weight bytes per GPU.
// Llama 3.3 70B. FP16 = 140 GB (70 GB per GPU on 2 × H100), INT4 = 35 GB.
//   2 × H100: 3,350 ÷ 70 ≈ 48 · 1 × H100: 3,350 ÷ 35 ≈ 96 · H200: 4,800 ÷ 35 ≈ 137 · B200: 8,000 ÷ 35 ≈ 229
module.exports = {
  name: 'llm17c_s1_decode_ceiling',
  title: 'Decode speed is set by bytes, not FLOPs',
  desc: 'Bar chart of decode speed for one request on Llama 3.3 70B, where tokens per second ≈ memory bandwidth per GPU ÷ weight bytes per GPU. FP16 on 2 H100s, 3,350 GB/s ÷ 70 GB: about 48. INT4 on 1 H100, ÷ 35 GB: about 96. INT4 on an H200 at 4,800 GB/s: about 137. INT4 on a B200 at 8,000 GB/s: about 229. A note: decode re-reads every weight for each token, so it is memory-bound; prefill reuses each weight for every prompt token, so it is compute-bound.',
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('Decode speed is set by bytes, not FLOPs',
      'Llama 3.3 70B, one request: tokens/s ≈ memory bandwidth per GPU ÷ weight bytes per GPU', { size: 22, subSize: 15 });

    const rows = [
      { label: 'FP16 · 2 × H100', sub: '3,350 GB/s ÷ 70 GB', v: 48, tone: 'gray' },
      { label: 'INT4 · 1 × H100', sub: '3,350 GB/s ÷ 35 GB', v: 96, tone: 'blue' },
      { label: 'INT4 · 1 × H200', sub: '4,800 GB/s ÷ 35 GB', v: 137, tone: 'teal' },
      { label: 'INT4 · 1 × B200', sub: '8,000 GB/s ÷ 35 GB', v: 229, tone: 'green' },
    ];
    const X0 = 230, MAXW = 430, Y0 = 112, RH = 64, BH = 34;
    rows.forEach((r, i) => {
      const y = Y0 + i * RH, t = T[r.tone];
      k.text(24, y + 8, r.label, { size: 17, weight: 700 });
      k.text(24, y + 30, r.sub, { size: 15, color: k.MUTED });
      const w = (r.v / 229) * MAXW;
      k.rect(X0, y + 2, w, BH, { fill: t.stroke, opacity: 0.85, r: 5 });
      k.text(X0 + w + 10, y + 2 + BH / 2, `≈ ${r.v} tokens/s`, { size: 17, weight: 750, color: t.text });
    });
    k.line(X0, Y0 - 8, X0, Y0 + 4 * RH - 18, { color: '#9ca3af', width: 1.5 });

    k.note(24, 374, 792, 82,
      'Decode reads every weight for each new token → memory-bound.\n' +
      'Prefill reuses each weight for every prompt token → compute-bound.\n' +
      'The H200 has the H100\u2019s compute but 1.43× its bandwidth, so it decodes ≈ 1.4× faster.',
      { tone: 'yellow', size: 15 });
  },
};
