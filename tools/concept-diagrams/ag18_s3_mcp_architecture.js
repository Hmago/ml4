// Ch 18 §3.1 — how MCP is built. Top: connectors without MCP (N × M) and with it (N + M).
// Bottom: inside one host, one MCP client per server; a server offers tools (the model
// calls them), resources (the app attaches them) and prompts (the user picks them).
module.exports = {
  name: 'ag18_s3_mcp_architecture',
  title: 'MCP: wrap each system once, use it from any app',
  desc: "Top left, without MCP: three AI apps each need a connector to each of three systems, so 9 connectors. Top right, with MCP: one client per app and one server per system, so 6 pieces on one protocol. Bottom: the IT-help app is the host, and the security checkpoint. It holds the model, which sees tools as plain functions, and one MCP client per server. The ticket-system server offers tools the model calls, resources the app attaches and prompts the user picks. A second client talks to a third-party weather server.",
  width: 860,
  height: 650,
  draw(k) {
    const T = k.TONES;
    k.title('MCP: wrap each system once, use it from any app',
      'Top: connectors without and with MCP. Bottom: what one host and one server hold.', { size: 22, subSize: 15 });

    const apps = ['VS Code', 'Claude', 'IT-help app'];
    const sys = ['Ticket system', 'GitHub', 'Slack'];
    const ys = [128, 174, 220], bh = 36;

    // Without MCP
    k.group(24, 100, 400, 172, { tone: 'red', label: 'Without MCP: 3 × 3 = 9 connectors', labelSize: 15 });
    ys.forEach(y => ys.forEach(y2 => k.line(160, y + bh / 2, 288, y2 + bh / 2, { color: T.red.stroke, width: 1.6, opacity: 0.7 })));
    apps.forEach((a, i) => k.box(40, ys[i], 120, bh, { tone: 'gray', label: a, size: 15, fill: '#ffffff' }));
    sys.forEach((s, i) => k.box(288, ys[i], 120, bh, { tone: 'gray', label: s, size: 15, fill: '#ffffff' }));

    // With MCP
    k.group(436, 100, 400, 172, { tone: 'green', label: 'With MCP: 3 + 3 = 6 pieces', labelSize: 15 });
    const bar = k.box(613, 122, 46, 140, { tone: 'violet', label: 'MCP', size: 15 });
    apps.forEach((a, i) => {
      k.box(452, ys[i], 120, bh, { tone: 'gray', label: a, size: 15, fill: '#ffffff' });
      k.line(572, ys[i] + bh / 2, bar.x, ys[i] + bh / 2, { color: T.green.stroke, width: 2 });
    });
    sys.forEach((s, i) => {
      k.box(700, ys[i], 120, bh, { tone: 'gray', label: s, size: 15, fill: '#ffffff' });
      k.line(bar.right, ys[i] + bh / 2, 700, ys[i] + bh / 2, { color: T.green.stroke, width: 2 });
    });

    // Inside one host
    k.group(24, 304, 380, 252, { tone: 'orange', label: 'IT-help app = the host', labelSize: 15 });
    k.box(44, 330, 340, 66, { tone: 'orange', label: 'Model', sub: 'sees the tools as plain functions', size: 17, subSize: 15 });
    k.text(44, 434, 'The security checkpoint: consent prompts,\npermission checks and approvals.', { size: 15, color: k.INK });
    const cW = k.box(44, 472, 160, 62, { tone: 'violet', label: 'MCP client', sub: 'for weather', size: 16, subSize: 15 });
    const cT = k.box(224, 472, 160, 62, { tone: 'violet', label: 'MCP client', sub: 'for tickets', size: 16, subSize: 15 });

    // Ticket-system server
    k.group(440, 304, 396, 236, { tone: 'blue', label: 'Ticket-system MCP server', labelSize: 15 });
    const prim = [
      { head: 'Tools · the model calls them', ex: 'check_ticket_status', tone: 'orange' },
      { head: 'Resources · the app attaches them', ex: 'kb://articles/KB-0809', tone: 'teal' },
      { head: 'Prompts · the user picks them', ex: 'vpn_troubleshoot', tone: 'blue' },
    ];
    prim.forEach((p, i) => {
      const y = 326 + i * 70;
      k.rect(456, y, 364, 60, { fill: T[p.tone].fill, stroke: T[p.tone].stroke, sw: 1.5, r: 10 });
      k.text(470, y + 19, p.head, { size: 15, weight: 700, color: T[p.tone].text });
      k.text(470, y + 42, p.ex, { size: 15, mono: true });
    });
    const ws = k.box(440, 566, 396, 54, { tone: 'gray', label: 'Weather MCP server (third-party)', size: 15, dashed: true });

    k.arrow(cT.right + 2, 503, 438, 503, { color: T.violet.stroke, width: 2.2, label: 'MCP', labelSize: 15, labelDy: -16 });
    k.arrow(cW.cx, cW.bottom + 2, ws.x - 2, ws.cy, { color: T.violet.stroke, width: 2.2, bend: -24, label: 'MCP', labelSize: 15 });
  },
};
