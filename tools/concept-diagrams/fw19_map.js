// Ch 19 front — chapter map. The IT-help agent's stack, bottom-up from the model API to a managed
// platform, with tools over MCP, multi-agent and tracing/evals around it; a badge on every box names
// the Ch 19 section that covers it. Solid = what the IT-help agent uses; dashed = not needed yet.
// (§1.1's fw19_s1_landscape shows the five kinds with examples; this map shows one real stack.)
const L = { x: 20, w: 150 };     // left rail: how to choose
const S = { x: 186, w: 540 };    // the stack
const R = { x: 762, w: 218 };    // right rail: around the stack

module.exports = {
  name: 'fw19_map',
  title: 'Chapter 19 map: the IT-help agent’s stack, and the section that covers each layer',
  desc: 'Chapter 19 map: the IT-help agent\'s stack, read from the bottom up. A badge on each box names the section that covers it; solid boxes are what the agent uses, dashed boxes are not needed yet. Left rail, Choose (§1): start with one raw SDK call and climb a rung only when evals or a hard need demand it. Model API (§1, §6): the openai SDK calling gpt-6.2-sol, or gpt-6-luna in the lab; open-weight models and fine-tuning come from Hugging Face. Framework (§2 to §4): LangChain create_agent with middleware (§2.1), or LlamaIndex, DSPy and Pydantic AI (§3), the OpenAI Agents SDK (§4.1), Google ADK (§4.3), Microsoft Agent Framework (§4.4) and TypeScript frameworks (§4.6). Runtime (§2.2): LangGraph under create_agent with a Postgres checkpointer, so a password reset pauses for hd-ravi and resumes on the same thread. Harness, dashed (§2.3, §4.2): not needed for a narrow task; Deep Agents and the Claude Agent SDK suit long, open-ended work. Managed platform, dashed (§4.3, §4.4, §8.1): not yet, as the agent runs as its own FastAPI service; options include Google Agent Runtime, Foundry Agent Service and Bedrock AgentCore. Right rail: multi-agent, dashed (§5), not needed; tools over MCP (§4.5): search_articles, get_service_status, check_ticket_status and start_password_reset; the decision guide (§8.1): pick by job, check lock-in, run a bake-off. Bottom band, around every layer (§7): LangSmith traces every model and tool call with OpenTelemetry, and the 150-case golden set gates CI with pass^3. Footer: build it in Ch 19b.',
  width: 1000,
  height: 764,
  draw(k) {
    k.title('Chapter 19 map: the IT-help agent’s stack',
      'Read it bottom-up. Solid = what the agent uses; dashed = not needed yet. Each badge names the section.', { size: 22, subSize: 15 });

    const badge = (b, s, tone) => {
      const size = 13, h = 22, w = k.textWidth(s, size, 700) + 14;
      k.box(b.x + b.w - w - 10, b.y - h / 2, w, h, { tone, fill: '#ffffff', label: s, size, r: 11, weight: 700 });
    };

    // ── the stack, top (least to build) to bottom (most control) ──
    const band = (y, h, tone, kind, tag, line1, line2, o = {}) => {
      const t = k.TONES[tone];
      const b = k.rect(S.x, y, S.w, h, { fill: o.dashed ? '#ffffff' : t.fill, stroke: t.stroke, sw: 2, r: 12, dashed: o.dashed });
      k.text(S.x + 16, y + 22, kind, { size: 17, weight: 750, color: t.text });
      k.text(S.x + 16, y + 47, line1, { size: 15, weight: 600, color: k.INK });
      if (line2) k.text(S.x + 16, y + 68, line2, { size: 14, color: k.MUTED });
      badge(b, tag, tone);
      return b;
    };
    const plat = band(100, 80, 'green', 'Managed platform', '§4.3 · §4.4 · §8.1',
      'IT-help: not yet; it runs as its own FastAPI service',
      'Options: Google Agent Runtime, Foundry Agent Service, Bedrock AgentCore', { dashed: true });
    const harn = band(194, 80, 'violet', 'Harness (ready-made)', '§2.3 · §4.2',
      'IT-help: not needed, because the task is narrow',
      'For long, open-ended work: Deep Agents, the Claude Agent SDK', { dashed: true });
    const run = band(288, 80, 'teal', 'Runtime', '§2.2',
      'IT-help: LangGraph under create_agent, with a Postgres checkpointer',
      'A password reset pauses for hd-ravi, then resumes on the same thread');
    const fw = band(382, 136, 'orange', 'Framework', '§2 · §3 · §4',
      'IT-help: LangChain create_agent with middleware (§2.1)', null);
    const chipRow = (y, list) => {
      let x = S.x + 40;
      list.forEach(s => { const g = k.chip(x, y, s, { tone: 'white', size: 13, h: 26, r: 13, color: k.TONES.orange.text, stroke: k.TONES.orange.stroke }); x += g.w + 8; });
    };
    k.text(S.x + 16, fw.y + 75, 'or', { size: 14, color: k.MUTED, italic: true });
    chipRow(fw.y + 62, ['LlamaIndex · DSPy · Pydantic AI  §3', 'OpenAI Agents SDK  §4.1']);
    chipRow(fw.y + 96, ['Google ADK  §4.3', 'MS Agent Framework  §4.4', 'TypeScript  §4.6']);
    const api = band(532, 80, 'blue', 'Model API (raw SDK)', '§1 · §6',
      'IT-help: the openai SDK calling gpt-6.2-sol (gpt-6-luna in the lab)',
      'Open-weight models and fine-tuning: Hugging Face');

    // ── left rail: how to choose ──
    const left = k.rect(L.x, 100, L.w, 512, { fill: k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 2, r: 12 });
    badge(left, '§1', 'blue');
    k.text(L.x + L.w / 2, 124, 'Choose', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.blue.text });
    k.text(L.x + L.w / 2, 150, 'Climb a rung only\nwhen evals or a\nhard need demand it', { size: 14, anchor: 'middle', baseline: 'top', color: k.INK });
    k.arrow(L.x + L.w / 2, 548, L.x + L.w / 2, 222, { color: k.TONES.blue.stroke, width: 4 });
    k.text(L.x + L.w / 2, 560, 'Start here:\none raw SDK call', { size: 14, weight: 600, anchor: 'middle', baseline: 'top', color: k.TONES.blue.text });

    // ── right rail: around the stack ──
    const multi = k.box(R.x, 100, R.w, 174, { tone: 'violet', fill: '#ffffff', dashed: true, label: 'Multi-agent', sub: 'IT-help: not needed;\none agent is enough.\nCrewAI crews and\nsupervisor graphs', size: 17, subSize: 14 });
    badge(multi, '§5', 'violet');
    const tools = k.box(R.x, 288, R.w, 230, { tone: 'green', label: 'Tools over MCP', sub: 'search_articles\nget_service_status\ncheck_ticket_status\nstart_password_reset', size: 17, subSize: 14, subMono: true });
    badge(tools, '§4.5', 'green');
    k.text(tools.cx, tools.bottom - 22, '← tool calls from the loop', { size: 13, anchor: 'middle', italic: true, color: k.MUTED });
    const guide = k.box(R.x, 532, R.w, 80, { tone: 'yellow', label: 'Decision guide', sub: 'pick by job · lock-in\ncheck · bake-off', size: 17, subSize: 14 });
    badge(guide, '§8.1', 'yellow');

    const my = fw.y + 30;
    k.arrow(S.x + S.w, my - 8, R.x, my - 8, { color: k.TONES.green.stroke });
    k.arrow(R.x, my + 10, S.x + S.w, my + 10, { color: k.TONES.green.stroke });

    // ── around every layer: tracing and evals ──
    const tr = k.box(L.x, 638, R.x + R.w - L.x, 60, { tone: 'teal', label: 'Around every layer: tracing and evals',
      sub: 'LangSmith traces every model and tool call (OpenTelemetry); the 150-case golden set gates CI with pass^3', size: 16, subSize: 14 });
    badge(tr, '§7', 'teal');
    k.arrow(api.cx, api.bottom, api.cx, tr.y, { color: k.TONES.teal.stroke, dashed: true });

    // ── footer ──
    k.text(L.x, 734, 'Ch 19 names the tools and the shape of each API. Build the agent step by step:', { size: 15, color: k.MUTED });
    const lab = 'Build it → Ch 19b', cw = k.textWidth(lab, 15, 600) + 24;
    k.chip(R.x + R.w - cw, 719, lab, { tone: 'green', size: 15, h: 30, w: cw });
  },
};
