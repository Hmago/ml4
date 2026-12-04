// MHA vs GQA vs MQA with 8 query heads: 8, 2 and 1 key/value heads. Each query head
// reads the K/V head drawn under it; the cache holds one K and one V per K/V head.
module.exports = {
  name: 'llm17_s7_kv_sharing',
  title: 'Sharing keys and values: MHA, GQA and MQA',
  desc: 'Three rows, each with 8 query heads Q1 to Q8 drawn as orange chips and the key/value heads they read drawn as teal boxes underneath. MHA: 8 K/V heads, one per query head, so the cache stores 8 K/V pairs per token per layer. GQA with 2 groups: Q1 to Q4 share K/V head 1 and Q5 to Q8 share K/V head 2, so the cache is 4 times smaller. MQA: all 8 query heads share a single K/V head, so the cache is 8 times smaller. A note gives the rule: cache per token per layer = 2 × K/V heads × head size, and Llama 3 8B lets 32 query heads share 8 K/V heads in groups of 4, a cache 4 times smaller than MHA.',
  width: 840,
  height: 584,
  draw(k) {
    k.title('Sharing keys and values: MHA → GQA → MQA',
      '8 query heads (orange). The teal K/V heads are what the cache stores for every token.', { size: 22 });
    const X0 = 214, CW = 56, GAP = 14, P = CW + GAP;
    const qx = i => X0 + i * P;                     // left edge of query chip i
    const rows = [
      { y: 104, name: 'MHA', heads: '8 K/V heads', cache: 'cache 1×', groups: 8 },
      { y: 248, name: 'GQA', heads: '2 K/V heads', cache: 'cache ¼', groups: 2 },
      { y: 392, name: 'MQA', heads: '1 K/V head', cache: 'cache ⅛', groups: 1 },
    ];
    rows.forEach((r, ri) => {
      k.text(30, r.y + 22, r.name, { size: 20, weight: 750 });
      k.text(30, r.y + 50, r.heads, { size: 16, color: k.MUTED });
      k.text(30, r.y + 76, r.cache, { size: 16, weight: 700, color: k.TONES.teal.text });
      for (let i = 0; i < 8; i++) {
        k.box(qx(i), r.y, CW, 34, { tone: 'orange', label: 'Q' + (i + 1), size: 16 });
        k.line(qx(i) + CW / 2, r.y + 34, qx(i) + CW / 2, r.y + 66, { color: '#9ca3af', width: 2 });
      }
      const per = 8 / r.groups;
      for (let g = 0; g < r.groups; g++) {
        const x1 = qx(g * per), x2 = qx(g * per + per - 1) + CW;
        let label;
        if (r.groups === 8) label = 'KV' + (g + 1);
        else if (r.groups === 2) label = `K/V ${g + 1} · shared by Q${g * 4 + 1}–Q${g * 4 + 4}`;
        else label = 'one K/V · shared by all 8';
        k.box(x1, r.y + 66, x2 - x1, 40, { tone: 'teal', label, size: 16, r: 8 });
      }
      if (ri < 2) k.line(30, r.y + 126, 810, r.y + 126, { color: '#e5e7eb', width: 1.5 });
    });
    k.note(30, 512, 780, 56,
      'Cache per token per layer = 2 × (K/V heads) × head size.\nLlama 3 8B: 32 query heads share 8 K/V heads in groups of 4 → a cache 4× smaller than MHA.',
      { tone: 'yellow', size: 16 });
  },
};
