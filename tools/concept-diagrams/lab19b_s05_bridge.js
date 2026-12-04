// Ch 19b §5.2 — who speaks what when MCP tools are bridged into the agent loop.
// Four lifelines: the model (function calling), the host's agent loop (core Tool +
// policy), the bridge with its MCP client, and the it-help MCP server (JSON-RPC).
// Top band: once, list + pin check + adapt. Bottom band: one tool call, same call id.
module.exports = {
  name: 'lab19b_s05_bridge',
  title: 'The MCP bridge: who speaks what',
  desc: 'A sequence diagram with four lifelines: the model, the host\'s agent loop, the bridge with its MCP client, and the it-help MCP server. Top band, once when the server is approved or reconnects: the bridge sends tools/list to the server; the server returns the tool definitions; the bridge hashes each definition and refuses any whose hash differs from the pin saved at approval; it adapts the rest into core Tools with z.fromJSONSchema and hands them to the host. Bottom band, on every call: the host sends the tool definitions to the model; the model returns function_call call_A, check_ticket_status for INC-48213; the host checks the arguments and its own policy (allow, ask or deny); the host calls tool.run; the bridge sends tools/call with the employee\'s bearer token; the server turns the token into the caller and returns content with isError false; the bridge returns the text, or throws ToolFailed when isError is true; the host sends function_call_output with the same call id, call_A, to the model. Legend: orange arrows are function calling between model and host, blue arrows are your own code, teal arrows are MCP JSON-RPC between client and server. Footer: the model never speaks MCP, and approval stays in the host.',
  width: 860,
  height: 730,
  draw(k) {
    k.title('The MCP bridge: who speaks what', 'The model sees function tools. Only the bridge speaks MCP.', { size: 23 });

    const L = [
      { x: 100, tone: 'orange', label: 'Model', sub: 'function calling' },
      { x: 330, tone: 'blue', label: 'Host: agent loop', sub: 'core Tool + policy' },
      { x: 570, tone: 'violet', label: 'Bridge + MCP client', sub: 'bridge.ts' },
      { x: 770, tone: 'teal', label: 'it-help server', sub: 'token → Caller' },
    ];
    const W = [170, 190, 200, 150];
    const top = 92, headH = 58, bottom = 640;
    L.forEach((l, i) => {
      k.box(l.x - W[i] / 2, top, W[i], headH, { tone: l.tone, label: l.label, sub: l.sub, size: 16, subSize: 13 });
      k.line(l.x, top + headH, l.x, bottom, { color: '#9ca3af', width: 1.6, dashed: true });
    });

    const C = { fc: k.TONES.orange.stroke, own: k.TONES.blue.stroke, mcp: k.TONES.teal.stroke };
    const msg = (from, to, y, label, color) => {
      const a = L[from].x, b = L[to].x, dir = b > a ? 1 : -1;
      k.arrow(a + dir * 4, y, b - dir * 4, y, { color, width: 2.2 });
      k.text((a + b) / 2, y - 12, label, { size: 14, weight: 600, anchor: 'middle', color: k.INK });
    };
    const self = (who, y, label, tone) => k.chip(L[who].x, y - 16, label, { tone, size: 13, h: 30, r: 8, anchor: 'middle' });

    // Band 1: once
    k.group(16, 166, 828, 166, { label: 'ONCE: when a person approves the server, and on every reconnect', tone: 'gray', labelSize: 13 });
    msg(2, 3, 200, 'tools/list', C.mcp);
    msg(3, 2, 236, 'tool definitions', C.mcp);
    self(2, 272, 'hash ≠ pin → refuse (rug pull)', 'red');
    msg(2, 1, 312, 'core Tools (z.fromJSONSchema)', C.own);

    // Band 2: every call
    k.group(16, 350, 828, 286, { label: 'EVERY CALL: “Is INC-48213 fixed yet?”', tone: 'gray', labelSize: 13 });
    msg(1, 0, 386, 'tools: defs()', C.fc);
    msg(0, 1, 420, 'function_call call_A', C.fc);
    self(1, 456, 'zod check · policy: allow / ask / deny', 'yellow');
    msg(1, 2, 496, 'tool.run(args)', C.own);
    msg(2, 3, 530, 'tools/call + Bearer', C.mcp);
    msg(3, 2, 564, 'content, isError: false', C.mcp);
    msg(2, 1, 598, 'text (or ToolFailed)', C.own);
    k.arrow(L[1].x - 4, 620, L[0].x + 4, 620, { color: C.fc, width: 2.2 });
    k.text((L[0].x + L[1].x) / 2, 608, 'output for call_A', { size: 14, weight: 600, anchor: 'middle' });

    k.legend(32, 666, [
      { tone: 'orange', label: 'function calling (model ↔ host)' },
      { tone: 'blue', label: 'your code' },
      { tone: 'teal', label: 'MCP JSON-RPC (client ↔ server)' },
    ]);
    k.text(32, 700, 'The model never speaks MCP. Approval stays in the host: the server\'s annotations are only hints.', { size: 14, color: k.MUTED });
  },
};
