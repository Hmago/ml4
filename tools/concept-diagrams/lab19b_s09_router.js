// Ch 19b §9.2 — the cheap-first router (src/s09/router.ts) on IT-help traffic: hard slices go
// straight to gpt-6.2-sol; everything else tries gpt-6-luna, and a check of verifiable facts
// (schema, citations, confidence in scope) or a provider error escalates. Daily counts and cost.
module.exports = {
  name: 'lab19b_s09_router',
  title: 'Cheap first, escalate on evidence: the IT-help router and its daily cost',
  desc: 'Flow of the IT-help router for 2,000 questions a day. Step 1: is it a hard slice, by rules taken from the golden set, such as VPN error questions or inputs the input guard flagged? Yes for 400 a day (20%): they go straight to gpt-6.2-sol. No for 1,600: step 2 tries gpt-6-luna at USD 0.00085 a question; if the provider fails, the call falls back to gpt-6.2-sol. Step 3 checks the answer: a valid schema, citations only of articles it was given, and high confidence when the question is in scope. 1,440 a day (72%) pass and are answered by Luna; 160 (8%) fail and escalate to gpt-6.2-sol at USD 0.017 a question, which stays in charge for the rest of that question. In total gpt-6.2-sol answers 560 a day (28%). Cost per day: always gpt-6.2-sol is 2,000 × 0.017 = USD 34.00; routed is 400 × 0.017 + 1,600 × 0.00085 + 160 × 0.017 = 6.80 + 1.36 + 2.72 = USD 10.88, 68% less. Escalated questions pay for both models and wait for both.',
  width: 860,
  height: 720,
  draw(k) {
    k.title('Cheap first, escalate on evidence',
      'IT-help router, 2,000 questions a day: gpt-6-luna answers 72%, gpt-6.2-sol the rest.', { size: 22 });

    const LX = 40, W = 372;
    const q = k.chip(LX + W / 2, 96, '2,000 questions a day', { tone: 'blue', anchor: 'middle', size: 16, h: 36 });
    const a = k.box(LX, 160, W, 76, { tone: 'gray', label: '① Hard slice?', sub: 'rules from the golden set:\nVPN errors · inputs the guard flagged', subSize: 15 });
    const b = k.box(LX, 288, W, 66, { tone: 'blue', label: '② Try gpt-6-luna', sub: 'USD 0.00085 a question', subSize: 15 });
    const c = k.box(LX, 406, W, 84, { tone: 'gray', label: '③ Check the answer', sub: 'valid schema · cites only given articles\nhigh confidence when in scope', subSize: 15 });
    const d = k.box(LX, 546, W, 62, { tone: 'green', label: 'Luna answers 1,440 a day (72%)', size: 17 });
    k.arrow(q.cx, q.bottom + 2, q.cx, a.y - 2);
    k.arrow(LX + W / 2, a.bottom + 2, LX + W / 2, b.y - 2, { label: 'no · 1,600', labelDx: 50 });
    k.arrow(LX + W / 2, b.bottom + 2, LX + W / 2, c.y - 2, { label: 'answer', labelDx: 40 });
    k.arrow(LX + W / 2, c.bottom + 2, LX + W / 2, d.y - 2, { label: 'pass · 1,440', labelDx: 54, color: k.TONES.green.stroke });

    // The strong model.
    const SX = 600, SW = 228;
    const s = k.box(SX, 160, SW, 330, { tone: 'orange', label: 'gpt-6.2-sol', sub: 'USD 0.017 a question\n\nsticky: stays in charge\nfor the rest of\nthat question', size: 19, subSize: 15, subColor: k.INK });
    const red = k.TONES.red.stroke;
    k.arrow(a.right + 2, a.cy, SX - 2, a.cy, { label: 'yes · 400 (20%)', labelDy: -16, color: k.TONES.orange.stroke });
    k.arrow(b.right + 2, b.cy, SX - 2, b.cy, { label: 'provider error', labelDy: -16, color: red, dashed: true });
    k.arrow(c.right + 2, c.cy, SX - 2, c.cy, { label: 'fail · 160 (8%)', labelDy: -16, color: red });
    const e = k.box(SX, 546, SW, 62, { tone: 'green', label: 'Sol answers 560 (28%)', size: 17 });
    k.arrow(s.cx, s.bottom + 2, e.cx, e.y - 2);

    k.note(32, 630, 796, 70,
      'Always gpt-6.2-sol: 2,000 × 0.017 = USD 34.00 a day.\nRouted: 400 × 0.017 + 1,600 × 0.00085 + 160 × 0.017 = 6.80 + 1.36 + 2.72 = USD 10.88 a day (−68%).',
      { tone: 'yellow', size: 15 });
  },
};
