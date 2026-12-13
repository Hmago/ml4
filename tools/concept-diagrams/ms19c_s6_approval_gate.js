// Ch 19c §6.3 Approval before the side effect, using the expense-refund example: the agent only proposes;
// the refund runs once, in a workflow, after a person with the right role approves.
module.exports = {
  name: 'ms19c_s6_approval_gate',
  title: 'Approval before the side effect',
  desc: "An expense refund. The agent proposes; the workflow creates a pending refund keyed by claim ID; a person with the right role approves. Approve runs the refund once, reject closes it, no answer escalates. A crossed-out path shows the agent has no refund tool. A note covers the two-minute wait.",
  width: 840,
  height: 500,
  draw(k) {
    const T = k.TONES;
    k.title('Approval before the side effect', 'An expense refund: the agent proposes; a person decides; the workflow acts once.', { size: 22, subSize: 15 });

    const agent = k.box(16, 150, 160, 96, { tone: 'violet', label: 'Agent', sub: 'collects the claim,\nproposes a refund', size: 17, subSize: 15 });
    const pend = k.box(208, 150, 170, 96, { tone: 'green', label: 'Pending refund', sub: 'key = claim ID', size: 16, subSize: 15 });
    const gate = k.box(410, 150, 160, 96, { tone: 'red', label: 'Approval', sub: 'a person with\nthe right role', size: 17, subSize: 15 });
    k.arrow(agent.right + 2, 198, pend.x - 2, 198);
    k.arrow(pend.right + 2, 198, gate.x - 2, 198);

    const OX = 650, OW = 174;
    const no = k.box(OX, 96, OW, 72, { tone: 'gray', label: 'Rejected', sub: 'close and tell\nthe requester', size: 16, subSize: 15 });
    const to = k.box(OX, 182, OW, 72, { tone: 'yellow', label: 'No answer in time', sub: 'escalate or close', size: 16, subSize: 15 });
    const ok = k.box(OX, 268, OW, 72, { tone: 'green', label: 'Refund runs once', sub: 'idempotent: claim ID', size: 16, subSize: 15 });
    k.arrow(gate.right + 2, 168, no.x - 2, no.cy, { label: 'reject', labelSize: 14 });
    k.arrow(gate.right + 2, 204, to.x - 2, to.cy, { color: T.yellow.stroke, label: 'timeout', labelSize: 14 });
    k.arrow(gate.right + 2, 236, ok.x - 2, ok.cy, { color: T.green.stroke, width: 2.4, label: 'approve', labelSize: 14 });
    // The forbidden shortcut.
    k.line(96, agent.bottom + 2, 96, 370, { color: T.red.stroke, width: 2.2, dashed: true });
    k.line(96, 370, 737, 370, { color: T.red.stroke, width: 2.2, dashed: true });
    k.arrow(737, 370, 737, 342, { color: T.red.stroke, width: 2.2, dashed: true });
    k.chip(420, 354, '✗  the agent has no refund tool', { tone: 'red', size: 15, h: 32, anchor: 'middle' });

    k.note(16, 404, 808, 80,
      'The agent waits about 2 minutes for a flow. For longer, the run is saved while it waits,\nand the result goes out as a Teams message: async callbacks don\u2019t reach the\nMicrosoft Copilot or telephony channels.',
      { tone: 'yellow', size: 15 });
  },
};
