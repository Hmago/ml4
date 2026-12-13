// Ch 18 one-page summary: one agent run as a strip, the four context moves as a strip, one
// tile per section (1–8) with three key points each and a Core/Deeper chip, and a band of
// numbers worth quoting.
module.exports = {
  name: 'ag18_summary',
  title: 'AI agents on one page',
  desc: "A one-page summary of Chapter 18. Top: one agent run, from a trigger through the model, the harness and a tool to an answer or handoff; and the four moves that keep context lean. Eight tiles, three points each. 1: a model in a loop; success is about p to the n; agent = model + harness. 2: errors as results; one result per call id; few narrow tools. 3: MCP links host and server; pin definitions. 4: ReAct, Plan-and-Execute, Reflexion; the simplest pattern that passes evals. 5: input grows with n squared; compact near 80%. 6: skills on demand; memory by similarity, recency and importance; checkpoints. 7: breadth for about 15 times a chat’s tokens; one writer; A2A. 8, deeper: API first; scale every click; five controls. Bottom: numbers to quote.",
  width: 860,
  height: 984,
  draw(k) {
    k.title('AI agents on one page', 'Sections 1–7: the core path.  Section 8: deeper.', { size: 24 });

    const strip = (y, head, items, tone, arrows = true) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 118;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + (arrows ? 22 : 12);
        if (arrows && i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 20, y + 17, { width: 2 });
      });
    };
    strip(92, 'One run', ['trigger', 'model proposes', 'harness checks', 'tool runs', 'answer or handoff'], 'orange');
    strip(146, 'Keep lean', ['write', 'select', 'compress', 'isolate'], 'teal', false);

    const tiles = [
      { n: 1, t: 'What an Agent Is', tone: 'orange', lvl: 'Core', pts: ['A model in a loop picks its next step', 'Success ≈ pⁿ: 95% × 10 steps ≈ 60%', 'Agent = model + harness'] },
      { n: 2, t: 'Tools', tone: 'green', lvl: 'Core', pts: ['Fixable errors go back as results', 'Every call id gets exactly one result', 'Few narrow tools, strict schemas'] },
      { n: 3, t: 'MCP', tone: 'violet', lvl: 'Core', pts: ['Host ↔ server; the model never speaks it', 'Tools · resources · prompts', 'Pin each definition; re-check on load'] },
      { n: 4, t: 'Patterns', tone: 'yellow', lvl: 'Core', pts: ['ReAct · Plan-and-Execute · Reflexion', 'Workflow when your code picks the path', 'Simplest pattern that passes evals'] },
      { n: 5, t: 'Context Engineering', tone: 'blue', lvl: 'Core', pts: ['Input grows with n²; accuracy rots', 'Compact at ≈ 80% of the history share', 'Write · select · compress · isolate'] },
      { n: 6, t: 'Skills, Memory and State', tone: 'teal', lvl: 'Core', pts: ['Skills load on demand: ≈ 100 tokens', 'Memory: similarity + recency + importance', 'Checkpoints by thread id; safe resume'] },
      { n: 7, t: 'Multi-Agent and A2A', tone: 'red', lvl: 'Core', pts: ['Breadth for ≈ 15× a chat’s tokens', 'One writer; brief down, summary up', 'A2A: long tasks to other teams’ agents'] },
      { n: 8, t: 'Computer Use', tone: 'gray', lvl: 'Deeper', pts: ['API → accessibility tree → pixels', 'Scale every click to the real screen', 'The screen is untrusted: five controls'] },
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

    k.note(24, 862, 812, 100,
      'Numbers to quote:\n' +
      '0.95¹⁰ ≈ 60% · 50% horizon: 13 steps at 95%, 68 at 99% · model calls = tool rounds + 1\n' +
      '200 tools ≈ 40,000 tokens a call · tokens(n) = n × B + r × n(n − 1)/2 · compact at ≈ 80%\n' +
      '50 skills ≈ 5,000 tokens · multi-agent ≈ 15× a chat · a 1280 × 800 screenshot ≈ 1,334 tokens',
      { tone: 'yellow', size: 15 });
  },
};
