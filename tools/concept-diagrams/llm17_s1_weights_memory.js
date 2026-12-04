// Why "large" matters for memory: weights alone take parameters × 2 bytes in
// 16-bit (BF16). One box = one 80 GB GPU; boxes are filled in proportion.
module.exports = {
  name: 'llm17_s1_weights_memory',
  title: 'Memory for the weights alone: parameters × 2 bytes',
  desc: 'Three models in 16-bit (BF16), 2 bytes per parameter, sizes in decimal GB; each box is one 80 GB GPU, filled in proportion. An 8-billion-parameter model needs 16 GB: one GPU, 20% full. A 70-billion-parameter model needs 140 GB: two GPUs, the second 75% full. A 405-billion-parameter model needs 810 GB: eleven GPUs, ten full and the eleventh one-eighth full. Generation needs extra working memory (the KV cache) on top, and training needs about 16 bytes per parameter.',
  width: 820,
  height: 430,
  draw(k) {
    k.title('Memory for the weights alone: parameters × 2 bytes',
      '16-bit weights, decimal GB. Each box is one 80 GB GPU.', { size: 22 });
    const rows = [
      { name: '8B parameters', gb: 16, gpus: '1 GPU' },
      { name: '70B parameters', gb: 140, gpus: '2 GPUs' },
      { name: '405B parameters', gb: 810, gpus: '11 GPUs' },
    ];
    const BX = 262, BW = 40, GAP = 7, BH = 48;
    rows.forEach((r, i) => {
      const y = 112 + i * 92;
      k.text(30, y + 12, r.name, { size: 18, weight: 700 });
      k.text(30, y + 38, `× 2 bytes = ${r.gb} GB → ${r.gpus}`, { size: 16, color: k.TONES.teal.text, weight: 600 });
      const n = Math.ceil(r.gb / 80);
      for (let g = 0; g < n; g++) {
        const x = BX + g * (BW + GAP);
        const fill = Math.min(1, (r.gb - g * 80) / 80);
        k.rect(x, y, BW, BH, { fill: '#ffffff', stroke: '#6b7280', sw: 1.6, r: 6 });
        const h = BH * fill;
        k.rect(x + 2, y + BH - h + (fill < 1 ? 0 : 2), BW - 4, Math.max(h - (fill < 1 ? 2 : 4), 2), { fill: k.TONES.teal.stroke, opacity: 0.8, r: 4 });
      }
    });
    k.legend(262, 384, [{ tone: 'teal', label: 'filled = share of the GPU’s 80 GB used by weights' }], { size: 15 });
    k.text(30, 412, 'On top: working memory for generation (KV cache, §4.3); training needs ≈ 16 bytes per parameter (§8.3).', { size: 15, color: k.MUTED, italic: true });
  },
};
