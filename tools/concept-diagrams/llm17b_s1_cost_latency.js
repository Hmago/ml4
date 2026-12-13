// §1.2 — IT-help's daily bill and one answer's wait. 2,000 questions × 7,000 input tokens
// = 14M × USD 2/M = USD 28; 2,000 × 300 output = 0.6M × USD 10/M = USD 6; total USD 34 (input 82%).
// Latency: 0.5 s to the first token, then 300 tokens at 100 tokens/s = 3 s → 3.5 s in all.
module.exports = {
  name: 'llm17b_s1_cost_latency',
  title: 'Where the money and the wait go',
  desc: "Top: IT-help's daily bill as one bar. Input, 14 million tokens at USD 2 per million, is USD 28, or 82% of the bill; output, 0.6 million tokens at USD 10 per million, is USD 6. Total USD 34 a day, about USD 1,020 a month. Bottom: the wait for one answer. Prefill takes 0.5 seconds to the first token; decode writes 300 tokens at 100 a second in 3 more seconds.",
  width: 840,
  height: 446,
  draw(k) {
    k.title('Where the money and the wait go',
      'IT-help assistant: 2,000 questions a day, 7,000 tokens in and 300 out per question.', { size: 22 });
    const T = k.TONES;

    // ── Cost bar ──
    const X0 = 32, X1 = 808, sc = (X1 - X0) / 34;
    k.text(X0, 104, 'Cost per day', { size: 17, weight: 750 });
    const BY = 122, BH = 56;
    k.box(X0, BY, 28 * sc - 3, BH, { tone: 'blue', label: 'input: 14M tokens × USD 2 per million = USD 28 (82%)', size: 16, weight: 650, r: 8 });
    k.box(X0 + 28 * sc, BY, 6 * sc, BH, { tone: 'green', label: 'output USD 6', size: 15, weight: 650, r: 8 });
    k.brace(X0, X1, BY + BH + 6, 'USD 34 a day ≈ USD 1,020 a month ≈ 1.7 US cents a question', { size: 15 });

    // ── Latency line ──
    const LX0 = 32, LX1 = 808, ls = (LX1 - LX0) / 3.5;
    k.text(LX0, 256, 'Wait for one answer', { size: 17, weight: 750 });
    const LY = 302, LH = 50;
    k.box(LX0, LY, 0.5 * ls - 3, LH, { tone: 'orange', label: 'prefill', size: 15, weight: 650, r: 8 });
    k.box(LX0 + 0.5 * ls, LY, 3 * ls, LH, { tone: 'green', label: 'decode: 300 tokens ÷ 100 per second = 3 s', size: 16, weight: 650, r: 8 });
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(t => {
      const x = LX0 + t * ls;
      k.line(x, LY + LH + 4, x, LY + LH + 12, { color: k.MUTED, width: 1.5 });
      k.text(x, LY + LH + 24, t + ' s', { size: 15, anchor: t === 0 ? 'start' : t === 3.5 ? 'end' : 'middle', color: k.MUTED });
    });
    k.text(LX0 + 0.5 * ls, LY - 12, '▼ first token at 0.5 s: streaming shows words now', { size: 15, weight: 650, color: T.orange.text, anchor: 'start' });

    k.note(32, 398, 776, 34, 'Output costs 5× input per token, yet input is 82% of this bill: trim and cache input first.', { tone: 'yellow', size: 15 });
  },
};
