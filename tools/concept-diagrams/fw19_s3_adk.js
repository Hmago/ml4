// Ch 19 §3.3 — Google ADK: two ways to combine agents. Left, a coordinator LlmAgent with sub_agents
// (one delegation tool each; chat mode keeps the user until it transfers back, task and single_turn
// return by themselves). Right, workflow agents that fix the order in code: Sequential, Parallel, Loop.
// Bottom: the session state both share (key prefixes) and Memory Bank across sessions.
module.exports = {
  name: 'fw19_s3_adk',
  title: 'Google ADK: two ways to combine agents',
  desc: "Left, a coordinator: the it_help LlmAgent delegates to a VPN agent and a laptop agent; a chat sub-agent keeps the user until it transfers back, while task and single_turn ones return by themselves. Right, workflow agents, where code fixes the order: Sequential, Parallel and Loop. Bottom, shared by both: session.state with key prefixes (none, user:, app:, temp:) and Memory Bank across sessions. Footer: adk deploy agent_engine deploys to Agent Runtime.",
  width: 860,
  height: 556,
  draw(k) {
    k.title('Google ADK: two ways to combine agents',
      'A coordinator lets the model delegate. A workflow agent fixes the order in code.', { size: 22 });

    // Left: coordinator.
    k.group(24, 108, 396, 266, { tone: 'orange', label: 'Coordinator: the model delegates', labelSize: 15 });
    const root = k.box(122, 128, 200, 52, { tone: 'orange', label: 'it_help', sub: 'LlmAgent + sub_agents', size: 16, subSize: 15, mono: true });
    const a = k.box(44, 226, 160, 46, { tone: 'white', stroke: k.TONES.orange.stroke, label: 'VPN agent', size: 16 });
    const b = k.box(240, 226, 160, 46, { tone: 'white', stroke: k.TONES.orange.stroke, label: 'Laptop agent', size: 16 });
    k.arrow(root.cx - 30, root.bottom + 2, a.cx, a.y - 2, { width: 2, label: 'delegate', labelSize: 15, labelDx: -18 });
    k.arrow(root.cx + 30, root.bottom + 2, b.cx, b.y - 2, { width: 2 });
    k.text(44, 300, 'chat (default): keeps the user,', { size: 15, color: k.INK });
    k.text(44, 322, 'then transfers back', { size: 15, color: k.INK });
    k.text(44, 350, 'task, single_turn: return by themselves', { size: 15, color: k.INK });

    // Right: workflow agents.
    k.group(440, 108, 396, 266, { tone: 'blue', label: 'Workflow agents: code fixes the order', labelSize: 15 });
    const row = (y, name) => k.text(458, y, name, { size: 15, weight: 700, mono: true, color: k.TONES.blue.text });
    const node = (x, y, s) => k.box(x, y, 40, 34, { tone: 'blue', label: s, size: 15 });
    // Sequential
    row(146, 'SequentialAgent');
    let n1 = node(640, 129, 'A'), n2 = node(712, 129, 'B'), n3 = node(784, 129, 'C');
    k.arrow(n1.right + 1, 146, n2.x - 1, 146, { width: 2 });
    k.arrow(n2.right + 1, 146, n3.x - 1, 146, { width: 2 });
    // Parallel
    row(236, 'ParallelAgent');
    k.circle(640, 236, 7, { fill: k.TONES.blue.stroke, stroke: k.TONES.blue.stroke });
    const p = [node(742, 176, 'A'), node(742, 219, 'B'), node(742, 262, 'C')];
    p.forEach(n => k.arrow(650, 236, n.x - 2, n.cy, { width: 1.8 }));
    // Loop
    row(326, 'LoopAgent');
    const l1 = node(680, 309, 'A'), l2 = node(780, 309, 'B');
    k.arrow(l1.right + 2, 326, l2.x - 2, 326, { width: 2 });
    k.arrow(l2.cx, l2.bottom + 2, l1.cx, l1.bottom + 2, { width: 1.8, bend: 16, color: k.TONES.blue.stroke });

    // Bottom: shared session state.
    k.group(24, 400, 812, 104, { tone: 'teal', label: 'Shared by both: the session', labelSize: 15 });
    k.text(44, 430, 'session.state key prefixes:', { size: 15, weight: 700, color: k.TONES.teal.text });
    k.tokens(258, 414, [
      { label: 'key · this session', tone: 'teal' },
      { label: 'user: · one user', tone: 'teal' },
      { label: 'app: · everyone', tone: 'teal' },
    ], { size: 15, h: 32, gap: 10 });
    k.tokens(44, 458, [
      { label: 'temp: · this turn', tone: 'teal' },
      { label: 'Memory Bank · facts across sessions', tone: 'violet' },
    ], { size: 15, h: 32, gap: 10 });

    k.text(430, 532, 'Deploy: adk deploy agent_engine → Agent Runtime, Google\u2019s managed host', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
