// Ch 19c one-page summary: one request's path and the four kinds of agent as strips, one tile per
// section (1–10) with three key points each and a Core/Deeper chip, and a band of numbers to quote.
module.exports = {
  name: 'ms19c_summary',
  title: 'Agents in Microsoft 365 on one page',
  desc: "A one-page summary of Chapter 19c. Top: a request's path from surface to answer, and the four kinds of agent that can run the loop. Ten tiles give three points per section, sections 1 to 7 Core and 8 to 10 Deeper. A band lists the numbers to quote.",
  width: 860,
  height: 1010,
  draw(k) {
    k.title('Agents in Microsoft 365 on one page', 'Sections 1–7: the core path.  Sections 8–10: deeper.', { size: 24 });

    const strip = (y, head, items, tone, arrows = true) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 152;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + (arrows ? 24 : 12);
        if (arrows && i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 22, y + 17, { width: 2 });
      });
    };
    strip(92, 'A request', ['surface', 'harness', 'Work IQ', 'action', 'workflow', 'answer + citations'], 'blue');
    strip(146, 'Runs the loop', ['declarative', 'Copilot Studio', 'Foundry', 'custom engine'], 'green', false);

    const tiles = [
      { n: 1, t: 'The Platform', tone: 'blue', lvl: 'Core', pts: ['Microsoft runs loop, models, Work IQ', 'Every lookup runs as the user', 'Permissions are the boundary'] },
      { n: 2, t: 'One Request', tone: 'blue', lvl: 'Core', pts: ['Plan → retrieve or act → evaluate', 'Instructions steer; they don\u2019t decide', 'Re-run a golden set after changes'] },
      { n: 3, t: 'Agent Types', tone: 'yellow', lvl: 'Core', pts: ['Ask who runs the loop first', 'Declarative → Studio → own engine', 'Studio: goal, customer or standard'] },
      { n: 4, t: 'Declarative Agents', tone: 'teal', lvl: 'Core', pts: ['Package → agent → plugin manifests', '8,000 chars · 10 actions · 12 starters', 'Scope every capability'] },
      { n: 5, t: 'Actions: API and MCP', tone: 'orange', lvl: 'Core', pts: ['Consent is not authorization', 'Pin MCP tools for risky agents', 'Above 5 plugins, descriptions route'] },
      { n: 6, t: 'Agentic Workflows', tone: 'green', lvl: 'Core', pts: ['Per step: fixed, AI or human', 'Approval before the side effect', '~2 min flow wait; reply in Teams'] },
      { n: 7, t: 'Governance and Cost', tone: 'violet', lvl: 'Core', pts: ['Triggered agents: own identity', 'Agent 365 governs, never runs', 'Unlicensed answer: 10 + 2 credits'] },
      { n: 8, t: 'Custom Engines', tone: 'gray', lvl: 'Deeper', pts: ['Agents SDK at the channel edge', 'You own safety, state and evals', 'Work IQ API instead of a copy'] },
      { n: 9, t: 'Orchestration', tone: 'gray', lvl: 'Deeper', pts: ['Entry · turn · agents · process', 'One owner per layer, one voice', 'Describe connected agents well'] },
      { n: 10, t: 'Design Problems', tone: 'red', lvl: 'Deeper', pts: ['Clarify → kind → board → risks', 'Deck: outline gate, tools, checks', 'PR: checks, review, code merges'] },
    ];
    const TW = 400, TH = 132, X = [24, 436], Y0 = 204, GAP = 12;
    tiles.forEach((tl, i) => {
      const x = X[i % 2], y = Y0 + Math.floor(i / 2) * (TH + GAP), t = k.TONES[tl.tone];
      k.rect(x, y, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(tl.n), { size: 15, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 50, y + 26, tl.t, { size: 18, weight: 750, color: t.text });
      k.chip(x + TW - 14 - (k.textWidth(tl.lvl, 15, 600) + 20), y + 12, tl.lvl, { tone: 'white', size: 15, h: 28, padX: 10 });
      tl.pts.forEach((p, j) => {
        k.text(x + 22, y + 62 + j * 26, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(x + 36, y + 62 + j * 26, p, { size: 15 });
      });
    });

    k.note(24, 934, 812, 62,
      'Numbers to quote: 8,000-character instructions · 10 actions · 5 plugins, about 10 tools each · flow wait about 2 min\n' +
      'Credits: classic 1 · generative 2 · action 5 · grounding 10 · Work IQ MCP: 10 tools · Agent 365 GA 1 May 2026',
      { tone: 'yellow', size: 15 });
  },
};
