// Ch 19 §1.1 — the five kinds of agent tooling, from "you write everything" (raw model SDK)
// to "someone else runs it" (managed platform), with December 2026 examples of each.
// Classification follows LangChain's own "runtimes, frameworks and harnesses" page and Ch 34 G21.
const ROWS = [
  { label: 'Raw model SDK', sub: 'you write the loop, tool dispatch, retries and state yourself', tone: 'gray',
    lines: [{ chips: ['openai', 'anthropic', 'google-genai'], mono: true }] },
  { label: 'Framework', sub: 'standard parts + a basic agent loop; you assemble the agent', tone: 'orange',
    lines: [
      { prefix: 'open source', chips: ['LangChain', 'LlamaIndex', 'Pydantic AI', 'DSPy', 'CrewAI'] },
      { prefix: 'vendor SDKs', chips: ['OpenAI Agents SDK', 'Google ADK', 'MS Agent Framework', 'AWS Strands'] },
    ] },
  { label: 'Runtime', sub: 'durable runs: save every step, resume, pause for a human, stream', tone: 'teal',
    lines: [{ chips: ['LangGraph', 'Temporal', 'Inngest'] }] },
  { label: 'Harness', sub: 'a ready agent: planning, files, sub-agents, context control', tone: 'violet',
    lines: [{ chips: ['Deep Agents', 'Claude Agent SDK', 'Claude Code', 'GitHub Copilot CLI'] }] },
  { label: 'Managed platform', sub: 'someone else runs it: scaling, sessions, memory, identity', tone: 'green',
    lines: [
      { chips: ['AWS Bedrock AgentCore', 'Google Agent Runtime', 'Foundry Agent Service'] },
      { chips: ['LangSmith Deployment', 'OpenAI Agents API (beta)'] },
    ] },
];

module.exports = {
  name: 'fw19_s1_landscape',
  title: 'Five kinds of agent tooling',
  desc: "Five stacked bands, from the most code you write to the least, with examples as of December 2026. Raw model SDK: you write the loop (openai, anthropic, google-genai). Framework: parts you assemble (LangChain, LlamaIndex, Pydantic AI, DSPy, CrewAI and the vendor SDKs). Runtime: durable runs (LangGraph, Temporal, Inngest). Harness: a ready agent (Deep Agents, the Claude Agent SDK, Claude Code, GitHub Copilot CLI). Managed platform: someone else runs it (Bedrock AgentCore, Google Agent Runtime, Foundry Agent Service, LangSmith Deployment, the OpenAI Agents API). Footer: the kinds stack, so pick one per layer.",
  width: 860,
  height: 770,
  draw(k) {
    k.title('Five kinds of agent tooling',
      'Agent = model + harness. Each kind down the list takes more of the harness off your hands.', { size: 22 });

    const X = 78, W = 756, GAP = 14, LINE_H = 40;
    let y = 100;
    const top = y;

    ROWS.forEach(row => {
      const h = 46 + row.lines.length * LINE_H;
      const t = k.TONES[row.tone];
      k.rect(X, y, W, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      const lab = k.text(X + 16, y + 24, row.label, { size: 18, weight: 750, color: t.text });
      k.text(X + 16 + lab.w + 14, y + 24, row.sub, { size: 15, color: k.INK });

      row.lines.forEach((ln, i) => {
        const ly = y + 44 + i * LINE_H;
        let cx = X + 16;
        if (ln.prefix) {
          k.text(cx, ly + 15, ln.prefix, { size: 15, weight: 650, color: k.MUTED, italic: true });
          cx += 106;
        }
        ln.chips.forEach(c => {
          const g = k.chip(cx, ly, c, { tone: 'white', size: 15, h: 30, r: 15, mono: ln.mono, color: t.text, stroke: t.stroke });
          cx += g.w + 10;
        });
      });
      y += h + GAP;
    });
    const bottom = y - GAP;

    // Control axis on the left.
    k.text(38, top + 10, 'more\ncontrol', { size: 15, weight: 650, anchor: 'middle', color: k.MUTED, baseline: 'top' });
    k.arrow(38, top + 56, 38, bottom - 50, { color: '#6b7280', width: 2.2 });
    k.text(38, bottom - 4, 'less to\nbuild', { size: 15, weight: 650, anchor: 'middle', color: k.MUTED, baseline: 'bottom' });

    k.note(X, bottom + 22, W, 62,
      'The kinds stack: LangChain’s create_agent runs on LangGraph; Deep Agents is built on LangChain;\nAgentCore and Agent Runtime host an agent built with any framework. Pick one per layer.',
      { tone: 'yellow', size: 15 });
  },
};
