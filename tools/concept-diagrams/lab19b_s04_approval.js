// Ch 19b §4.2 — pause for approval and resume (src/s04/approval.ts), on Asha's two-call turn:
// the loop ran the read, held the reset and returned needs_approval; the paused run is saved by
// thread id; a person sees one approval card; resume() answers every held call id (with the same
// idempotency key) and carries the spend; the loop then answers.
module.exports = {
  name: 'lab19b_s04_approval',
  title: 'Pause for approval, then resume',
  desc: 'Five steps for Asha\'s question "Is INC-48213 fixed? Also I\'m locked out." Step 1: the loop ran call_A, check_ticket_status, at once, because reads are allowed; it held call_B, start_password_reset, and returned needs_approval with held equal to call_B. Step 2: the paused run, plain JSON with the history, the held calls and the spend so far, is saved by thread id chat-7f3a, so it can wait an hour or survive a restart. Step 3: a help-desk agent sees one approval card per held call: the exact action, the account emp-1042 from the session, the user\'s words and the evidence found this turn; the only choices are approve or reject. Step 4: resume() gives every held call id exactly one output: approved, call_B runs with idempotency key chat-7f3a:call_B, so a retried resume returns the first reset; rejected, it gets "REJECTED: …". It carries spentUsd, USD 0.0008 before the pause and USD 0.0016 in all, so the USD 0.01 cap covers the whole question. Step 5: the loop calls the model again, which answers that the ticket is in progress and the reset has started. A note says resume runs as the thread\'s owner, never as the reviewer.',
  width: 860,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('Pause for approval, then resume',
      '"Is INC-48213 fixed? Also I\'m locked out." — the read runs now; the reset waits for a person.', { size: 22, subSize: 15 });

    const W = 250, H = 132;
    const s1 = k.box(24, 100, W, H, { tone: 'orange', label: '① Loop stops', sub: 'call_A ran: ticket in progress\ncall_B held: password reset\nstop = needs_approval', size: 17, subSize: 15, subColor: k.INK });
    const s2 = k.box(305, 100, W, H, { tone: 'teal', label: '② Save the paused run', sub: 'plain JSON by thread id\nhistory · held calls · spend\nwaits an hour, survives a restart', size: 17, subSize: 15, subColor: k.INK });
    const s3 = k.box(586, 100, W, H, { tone: 'yellow', label: '③ Approval card', sub: 'action · account emp-1042\nthe user\'s words · evidence\napprove  or  reject', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(s1.right + 2, s1.cy, s2.x - 2, s2.cy, { width: 2.4 });
    k.arrow(s2.right + 2, s2.cy, s3.x - 2, s3.cy, { width: 2.4 });

    const s4 = k.box(305, 284, 531, 144, { tone: 'green', label: '④ resume(): every held call id gets one output', sub: 'approve → call_B runs with key chat-7f3a:call_B\n(a retried resume returns the first reset)\nreject → "REJECTED: …"\nspentUsd carried: USD 0.0008 before, USD 0.0016 in all', size: 17, subSize: 15, subColor: k.INK });
    const s5 = k.box(24, 284, W, 144, { tone: 'violet', label: '⑤ Model answers', sub: '"INC-48213 is in\nprogress with the\nNetwork team. Your\nreset has started."', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(s3.cx, s3.bottom + 2, s3.cx, s4.y - 2, { width: 2.4, color: T.green.stroke, label: 'a person decides', labelSize: 14, labelDx: 62 });
    k.arrow(s4.x - 2, s4.cy, s5.right + 2, s5.cy, { width: 2.4, color: T.violet.stroke });

    k.note(24, 446, 812, 56,
      'Resume as the thread\'s owner, never as the reviewer. Approve or reject only: a reviewer who could\n"answer for the tool" would make the model believe a reset happened.', { tone: 'red', size: 15 });
  },
};
