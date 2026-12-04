// §1.3 — a cheap-first cascade for the IT-help assistant. Per call (7,000 in, 300 out):
// mid tier at USD 2 / 10 per million = 0.014 + 0.003 = USD 0.017; small tier at 1/10 the price
// (USD 0.20 / 1) = 0.0014 + 0.0003 = USD 0.0017. With 20% escalated:
// blended = 0.0017 + 0.20 × 0.017 = USD 0.0051 per question → 2,000 a day = USD 10.20 (vs 34): 70% less.
// Monthly (30 days): 306 vs 1,020. Break-even escalation share = 1 − 0.0017 / 0.017 = 90%.
const MID = 0.017, SMALL = 0.0017, E = 0.2, N = 2000;
const blended = SMALL + E * MID;                  // 0.0051
const day = v => (v * N).toFixed(2);              // 34.00, 10.20

module.exports = {
  name: 'llm17b_s1_cascade',
  title: 'A cheap-first cascade: try the small tier, escalate what fails the check',
  desc: 'Flow for the IT-help assistant: 2,000 questions a day all go first to a small-tier model at one tenth of the mid-tier price, USD 0.0017 a call. A check asks whether the answer cites a retrieved help article and whether the model is confident. Yes for 80%: 1,600 answers a day go straight to the user. No for 20%: 400 questions a day are escalated to the mid-tier model at USD 0.017 a call, which answers them. Escalated questions pay for both tiers and wait for both. Cost per day: always using the mid tier costs USD 34.00 (USD 1,020 a month); the cascade costs USD 10.20 (USD 306 a month), 70% less. Blended cost per question = 0.0017 + 0.20 × 0.017 = USD 0.0051. The cascade only costs more than always using the mid tier if over 90% of questions escalate.',
  width: 840,
  height: 616,
  draw(k) {
    k.title('A cheap-first cascade: try the small tier, escalate what fails',
      'IT-help assistant, 2,000 questions a day, 7,000 tokens in and 300 out per call.', { size: 22 });

    const CY = 162;
    k.box(24, CY - 38, 150, 76, { tone: 'blue', label: '2,000 questions', sub: 'a day', size: 17, subSize: 15 });
    k.arrow(176, CY, 204, CY, { width: 2.4 });
    k.box(206, CY - 44, 164, 88, { tone: 'orange', label: 'Small tier', sub: 'USD 0.0017 a call\n1/10 the price', size: 18, subSize: 15 });
    k.arrow(372, CY, 400, CY, { width: 2.4 });
    k.box(402, CY - 44, 160, 88, { tone: 'yellow', label: 'Check', sub: 'cites an article?\nconfident?', size: 18, subSize: 15 });
    k.arrow(564, CY, 690, CY, { width: 2.4, color: k.TONES.green.stroke, label: 'yes · 80%', labelDy: -18 });
    k.box(692, CY - 38, 124, 76, { tone: 'green', label: 'Answer', sub: '1,600 a day', size: 17, subSize: 15 });

    const EY = 296;
    k.arrow(482, CY + 46, 482, EY - 2, { width: 2.4, color: k.TONES.red.stroke, label: 'no · 20%', labelDx: 48 });
    k.box(402, EY, 160, 84, { tone: 'orange', label: 'Mid tier', sub: 'USD 0.017 a call', size: 18, subSize: 15 });
    k.arrow(564, EY + 42, 690, EY + 42, { width: 2.4 });
    k.box(692, EY, 124, 84, { tone: 'green', label: 'Answer', sub: '400 a day', size: 17, subSize: 15 });
    k.note(24, EY, 346, 84,
      'Escalated questions pay for both\ntiers and wait for both.',
      { tone: 'gray', size: 15, title: 'The price of a miss' });

    // Cost per day
    const BY = 418, BX = 230, BMAX = 300;
    k.text(24, BY, 'Cost per day', { size: 17, weight: 750 });
    const rows = [
      { label: 'Always mid tier', v: MID * N, note: `USD ${day(MID)} · 1,020 a month`, tone: 'gray' },
      { label: 'Cascade, 20% up', v: blended * N, note: `USD ${day(blended)} · 306 a month · −70%`, tone: 'green' },
    ];
    rows.forEach((r, i) => {
      const y = BY + 24 + i * 46;
      const w = (r.v / (MID * N)) * BMAX;
      k.text(BX - 12, y + 17, r.label, { size: 16, anchor: 'end', weight: 600 });
      k.rect(BX, y, w, 34, { fill: k.TONES[r.tone].stroke, opacity: 0.85, r: 5 });
      k.text(BX + w + 12, y + 17, r.note, { size: 16, weight: 700, color: k.TONES[r.tone].text });
    });

    k.note(24, 536, 792, 66,
      `Blended = 0.0017 + 0.20 × 0.017 = USD ${blended.toFixed(4)} a question, 70% less than USD 0.017.\nThe cascade costs more than always-mid only if over 90% of questions escalate.`,
      { tone: 'yellow', size: 16 });
  },
};
