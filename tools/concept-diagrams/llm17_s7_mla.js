// MLA (DeepSeek-V2/V3 shape: 128 heads of 128). Each token's vector is projected down to a
// 512-number latent c and, separately, a 64-number RoPE key shared by all heads; only these
// 576 numbers are cached. K and V are up-projections of c (the RoPE key joins K only). At
// inference the up-projections are folded into the query and output sides, so K and V are
// never rebuilt.
module.exports = {
  name: 'llm17_s7_mla',
  title: 'Multi-head latent attention: cache one small latent, not K and V',
  desc: 'Multi-head latent attention in the DeepSeek-V3 shape, 128 heads of size 128. A token vector h is projected down by W_DKV to a latent c of 512 numbers, and separately by W_KR plus a RoPE rotation to a RoPE key of 64 numbers shared by all heads. These two, 512 + 64 = 576 numbers per token per layer, are the whole KV cache. Dashed arrows show the up-projections: W_UV turns c into the values V for all 128 heads, and W_UK turns c into the keys K for all 128 heads; the RoPE key is joined to K only, never to V. A note explains that at each decode step K and V are never rebuilt: each new query is multiplied by W_UK once and scored directly against the cached latents, and W_UV is applied once after the weighted sum, folded into W_O. Plain multi-head attention of the same shape would cache 2 × 128 × 128 = 32,768 numbers, 57 times more.',
  width: 840,
  height: 596,
  draw(k) {
    k.title('MLA: cache one small latent, not K and V',
      'DeepSeek-V3 shape: 128 heads of size 128. Numbers cached per token per layer.', { size: 22 });
    const yC = 172, yR = 312;

    k.box(24, 210, 110, 66, { tone: 'violet', label: 'token', sub: 'vector h', size: 17, subSize: 15 });
    k.arrow(136, 228, 264, yC + 8, { color: '#4b5563', width: 2.2 });
    k.text(140, 160, 'W_DKV (down)', { size: 15, weight: 600, color: '#374151' });
    k.arrow(136, 258, 264, yR - 8, { color: '#4b5563', width: 2.2 });
    k.text(140, 332, 'W_KR + RoPE', { size: 15, weight: 600, color: '#374151' });

    k.group(250, 118, 200, 252, { tone: 'teal', label: 'KV cache · 576', labelSize: 15 });
    k.box(266, yC - 32, 170, 64, { tone: 'teal', label: 'latent c', sub: '512 numbers', size: 18, subSize: 15 });
    k.box(266, yR - 32, 170, 64, { tone: 'teal', label: 'RoPE key', sub: '64 · all heads', size: 18, subSize: 15 });

    k.box(600, yC - 32, 216, 64, { tone: 'violet', label: 'V', sub: '128 heads × 128', size: 18, subSize: 15 });
    k.box(600, yR - 32, 216, 64, { tone: 'violet', label: 'K', sub: '128 heads × (128 + 64)', size: 18, subSize: 15 });
    k.arrow(438, yC, 598, yC, { color: '#7c3aed', width: 2.2, dashed: true, label: 'W_UV (up)', labelSize: 15 });
    k.arrow(438, yC + 18, 598, yR - 22, { color: '#7c3aed', width: 2.2, dashed: true, label: 'W_UK (up)', labelSize: 15, labelDx: 16, labelDy: -6 });
    k.arrow(438, yR + 6, 598, yR + 6, { color: '#0d9488', width: 2.4, label: 'joined to K only', labelSize: 15, labelDy: 18 });
    k.text(708, 120, 'dashed = up-projections', { size: 15, anchor: 'middle', italic: true, color: k.MUTED });

    k.note(30, 396, 780, 120,
      'At each decode step K and V are never rebuilt:\n• Scores: multiply the new query by W_UK once, then score it directly against every cached c.\n• Output: take the weighted sum of the cached c, then apply W_UV once (folded into W_O).\nEach step reads just 576 numbers per past token per layer.',
      { tone: 'yellow', size: 16 });
    k.chip(420, 536, 'Plain MHA of this shape caches 2 × 128 × 128 = 32,768 numbers — 57× more', { tone: 'gray', size: 16, h: 34, anchor: 'middle' });
  },
};
