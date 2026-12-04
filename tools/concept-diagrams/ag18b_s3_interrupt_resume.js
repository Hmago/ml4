// Ch 18b §3.2 Interrupt and resume for the IT-help agent: Asha's password reset
// pauses at the gate, the checkpoint is saved under thread emp-1042-chat-7, hd-ravi
// (help desk) gets an approval request, and 40 minutes later his answer resumes the
// same thread. The gate node re-runs from its first line, so code above interrupt()
// must have no side effects. Reject → reason back to the agent; no reply in 24 h →
// expire; on resume, re-check access.
module.exports = {
  name: 'ag18b_s3_interrupt_resume',
  title: 'Interrupt and resume: the agent waits for a person without running',
  desc: 'Three horizontal lanes, time running left to right, split by a dashed line marked 40 minutes later, nothing runs while it waits. Agent runtime lane: 1, propose start_password_reset for emp-1042 (Asha); 2, the gate node calls interrupt() and the run pauses. Checkpointer lane, a durable store such as Postgres: 3, the checkpoint is saved under thread emp-1042-chat-7 with the messages, the pending call and the step count. Reviewer lane, the help desk (hd-ravi): 4, an approval request shows the goal, the exact action, the blast radius, whether it can be undone and the evidence. After the dashed line: hd-ravi decides with one of two buttons, Approve, or Reject with a reason; the app resumes with Command(resume=decision) on the same thread id; the checkpointer loads the checkpoint; 5, the gate node re-runs from its first line and interrupt() returns approve; 6, the reset runs and Asha gets a reply. A red note: code above interrupt() runs again on resume, so it must have no side effects. A yellow note: Reject sends the reason back to the agent; no reply in 24 hours means the request expires and nothing runs; on resume, re-check access.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('Interrupt and resume: waiting for a person',
      'Asha’s password reset pauses at the gate; hd-ravi’s answer resumes the same thread.', { size: 22 });

    // Lanes
    k.group(20, 104, 820, 128, { label: 'AGENT RUNTIME', tone: 'orange' });
    k.group(20, 262, 820, 96, { label: 'CHECKPOINTER · durable, e.g. Postgres', tone: 'teal' });
    k.group(20, 388, 820, 128, { label: 'REVIEWER · help desk (hd-ravi)', tone: 'gray' });

    const SUB = 15;
    // Before the pause (left half)
    const a1 = k.box(36, 124, 176, 92, { tone: 'blue', label: '1 · Propose', sub: 'start_password_reset\nfor emp-1042 (Asha)', subSize: SUB });
    const a2 = k.box(234, 124, 176, 92, { tone: 'orange', label: '2 · Gate', sub: 'interrupt(request)\nthe run pauses', subSize: SUB });
    const b3 = k.box(234, 278, 176, 66, { tone: 'teal', label: '3 · Checkpoint saved', sub: 'emp-1042-chat-7', subSize: SUB, size: 16 });
    const c4 = k.box(36, 408, 374, 92, { tone: 'yellow', label: '4 · Approval request', sub: 'goal · exact action · blast radius\ncan it be undone? · evidence', subSize: SUB });

    k.arrow(a1.right + 2, a1.cy, a2.x - 2, a2.cy);
    k.arrow(a2.cx, a2.bottom + 2, b3.cx, b3.y - 2);
    k.arrow(b3.cx, b3.bottom + 2, b3.cx, c4.y - 2, { label: 'notify', labelSize: 14 });

    // The wait
    k.line(432, 96, 432, 524, { color: k.MUTED, width: 2, dashed: true });
    k.text(640, 84, '40 minutes later · nothing runs while it waits', { size: 14, anchor: 'middle', color: k.MUTED, weight: 600 });

    // After the pause (right half)
    const a5 = k.box(454, 124, 196, 92, { tone: 'orange', label: '5 · Gate re-runs', sub: 'from its first line;\ninterrupt() → "approve"', subSize: SUB });
    const a6 = k.box(670, 124, 156, 92, { tone: 'green', label: '6 · Reset runs', sub: 'reply to\nAsha', subSize: SUB });
    const b5 = k.box(454, 278, 196, 66, { tone: 'teal', label: 'Checkpoint loaded', sub: 'same thread_id', subSize: SUB, size: 16 });
    k.box(454, 408, 372, 92, { tone: 'white' });
    k.text(640, 428, 'Reviewer decides', { size: 16, weight: 650, anchor: 'middle' });
    k.chip(522, 448, 'Approve', { tone: 'green', size: 15, h: 34 });
    k.chip(624, 448, 'Reject + reason', { tone: 'red', size: 15, h: 34 });

    k.arrow(b5.cx, 406, b5.cx, b5.bottom + 2, { label: 'Command(resume=…)', labelSize: 14, labelDy: -2 });
    k.arrow(b5.cx, b5.y - 2, a5.cx, a5.bottom + 2);
    k.arrow(a5.right + 2, a5.cy, a6.x - 2, a6.cy, { color: k.TONES.green.stroke });

    // Notes
    k.note(20, 540, 400, 84, 'Code above interrupt() runs again on resume.\nKeep it free of side effects, or put the\naction in the next node.', { tone: 'red', size: 15 });
    k.note(440, 540, 400, 84, 'Reject: the reason goes back to the agent.\nNo reply in 24 h: the request expires and\nnothing runs. On resume, re-check access.', { tone: 'yellow', size: 15 });
  },
};
