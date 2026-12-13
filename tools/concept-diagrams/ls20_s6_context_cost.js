// Ch 20 §6.2 — input cost of one 400,000-token prompt (a code base), list prices as of 3–4 December 2026.
//   GPT-6.2 Sol: USD 2 per million, doubled above 272K for the whole request → 4 × 0.4 = USD 1.60
//   Grok 4.7: USD 2, doubled from 200K on the API → USD 1.60
//   Claude Sonnet 5.5: USD 2, flat → USD 0.80
//   Gemini 4 Hydrogen: USD 1.50, flat → USD 0.60
//   Claude Haiku 5.5: USD 0.10, rising to 0.50 above 100K → USD 0.20
// Highest ÷ lowest = 1.60 / 0.20 = 8×.
const TOKENS = 400000;
const ROWS = [
  { m: 'GPT-6.2 Sol', rule: '2, doubled above 272K → 4', rate: 4, tone: 'red' },
  { m: 'Grok 4.7', rule: '2, doubled from 200K → 4', rate: 4, tone: 'red' },
  { m: 'Claude Sonnet 5.5', rule: '2, flat', rate: 2, tone: 'blue' },
  { m: 'Gemini 4 Hydrogen', rule: '1.50, flat', rate: 1.5, tone: 'blue' },
  { m: 'Claude Haiku 5.5', rule: '0.10, rising to 0.50 above 100K', rate: 0.5, tone: 'green' },
];
const cost = r => (TOKENS * r.rate) / 1e6;

module.exports = {
  name: 'ls20_s6_context_cost',
  title: 'One 400,000-token prompt: input cost per call on five models',
  desc: 'Input cost of one 400,000-token prompt. GPT-6.2 Sol and Grok 4.7: USD 1.60, because their rates double past 272K and 200K tokens. Claude Sonnet 5.5: USD 0.80, flat. Gemini 4 Hydrogen: USD 0.60, flat. Claude Haiku 5.5: USD 0.20, its rate rising to 0.50 above 100K. The dearest costs 8 times the cheapest.',
  width: 840,
  height: 496,
  draw(k) {
    k.title('One 400,000-token prompt: input cost per call', 'List prices, December 2026 · USD per million input tokens · thresholds reprice the whole request', { size: 22, subSize: 15 });

    const LX = 330, BX = 344, BMAX = 330, Y0 = 104, RH = 56;
    const max = Math.max(...ROWS.map(cost));
    ROWS.forEach((r, i) => {
      const y = Y0 + i * RH, t = k.TONES[r.tone], w = (cost(r) / max) * BMAX;
      k.text(LX, y + 12, r.m, { size: 16, anchor: 'end', weight: 700 });
      k.text(LX, y + 34, r.rule, { size: 15, anchor: 'end', color: k.MUTED });
      k.rect(BX, y + 6, w, 32, { fill: t.stroke, opacity: 0.85, r: 5 });
      k.text(BX + w + 10, y + 22, `USD ${cost(r).toFixed(2)}`, { size: 16, weight: 750, color: t.text });
    });
    const NY = Y0 + ROWS.length * RH + 16;
    k.note(24, NY, 386, 74, 'Dearest ÷ cheapest = 1.60 ÷ 0.20 = 8×,\nmostly because of thresholds.', { tone: 'red', size: 15 });
    k.note(430, NY, 386, 74, 'Ask 50 questions and you pay it 50 times:\ncache the prefix, or retrieve the files.', { tone: 'yellow', size: 15 });
  },
};
