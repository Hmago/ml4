// Ch 18b one-page summary: one request's path through the safety layers and the four ways to
// measure an agent as two strips, one tile per section (1–7) with three key points each, a
// rules-of-thumb tile, and a band of numbers worth quoting.
module.exports = {
  name: 'ag18b_summary',
  title: 'Agents in production on one page',
  desc: "One-page summary of Chapter 18b. Two strips: a request passes text-is-data, guards and budgets, approval, a scoped token and a keyed action; you measure outcome and path, pass^k, the eval harness and live alerts. Eight tiles hold three points each for sections 1 to 7 and the rules of thumb. A bottom band lists the numbers to quote.",
  width: 860,
  height: 972,
  draw(k) {
    k.title('Agents in production on one page', 'Sections 1–6: the core path.  Section 7: deeper.', { size: 24 });

    const strip = (y, head, items, tone, arrows = true) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 124;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + (arrows ? 24 : 12);
        if (arrows && i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 22, y + 17, { width: 2 });
      });
    };
    strip(92, 'A request', ['text is data', 'guards + budgets', 'approval', 'scoped token', 'keyed action'], 'blue');
    strip(146, 'Measure', ['outcome + path', 'pass^k', 'eval harness', 'live alerts'], 'green', false);

    const tiles = [
      { n: 1, t: 'How Agents Fail', tone: 'red', lvl: 'Core', pts: ['Six failures, each with a guard in code', 'No session holds all three trifecta legs', 'Budgets: steps, tokens, USD, time per task'] },
      { n: 2, t: 'Evaluating Agents', tone: 'green', lvl: 'Core', pts: ['Grade the end state and the path', 'Ship on pass^k: 90% per try → 43% at k = 8', 'k trials, fresh sandbox, frozen baseline'] },
      { n: 3, t: 'Humans in the Loop', tone: 'yellow', lvl: 'Core', pts: ['Gate by P(wrong) × impact; unknowns wait', 'Confidence can only add gates', 'Pause on a checkpoint, resume the thread'] },
      { n: 4, t: 'Sandboxes, Least Privilege', tone: 'violet', lvl: 'Core', pts: ['Untrusted code in a microVM or gVisor', 'Default-deny egress on the parsed host', '5-minute scoped tokens the model never sees'] },
      { n: 5, t: 'Long-Running Agents', tone: 'teal', lvl: 'Core', pts: ['Checkpoint every step; resume, don’t restart', 'Re-check the goal and permissions at use', 'One idempotency key per side effect'] },
      { n: 6, t: 'After Launch', tone: 'orange', lvl: 'Core', pts: ['Alert both ways: 0% hand-offs is an alarm', 'Pinned versions: shadow → canary → default', 'Kill switch first, new eval case last'] },
      { n: 7, t: 'Security in Depth', tone: 'gray', lvl: 'Deeper', pts: ['CaMeL: every value carries its source', 'A policy check before every tool call', 'OWASP agentic Top 10: ASI01–ASI10'] },
      { n: 8, t: 'Rules of Thumb', tone: 'blue', lvl: 'All', pts: ['A guard in code, never a prompt rule', 'Grade the world, not the words', 'Assume it will be fooled; shrink its reach'] },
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

    k.note(24, 862, 812, 90,
      'Numbers to quote:\n' +
      'per task: 12 steps · 60k input tokens · USD 0.25 · 2 min  ·  per day: USD 200  ·  13× the calls = 44× the tokens\n' +
      'pass^8 = 43% at 90% per try · 40 tasks × 5 trials ≈ USD 15 · 5-minute tokens · approvals expire in 24 h',
      { tone: 'yellow', size: 15 });
  },
};
