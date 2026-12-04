// Ch 19b front — "one platform, many agents": the shared blocks built in Parts A–C (bottom)
// and the agents that reuse them (top), each with the one new mechanism it adds.
const AGENTS = [
  { label: 'IT-help assistant', badge: 'Parts A–C', sub: 'the base: RAG, tools,\napproval, evals', tone: 'blue' },
  { label: 'PR-review agent', badge: '§10', sub: 'adds: grounded comments,\nnever approves' },
  { label: 'Bug-triage automation', badge: '§11.1', sub: 'adds: idempotent events,\nsafe outputs' },
  { label: 'On-call triage agent', badge: '§11.2', sub: 'adds: human approval\nand resume' },
  { label: 'Coding agent', badge: '§11.3', sub: 'adds: a sandbox,\ntests as the judge' },
  { label: 'Research team', badge: '§11.4', sub: 'adds: fan-out, checked\nagainst one agent' },
];
const BLOCKS = [
  { label: 'Model client', badge: '§1.3', sub: 'one call path' },
  { label: 'Tools + policy', badge: '§3', sub: 'allow · ask · deny' },
  { label: 'Agent harness', badge: '§4', sub: 'loop + budgets' },
  { label: 'Tracing', badge: '§4.3', sub: 'every call' },
  { label: 'Evals', badge: '§7', sub: 'golden set + CI' },
  { label: 'Guards', badge: '§8', sub: 'in · tools · out' },
];

module.exports = {
  name: 'lab19b_map_platform',
  title: 'One platform, many agents',
  desc: 'Two layers. Bottom, shared building blocks built once in Parts A to C: the model client (section 1.3), one call path; tools and policy (section 3), allow, ask or deny; the agent harness (section 4), the loop with budgets; tracing (section 4.3) of every call; evals (section 7), a golden set and a CI gate; guards (section 8) on input, tools and output. Three arrows show every agent reusing them. Top, six agents, each with the one new mechanism it adds: the IT-help assistant (Parts A to C) is the base with RAG, tools, approval and evals; the PR-review agent (section 10) adds grounded comments and never approves; the bug-triage automation (section 11.1) adds idempotent events and safe outputs; the on-call triage agent (section 11.2) adds human approval and resume; the coding agent (section 11.3) adds a sandbox, with tests as the judge; the research team (section 11.4) adds fan-out, checked against a single agent.',
  width: 860,
  height: 506,
  draw(k) {
    k.title('One platform, many agents',
      'Build the blocks once in Parts A–C; each agent in Part D adds one new piece.', { size: 22, subSize: 15 });

    const badge = (b, s, tone) => {
      const size = 13, h = 22, w = k.textWidth(s, size, 700) + 14;
      k.box(b.right - w - 8, b.y - h / 2, w, h, { tone, fill: '#ffffff', label: s, size, r: 11, weight: 700 });
    };

    // Agents: two rows of three cards.
    k.group(20, 100, 820, 232, { label: 'AGENTS', tone: 'green' });
    const cw = 252, ch = 86, xs = [36, 304, 572], ys = [124, 228];
    AGENTS.forEach((a, i) => {
      const tone = a.tone || 'green';
      const b = k.box(xs[i % 3], ys[Math.floor(i / 3)], cw, ch, { tone, label: a.label, sub: a.sub, size: 16, subSize: 14, subColor: k.INK });
      badge(b, a.badge, tone);
    });

    // Reuse arrows from the platform up to the agents.
    [162, 430, 698].forEach((x, i) => k.arrow(x, 364, x, 334, { color: k.MUTED, label: i === 1 ? 'every agent reuses them' : undefined, labelSize: 14, labelDx: 104 }));

    // Shared building blocks.
    k.group(20, 376, 820, 112, { label: 'SHARED BUILDING BLOCKS · built once', tone: 'gray', fill: '#f9fafb' });
    const bw = 124, pitch = 133.2, bx0 = 36;
    BLOCKS.forEach((b, i) => {
      const g = k.box(bx0 + i * pitch, 400, bw, 68, { tone: 'white', label: b.label, sub: b.sub, size: 15, subSize: 13, fill: '#ffffff', stroke: '#6b7280' });
      badge(g, b.badge, 'gray');
    });
  },
};
