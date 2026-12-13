// Ch 18c one-page summary: the factory line and the funnel as two strips, one tile per section
// (1–4) with three key points each, a rules-of-thumb tile, and a band of numbers worth quoting.
module.exports = {
  name: 'af18c_summary',
  title: 'Agentic factories on one page',
  desc: 'A one-page summary of Chapter 18c. Two strips: the line runs intake, triage, plan, execute, judge, repair, approve and learn; the funnel runs attempted, passes CI, reviewed, merged and kept 30 days. Tile 1, what an agentic factory is (core): code orders, checks judge, people approve; eight stations, one check each, cheapest first; plain code by default, agents for judgment. Tile 2, designing a factory (core): a durable workflow and a sandbox, sized to reviewers; caps of 2 CI and 3 review rounds, then the owner; the risk tier sets the checkpoints, and only people merge. Tile 3, honest, safe and worth it (core): the author can\'t change the judge; assume a hijack, so nothing inside is worth stealing; measure the funnel to kept PRs, where review is about 92% of the spend. Tile 4, beyond one line (deeper): an inventory and a fair queue, widening from 5 to 50 to all repos; quote numbers with company, date and definition; tell your story with STAR, the funnel and one failure. Rules of thumb: green CI is evidence, not proof; issue text is data, not orders; reviewers, not tokens, set the pace. Bottom: a band of numbers to quote.',
  width: 860,
  height: 748,
  draw(k) {
    k.title('Agentic factories on one page', 'Sections 1–3: the core line.  Section 4: deeper.', { size: 24 });

    const strip = (y, head, items, tone) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 118;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + 22;
        if (i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 20, y + 17, { width: 2 });
      });
    };
    strip(92, 'The line', ['intake', 'triage', 'plan', 'execute', 'judge', 'repair', 'approve', 'learn'], 'orange');
    strip(146, 'Funnel', ['attempted', 'passes CI', 'reviewed', 'merged', 'kept 30 days'], 'green');

    const tiles = [
      { n: 1, t: 'What an Agentic Factory Is', tone: 'blue', lvl: 'Core', pts: ['Code orders, checks judge, people approve', 'Eight stations, one check each; cheapest first', 'Plain code by default; agents for judgment'] },
      { n: 2, t: 'Designing a Factory', tone: 'orange', lvl: 'Core', pts: ['Durable workflow + sandbox; size to reviewers', 'Caps: 2 CI, 3 review rounds, then the owner', 'Risk tier sets checkpoints; only people merge'] },
      { n: 3, t: 'Honest, Safe, Worth It', tone: 'red', lvl: 'Core', pts: ['The author can\u2019t change the judge', 'Assume a hijack: nothing to steal inside', 'Funnel to kept PRs; review ≈ 92% of spend'] },
      { n: 4, t: 'Beyond One Line', tone: 'gray', lvl: 'Deeper', pts: ['Inventory + fair queue; widen 5 → 50 → all', 'Quote numbers with company, date, definition', 'Your story: STAR, the funnel, one failure'] },
    ];
    const TW = 400, TH = 148, X = [24, 436], Y0 = 206, GAP = 14;
    tiles.forEach((tl, i) => {
      const x = X[i % 2], y = Y0 + Math.floor(i / 2) * (TH + GAP), t = k.TONES[tl.tone];
      k.rect(x, y, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(tl.n), { size: 16, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 50, y + 26, tl.t, { size: 18, weight: 750, color: t.text });
      k.chip(x + TW - 14 - (k.textWidth(tl.lvl, 15, 600) + 20), y + 12, tl.lvl, { tone: 'white', size: 15, h: 28, padX: 10 });
      tl.pts.forEach((p, j) => {
        k.text(x + 22, y + 66 + j * 28, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(x + 36, y + 66 + j * 28, p, { size: 15 });
      });
    });

    // Rules of thumb, full width.
    const RY = Y0 + 2 * (TH + GAP), Y = k.TONES.yellow;
    k.rect(24, RY, 812, 96, { fill: Y.fill, stroke: Y.stroke, sw: 2, r: 12 });
    k.text(44, RY + 26, 'Rules of thumb', { size: 18, weight: 750, color: Y.text });
    k.chip(836 - 14 - (k.textWidth('All', 15, 600) + 20), RY + 12, 'All', { tone: 'white', size: 15, h: 28, padX: 10 });
    ['Green CI is evidence, not proof', 'Issue text is data, not orders', 'Reviewers, not tokens, set the pace'].forEach((p, j) => {
      const x = 44 + j * 252;
      k.text(x, RY + 66, '•', { size: 16, weight: 800, color: Y.stroke });
      k.text(x + 14, RY + 66, p, { size: 15 });
    });

    k.note(24, RY + 112, 812, 84,
      'Numbers to quote:\n' +
      '≈ 120 runs a day · ≈ USD 1.8 an attempt · ≈ USD 3.4 compute per kept PR · review ≈ 92% of spend\n' +
      'caps 40 calls, 30 min, USD 5 · 2 CI + 3 review rounds · ≈ 15 min a review · gates ≥ 50% merged, ≤ 5% reverted',
      { tone: 'yellow', size: 15 });
  },
};
