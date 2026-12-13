// Ch 19b §5.1 — the IT-help MCP server: hosts connect through an MCP client over a transport that
// carries identity; the server offers three primitives, each picked by someone different; the reset
// is not exposed; fixable failures come back as isError results.
module.exports = {
  name: 'lab19b_s05_server',
  title: 'The IT-help MCP server: three primitives, identity from the connection',
  desc: 'Left, hosts that can connect: your agent, VS Code and a desktop assistant, each through an MCP client. Middle, the transport carries identity: over stdio the launching user, IT_HELP_USER equal to emp-1042; over HTTP a verified token (section 5.3). callerFrom() turns it into the caller; no tool argument can name a user. Right, the it-help MCP server offers three primitives: a tool, check_ticket_status, picked by the model, with the same strict zod schema as section 3; a resource, kb://articles/{id}, picked by the app; and a prompt, vpn_troubleshoot(error_code), picked by the user. A red note: start_password_reset is not exposed, because its approval card lives in the host (section 4.2). A yellow note: a ToolFailed comes back as isError true with its message, so the model can fix its call; any other error returns a generic message, with the details logged to stderr.',
  width: 860,
  height: 486,
  draw(k) {
    const T = k.TONES;
    k.title('The IT-help MCP server',
      'Three primitives, each picked by someone different. Identity arrives with the connection.', { size: 22, subSize: 15 });

    // hosts
    k.group(24, 100, 196, 250, { label: 'HOSTS', tone: 'blue' });
    ['your agent (§4)', 'VS Code', 'desktop assistant'].forEach((h, i) =>
      k.box(40, 124 + i * 74, 164, 56, { tone: 'blue', label: h, sub: 'MCP client', size: 16, subSize: 15 }));

    // transport
    const tr = k.box(250, 150, 200, 150, { tone: 'gray', label: 'Transport', sub: 'stdio: IT_HELP_USER\n= emp-1042\nHTTP: a verified\ntoken (§5.3)', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(220 + 2, 225, tr.x - 2, 225, { width: 2.4 });
    k.text(350, 326, 'callerFrom() → caller\nno argument names a user', { size: 15, anchor: 'middle', color: T.gray.text, weight: 600 });

    // server
    k.group(480, 100, 356, 250, { label: 'it-help MCP server', tone: 'orange' });
    const prim = [
      ['Tool · picked by the model', 'check_ticket_status', 'green'],
      ['Resource · picked by the app', 'kb://articles/{id}', 'teal'],
      ['Prompt · picked by the user', 'vpn_troubleshoot(error_code)', 'violet'],
    ];
    prim.forEach(([l, s, tone], i) => k.box(496, 124 + i * 74, 324, 56, { tone, label: l, sub: s, size: 16, subSize: 15, subMono: true }));
    k.arrow(tr.right + 2, 225, 480 - 2, 225, { width: 2.4 });

    k.note(24, 374, 396, 92, 'start_password_reset is not exposed:\nits approval card lives in the host (§4.2).\nShare reads; keep writes behind your gate.', { tone: 'red', size: 15 });
    k.note(440, 374, 396, 92, 'ToolFailed → isError: true + its message,\nso the model can fix the call. Any other\nerror → a generic message; details to stderr.', { tone: 'yellow', size: 15 });
  },
};
