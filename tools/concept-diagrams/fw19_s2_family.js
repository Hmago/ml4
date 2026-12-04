// Ch 19 §2.3 — the LangChain family on one page (as of December 2026): Deep Agents (harness)
// is built on LangChain (framework), which runs on LangGraph (runtime); LangSmith traces,
// evaluates and deploys all three. Mirrors LangChain's "runtimes, frameworks and harnesses"
// page and Ch 34 G17. Licences: langchain, langgraph and deepagents are MIT (PyPI, 4 Dec 2026).
const LAYERS = [
  { name: 'Deep Agents', kind: 'harness', tone: 'violet', api: 'create_deep_agent(model, tools, …)',
    desc: 'planning, virtual files, sub-agents, summarisation, sandboxed shell',
    pick: 'Pick for: long, open-ended research or coding tasks' },
  { name: 'LangChain', kind: 'framework', tone: 'orange', api: 'create_agent(model, tools, middleware=[…])',
    desc: 'a model ⇄ tools loop + middleware: limits, PII, approvals, fallbacks',
    pick: 'Pick for: a standard tool-using agent (start here)' },
  { name: 'LangGraph', kind: 'runtime', tone: 'teal', api: 'StateGraph(State) · compile(checkpointer=…)',
    desc: 'checkpoints · interrupt / Command · Send fan-out · subgraphs · streams',
    pick: 'Pick for: fixed steps + branches, fan-out, multi-agent, long waits' },
];

module.exports = {
  name: 'fw19_s2_family',
  title: 'LangChain, LangGraph, Deep Agents and LangSmith: who does what',
  desc: 'Three stacked layers on the left, each built on the one below, and LangSmith on the right beside all three. Top, Deep Agents, a harness: create_deep_agent with planning, virtual files, sub-agents, summarisation and a sandboxed shell; pick it for long, open-ended research or coding tasks. Middle, LangChain, a framework: create_agent with a model and tools loop plus middleware for limits, PII, approvals and fallbacks; pick it for a standard tool-using agent, and start here. Bottom, LangGraph, a runtime: StateGraph compiled with a checkpointer, giving checkpoints, interrupt and Command, Send fan-out, subgraphs and streaming; pick it for fixed steps plus branches, fan-out, multi-agent systems and long waits. Arrows say "built on" between the layers. Right, LangSmith, a paid platform with a free tier: tracing of every model and tool call, evals with datasets and judges, versioned prompts, Studio to run and step through a graph, and Deployment, formerly LangGraph Platform, which runs agents on Agent Server; it works with other frameworks too. Footer: the three libraries are MIT-licensed and mix freely, for example a create_agent agent can be one node of a LangGraph graph; move one level only for a need you can name.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('LangChain, LangGraph, Deep Agents and LangSmith: who does what',
      'Start in the middle. Go down for control, up for a ready-made agent.', { size: 22 });

    const X = 32, W = 570, H = 118, GAP = 34;
    LAYERS.forEach((L, i) => {
      const y = 104 + i * (H + GAP);
      const t = k.TONES[L.tone];
      k.rect(X, y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(X + 16, y + 22, L.name, { size: 19, weight: 750, color: t.text });
      const kw = k.textWidth(L.kind, 14, 600) + 24;
      k.chip(X + W - 14 - kw, y + 9, L.kind, { tone: 'white', size: 14, h: 26, r: 13, w: kw, color: t.text, stroke: t.stroke });
      k.text(X + 16, y + 50, L.api, { size: 15, mono: true, weight: 650, color: k.INK });
      k.text(X + 16, y + 74, L.desc, { size: 14, color: k.INK });
      k.text(X + 16, y + 98, L.pick, { size: 14, weight: 700, color: t.text });
      if (i < LAYERS.length - 1) {
        k.arrow(X + 120, y + H + 2, X + 120, y + H + GAP - 2, { color: '#4b5563', label: 'built on', labelDx: 40, labelSize: 13 });
      }
      // Trace link to LangSmith.
      k.arrow(X + W + 2, y + H / 2, 636, y + H / 2, { color: k.TONES.green.stroke, dashed: true, width: 1.8 });
    });

    // LangSmith column.
    const SX = 636, SW = 194, SY = 104, SH = 3 * H + 2 * GAP;
    k.rect(SX, SY, SW, SH, { fill: k.TONES.green.fill, stroke: k.TONES.green.stroke, sw: 2, r: 12 });
    k.text(SX + SW / 2, SY + 24, 'LangSmith', { size: 19, weight: 750, anchor: 'middle', color: k.TONES.green.text });
    k.text(SX + SW / 2, SY + 46, 'platform · paid, free tier', { size: 13, anchor: 'middle', color: k.INK });
    const items = [
      ['Tracing', 'every model + tool call'],
      ['Evals', 'datasets, judges, CI'],
      ['Prompts', 'versioned'],
      ['Studio', 'run and step a graph'],
      ['Deployment', 'ex-LangGraph Platform;\nruns on Agent Server'],
    ];
    let iy = SY + 66;
    items.forEach(([h, s]) => {
      const lines = s.split('\n').length;
      const bh = 30 + lines * 17;
      k.rect(SX + 12, iy, SW - 24, bh, { fill: '#ffffff', stroke: k.TONES.green.stroke, sw: 1.2, r: 8 });
      k.text(SX + 22, iy + 15, h, { size: 14, weight: 700, color: k.TONES.green.text });
      k.text(SX + 22, iy + 27, s, { size: 13, color: k.INK, baseline: 'top' });
      iy += bh + 8;
    });
    k.text(SX + SW / 2, SY + SH - 16, 'works with other frameworks', { size: 13, italic: true, anchor: 'middle', color: k.TONES.green.text });

    k.note(X, 566, 798, 58,
      'LangChain, LangGraph and Deep Agents are MIT-licensed and mix freely: a create_agent agent can be one node\nof a LangGraph graph. Move one level only for a need you can name.',
      { tone: 'yellow', size: 15 });
  },
};
