// Ch 19 chapter map (flat kit style, 860 wide): the IT-help agent's stack read bottom-up, from the model
// API to a managed platform, with the rails around it — how to choose (§1.2, §6), multi-agent (§7), tools
// over MCP, open models (§8) and tracing/evals (§5). Solid = what the agent uses; dashed = not needed yet.
// Each tag names the section of this chapter that teaches the box.
module.exports = {
  name: 'fw19_map',
  title: 'Chapter 19 map: the IT-help agent\u2019s stack',
  desc: "The chapter on one map: the IT-help agent's stack, read bottom-up; solid boxes are in use, dashed ones are not needed yet, and tags name sections. Model API (§1): the openai SDK calling gpt-6.2-sol. Framework (§2.1): create_agent with middleware, or a vendor SDK (§3), or LlamaIndex, DSPy and Pydantic AI (§4). Runtime (§2.2): LangGraph with a Postgres checkpointer. Harness (§2.3, §3.2) and managed platform (§3.5, §6.1): dashed. Left rail: how to choose (§1.2, §6). Right rail: multi-agent (§7, dashed), tools over MCP (§6.2) and open models (§8, dashed). Bottom band: tracing and evals (§5).",
  width: 860,
  height: 748,
  draw(k) {
    const T = k.TONES;
    k.title('Chapter 19 map: the IT-help agent\u2019s stack',
      'Read it bottom-up. Solid = what the agent uses; dashed = not needed yet. Tags = sections.', { size: 22, subSize: 15 });

    const tag = (b, s, tone) => {
      const w = k.textWidth(s, 15, 700) + 16;
      k.rect(b.x + b.w - w - 10, b.y - 12, w, 24, { fill: T[tone].stroke, r: 12 });
      k.text(b.x + b.w - 10 - w / 2, b.y, s, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    };

    const SX = 172, SW = 440;
    const band = (y, h, tone, kind, l1, l2, tg, dashed) => {
      const t = T[tone];
      const b = k.rect(SX, y, SW, h, { fill: dashed ? '#ffffff' : t.fill, stroke: t.stroke, sw: 2, r: 12, dashed });
      k.text(SX + 16, y + 22, kind, { size: 17, weight: 750, color: t.text });
      k.text(SX + 16, y + 46, l1, { size: 15, weight: 600, color: k.INK });
      if (l2) k.text(SX + 16, y + 67, l2, { size: 15, color: k.MUTED });
      tag(b, tg, tone);
      return b;
    };
    band(104, 76, 'green', 'Managed platform', 'not yet: it runs as its own FastAPI service', null, '§3.5 · §6.1', true);
    band(196, 76, 'violet', 'Harness (ready-made)', 'not needed: the task is narrow', 'Deep Agents, Claude Agent SDK', '§2.3 · §3.2', true);
    band(288, 80, 'teal', 'Runtime', 'LangGraph under create_agent', '+ Postgres checkpointer: a reset waits for hd-ravi', '§2.2', false);
    const fw = band(384, 130, 'orange', 'Framework', 'LangChain create_agent + middleware  (§2.1)', null, '§2 · §3 · §4', false);
    k.tokens(SX + 16, fw.y + 60, [{ label: 'or a vendor SDK  §3', fill: '#ffffff', stroke: T.orange.stroke }], { size: 15, h: 30 });
    k.tokens(SX + 16, fw.y + 94, [{ label: 'or LlamaIndex · DSPy · Pydantic AI  §4', fill: '#ffffff', stroke: T.orange.stroke }], { size: 15, h: 30 });
    const api = band(530, 76, 'blue', 'Model API (raw SDK)', 'the openai SDK calling gpt-6.2-sol', null, '§1', false);

    // Left rail: choose.
    const L = k.rect(20, 104, 136, 502, { fill: T.yellow.fill, stroke: T.yellow.stroke, sw: 2, r: 12 });
    tag(L, '§1.2 · §6', 'yellow');
    k.text(88, 132, 'Choose', { size: 17, weight: 750, anchor: 'middle', color: T.yellow.text });
    k.text(88, 154, 'climb a rung\nonly when\nevals demand it', { size: 15, anchor: 'middle', baseline: 'top', color: k.INK });
    k.arrow(88, 430, 88, 226, { color: T.yellow.stroke, width: 4 });
    k.text(88, 440, 'start: one\nraw SDK call', { size: 15, weight: 600, anchor: 'middle', baseline: 'top', color: T.yellow.text });
    k.line(34, 502, 142, 502, { color: T.yellow.stroke, width: 1.5 });
    k.text(88, 516, 'shortlist,\nlock-in check,\nbake-off', { size: 15, anchor: 'middle', baseline: 'top', color: k.INK });

    // Right rail.
    const RX = 648, RW = 192;
    const multi = k.box(RX, 104, RW, 92, { tone: 'violet', fill: '#ffffff', dashed: true, label: 'Multi-agent', sub: 'not needed:\none agent is enough', size: 17, subSize: 15 });
    tag(multi, '§7', 'violet');
    const tools = k.box(RX, 212, RW, 302, { tone: 'green', label: 'Tools over MCP', sub: 'search_articles\nget_service_status\ncheck_ticket_status\nstart_password_reset', size: 17, subSize: 15, subMono: true, subColor: k.INK });
    tag(tools, '§6.2', 'green');
    const hf = k.box(RX, 530, RW, 76, { tone: 'blue', fill: '#ffffff', dashed: true, label: 'Open models', sub: 'Hugging Face', size: 17, subSize: 15 });
    tag(hf, '§8', 'blue');
    k.arrow(SX + SW + 2, fw.y + 30, RX - 2, fw.y + 30, { color: T.green.stroke });
    k.arrow(RX - 2, fw.y + 52, SX + SW + 2, fw.y + 52, { color: T.green.stroke });

    // Around every layer.
    const tr = k.box(20, 634, 820, 58, { tone: 'teal', label: 'Around every layer: tracing and evals',
      sub: 'LangSmith traces every model and tool call; the 150-case golden set gates CI', size: 16, subSize: 15, subColor: k.INK });
    tag(tr, '§5', 'teal');
    k.arrow(api.cx, api.bottom + 2, api.cx, tr.y - 2, { color: T.teal.stroke, dashed: true });

    k.text(20, 724, 'Ch 19 names the tools and the shape of each API. Build the agent step by step:', { size: 15, color: k.MUTED });
    const lab = 'Build it → Ch 19b', cw = k.textWidth(lab, 15, 600) + 24;
    k.chip(840 - cw, 709, lab, { tone: 'green', size: 15, h: 30, w: cw });
  },
};
