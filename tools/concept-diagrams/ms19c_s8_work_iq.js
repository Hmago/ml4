// Ch 19c §8.3 The Work IQ API: chat, context, tools (a remote MCP server with 10 generic tools that act
// on a resource path) and workspaces, all permission-aware and billed by usage.
module.exports = {
  name: 'ms19c_s8_work_iq',
  title: 'The Work IQ API: Microsoft 365 data for any agent',
  desc: "Your agent calls the Work IQ API: chat through A2A or REST, grounded context, tools through a remote MCP server with 10 tools, and workspaces for long runs. Tools pair a verb such as fetch or update with a resource path such as mail or files. Every call runs as the user and is billed by usage.",
  width: 840,
  height: 474,
  draw(k) {
    const T = k.TONES;
    k.title('The Work IQ API: Microsoft 365 data for any agent', null, { size: 22 });

    const agent = k.box(16, 150, 200, 120, { tone: 'violet', label: 'Your agent', sub: 'Foundry, LangGraph,\nor anything else', size: 17, subSize: 15 });
    k.group(256, 84, 568, 294, { tone: 'teal', label: 'WORK IQ API', labelSize: 14 });
    const W = 262, H = 74;
    k.box(274, 104, W, H, { tone: 'teal', label: 'Chat', sub: 'Copilot-quality answers\nvia A2A or REST', size: 16, subSize: 15 });
    k.box(548, 104, W, H, { tone: 'teal', label: 'Context', sub: 'grounded, agent-ready inputs', size: 16, subSize: 15 });
    k.box(274, 192, W, H, { tone: 'teal', label: 'Tools', sub: 'remote MCP server · 10 tools', size: 16, subSize: 15 });
    k.box(548, 192, W, H, { tone: 'teal', label: 'Workspaces', sub: 'storage for long runs', size: 16, subSize: 15 });
    k.arrow(agent.right + 2, 210, 254, 210, { width: 2.4 });

    k.text(274, 304, 'verbs', { size: 15, weight: 650, color: k.MUTED });
    let x = 392;
    ['fetch', 'create', 'update', '…'].forEach(s => { const g = k.chip(x, 288, s, { tone: 'orange', size: 15, h: 32, padX: 10 }); x = g.right + 8; });
    k.text(274, 348, 'resource path', { size: 15, weight: 650, color: k.MUTED });
    x = 392;
    ['mail', 'calendar', 'files', 'people', 'chats', 'sites'].forEach(s => { const g = k.chip(x, 332, s, { tone: 'white', size: 15, h: 32, padX: 9 }); x = g.right + 6; });

    k.box(16, 398, 808, 56, { tone: 'yellow', label: 'Every call runs as the signed-in user', sub: 'billed by usage, separately from Copilot licences', size: 16, subSize: 15, subColor: k.INK });
  },
};
