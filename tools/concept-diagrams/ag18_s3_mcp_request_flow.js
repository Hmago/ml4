// Ch 18 §3.2 — one MCP tool call end to end (spec revision 2026-07-28), for the
// IT-help assistant: the host lists the server's tools over MCP, hands them to the
// model as ordinary function-calling tools, checks the model's call, sends
// tools/call over MCP, and returns the result to the model. Two contracts stack:
// function calling (model ↔ host) and MCP (host ↔ server).
module.exports = {
  name: 'ag18_s3_mcp_request_flow',
  title: 'One MCP tool call: function calling on the left, MCP on the right',
  desc: 'A sequence diagram with three lifelines: the model, the IT-help app (the host, with an MCP client inside) and the ticket-system MCP server. Step 1, host to server over MCP: tools/list, carrying the protocol version and client capabilities. Step 2, server to host: the tool definitions, which the host may cache for 5 minutes. Step 3, host to model: the tools, converted to the model\'s function-calling format. Step 4, model to host: tool call c1, check_ticket_status with ticket INC-48213. Step 5, the host checks the call: does it match the schema, does this user own the ticket, does a write need approval. Step 6, host to server over MCP: tools/call with id 7, the same tool and arguments, plus the protocol version. Step 7, server to host: the result for id 7 with isError false and the text "In progress, Network team". Step 8, host to model: the result for call c1; the model answers "INC-48213 is in progress with the Network team." Legend: orange arrows are function calling between model and host; blue arrows are MCP JSON-RPC 2.0 messages between host and server. Note: the model never speaks MCP, the host translates; since 2026-07-28 MCP is stateless, so every request carries its own protocol version and any server replica can answer.',
  width: 860,
  height: 860,
  draw(k) {
    k.title('One MCP tool call, end to end',
      'IT-help: “Is INC-48213 fixed yet?” Two contracts stack: function calling and MCP.', { size: 22 });

    const M = 140, H = 430, S = 720;
    const FC = k.TONES.orange.stroke, MCP = k.TONES.blue.stroke;

    k.box(M - 115, 92, 230, 58, { tone: 'orange', label: 'Model', sub: 'picks tools, writes the answer', size: 17, subSize: 14 });
    k.box(H - 125, 92, 250, 58, { tone: 'gray', label: 'IT-help app (host)', sub: 'MCP client inside', size: 17, subSize: 14 });
    k.box(S - 125, 92, 250, 58, { tone: 'blue', label: 'Ticket-system server', sub: 'MCP server', size: 17, subSize: 14 });

    const LIFE_END = 712;
    [M, H, S].forEach(x => k.line(x, 152, x, LIFE_END, { color: '#d1d5db', width: 1.5, dashed: true }));

    // A message: arrow at y, a bold first line and a smaller second line above it.
    const msg = (x1, x2, y, l1, l2, color, mono2 = false) => {
      const cx = (x1 + x2) / 2;
      k.text(cx, y - 36, l1, { size: 15, weight: 700, anchor: 'middle', color: k.INK });
      if (l2) k.text(cx, y - 17, l2, { size: 14, anchor: 'middle', color: k.MUTED, mono: mono2 });
      const dir = x2 > x1 ? 1 : -1;
      k.arrow(x1 + dir * 3, y, x2 - dir * 3, y, { color, width: 2.4 });
    };

    msg(H, S, 214, '① tools/list', '+ protocol version, capabilities', MCP);
    msg(S, H, 278, '② tool definitions', 'may be cached for 5 minutes', MCP);
    msg(H, M, 342, '③ the model’s tools list', 'function-calling format', FC);
    msg(M, H, 406, '④ tool call c1', 'check_ticket_status(INC-48213)', FC, true);

    k.box(H - 150, 420, 300, 54, { tone: 'yellow', label: '⑤ host checks the call', sub: 'schema · user owns ticket · approve writes', size: 15, subSize: 14 });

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
      { tone: 'yellow', size: 14 });
  },
};
