// Ch 20 §3.2 — memory follows total parameters, compute follows active ones (weights only, before
// the KV cache, on 80 GB GPUs). From the old Ch 20 §3.1 worked example:
//   Qwen3.8-27B, dense, 16-bit: 27.8B × 2 bytes ≈ 56 GB → one 80 GB GPU, ≈ 24 GB left for the KV cache.
//   Kimi K3.1 Pro, MoE, native 4-bit: 2.8T × 0.5 bytes ≈ 1.4 TB → 1,400 / 80 = 17.5 → at least 18 GPUs.
//   Compute per token: Qwen 27.8B (all of it); Kimi 104B active.
module.exports = {
  name: 'ls20_s3_memory',
  title: 'Memory follows total parameters, compute follows active ones',
  desc: 'Weights on 80 GB GPUs, before the KV cache. Qwen3.8-27B, dense, at 16-bit: about 56 GB, one GPU with 24 GB left for the cache. Kimi K3.1 Pro, a mixture of experts, at 4-bit: about 1.4 TB, at least 18 GPUs, although only 104B of its 2.8T parameters work on each token.',
  width: 840,
  height: 450,
  draw(k) {
    k.title('Memory follows total parameters', 'Weights only, before the KV cache · each square is one 80 GB GPU', { size: 22, subSize: 15 });

    const SQ = 40, G = 6, GX = 400;
    // Row 1: Qwen3.8-27B
    k.text(24, 116, 'Qwen3.8-27B · dense · 16-bit', { size: 17, weight: 750, color: k.TONES.teal.text });
    k.text(24, 144, '27.8B × 2 bytes ≈ 56 GB', { size: 15, mono: true });
    k.text(24, 170, 'compute per token: all 27.8B', { size: 15, color: k.MUTED });
    k.rect(GX, 112, SQ, SQ, { fill: '#ffffff', stroke: k.TONES.teal.stroke, sw: 2, r: 6 });
    k.rect(GX, 112 + SQ * 0.3, SQ, SQ * 0.7, { fill: k.TONES.teal.stroke, opacity: 0.85, r: 6 });
    k.text(GX + SQ + 14, 124, '1 GPU: 56 GB of weights', { size: 15, weight: 650 });
    k.text(GX + SQ + 14, 148, '≈ 24 GB left for the KV cache', { size: 15, color: k.MUTED });

    // Row 2: Kimi K3.1 Pro
    const Y2 = 228;
    k.text(24, Y2 + 4, 'Kimi K3.1 Pro · MoE · 4-bit', { size: 17, weight: 750, color: k.TONES.violet.text });
    k.text(24, Y2 + 32, '2.8T × 0.5 bytes ≈ 1.4 TB', { size: 15, mono: true });
    k.text(24, Y2 + 58, 'compute per token: 104B active', { size: 15, color: k.MUTED });
    for (let i = 0; i < 18; i++) {
      const x = GX + (i % 9) * (SQ + G), y = Y2 - 12 + Math.floor(i / 9) * (SQ + G);
      const half = i === 17;
      k.rect(x, y, SQ, SQ, { fill: '#ffffff', stroke: k.TONES.violet.stroke, sw: 1.5, r: 5 });
      k.rect(x, half ? y + SQ / 2 : y, SQ, half ? SQ / 2 : SQ, { fill: k.TONES.violet.stroke, opacity: 0.85, r: 5 });
    }
    k.text(GX, Y2 + 2 * (SQ + G) + 4, '≥ 18 GPUs (1,400 ÷ 80 = 17.5), before any KV cache', { size: 15, weight: 650 });

    k.note(24, 356, 792, 74,
      'An MoE must load every expert. Its active parameters set the compute per token;\nits total parameters set the memory. Check the licence, then the memory, then your evals.',
      { tone: 'yellow', size: 15 });
  },
};
