// Ch 18b §5.1 — a long-running agent is a durable job. The IT-help nightly ticket sweep:
// triggers (schedule, event, command) start a durable run that checkpoints after every
// step; a crash in step 3 resumes at step 3 (steps 1–2 are replayed from the store, not
// re-run). Three guards (goal re-check, permission re-check, idempotency key) and the
// controls around the run (budgets, approval channel, expiry/cancel/kill switch, audit,
// dead-letter queue).
module.exports = {
  name: 'ag18b_s5_durable_agent',
  title: 'A long-running agent is a durable job',
  desc: 'Architecture of a long-running agent, using the IT-help nightly ticket sweep. Left, three triggers start a run: a schedule at 02:00, an event such as a ticket being filed, and a command. The durable run checkpoints after every step: step 1 lists tickets and step 2 checks their status, both completed; step 3, sending a reminder, crashes; step 4, closing solved tickets, has not run. Each completed step saves the goal, the step number and every model and tool result to a checkpoint store, a database; steps 1 and 2 are saved. After a crash, steps 1 and 2 are replayed from the store and the run resumes at step 3, not step 1. Below, three guards: before each phase, check the goal is still valid (is ticket INC-48250 still open?); at each use, check the permission is still valid (is the employee still employed?); on each side effect, send an idempotency key built from ticket, action and date (section 5.2). Around the run: budgets and timeouts per step and per task, an approval channel that can wait for days at no cost, expiry, cancel and a kill switch, an audit trail, and a dead-letter queue with an alert for tasks that keep failing.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('A long-running agent is a durable job',
      'IT-help nightly ticket sweep: it will be restarted, retried and overtaken by events.', { size: 22, subSize: 16 });

    // Triggers.
    k.text(32, 104, 'Triggers', { size: 16, weight: 700, color: k.MUTED });
    const trig = ['schedule 02:00', 'event: ticket filed', 'command /sweep'];
    trig.forEach((s, i) => {
      const y = 122 + i * 46;
      k.box(32, y, 178, 36, { tone: 'blue', label: s, size: 15, weight: 600, r: 18 });
      k.arrow(210, y + 18, 246, y + 18, { color: k.TONES.blue.stroke });
    });

    // Durable run with four steps.
    k.group(246, 110, 582, 150, { tone: 'gray', label: 'Durable run: checkpoint after every step', labelSize: 15 });
    const steps = [
      { label: 'Step 1 ✓', sub: 'list tickets', tone: 'green' },
      { label: 'Step 2 ✓', sub: 'check status', tone: 'green' },
      { label: 'Step 3 ✗', sub: 'crash mid-send', tone: 'red' },
      { label: 'Step 4', sub: 'close solved', tone: 'gray' },
    ];
    const SX = 262, SW = 124, SG = 16, SY = 150, SH = 62;
    steps.forEach((s, i) => {
      const x = SX + i * (SW + SG);
      k.box(x, SY, SW, SH, { tone: s.tone, label: s.label, sub: s.sub, size: 16, subSize: 15, subColor: k.INK });
      if (i < steps.length - 1) k.arrow(x + SW, SY + SH / 2, x + SW + SG, SY + SH / 2, { color: '#4b5563', width: 2 });
    });
    k.text(262, 236, 'restart → steps 1–2 replayed from the store → resume at step 3', { size: 15, weight: 600, color: k.TONES.red.text });

    // Checkpoint store.
    const ST = 296;
    k.box(246, ST, 582, 60, { tone: 'teal', label: 'Checkpoint store (a database), written after each step', sub: 'goal · step number · every model and tool result', size: 16, subSize: 15, subColor: k.INK });
    steps.slice(0, 2).forEach((s, i) => {
      const x = SX + i * (SW + SG) + SW / 2;
      k.line(x, 260, x, ST, { color: k.TONES.teal.stroke, dashed: true, width: 2 });
    });

    // Three guards.
    const GY = 386, GW = 250, GH = 84;
    const guards = [
      { label: 'Before each phase', sub: 'is the goal still valid?\nis INC-48250 still open?', tone: 'blue' },
      { label: 'At each use', sub: 'is the permission still valid?\nis the employee still here?', tone: 'orange' },
      { label: 'Each side effect', sub: 'idempotency key from\nticket + action + date (§5.2)', tone: 'green' },
    ];
    guards.forEach((g, i) => k.box(32 + i * (GW + 23), GY, GW, GH, { tone: g.tone, label: g.label, sub: g.sub, size: 17, subSize: 15, subColor: k.INK }));

    // Controls around the run.
    const CY = 510;
    k.group(24, CY, 812, 108, { tone: 'gray', label: 'Around the run', labelSize: 15 });
    const rowA = ['budgets + timeouts (step and task)', 'approval channel: waits for days at no cost'];
    const rowB = ['expiry · cancel · kill switch', 'audit trail', 'dead-letter queue + alert'];
    [[rowA, CY + 22], [rowB, CY + 64]].forEach(([row, y]) => {
      let cx = 42;
      row.forEach(s => { const g = k.chip(cx, y, s, { tone: 'gray', size: 15, h: 34, r: 17 }); cx += g.w + 14; });
    });
  },
};
