// Ch 19b one-page summary: the build path as two strips, one tile per section (1–11) with three
// key points each, a rules-of-thumb tile, and a band of numbers worth quoting.
module.exports = {
  name: 'lab19b_summary',
  title: 'The hands-on lab on one page',
  desc: 'A one-page summary of Chapter 19b. Top, the build path in two strips. Parts A and B: a logged call, cited answers, safe tools, the agent loop, MCP, LangGraph. Parts C and D: an eval gate, guards, a cache and router, the PR reviewer, more agents. Twelve tiles. 1, design and first call: RAG first and an agent only for tools; one ModelClient with an adapter, a fake and a log; a 20-case golden set with a baseline. 2, RAG: filter by audience inside the search; cited ids checked in code; recall@5 and faithfulness measured apart. 3, tools: a strict schema the model reads; the caller from the session; allow, ask or deny and an idempotency key. 4, harness: budgets of 6 calls, USD 0.01 and 60 seconds; one output per call id; approve, resume and carry the spend. 5, MCP: a tool, a resource and a prompt; tool definitions pinned by hash; a stateless remote server behind OAuth. 6, LangGraph: state with reducers; a checkpointer and interrupt; ask first, act after. 7, evals: traces mined into 150 cases; code checks, then a judge; a pass^3 gate per slice. 8, guardrails: the threat model; a guard chain that fails closed; the miss rate and the false-block rate. 9, cost: a scoped, versioned cache key; cheap first, escalate on checks; a gateway for many teams. 10, the PR-review capstone: a fixed pipeline with three passes; ground, de-duplicate, cap, COMMENT only; golden PRs, attack PRs and a skill. 11, deeper, more agents: triage runs once with safe outputs; a held on-call write runs once; tests judge the coding agent, and a team ships only if it beats one agent. 12, rules of thumb: the model suggests and code enforces; measure every change; the least autonomy that works. Bottom: the numbers to quote.',
  width: 860,
  height: 1170,
  draw(k) {
    k.title('The hands-on lab on one page', 'Sections 1–10: the core build.  Section 11: deeper designs.', { size: 24 });

    const strip = (y, head, items, tone) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 116;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + 22;
        if (i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 20, y + 17, { width: 2 });
      });
    };
    strip(92, 'Parts A–B', ['logged call', 'cited answers', 'safe tools', 'agent loop', 'MCP', 'LangGraph'], 'blue');
    strip(144, 'Parts C–D', ['eval gate', 'guards', 'cache + router', 'PR reviewer', 'more agents'], 'green');

    const tiles = [
      { n: 1, t: 'Design and First Call', tone: 'blue', lvl: 'Core', pts: ['RAG first; an agent only for tools', 'One ModelClient: adapter, fake, log', '20-case golden set and a baseline'] },
      { n: 2, t: 'RAG and Measuring', tone: 'teal', lvl: 'Core', pts: ['Filter by audience inside the search', 'Cited ids checked in code', 'recall@5 and faithfulness, apart'] },
      { n: 3, t: 'Tools', tone: 'green', lvl: 'Core', pts: ['A strict schema the model reads', 'The caller comes from the session', 'Allow · ask · deny; idempotency keys'] },
      { n: 4, t: 'Thin Harness', tone: 'orange', lvl: 'Core', pts: ['Budgets: 6 calls, USD 0.01, 60 s', 'One output per call id; stop reasons', 'Approve, resume, carry the spend'] },
      { n: 5, t: 'MCP', tone: 'violet', lvl: 'Core', pts: ['A tool, a resource, a prompt', 'Tool definitions pinned by hash', 'Stateless remote server + OAuth'] },
      { n: 6, t: 'LangGraph', tone: 'violet', lvl: 'Core', pts: ['Typed state with reducers', 'A checkpointer and interrupt()', 'Ask first, act after'] },
      { n: 7, t: 'Eval Pipeline', tone: 'green', lvl: 'Core', pts: ['Traces mined into 150 cases', 'Code checks first, then a judge', 'pass^3 gate per slice in CI'] },
      { n: 8, t: 'Guardrails', tone: 'red', lvl: 'Core', pts: ['A threat model: every way text gets in', 'A guard chain that fails closed', 'Miss rate and false-block rate'] },
      { n: 9, t: 'Cost and Reliability', tone: 'teal', lvl: 'Core', pts: ['A scoped, versioned cache key', 'Cheap first; escalate on checks', 'A gateway once many teams call'] },
      { n: 10, t: 'Capstone: PR Review', tone: 'orange', lvl: 'Core', pts: ['A fixed pipeline, three focused passes', 'Ground, dedupe, cap; COMMENT only', 'Golden PRs, attack PRs, a skill'] },
      { n: 11, t: 'More Agents', tone: 'gray', lvl: 'Deeper', pts: ['Triage: once per issue, safe outputs', 'On-call: a held write runs once', 'Tests judge code; a team must win'] },
      { n: 12, t: 'Rules of Thumb', tone: 'yellow', lvl: 'All', pts: ['The model suggests; code enforces', 'Measure every change, offline first', 'The least autonomy that works'] },
    ];
    const TW = 400, TH = 130, X = [24, 436], Y0 = 200, GAP = 12;
    tiles.forEach((tl, i) => {
      const x = X[i % 2], y = Y0 + Math.floor(i / 2) * (TH + GAP), t = k.TONES[tl.tone];
      k.rect(x, y, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(tl.n), { size: tl.n > 9 ? 14 : 16, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 50, y + 26, tl.t, { size: 18, weight: 750, color: t.text });
      k.chip(x + TW - 14 - (k.textWidth(tl.lvl, 15, 600) + 20), y + 12, tl.lvl, { tone: 'white', size: 15, h: 28, padX: 10 });
      tl.pts.forEach((p, j) => {
        k.text(x + 22, y + 60 + j * 26, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(x + 36, y + 60 + j * 26, p, { size: 15 });
      });
    });

    k.note(24, 1056, 812, 96,
      'Numbers to quote (as of December 2026):\n' +
      'Luna USD 0.10 in / 0.50 out per million tokens · Sol USD 2 / 10, 20× more\n' +
      'RAG answer ≈ USD 0.0009 on Luna, 0.017 on Sol · one-tool agent run ≈ USD 0.0016 on Luna\n' +
      'judge verdict ≈ USD 0.006 · CI gate ≈ USD 1.60 a PR · the whole lab live ≈ USD 7 on Luna',
      { tone: 'yellow', size: 15 });
  },
};
