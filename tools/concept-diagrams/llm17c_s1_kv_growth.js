// §1.2 — one request's KV cache by context length, Llama 3.3 70B, FP16 cache (320 KiB per token),
// against the whole model in INT4 (35 GB = 32.6 GiB). 4K 1.25 · 8K 2.5 · 32K 10 · 128K 40 GiB.
module.exports = {
  name: 'llm17c_s1_kv_growth',
  title: 'One request\'s KV cache grows with every token',
  desc: 'Bars of one request\'s KV cache for Llama 3.3 70B at 320 KiB per token: 4K tokens need 1.25 GiB, 8K need 2.5 GiB, 32K need 10 GiB and 128K need 40 GiB. A dashed line marks the whole model in INT4, 32.6 GiB, so at 128K tokens one request\'s cache outgrows the model. A note: requests that fit = (usable memory − weights) ÷ cache per request.',
  width: 840,
  height: 452,
  draw(k) {
    const T = k.TONES;
    k.title('One request\u2019s KV cache grows with every token',
      'Llama 3.3 70B, 16-bit cache: 2 × 80 layers × 8 KV heads × 128 × 2 bytes = 320 KiB per token', { size: 22, subSize: 15 });

    const X0 = 150, PX = 520 / 40, Y0 = 130, RH = 56, BH = 34;
    const rows = [
      { label: '4K tokens', v: 1.25, txt: '1.25 GiB' },
      { label: '8K tokens', v: 2.5, txt: '2.5 GiB' },
      { label: '32K tokens', v: 10, txt: '10 GiB' },
      { label: '128K tokens', v: 40, txt: '40 GiB', red: true },
    ];
    rows.forEach((r, i) => {
      const y = Y0 + i * RH, t = r.red ? T.red : T.teal;
      k.text(X0 - 14, y + BH / 2, r.label, { size: 16, weight: 650, anchor: 'end' });
      const w = Math.max(4, r.v * PX);
      k.rect(X0, y, w, BH, { fill: t.stroke, opacity: 0.85, r: 5 });
      k.text(X0 + w + 10, y + BH / 2, r.txt, { size: 17, weight: 750, color: t.text });
    });
    const xw = X0 + 32.6 * PX;
    k.line(xw, Y0 - 16, xw, Y0 + 4 * RH - 14, { color: T.orange.stroke, width: 2.2, dashed: true });
    k.text(xw, Y0 - 28, 'the whole 70B model in INT4: 32.6 GiB', { size: 15, weight: 700, anchor: 'middle', color: T.orange.text });

    k.note(24, 368, 792, 62,
      'Requests that fit = (usable memory − weights) ÷ cache per request.\n' +
      'Multiply by every request in flight: the cache, not the weights, usually sets the batch.',
      { tone: 'yellow', size: 15 });
  },
};
