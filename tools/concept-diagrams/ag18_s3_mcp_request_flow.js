// Ch 18 §3.2 — one MCP tool call end to end (spec revision 2026-07-28), for the
// IT-help assistant: the host lists the server's tools over MCP, hands them to the
// model as ordinary function-calling tools, checks the model's call, sends
// tools/call over MCP, and returns the result to the model. Two contracts stack:
// function calling (model ↔ host) and MCP (host ↔ server).
module.exports = {
  name: 'ag18_s3_mcp_request_flow',
  title: 'One MCP tool call: function calling on the left, MCP on the right',
  desc: "A sequence diagram across the model, the IT-help host and the ticket-system MCP server. The host lists the server’s tools over MCP and gives them to the model as functions. The model calls check_ticket_status as c1. The host checks the schema, that the user owns the ticket, and whether a write needs approval. It sends tools/call with id 7; the server returns “In progress, Network team” with isError false. The host returns the result under c1, and the model answers. Note: the model never speaks MCP, and any server replica can answer.",
  width: 860,
  height: 860,
  draw(k) {
    k.title('One MCP tool call, end to end',
      'IT-help: “Is INC-48213 fixed yet?” Two contracts stack: function calling and MCP.', { size: 22 });

    const M = 140, H = 430, S = 720;
    const FC = k.TONES.orange.stroke, MCP = k.TONES.blue.stroke;

    k.box(M - 115, 92, 230, 58, { tone: 'orange', label: 'Model', sub: 'picks tools, writes the answer', size: 17, subSize: 15 });
    k.box(H - 125, 92, 250, 58, { tone: 'gray', label: 'IT-help app (host)', sub: 'MCP client inside', size: 17, subSize: 15 });
    k.box(S - 125, 92, 250, 58, { tone: 'blue', label: 'Ticket-system server', sub: 'MCP server', size: 17, subSize: 15 });

    const LIFE_END = 712;
    [M, H, S].forEach(x => k.line(x, 152, x, LIFE_END, { color: '#d1d5db', width: 1.5, dashed: true }));

    // A message: arrow at y, a bold first line and a smaller second line above it.
    const msg = (x1, x2, y, l1, l2, color, mono2 = false) => {
      const cx = (x1 + x2) / 2;
      k.text(cx, y - 36, l1, { size: 15, weight: 700, anchor: 'middle', color: k.INK });
      if (l2) k.text(cx, y - 17, l2, { size: 15, anchor: 'middle', color: k.MUTED, mono: mono2 });
      const dir = x2 > x1 ? 1 : -1;
      k.arrow(x1 + dir * 3, y, x2 - dir * 3, y, { color, width: 2.4 });
    };

    msg(H, S, 214, '① tools/list', '+ protocol version, capabilities', MCP);
    msg(S, H, 278, '② tool definitions', 'may be cached for 5 minutes', MCP);
    msg(H, M, 342, '③ the model’s tools list', 'function-calling format', FC);
    msg(M, H, 406, '④ tool call c1', 'check_ticket_status(INC-48213)', FC, true);

    k.box(H - 185, 420, 370, 54, { tone: 'yellow', label: '⑤ host checks the call', sub: 'schema · user owns ticket · approve writes', size: 15, subSize: 15 });

    msg(H, S, 538, '⑥ tools/call, id 7', 'same tool + arguments + version', MCP);
    msg(S, H, 602, '⑦ result, id 7, isError: false', '“In progress · Network team”', MCP);
    msg(H, M, 666, '⑧ result for c1', 'same call id as step ④', FC);

    k.box(M - 125, 684, 250, 58, { tone: 'green', label: '“INC-48213 is in progress', sub: 'with the Network team.”', size: 15, subSize: 15, weight: 600, subColor: k.TONES.green.text });

    k.legend(32, 772, [
      { tone: 'orange', label: 'function calling: model ↔ host' },
      { tone: 'blue', label: 'MCP, JSON-RPC 2.0: host ↔ server' },
    ], { size: 15 });

    k.note(30, 796, 800, 52,
      'The model never speaks MCP: the host translates both ways. Since 2026-07-28 MCP is stateless,\nso every request carries its own protocol version and any server replica can answer it.',
      { tone: 'yellow', size: 15 });
  },
};
