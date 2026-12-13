// Ch 19c §10.1 The IT-help assistant in Microsoft 365: a declarative agent on the Copilot harness, one MCP
// action with a read tool and a write tool, and a reset workflow that waits for a help-desk approval.
module.exports = {
  name: 'ms19c_s10_it_help',
  title: 'The IT-help assistant in Microsoft 365',
  desc: "The employee asks the IT Help declarative agent in the Copilot harness, which answers from 1,200 articles. The tickets MCP server offers a silent read tool and a confirmed write tool, and checks the caller. The reset workflow creates a pending reset, waits for help-desk approval within 4 hours, resets, and messages the employee.",
  width: 850,
  height: 560,
  draw(k) {
    const T = k.TONES;
    k.title('The IT-help assistant in Microsoft 365', 'Follow one password reset: the agent asks; the workflow acts, once, after a person approves.', { size: 22, subSize: 15 });

    k.group(16, 98, 262, 440, { tone: 'blue', label: 'COPILOT HARNESS', labelSize: 14 });
    const emp = k.box(32, 122, 230, 70, { tone: 'gray', label: 'Employee', sub: 'Copilot Chat or Teams', size: 16, subSize: 15 });
    const ag = k.box(32, 236, 230, 104, { tone: 'blue', label: 'IT Help agent', sub: 'declarative · runs as\nthe employee · one\nsite, one action', size: 16, subSize: 15 });
    const site = k.box(32, 384, 230, 96, { tone: 'teal', label: 'IT Help site', sub: '1,200 articles,\npermission-trimmed', size: 16, subSize: 15 });
    k.arrow(emp.cx, emp.bottom + 2, ag.cx, ag.y - 2);
    k.arrow(ag.cx, ag.bottom + 2, site.cx, site.y - 2);

    const srv = k.rect(306, 214, 250, 236, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2, r: 10 });
    k.text(431, 238, 'Tickets MCP server', { size: 16, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(431, 262, 'Entra OAuth', { size: 15, anchor: 'middle', color: k.MUTED });
    k.chip(320, 282, 'check_ticket_status', { tone: 'white', size: 15, h: 30, mono: true });
    k.text(324, 328, 'read: silent after consent', { size: 15, color: k.INK });
    k.chip(320, 346, 'start_password_reset', { tone: 'white', size: 15, h: 30, mono: true });
    k.text(324, 392, 'write: confirm each call', { size: 15, color: k.INK });
    k.text(324, 422, 'checks: is it the caller\u2019s?', { size: 15, weight: 650, color: T.red.text });
    k.arrow(ag.right + 2, 288, 304, 288, { width: 2.4 });

    k.group(584, 98, 250, 440, { tone: 'green', label: 'RESET WORKFLOW', labelSize: 14 });
    const W = 218, X = 600;
    const pend = k.box(X, 122, W, 70, { tone: 'green', label: 'Pending reset', sub: 'key = ticket number', size: 16, subSize: 15 });
    const appr = k.box(X, 222, W, 76, { tone: 'red', label: 'Help-desk approval', sub: 'within 4 hours', size: 16, subSize: 15 });
    const reset = k.box(X, 328, W, 76, { tone: 'green', label: 'Reset', sub: 'identity connector,\nworkflow\u2019s own identity', size: 16, subSize: 15 });
    const note = k.box(X, 434, W, 76, { tone: 'blue', label: 'Teams message', sub: 'to the employee', size: 16, subSize: 15 });
    k.arrow(srv.right + 2, 300, pend.x - 2, pend.cy + 10, { color: T.green.stroke, label: 'create', labelSize: 14 });
    k.arrow(pend.cx, pend.bottom + 2, appr.cx, appr.y - 2);
    k.arrow(appr.cx, appr.bottom + 2, reset.cx, reset.y - 2, { label: 'approve', labelSize: 14, labelDx: 52 });
    k.arrow(reset.cx, reset.bottom + 2, note.cx, note.y - 2);

    k.text(306, 500, 'Reject or timeout \u2192 close the\nrequest and tell the employee why.', { size: 15, color: k.MUTED, weight: 600 });
  },
};
