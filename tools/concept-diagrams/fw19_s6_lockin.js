// Ch 19 §6.2 — avoid lock-in: only the agent loop belongs to the framework. State and memory in your own
// database, tools on MCP, traces on OpenTelemetry and agent links on A2A stay on your side, so leaving a
// framework or vendor means rewriting only the loop. Example: the 2026 retirements of OpenAI's Assistants
// API and Agent Builder.
module.exports = {
  name: 'fw19_s6_lockin',
  title: 'Avoid lock-in: only the loop belongs to the framework',
  desc: "In the middle, the agent loop: the only part that belongs to the framework, and the only part you rewrite when you leave. Around it, four parts on your side: state and memory in your database, tools on MCP, traces on OpenTelemetry and agent links on A2A. Note: after OpenAI's 2026 retirements, teams with state inside the vendor had to rebuild it.",
  width: 860,
  height: 486,
  draw(k) {
    k.title('Avoid lock-in: only the loop belongs to the framework',
      'Keep the four costly parts on your side, on open standards or in your own systems.', { size: 22 });

    const loop = k.box(300, 206, 260, 104, { tone: 'orange', label: 'Agent loop', sub: 'the framework:\nthe only part you rewrite', size: 19, subSize: 15, subColor: k.INK });
    const sat = [
      { x: 24, y: 100, l: 'State and memory', s: 'a database you control,\nsuch as Postgres', tone: 'teal' },
      { x: 586, y: 100, l: 'Tools', s: 'an MCP server that\nany framework can call', tone: 'green' },
      { x: 24, y: 318, l: 'Traces', s: 'OpenTelemetry spans that\nany platform can read', tone: 'violet' },
      { x: 586, y: 318, l: 'Agent links', s: 'A2A, an open\nagent-to-agent protocol', tone: 'blue' },
    ];
    sat.forEach(s => {
      const b = k.box(s.x, s.y, 250, 92, { tone: s.tone, label: s.l, sub: s.s, size: 17, subSize: 15, subColor: k.INK });
      const lx = b.x < 300 ? loop.x : loop.right;
      const ly = b.y < 206 ? loop.y + 18 : loop.bottom - 18;
      const bx = b.x < 300 ? b.right : b.x;
      k.line(bx + (b.x < 300 ? 2 : -2), b.cy, lx + (b.x < 300 ? -2 : 2), ly, { color: k.TONES[s.tone].stroke, width: 2.2, dashed: true });
    });
    k.text(430, 340, 'plugs in through open interfaces', { size: 15, anchor: 'middle', italic: true, color: k.MUTED });

    k.note(24, 428, 812, 44, 'When OpenAI retired its Assistants API and Agent Builder in 2026, teams with state inside rebuilt it.', { tone: 'red', size: 15 });
  },
};
