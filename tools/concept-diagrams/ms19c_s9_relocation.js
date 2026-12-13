// Ch 19c §9.2 One request across three orchestrators: an HR agent (generative orchestration) reads policy
// knowledge, asks a connected payroll agent, and starts an address workflow that waits for the manager.
module.exports = {
  name: 'ms19c_s9_relocation',
  title: 'One request, three orchestrators',
  desc: "An employee asks to update their address and what relocation covers. The HR agent calls policy knowledge, a connected payroll agent that returns a summary rather than a reply, and an address workflow that waits for the manager. The employee gets one answer, then a Teams message later.",
  width: 840,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('One request, three orchestrators', '\u201cI move to London next month. Update my address \u2014 and what does relocation cover?\u201d', { size: 22, subSize: 15 });

    const emp = k.box(16, 104, 200, 84, { tone: 'gray', label: 'Employee', sub: 'in Copilot or Teams', size: 17, subSize: 15 });
    const hr = k.box(350, 104, 300, 84, { tone: 'blue', label: 'HR agent', sub: 'generative orchestration:\ntwo intents, three calls', size: 17, subSize: 15 });
    k.arrow(emp.right + 2, 130, hr.x - 2, 130, { width: 2.2, label: 'two questions', labelSize: 14 });
    k.arrow(hr.x - 2, 166, emp.right + 2, 166, { color: T.green.stroke, width: 2.2, label: 'one answer', labelSize: 14, labelColor: T.green.text });

    const Y = 252, W = 250, H = 92;
    const pol = k.box(16, Y, W, H, { tone: 'teal', label: '1 · Policy knowledge', sub: 'relocation rules,\nwith citations', size: 16, subSize: 15 });
    const pay = k.box(295, Y, W, H, { tone: 'violet', label: '2 · Payroll agent', sub: 'connected · its own tools\nreturns a summary, not a reply', size: 16, subSize: 15 });
    const wf = k.box(574, Y, W, H, { tone: 'green', label: '3 · Address workflow', sub: 'submits the change,\nwaits for approval', size: 16, subSize: 15 });
    [pol, pay, wf].forEach(b => k.arrow(hr.cx + (b.cx - hr.cx) * 0.3, hr.bottom + 2, b.cx, b.y - 2));

    const mgr = k.box(574, 396, W, 72, { tone: 'red', label: 'Manager', sub: 'approves or rejects', size: 16, subSize: 15 });
    const msg = k.box(290, 396, 226, 72, { tone: 'blue', label: 'Teams message', sub: '\u201caddress updated\u201d', size: 16, subSize: 15 });
    k.arrow(wf.cx, wf.bottom + 2, mgr.cx, mgr.y - 2);
    k.arrow(mgr.x - 2, 432, msg.right + 2, 432, { label: 'later', labelSize: 14 });
    k.text(16, 432, 'The workflow owns the wait;\nthe HR agent owns the voice.', { size: 15, color: k.MUTED, weight: 600 });
  },
};
