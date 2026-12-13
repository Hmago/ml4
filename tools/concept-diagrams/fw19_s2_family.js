// Ch 19 §2.3 — the LangChain family on one page (as of December 2026): Deep Agents (harness)
// is built on LangChain (framework), which runs on LangGraph (runtime); LangSmith traces,
// evaluates and deploys all three. Mirrors LangChain's "runtimes, frameworks and harnesses"
// page and Ch 34 G17. Licences: langchain, langgraph and deepagents are MIT (PyPI, 4 Dec 2026).
const LAYERS = [
  { name: 'Deep Agents', kind: 'harness', tone: 'violet', api: 'create_deep_agent(model, tools, …)',
    desc: 'planning, virtual files, sub-agents, a sandboxed shell',
    pick: 'Pick for: long, open-ended research or coding' },
  { name: 'LangChain', kind: 'framework', tone: 'orange', api: 'create_agent(model, tools, middleware=[…])',
    desc: 'a tools loop + middleware: limits, PII, approvals',
    pick: 'Pick for: a standard tool-using agent (start here)' },
  { name: 'LangGraph', kind: 'runtime', tone: 'teal', api: 'StateGraph(State) · compile(checkpointer=…)',
    desc: 'checkpoints · interrupt / Command · Send · subgraphs',
    pick: 'Pick for: fixed steps, fan-out, long waits' },
];

module.exports = {
  name: 'fw19_s2_family',
  title: 'LangChain, LangGraph, Deep Agents and LangSmith: who does what',
  desc: "Three layers, each built on the one below: Deep Agents, a harness for long, open-ended work; LangChain, a framework with create_agent and middleware, where you start; and LangGraph, a runtime with checkpoints, interrupt, Command, Send and subgraphs, for fixed steps, fan-out and long waits. Beside them, LangSmith, paid with a free tier: tracing, evals, prompts, Studio and Deployment. Footer: the three libraries are MIT-licensed and mix freely.",
  width: 860,
  height: 650,
  draw(k) {
    k.title('LangChain, LangGraph, Deep Agents and LangSmith: who does what',
      'Start in the middle. Go down for control, up for a ready-made agent.', { size: 22 });

    const X = 28, W = 560, H = 118, GAP = 34;
    LAYERS.forEach((L, i) => {
      const y = 104 + i * (H + GAP);
      const t = k.TONES[L.tone];
      k.rect(X, y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(X + 16, y + 22, L.name, { size: 19, weight: 750, color: t.text });
      const kw = k.textWidth(L.kind, 15, 600) + 24;
      k.chip(X + W - 14 - kw, y + 9, L.kind, { tone: 'white', size: 15, h: 28, r: 14, w: kw, color: t.text, stroke: t.stroke });
      k.text(X + 16, y + 50, L.api, { size: 15, mono: true, weight: 650, color: k.INK });
      k.text(X + 16, y + 74, L.desc, { size: 15, color: k.INK });
      k.text(X + 16, y + 98, L.pick, { size: 15, weight: 700, color: t.text });
      if (i < LAYERS.length - 1) {
        k.arrow(X + 120, y + H + 2, X + 120, y + H + GAP - 2, { color: '#4b5563', label: 'built on', labelDx: 44, labelSize: 15 });
      }
      k.arrow(X + W + 2, y + H / 2, 618, y + H / 2, { color: k.TONES.green.stroke, dashed: true, width: 1.8 });
    });

    // LangSmith column.
    const SX = 620, SW = 214, SY = 104, SH = 3 * H + 2 * GAP;
    k.rect(SX, SY, SW, SH, { fill: k.TONES.green.fill, stroke: k.TONES.green.stroke, sw: 2, r: 12 });
    k.text(SX + SW / 2, SY + 24, 'LangSmith', { size: 19, weight: 750, anchor: 'middle', color: k.TONES.green.text });
    k.text(SX + SW / 2, SY + 48, 'paid · free tier', { size: 15, anchor: 'middle', color: k.INK });
    const items = [
      ['Tracing', 'every model and\ntool call'],
      ['Evals', 'datasets, judges,\nCI runs'],
      ['Prompts', 'versioned'],
      ['Studio', 'step through\na graph'],
      ['Deployment', 'formerly LangGraph\nPlatform'],
    ];
    let iy = SY + 68;
    items.forEach(([h, s]) => {
      const lines = s.split('\n').length;
      const bh = 26 + lines * 19;
      k.rect(SX + 12, iy, SW - 24, bh, { fill: '#ffffff', stroke: k.TONES.green.stroke, sw: 1.2, r: 8 });
      k.text(SX + 22, iy + 14, h, { size: 15, weight: 700, color: k.TONES.green.text });
      k.text(SX + 22, iy + 25, s, { size: 15, color: k.INK, baseline: 'top', lineHeight: 1.25 });
      iy += bh + 6;
    });
    k.text(SX + SW / 2, SY + SH - 18, 'works with any framework', { size: 15, italic: true, anchor: 'middle', color: k.TONES.green.text });

    k.note(X, 574, 806, 58,
      'LangChain, LangGraph and Deep Agents are MIT-licensed and mix freely: a create_agent agent can be one node\nof a LangGraph graph. Move one level only for a need you can name.',
      { tone: 'yellow', size: 15 });
  },
};
