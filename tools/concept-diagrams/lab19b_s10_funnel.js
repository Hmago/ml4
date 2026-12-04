// Ch 19b §10.3 — the code filters in reviewPr() as a funnel for PR #57, the push that
// §10.1 follows: 14 raw findings → 12 grounded on an added line → 4 at confidence
// ≥ 0.7 → 2 after de-duplication (the same lines reported by two passes) → 2 within
// the cap of 10, posted in one COMMENT review. Field names match Review.funnel:
// raw, grounded, confident, fresh, posted.
const STEPS = [
  { label: 'Raw findings', value: 14, tone: 'orange', why: 'from the three passes' },
  { label: 'Grounded', value: 12, tone: 'gray', why: '−2: an invented line, a deleted line' },
  { label: 'Confidence ≥ 0.7', value: 4, tone: 'gray', why: '−8: nits and guesses' },
  { label: 'De-duplicated', value: 2, tone: 'gray', why: '−2: the same lines from two passes' },
  { label: 'Capped at 10', value: 2, tone: 'green', why: 'posted in one COMMENT review', bold: true },
];

module.exports = {
  name: 'lab19b_s10_funnel',
  title: 'The code filters: 14 raw findings become 2 comments',
  desc: 'A horizontal bar funnel for PR #57, in the order reviewPr() runs its filters. The three passes return 14 raw findings. 12 are grounded on a line the PR added; 2 are dropped, one quoting a line the model invented and one quoting a deleted line. 4 have a confidence of at least 0.7; 8 nits and guesses are dropped. 2 remain after de-duplication; 2 are dropped because two passes reported the same lines. Both are within the cap of 10, so 2 comments are posted in one COMMENT review. A note explains the order: ground first, because a finding on an invented line is worth nothing; sort by severity before de-duplicating, so the most severe copy of a repeat survives; cap last, so the 10 kept are the most severe. Every cut is plain code.',
  width: 860,
  height: 470,
  draw(k) {
    k.title('The code filters: 14 raw findings become 2 comments',
      'PR #57, in the order reviewPr() runs. Every cut is plain code, not a model call.', { size: 22 });

    const X = 32, Y = 112, BH = 36, GAP = 18, LW = 190, BW = 240;
    STEPS.forEach((s, i) => {
      const y = Y + i * (BH + GAP);
      const t = k.TONES[s.tone];
      k.text(X + LW - 12, y + BH / 2, s.label, { size: 16, anchor: 'end', weight: s.bold ? 700 : 600 });
      const w = (BW * s.value) / 14;
      k.rect(X + LW, y, w, BH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(X + LW + w + 10, y + BH / 2, String(s.value), { size: 17, weight: 700, color: t.text });
      k.text(X + LW + BW + 48, y + BH / 2, s.why, { size: 15, color: s.bold ? k.TONES.green.text : k.MUTED, weight: s.bold ? 650 : 400 });
    });

    const NY = Y + STEPS.length * (BH + GAP) + 6;
    k.note(X, NY, 796, 66,
      'Order matters: ground first (a finding on an invented line is worth nothing); sort by severity before\nde-duplicating, so the most severe copy survives; cap last, so the 10 kept are the most severe.',
      { tone: 'yellow', size: 15 });
  },
};
