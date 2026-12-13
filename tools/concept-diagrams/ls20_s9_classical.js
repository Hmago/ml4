// Ch 20 §9.1 — fraud scoring at 10,000 transactions a second: an LLM call each vs gradient-boosted trees.
//   10,000 × 86,400 = 864 million decisions a day.
//   LLM: 500 tokens each → 10,000 × 500 × 86,400 = 432 billion tokens a day; at USD 0.10 per million
//   input tokens (cheapest tier, December 2026) = 432,000 × 0.10 = USD 43,200 a day, input alone;
//   hundreds of milliseconds per call.
//   Trees: 864 million predictions on CPUs, well under a millisecond each, a small CPU bill.
const TPS = 10000, TOK = 500, DAY = 86400;
const tokensPerDay = TPS * TOK * DAY;                 // 432e9
const usd = (tokensPerDay / 1e6) * 0.10;              // 43,200
const fmt = n => Math.round(n).toLocaleString('en-US');

module.exports = {
  name: 'ls20_s9_classical',
  title: 'Fraud scoring at 10,000 transactions a second: LLM or trees?',
  desc: 'Fraud scoring at 10,000 transactions a second. An LLM call each: 432 billion tokens and USD 43,200 a day for input alone, with hundreds of milliseconds per call. Gradient-boosted trees: 864 million predictions a day on CPUs, well under a millisecond each. In a hybrid, an LLM turns messy text into features for the trees.',
  width: 840,
  height: 420,
  draw(k) {
    k.title('Fraud scoring at 10,000 transactions a second', `${fmt(TPS * DAY / 1e6)} million decisions a day`, { size: 22, subSize: 15 });

    const card = (x, tone, head, lines) => {
      const t = k.TONES[tone];
      k.rect(x, 96, 384, 206, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + 20, 124, head, { size: 18, weight: 750, color: t.text });
      lines.forEach(([big, small], i) => {
        k.text(x + 20, 162 + i * 46, big, { size: 17, weight: 700 });
        k.text(x + 20, 182 + i * 46, small, { size: 15, color: k.MUTED });
      });
    };
    card(24, 'red', 'An LLM call per transaction', [
      [`${fmt(tokensPerDay / 1e9)} billion tokens a day`, '500 tokens each'],
      [`USD ${fmt(usd)} a day`, 'input alone, at USD 0.10 per million'],
      ['hundreds of ms', 'per call'],
    ]);
    card(432, 'green', 'Gradient-boosted trees', [
      [`${fmt(TPS * DAY / 1e6)} million predictions`, 'a day, on CPUs'],
      ['a small CPU bill', 'no tokens, no vendor'],
      ['well under 1 ms', 'per prediction'],
    ]);
    k.note(24, 322, 792, 76, 'Hybrid: an LLM turns messy text into features (a ticket\'s category, what a merchant\ndescription means); the trees make the fast decision. Baseline first, then add an LLM.', { tone: 'yellow', size: 15 });
  },
};
