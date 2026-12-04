// Ch 19 §4.4 Who runs the agent loop? Five vendors, two layers (December 2026).
// Bottom row: the open-source library that runs the loop in your own process.
// Top row: the vendor-hosted service. Google, Microsoft and AWS deploy their
// library to their runtime; OpenAI's Agents API and Anthropic's Managed Agents
// are separate hosted harnesses, not deploy targets for the SDK.
module.exports = {
  name: 'fw19_s4_who_runs_loop',
  title: 'Who runs the agent loop? Five vendors, two layers (December 2026)',
  desc: 'Five columns, one per vendor: OpenAI, Anthropic, Google, Microsoft and AWS. Bottom row, a library in your process that you host: the OpenAI Agents SDK (a framework with agents and handoffs), the Claude Agent SDK (a harness with built-in file and shell tools and subagents), Google ADK 2.x (a framework with graph workflows), Microsoft Agent Framework 1.x (a framework with workflows) and Strands Agents (AWS\'s open-source agent loop). Top row, the vendor hosts it: OpenAI\'s Agents API (a hosted Codex harness, in beta), Anthropic\'s Managed Agents (a hosted Claude harness, in beta), Google\'s Agent Runtime (sessions and Memory Bank), Microsoft Foundry Agent Service (hosted agents) and AWS Bedrock AgentCore (Runtime, Memory, Gateway and Harness). For Google, Microsoft and AWS an arrow labelled deploy goes from the library up to the hosted service; for OpenAI and Anthropic the hosted service is a separate API. A bottom band lists the common plumbing, under different names: MCP tools, sessions, tracing, human approval and guardrail hooks. A footer says AgentCore Runtime also hosts other frameworks such as LangGraph, ADK and the OpenAI Agents SDK, and that OpenAI\'s Agent Builder shut on 30 November 2026.',
  width: 840,
  height: 640,
  draw(k) {
    k.title('Who runs the agent loop? (December 2026)',
      'Bottom: a library you host. Top: the vendor hosts the loop or the runtime.', { size: 22 });

    const X0 = 20, W = 150, GAP = 12.5;
    const colX = i => X0 + i * (W + GAP);
    const vendors = ['OpenAI', 'Anthropic', 'Google', 'Microsoft', 'AWS'];
    vendors.forEach((v, i) => k.chip(colX(i) + W / 2, 98, v, { tone: 'gray', size: 17, anchor: 'middle' }));

    // Row 1: the vendor hosts it.
    const YT = 178, H = 104, SUB = 15;
    k.group(10, 156, 820, 140, { label: 'THE VENDOR HOSTS IT', tone: 'green' });
    const hosted = [
      { label: 'Agents API', sub: 'Codex harness,\nhosted · beta' },
      { label: 'Managed Agents', sub: 'Claude harness,\nhosted · beta', size: 16 },
      { label: 'Agent Runtime', sub: 'sessions,\nMemory Bank', size: 16 },
      { label: 'Foundry', sub: 'Agent Service:\nhosted agents' },
      { label: 'AgentCore', sub: 'Runtime, Memory,\nGateway, Harness' },
    ];
    const top = hosted.map((b, i) => k.box(colX(i), YT, W, H, { tone: 'green', label: b.label, sub: b.sub, subSize: SUB, size: b.size || 17 }));

    // Row 2: a library in your process.
    const YB = 378;
    k.group(10, 356, 820, 140, { label: 'A LIBRARY IN YOUR PROCESS · you host it', tone: 'blue' });
    const libs = [
      { label: 'Agents SDK', sub: 'framework:\nagents, handoffs' },
      { label: 'Claude Agent SDK', sub: 'harness: files,\nshell, subagents', size: 15 },
      { label: 'ADK 2.x', sub: 'framework +\ngraph workflows' },
      { label: 'Agent Framework', sub: 'framework +\nworkflows', size: 15 },
      { label: 'Strands Agents', sub: 'AWS\u2019s open-source\nagent loop', size: 16 },
    ];
    const bottom = libs.map((b, i) => k.box(colX(i), YB, W, H, { tone: 'blue', label: b.label, sub: b.sub, subSize: SUB, size: b.size || 17 }));

    // Between the rows: deploy arrows for Google, Microsoft, AWS; separate APIs for OpenAI, Anthropic.
    [2, 3, 4].forEach(i => k.arrow(bottom[i].cx, bottom[i].y - 4, top[i].cx, top[i].bottom + 4,
      { color: k.TONES.green.stroke, width: 2.4, label: 'deploy', labelSize: 15 }));
    [0, 1].forEach(i => k.text(bottom[i].cx, (top[i].bottom + bottom[i].y) / 2, 'separate API',
      { size: 15, anchor: 'middle', color: k.MUTED, weight: 600, italic: true }));

    // Shared plumbing.
    k.group(10, 528, 820, 62, { label: 'COMMON PLUMBING (the names differ)', tone: 'orange' });
    k.tokens(32, 540, [
      { label: 'MCP tools', tone: 'orange' },
      { label: 'sessions', tone: 'teal' },
      { label: 'tracing', tone: 'teal' },
      { label: 'human approval', tone: 'yellow' },
      { label: 'guardrail hooks', tone: 'red' },
    ], { size: 16, h: 38, gap: 14 });

    k.text(420, 614, 'AgentCore Runtime also hosts LangGraph, ADK or the OpenAI Agents SDK · Agent Builder shut 30 Nov 2026',
      { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
