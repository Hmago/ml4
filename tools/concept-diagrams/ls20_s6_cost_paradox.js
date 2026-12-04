// Ch 20 §6.1 — the cost paradox for the IT-help assistant (2,000 questions a day, mid tier USD 2 in / 10 out per million).
// Chat today: 14M in × 2 + 0.6M out × 10 = 28 + 6 = USD 34 a day (Ch 17b §1.2).
// Agent today: 8 calls a question, each 12,000 in + 300 out: per call 0.024 + 0.003 = USD 0.027;
//   × 8 = 0.216 a question; × 2,000 = USD 432 a day = 12.7× the chat.
// Epoch AI (22 Sep 2026): a fixed capability gets 47% cheaper a quarter → (1 / 0.53)^4 = 12.67× a year.
// In a year: chat 34 / 12.67 = USD 2.68; agent 432 / 12.67 = USD 34.09 ≈ 34 — the whole year's decline, spent.
const N = 2000, P_IN = 2, P_OUT = 10;
const chat = N * (7000 * P_IN + 300 * P_OUT) / 1e6;                 // 34
const agent = N * 8 * (12000 * P_IN + 300 * P_OUT) / 1e6;           // 432
const perYear = Math.pow(1 / (1 - 0.47), 4);                        // 12.67
const f = v => (v >= 10 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2));

module.exports = {
  name: 'ls20_s6_cost_paradox',
  title: 'Prices fall about 13 times a year, and one agent redesign can spend it all',
  desc: `The IT-help assistant answers 2,000 questions a day on a mid-tier model at USD 2 per million input tokens and USD 10 per million output tokens. Four bars of cost per day. Chat today: USD ${f(chat)}. The same assistant rebuilt as an agent that makes 8 model calls per question, each with 12,000 input and 300 output tokens: USD ${f(agent)} a day, ${(agent / chat).toFixed(1)} times the chat. Epoch AI measured that a fixed capability gets about 47% cheaper every quarter, which is ${perYear.toFixed(1)} times cheaper a year. One year later the chat costs USD ${f(chat / perYear)} a day, and the agent costs about USD ${f(agent / perYear)} a day: the same as the chat today. The whole year of price decline was spent on the redesign.`,
  width: 840,
  height: 556,
  draw(k) {
    k.title('Prices fall ~13× a year; one agent redesign can spend it all',
      'IT-help assistant: 2,000 questions a day, mid tier at USD 2 in / 10 out per million tokens.', { size: 22 });

    const BX = 300, BMAX = 400, Y0 = 112, ROW = 64;
    const rows = [
      { label: 'Chat, today', sub: '1 call · 7,000 in, 300 out', v: chat, tone: 'blue' },
      { label: 'Agent, today', sub: '8 calls · 12,000 in, 300 out each', v: agent, tone: 'red' },
      { label: 'Chat, a year later', sub: `÷ ${perYear.toFixed(1)}`, v: chat / perYear, tone: 'green' },
      { label: 'Agent, a year later', sub: `÷ ${perYear.toFixed(1)}`, v: agent / perYear, tone: 'orange' },
    ];
    k.text(BX, Y0 - 18, 'Cost per day', { size: 15, weight: 700, color: k.MUTED });
    rows.forEach((r, i) => {
      const y = Y0 + i * ROW;
      const w = Math.max(3, (r.v / agent) * BMAX);
      k.text(BX - 14, y + 12, r.label, { size: 17, anchor: 'end', weight: 650 });
      k.text(BX - 14, y + 34, r.sub, { size: 14, anchor: 'end', color: k.MUTED });
      k.rect(BX, y + 2, w, 38, { fill: k.TONES[r.tone].stroke, opacity: 0.85, r: 5 });
      k.text(BX + w + 12, y + 21, `USD ${f(r.v)}`, { size: 17, weight: 750, color: k.TONES[r.tone].text });
    });
    const NY = Y0 + 4 * ROW + 18;
    k.note(24, NY, 386, 146,
      'Fixed capability: price × 0.53\nevery quarter → ÷ 12.7 a year\n(Epoch AI, September 2026).\nGPT-3-level text: USD 60 → 0.06 per\nmillion tokens, 2021 → 2024 (a16z).',
      { tone: 'green', size: 15, title: 'Prices fall' });
    k.note(430, NY, 386, 146,
      `Agent: 2,000 × 8 × (12,000 × 2 + 300 × 10)\n÷ 1,000,000 = USD ${f(agent)} a day.\nThat is ${(agent / chat).toFixed(1)}× the chat: a whole year of\nprice decline, spent on one redesign.`,
      { tone: 'red', size: 15, title: 'Tokens per task grow' });
  },
};
