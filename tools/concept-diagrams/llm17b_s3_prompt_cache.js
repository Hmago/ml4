// §3.2 — prompt caching for one IT-help follow-up call (7,000 input tokens, Ch 17b running example).
// Hit: stable prefix 700 (system + tools + pinned) + 800 summary + 3,500 earlier turns = 5,000 cached;
// 1,500 articles + 500 newest turn = 2,000 at full price. Input per call: 5,000 × 0.20/M + 2,000 × 2/M
// = 0.001 + 0.004 = USD 0.005; miss: 7,000 × 2/M = USD 0.014.
// Per day (2,000 calls, 3 in 4 hit): no caching 14M × 2/M = USD 28; with caching 7.5M × 0.20/M + 6.5M × 2/M
// = 1.50 + 13 = USD 14.50. Output USD 6 unchanged: 34 → 20.50 a day ≈ 1,020 → 615 a month.
module.exports = {
  name: 'llm17b_s3_prompt_cache',
  title: 'Prompt caching: reuse the stable start of the prompt',
  desc: 'Two bars, drawn to scale, for one 7,000-token call of the IT-help assistant. Top, a cache hit with the stable parts first: system prompt with tools and pinned facts (700 tokens), the summary (800) and the earlier turns (3,500) form a 5,000-token stable prefix read from the cache at 10% of the input price; this question\'s help articles (1,500) and the newest turn (500) are 2,000 new tokens at full price. Input cost per call: USD 0.005. Bottom, a cache miss: a timestamp at the very start changes token 1 on every call, so nothing matches and all 7,000 tokens are paid at full price, USD 0.014 per call. Below, input cost per day for 2,000 calls when 3 in 4 calls arrive while the cache is warm: USD 28 without caching, USD 14.50 with caching. Output (USD 6 a day) is never cached, so the total falls from USD 34 to USD 20.50 a day, about USD 1,020 to 615 a month.',
  width: 860,
  height: 610,
  draw(k) {
    k.title('Prompt caching: reuse the stable start of the prompt',
      'One IT-help follow-up call, 7,000 input tokens. Bars drawn to scale.', { size: 22 });
    k.legend(440, 100, [
      { tone: 'teal', label: 'read from cache (10% price)' },
      { tone: 'blue', label: 'full input price' },
    ], { size: 15 });

    const X0 = 40, W = 780, PX = W / 7000, H = 66;
    const seg = (x, y, tokens, tone, label) => {
      const w = tokens * PX;
      const t = k.TONES[tone];
      k.rect(x, y, w - 3, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(x + (w - 3) / 2, y + H / 2, label, { size: 15, weight: 600, anchor: 'middle', color: t.text, lineHeight: 1.2 });
      return x + w;
    };
    const parts = [
      { n: 700, label: 'system\n+ pinned\n700', stable: true },
      { n: 800, label: 'summary\n800', stable: true },
      { n: 3500, label: 'earlier turns\n3,500', stable: true },
      { n: 1500, label: 'help articles\n1,500', stable: false },
      { n: 500, label: 'new\nturn\n500', stable: false },
    ];

    // Row A: cache hit.
    const YA = 150;
    k.text(X0, YA - 22, 'Cache hit: stable parts first  ·  input USD 0.005 per call', { size: 17, weight: 700, color: k.TONES.green.text });
    let x = X0;
    parts.forEach(p => { x = seg(x, YA, p.n, p.stable ? 'teal' : 'blue', p.label); });
    const xCut = X0 + 5000 * PX;
    k.brace(X0 + 2, xCut - 5, YA + H + 6, '5,000 stable tokens: read from the cache', { color: k.TONES.teal.stroke, textColor: k.TONES.teal.text, size: 15 });
    k.brace(xCut + 2, X0 + W - 5, YA + H + 6, '2,000 new tokens: full price', { color: k.TONES.blue.stroke, textColor: k.TONES.blue.text, size: 15 });

    // Row B: cache miss because a timestamp comes first.
    const YB = 330, TS = 12;
    k.text(X0, YB - 22, 'Cache miss: a timestamp “09:41” comes first, so token 1 changes every call', { size: 17, weight: 700, color: k.TONES.red.text });
    k.rect(X0, YB, TS - 2, H, { fill: k.TONES.red.stroke, stroke: k.TONES.red.stroke, sw: 1, r: 3 });
    x = X0 + TS;
    const scaleB = (W - TS) / W;
    parts.forEach(p => {
      const w = p.n * PX * scaleB;
      const t = k.TONES.blue;
      k.rect(x, YB, w - 3, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(x + (w - 3) / 2, YB + H / 2, p.label, { size: 15, weight: 600, anchor: 'middle', color: t.text, lineHeight: 1.2 });
      x += w;
    });
    k.brace(X0 + 2, X0 + W - 5, YB + H + 6, 'nothing matches: all 7,000 tokens at full price  ·  input USD 0.014 per call', { color: k.TONES.red.stroke, textColor: k.TONES.red.text, size: 15 });

    // Daily input cost.
    const YC = 496;
    k.text(X0, YC - 22, 'Input cost per day: 2,000 calls, 3 in 4 arrive while the cache is warm', { size: 17, weight: 700 });
    k.hbars(X0, YC, 520, [
      { label: 'No caching', value: 28, tone: 'blue' },
      { label: 'With caching', value: 14.5, tone: 'teal' },
    ], { labelWidth: 130, barHeight: 28, gap: 12, labelSize: 16, valueSize: 16, format: v => 'USD ' + (v % 1 ? v.toFixed(2) : v) });
    k.note(580, YC - 8, 250, 84, 'Output (USD 6 a day) is\nnever cached. Total: USD 34\n→ 20.50 a day (−40%).', { tone: 'yellow', size: 15 });
  },
};
