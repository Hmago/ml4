// Ch 19b §6.2 — checkpoints, pause and resume on one thread. Before the pause: one
// checkpoint per super-step (-1 input, 0 START, 1 model), then the tools node calls
// interrupt() and the run stops with next = tools. The approver answers later with
// Command({ resume }); tools re-runs from its first line and the run finishes.
// Bottom: why side effects must come after interrupt().
module.exports = {
  name: 'lab19b_s06_state',
  title: 'Checkpoints, pause and resume on one thread',
  desc: 'Thread chat-7f3a, for "Locked out: reset my password. Is INC-48213 fixed?". Row 1, before the pause: checkpoint -1 saves the input, checkpoint 0 saves START, checkpoint 1 saves the model\'s reply asking for c6, check_ticket_status, and c7, start_password_reset. Then the tools node reaches interrupt() for c7 and the run stops with next equal to tools; nothing has run yet. A dashed red arrow labelled interrupt(request) goes to the help-desk approver, who sees the tool, the reason and the user. Beside it, a note: nothing runs while the approver decides; the state waits in the checkpointer; MemorySaver forgets on restart, SQLite and Postgres do not. A green arrow labelled Command({ resume: { approved: true } }) goes to row 2, after the resume on the same thread_id: the tools node runs again from its first line, interrupt() now returns the answer, c6 runs and the c7 reset runs once with idempotency key c7, saved as checkpoint 2; checkpoint 3 saves the model\'s answer; END. Bottom, two panels. Left, in red: a side effect before interrupt() runs twice, once on the first pass and again on resume; the test counts 2 emails. Right, in green: ask first, act after; every interrupt() comes before any tool runs, and writes use the call id as their idempotency key, so the reset runs once.',
  width: 860,
  height: 610,
  draw(k) {
    k.title('Checkpoints, pause and resume', 'One checkpoint per super-step, keyed by thread_id. Nothing runs while a person decides.', { size: 23 });
    k.chip(24, 92, 'thread_id = chat-7f3a', { tone: 'gray', size: 14, h: 30, r: 8, mono: true, w: 214 });
    k.text(254, 107, '“Locked out: reset my password. Is INC-48213 fixed?”', { size: 14, color: k.MUTED, italic: true });

    // Row 1: before the pause
    k.text(24, 146, 'Before the pause', { size: 15, weight: 700 });
    const row1 = [
      { label: '-1 · input', tone: 'teal' },
      { label: '0 · START', tone: 'teal' },
      { label: '1 · model → c6, c7', tone: 'teal' },
    ];
    let x = 24;
    row1.forEach(st => {
      const c = k.chip(x, 164, st.label, { tone: st.tone, size: 14, h: 36, r: 8 });
      k.arrow(c.right + 3, 182, c.right + 25, 182, { width: 1.8 });
      x = c.right + 28;
    });
    const paused = k.chip(x, 164, 'tools: interrupt(c7)', { tone: 'red', size: 14, h: 36, r: 8, dashed: true });
    k.text(paused.cx, 216, "next = ['tools'] · nothing ran yet", { size: 13, anchor: 'middle', color: k.MUTED });

    // The pause
    const appr = k.box(560, 250, 280, 76, { tone: 'yellow', label: 'Help-desk approver', sub: 'sees tool, reason and user\nminutes or days later', size: 16, subSize: 13 });
    k.arrow(paused.right + 2, 182, 700, appr.y - 2, { dashed: true, bend: 40, color: k.TONES.red.stroke, label: 'interrupt(request)', labelSize: 13, labelDx: 40 });
    k.note(24, 246, 500, 78, 'Nothing runs. The state waits in the checkpointer.\nMemorySaver forgets on restart; SQLite and Postgres don\'t.\nwaitingFor(thread) reads the pending request back.', { tone: 'gray', size: 14 });

    // Row 2: after the resume
    k.text(24, 372, 'After the resume (same thread_id)', { size: 15, weight: 700 });
    const re = k.box(24, 390, 390, 62, { tone: 'teal', label: '2 · tools runs again from its first line', sub: 'c6 runs · c7 reset runs once, key = c7', size: 15, subSize: 13 });
    k.arrow(760, appr.bottom + 2, 330, re.y - 2, { color: k.TONES.green.stroke, label: 'Command({ resume: { approved: true } })', labelSize: 13 });
    k.arrow(re.right + 3, 421, re.right + 25, 421, { width: 1.8 });
    const ans = k.chip(re.right + 28, 403, '3 · model → answer', { tone: 'teal', size: 14, h: 36, r: 8 });
    k.arrow(ans.right + 3, 421, ans.right + 25, 421, { width: 1.8 });
    k.chip(ans.right + 28, 403, 'END', { tone: 'gray', size: 14, h: 36, r: 8 });

    // Bottom: the gotcha
    k.note(24, 486, 396, 104, 'emailManager();  interrupt(request)\n→ runs on the first pass, and again\n   on resume: 2 emails (tested)', { tone: 'red', size: 14, title: 'Side effect before interrupt()' });
    k.note(440, 486, 396, 104, 'every interrupt() before any tool runs;\nwrites use the call id as idempotency key\n→ the reset runs once', { tone: 'green', size: 14, title: 'Ask first, act after (graph.ts)' });
  },
};
