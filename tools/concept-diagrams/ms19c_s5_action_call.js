// Ch 19c §5.1 One action call: the harness picks the action by description, asks consent on first
// use and gets a token; your server checks the caller on every call, runs the tool and returns a result.
module.exports = {
  name: 'ms19c_s5_action_call',
  title: 'One action call: the harness picks, your server decides',
  desc: "In the harness: 1 pick the action by its description; 2 ask consent on first use; 3 get a token. On your server: 4 check the caller owns the ticket; 5 run check_ticket_status; 6 return a small result to the harness. A note: Allow is consent, not authorization.",
  width: 840,
  height: 510,
  draw(k) {
    const T = k.TONES;
    k.title('One action call: the harness picks, your server decides', null, { size: 22 });

    k.group(16, 84, 808, 148, { tone: 'blue', label: 'COPILOT HARNESS', labelSize: 14 });
    k.group(16, 290, 808, 148, { tone: 'orange', label: 'YOUR API OR MCP SERVER', labelSize: 14 });
    const W = 236, H = 100, X = [32, 302, 572];
    const l1 = k.box(X[0], 108, W, H, { tone: 'blue', label: '1 · Pick by description', sub: 'matches the request to\ndescription_for_model', size: 16, subSize: 15 });
    const l2 = k.box(X[1], 108, W, H, { tone: 'yellow', label: '2 · Consent, first use', sub: '\u201cAllow this agent to send\ndata to Contoso Tickets?\u201d\nwrites ask every time', size: 16, subSize: 15 });
    const l3 = k.box(X[2], 108, W, H, { tone: 'gray', label: '3 · Token from the store', sub: 'OAuth or Entra SSO;\nno secrets in the manifest', size: 16, subSize: 15 });
    const r6 = k.box(X[0], 314, W, H, { tone: 'green', label: '6 · Return a small result', sub: 'Adaptive Card or MCP App,\nwith citations', size: 16, subSize: 15 });
    const r5 = k.box(X[1], 314, W, H, { tone: 'orange', label: '5 · Run the tool', sub: 'check_ticket_status', size: 16, subSize: 15, subMono: true });
    const r4 = k.box(X[2], 314, W, H, { tone: 'red', label: '4 · Check the caller', sub: 'is this ticket the\nuser\u2019s own? every call', size: 16, subSize: 15 });
    k.arrow(l1.right + 2, 158, l2.x - 2, 158);
    k.arrow(l2.right + 2, 158, l3.x - 2, 158);
    k.arrow(l3.cx, l3.bottom + 2, r4.cx, r4.y - 2, { color: T.orange.stroke, width: 2.4, label: 'call + the user\u2019s token', labelSize: 14, labelColor: T.orange.text });
    k.arrow(r4.x - 2, 364, r5.right + 2, 364);
    k.arrow(r5.x - 2, 364, r6.right + 2, 364);
    k.arrow(240, r6.y - 2, 240, l1.bottom + 2, { color: T.green.stroke, width: 2.4, label: 'result', labelSize: 14, labelColor: T.green.text });

    k.note(16, 458, 808, 36, 'Clicking Allow is consent, not authorization: only step 4 can say no.', { tone: 'red', size: 15 });
  },
};