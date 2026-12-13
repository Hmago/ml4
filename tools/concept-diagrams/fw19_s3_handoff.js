// Ch 19 §3.1 — OpenAI Agents SDK: a handoff vs an agent used as a tool. Same two agents, two wirings:
// a handoff (transfer_to_<agent> tool) makes the specialist the active agent for the rest of the chat;
// agent.as_tool() returns the specialist's answer and the calling agent stays in charge.
module.exports = {
  name: 'fw19_s3_handoff',
  title: 'Handoff or agent as a tool?',
  desc: "Two panels with the same agents, IT help and a VPN agent. Left, a handoff: IT help calls a transfer_to_vpn_agent tool, and the VPN agent then talks to the user; use it when the specialist should own the chat. Right, an agent as a tool: IT help calls the VPN agent through as_tool(), gets its answer and replies itself; use it when a manager must combine answers.",
  width: 860,
  height: 440,
  draw(k) {
    k.title('Handoff or agent as a tool?', 'OpenAI Agents SDK. The same two agents, wired two ways.', { size: 22 });

    const panel = (x, head, tone) => {
      k.group(x, 104, 396, 236, { tone, label: head, labelSize: 15 });
      const user = k.box(x + 138, 126, 120, 40, { tone: 'blue', label: 'User', size: 16, r: 20 });
      const it = k.box(x + 18, 230, 132, 52, { tone: 'orange', label: 'IT help', sub: 'agent', size: 16, subSize: 15 });
      const vpn = k.box(x + 246, 230, 132, 52, { tone: 'teal', label: 'VPN agent', sub: 'specialist', size: 16, subSize: 15 });
      return { user, it, vpn };
    };

    // Left: handoff.
    const L = panel(24, 'Handoff: the specialist takes over', 'teal');
    k.arrow(L.user.x + 20, L.user.bottom + 2, L.it.cx, L.it.y - 2, { label: 'question', labelSize: 15, labelDx: -26 });
    k.arrow(L.it.right + 2, L.it.cy, L.vpn.x - 2, L.vpn.cy, { label: 'handoff', labelSize: 15, labelDy: -16 });
    k.arrow(L.vpn.cx, L.vpn.y - 2, L.user.right - 20, L.user.bottom + 2, { color: k.TONES.green.stroke, width: 3, label: 'now talks to the user', labelSize: 15, labelColor: k.TONES.green.text, labelDx: 50, labelDy: -6 });
    k.text(L.it.x, 312, 'The model calls a transfer_to_vpn_agent tool.', { size: 15, color: k.INK });

    // Right: agent as a tool.
    const R = panel(440, 'Agent as a tool: the caller stays in charge', 'orange');
    k.arrow(R.user.x + 12, R.user.bottom + 2, R.it.cx - 14, R.it.y - 2, { label: 'question', labelSize: 15, labelDx: -30 });
    k.arrow(R.it.cx + 18, R.it.y - 2, R.user.x + 44, R.user.bottom + 2, { color: k.TONES.green.stroke, width: 3, label: 'reply', labelSize: 15, labelColor: k.TONES.green.text, labelDx: 26, labelDy: 4 });
    k.arrow(R.it.right + 2, R.it.cy - 12, R.vpn.x - 2, R.vpn.cy - 12, { label: 'tool call', labelSize: 15, labelDy: -16 });
    k.arrow(R.vpn.x - 2, R.vpn.cy + 12, R.it.right + 2, R.it.cy + 12, { label: 'answer', labelSize: 15, labelDy: 16, color: k.TONES.teal.stroke, labelColor: k.TONES.teal.text });
    k.text(R.it.x, 312, 'IT help calls vpn_agent.as_tool() like any tool.', { size: 15, color: k.INK });

    k.note(24, 356, 396, 62, 'Use when the specialist should own\nthe rest of the conversation.', { tone: 'teal', size: 15 });
    k.note(440, 356, 396, 62, 'Use when a manager must combine\nseveral answers.', { tone: 'orange', size: 15 });
  },
};
