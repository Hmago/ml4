// Ch 18 §7.3 — A2A delegation. The IT-help agent (A2A client) hands a laptop order to a
// vendor's opaque agent: fetch the Agent Card, send a message that becomes a task, answer
// an input-required question on the same task, get push notifications, collect an
// artifact. Each side reaches its own tools over MCP. Bottom: the task's states.
module.exports = {
  name: 'ag18_s7_a2a',
  title: 'A2A: hand a task to another team\u2019s agent',
  desc: "Left: the IT-help agent, the A2A client, with its own MCP tool for warranty checks. Right: the vendor’s opaque agent, whose MCP servers IT-help never sees. Between them, A2A steps: 1, fetch the Agent Card and check its signature; 2, send a message that becomes a task; 3, the vendor asks “UK or US keyboard?” and IT-help answers on the same task; 4, push notifications on each change; 5, an artifact with the order id and tracking. Bottom: task states from submitted through working and input-required to completed.",
  width: 860,
  height: 600,
  draw(k) {
    const T = k.TONES;
    k.title('A2A: hand a task to another team\u2019s agent',
      '“My laptop died.” IT-help delegates the order to a vendor’s agent it cannot see inside.', { size: 22, subSize: 15 });

    const L = { x: 24, w: 190 }, R = { x: 646, w: 190 };
    const ita = k.box(L.x, 108, L.w, 92, { tone: 'blue', label: 'IT-help agent', sub: 'the A2A client', size: 17, subSize: 15 });
    const ven = k.box(R.x, 108, R.w, 92, { tone: 'violet', label: 'Vendor’s agent', sub: 'opaque: its own model,\nprompts and tools', size: 17, subSize: 15 });
    const itt = k.box(L.x, 306, L.w, 64, { tone: 'teal', label: 'Warranty check', sub: 'its own MCP tool', size: 16, subSize: 15 });
    const vt = k.box(R.x, 306, R.w, 64, { tone: 'gray', label: 'Stock · shipping', sub: 'unseen by IT-help', size: 16, subSize: 15, dashed: true });
    k.arrow(ita.cx, ita.bottom + 2, itt.cx, itt.y - 2, { color: T.teal.stroke, label: 'MCP', labelSize: 15 });
    k.arrow(ven.cx, ven.bottom + 2, vt.cx, vt.y - 2, { color: T.gray.stroke, label: 'MCP', labelSize: 15 });

    // A2A messages
    const x1 = L.x + L.w + 8, x2 = R.x - 8;
    const msgs = [
      { y: 132, dir: 1, t: '① fetch the Agent Card, check its signature' },
      { y: 178, dir: 1, t: '② message: model, employee, address → a task' },
      { y: 224, dir: -1, t: '③ input-required: “UK or US keyboard?”' },
      { y: 270, dir: 1, t: 'answer on the same task' },
      { y: 316, dir: -1, t: '④ push notification on each change' },
      { y: 362, dir: -1, t: '⑤ artifact: order id, tracking, delivery date' },
    ];
    msgs.forEach(m => {
      const color = m.dir > 0 ? T.blue.stroke : T.violet.stroke;
      k.text((x1 + x2) / 2, m.y - 13, m.t, { size: 15, anchor: 'middle', weight: 600 });
      if (m.dir > 0) k.arrow(x1, m.y + 4, x2, m.y + 4, { color, width: 2.2 });
      else k.arrow(x2, m.y + 4, x1, m.y + 4, { color, width: 2.2 });
    });

    // Task states
    k.text(24, 418, 'Task states', { size: 16, weight: 750 });
    const states = [
      { l: 'submitted', tone: 'gray' }, { l: 'working', tone: 'blue' }, { l: 'input-required', tone: 'yellow' },
      { l: 'working', tone: 'blue' }, { l: 'completed', tone: 'green' },
    ];
    let sx = 24;
    states.forEach((s, i) => {
      const g = k.chip(sx, 434, s.l, { tone: s.tone, size: 15, h: 34 });
      if (i < states.length - 1) k.arrow(g.right + 3, 451, g.right + 27, 451, { width: 2 });
      sx = g.right + 30;
    });
    k.text(24, 494, 'Other endings: failed · canceled · rejected.  A task can also pause at auth-required.', { size: 15, color: k.MUTED });

    k.note(24, 518, 812, 60,
      'MCP is vertical: an agent and the tools it can see. A2A is horizontal: agent to agent,\nthrough a task that can run for days. They stack.',
      { tone: 'yellow', size: 15 });
  },
};
