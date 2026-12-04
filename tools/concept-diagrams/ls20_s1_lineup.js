// Ch 20 §1.1 — the closed frontier line-up, as of 3 December 2026 (standard list prices,
// USD per million tokens, input | output; checked on the OpenAI, Anthropic and Google model
// and pricing pages, and matching Ch 17b §12.1).
// IT-help assistant (Ch 17b §1.2): 2,000 questions a day, 7,000 tokens in and 300 out.
//   top   8 | 40   → 0.056 + 0.012    = USD 0.068   a question → USD 136  a day
//   mid   2 | 10   → 0.014 + 0.003    = USD 0.017              → USD 34   a day
//   small 0.10|0.50 → 0.0007 + 0.00015 = USD 0.00085            → USD 1.70 a day
// Top ÷ small = 136 / 1.70 = 80×.
const N = 2000, IN = 7000, OUT = 300;
const perQ = (pin, pout) => (IN * pin + OUT * pout) / 1e6;
const day = (pin, pout) => perQ(pin, pout) * N;

const COLS = ['OpenAI', 'Anthropic', 'Google'];
const ROWS = [
  { tier: 'Top', sub: 'hardest work', tone: 'violet', cells: [
    [['GPT-6.2 Astra', '8 | 40']],
    [['Claude Fable 5.2', '8 | 40'], ['Claude Opus 5.5', '4 | 20']],
    [['Gemini 4 Carbon', '4 | 20']],
  ] },
  { tier: 'Mid', sub: 'the default', tone: 'blue', cells: [
    [['GPT-6.2 Sol', '2 | 10']],
    [['Claude Sonnet 5.5', '2 | 10']],
    [['Gemini 4 Neon', '3 | 15'], ['Gemini 4 Hydrogen', '1.50 | 7.50']],
  ] },
  { tier: 'Small', sub: 'high volume', tone: 'green', cells: [
    [['GPT-6 Luna', '0.10 | 0.50']],
    [['Claude Haiku 5.5', '0.10 | 0.50']],
    [['Gemini 3.5 Flash-Lite', '0.30 | 2.50']],
  ] },
];

module.exports = {
  name: 'ls20_s1_lineup',
  title: 'The frontier line-up, December 2026: three labs, three tiers',
  desc: 'A three-by-three grid of closed frontier models as of 3 December 2026, with list prices in USD per million tokens, input then output. Top tier: OpenAI GPT-6.2 Astra 8 and 40; Anthropic Claude Fable 5.2 8 and 40, and Claude Opus 5.5 4 and 20; Google Gemini 4 Carbon 4 and 20. Mid tier: GPT-6.2 Sol 2 and 10; Claude Sonnet 5.5 2 and 10; Gemini 4 Neon 3 and 15, and Gemini 4 Hydrogen 1.50 and 7.50. Small tier: GPT-6 Luna 0.10 and 0.50; Claude Haiku 5.5 0.10 and 0.50; Gemini 3.5 Flash-Lite 0.30 and 2.50. A note says Gemini 4 Argon is deprecated and routes to Carbon from 15 December 2026. Below, the daily cost of the IT-help assistant, 2,000 questions a day with 7,000 tokens in and 300 out: top tier USD 136, mid tier USD 34, small tier USD 1.70. The top tier costs 80 times the small tier from the same lab; the three labs\' mid tiers are within 2 times of each other.',
  width: 840,
  height: 690,
  draw(k) {
    k.title('The frontier line-up, December 2026', 'USD per million tokens, input | output · standard tier · checked 3 December 2026', { size: 23 });

    const X0 = 150, CW = 216, GAP = 10, HY = 96, HH = 38;
    COLS.forEach((c, i) => k.box(X0 + i * (CW + GAP), HY, CW, HH, { tone: 'gray', label: c, size: 17 }));

    let y = HY + HH + 10;
    const heights = [104, 104, 70];
    ROWS.forEach((row, r) => {
      const h = heights[r];
      k.box(24, y, 116, h, { tone: row.tone, label: row.tier, sub: row.sub, size: 18, subSize: 14 });
      row.cells.forEach((cell, c) => {
        const x = X0 + c * (CW + GAP);
        k.rect(x, y, CW, h, { fill: '#ffffff', stroke: k.TONES[row.tone].stroke, sw: 1.5, r: 10 });
        const n = cell.length;
        cell.forEach(([name, price], j) => {
          const cy = y + (h / (n + 1)) * (j + 1) + (n === 1 ? 0 : (j === 0 ? -4 : 4));
          k.text(x + 14, cy - 10, name, { size: 16, weight: 650, color: k.TONES[row.tone].text });
          k.text(x + 14, cy + 11, price, { size: 15, color: k.INK, mono: true });
        });
      });
      y += h + 10;
    });

    // Argon note
    k.note(24, y + 2, 792, 40, 'Gemini 4 Argon: deprecated; from 15 December 2026 its API calls route to Carbon (USD 4 | 20).', { tone: 'red', size: 15 });

    // Daily cost bars
    const BY = y + 66, BX = 250, BMAX = 300;
    k.text(24, BY, 'IT-help assistant: cost per day', { size: 17, weight: 750 });
    k.text(24, BY + 22, '2,000 questions × (7,000 in + 300 out)', { size: 14, color: k.MUTED });
    const bars = [
      { label: 'Top (Astra, Fable)', v: day(8, 40), tone: 'violet' },
      { label: 'Mid (Sol, Sonnet)', v: day(2, 10), tone: 'blue' },
      { label: 'Small (Luna, Haiku)', v: day(0.1, 0.5), tone: 'green' },
    ];
    const vmax = bars[0].v;
    bars.forEach((b, i) => {
      const yy = BY + 40 + i * 36;
      const w = Math.max(3, (b.v / vmax) * BMAX);
      k.text(BX - 12, yy + 13, b.label, { size: 15, anchor: 'end', weight: 600 });
      k.rect(BX, yy, w, 26, { fill: k.TONES[b.tone].stroke, opacity: 0.85, r: 5 });
      const v = b.v >= 10 ? b.v.toFixed(0) : b.v.toFixed(2);
      k.text(BX + w + 10, yy + 13, `USD ${v}`, { size: 15, weight: 700, color: k.TONES[b.tone].text });
    });
    k.note(668, BY + 34, 148, 104, 'Same lab:\ntop = 80× small.\nAcross labs,\nmid tiers ≤ 2×.', { tone: 'yellow', size: 15 });
  },
};
