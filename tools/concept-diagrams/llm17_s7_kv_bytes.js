// KV cache per token for the DeepSeek-V3 shape (61 layers, 128 query heads of 128, BF16),
// stored four ways. Numbers per token per layer: MHA 32,768 · GQA-8 2,048 · MLA 576 · MQA 256.
// Bytes per token = 61 × numbers × 2 → 3,904 KiB · 244 KiB · 68.6 KiB · 30.5 KiB.
// At 128K tokens (131,072): 488 GiB · 30.5 GiB · 8.6 GiB · 3.8 GiB. Bars drawn to scale.
module.exports = {
  name: 'llm17_s7_kv_bytes',
  title: 'KV cache per token for one model shape, stored four ways',
  desc: 'Horizontal bars, drawn to scale, of the KV cache per token for the DeepSeek-V3 shape: 61 layers, 128 query heads of size 128, 2-byte BF16 numbers. MHA with 128 K/V heads: 3,904 KiB per token, about 488 GiB for a 128K-token request. GQA with 8 K/V heads: 244 KiB, 16 times smaller, about 30.5 GiB at 128K. MLA with a 512-number latent plus a 64-number RoPE key: 68.6 KiB, 57 times smaller, about 8.6 GiB at 128K. MQA with 1 K/V head: 30.5 KiB, 128 times smaller, about 3.8 GiB at 128K. Per token per layer these are 32,768, 2,048, 576 and 256 numbers.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('KV cache per token: one model shape, four layouts',
      'DeepSeek-V3 shape: 61 layers · 128 query heads of 128 · BF16 (2 bytes). Bars to scale.', { size: 22 });
    const BX = 250, BW = 560, MAX = 3904;
    const rows = [
      { name: 'MHA', sub: '128 K/V heads', kib: 3904, val: '3,904 KiB', ratio: '', at: '≈ 488 GiB for a 128K-token request', tone: 'gray' },
      { name: 'GQA', sub: '8 K/V heads', kib: 244, val: '244 KiB', ratio: '16× smaller', at: '≈ 30.5 GiB at 128K tokens', tone: 'teal' },
      { name: 'MLA', sub: 'latent 512 + RoPE key 64', kib: 68.6, val: '68.6 KiB', ratio: '57× smaller', at: '≈ 8.6 GiB at 128K tokens', tone: 'green' },
      { name: 'MQA', sub: '1 K/V head', kib: 30.5, val: '30.5 KiB', ratio: '128× smaller', at: '≈ 3.8 GiB at 128K tokens', tone: 'teal' },
    ];
    rows.forEach((r, i) => {
      const y = 112 + i * 78;
      const t = k.TONES[r.tone];
      k.text(BX - 14, y + 12, r.name, { size: 19, weight: 750, anchor: 'end' });
      k.text(BX - 14, y + 36, r.sub, { size: 15, anchor: 'end', color: k.MUTED });
      const w = Math.max(3, (BW * r.kib) / MAX);
      k.rect(BX, y, w, 34, { fill: t.stroke, opacity: 0.85, r: 4 });
      if (w > 300) {
        k.text(BX + 14, y + 17, r.val + ' per token', { size: 17, weight: 750, color: '#ffffff' });
        k.text(BX + 4, y + 52, r.at, { size: 15, color: k.MUTED });
      } else {
        k.text(BX + w + 12, y + 17, `${r.val} · ${r.ratio}`, { size: 17, weight: 750, color: t.text });
        k.text(BX + w + 12, y + 41, r.at, { size: 15, color: k.MUTED });
      }
    });
    k.note(30, 422, 780, 34, 'Numbers cached per token per layer: 32,768 · 2,048 · 576 · 256.', { tone: 'yellow', size: 16 });
  },
};
