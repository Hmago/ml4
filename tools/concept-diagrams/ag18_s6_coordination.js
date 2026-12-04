// Ch 18 §6.2 — three ways agents coordinate, with IT-help examples:
// supervisor (agents as tools: the lead keeps control and owns the answer),
// handoff (control moves to a specialist, which now talks to the user) and
// shared state (agents read and write one record, one owner per key).
module.exports = {
  name: 'ag18_s6_coordination',
  title: 'Three ways agents coordinate: supervisor, handoff, shared state',
  desc: 'Three panels with IT-help examples. Panel 1, Supervisor (agents as tools): the employee talks only to the IT-help lead agent, which owns the answer. The lead sends a brief down to three read-only workers (status page, tickets, articles) and each returns a short summary up. Control stays with the lead. Panel 2, Handoff: the employee talks to a triage agent, which hands off the conversation plus a summary to an access-request agent; from then on the access-request agent answers the employee directly and the triage agent stops. Control moves. Panel 3, Shared state: a planner, a doer and a checker do not message each other; they read and write one shared state record (plan: 5 steps, done: 3, status: testing VPN), saved after every step so the job can resume. Each key has one owner. Footer: send a full brief down and a short, sourced summary up; keep one writer for side effects.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('Three ways agents coordinate',
      'IT-help examples. The questions: who holds control, and what passes between agents?', { size: 22 });

    const PY = 104, PH = 410, PW = 262;
    const xs = [24, 299, 574];
    const heads = [
      ['Supervisor (agents as tools)', 'orange'],
      ['Handoff', 'blue'],
      ['Shared state', 'teal'],
    ];
    xs.forEach((x, i) => k.group(x, PY, PW, PH, { label: heads[i][0], tone: heads[i][1], labelSize: 15 }));

    // Panel 1: supervisor.
    {
      const x = xs[0], cx = x + PW / 2;
      const u = k.chip(cx, PY + 26, 'Employee', { tone: 'blue', size: 15, h: 30, anchor: 'middle' });
      const lead = k.box(x + 41, PY + 92, 180, 62, { tone: 'orange', label: 'IT-help lead', sub: 'owns the answer', size: 17, subSize: 15 });
      k.arrow(cx, u.bottom + 2, cx, lead.y - 2, { color: '#4b5563', head: true });
      const names = ['status\npage', 'tickets', 'articles'];
      const ww = 72, wy = PY + 252;
      names.forEach((n, j) => {
        const wx = x + 11 + j * (ww + 12);
        const w = k.box(wx, wy, ww, 62, { tone: 'gray', label: n, size: 15 });
        const ax = wx + ww / 2;
        const lx = lead.x + 30 + j * 60;
        k.arrow(lx - 6, lead.bottom + 2, ax - 8, w.y - 2, { color: k.TONES.blue.stroke, width: 2 });
        k.arrow(ax + 8, w.y - 2, lx + 6, lead.bottom + 2, { color: k.TONES.green.stroke, width: 2 });
      });
      k.text(cx - 43, PY + 350, '↓ brief', { size: 15, weight: 700, anchor: 'end', color: k.TONES.blue.stroke });
      k.text(cx - 27, PY + 350, '↑ short summary', { size: 15, weight: 700, anchor: 'start', color: k.TONES.green.stroke });
      k.text(cx, PY + 390, 'Control stays with the lead.', { size: 15, weight: 700, anchor: 'middle' });
    }

    // Panel 2: handoff.
    {
      const x = xs[1], cx = x + PW / 2;
      const u = k.chip(cx, PY + 26, 'Employee', { tone: 'blue', size: 15, h: 30, anchor: 'middle' });
      const tri = k.box(x + 26, PY + 92, 130, 62, { tone: 'gray', label: 'Triage', sub: 'stops talking', size: 17, subSize: 15 });
      const spec = k.box(x + 26, PY + 252, 210, 62, { tone: 'blue', label: 'Access-request agent', sub: 'own prompt + tools', size: 16, subSize: 15 });
      k.arrow(tri.cx, u.bottom + 2, tri.cx, tri.y - 2, { color: '#4b5563', dashed: true });
      k.arrow(tri.cx, tri.bottom + 2, tri.cx, spec.y - 2, { color: '#4b5563', label: 'handoff + summary', labelSize: 15 });
      k.arrow(spec.right - 24, spec.y - 2, u.right - 6, u.bottom + 2, { color: k.TONES.green.stroke, width: 2.2, label: 'now answers', labelSize: 15, labelDx: 18 });
      k.text(cx, PY + 340, 'A person on the help desk', { size: 15, anchor: 'middle', color: k.MUTED });
      k.text(cx, PY + 358, 'is the same pattern.', { size: 15, anchor: 'middle', color: k.MUTED });
      k.text(cx, PY + 390, 'Control moves.', { size: 15, weight: 700, anchor: 'middle' });
    }

    // Panel 3: shared state.
    {
      const x = xs[2], cx = x + PW / 2;
      const plan = k.box(cx - 60, PY + 30, 120, 50, { tone: 'orange', label: 'Planner', size: 16 });
      const st = k.rect(x + 26, PY + 130, PW - 52, 106, { fill: k.TONES.teal.fill, stroke: k.TONES.teal.stroke, sw: 2, r: 10 });
      k.text(x + 40, PY + 150, 'state (saved each step)', { size: 15, weight: 700, color: k.TONES.teal.text });
      ['plan: 5 steps', 'done: 3', 'status: testing VPN'].forEach((s, j) =>
        k.text(x + 40, PY + 178 + j * 20, s, { size: 15, mono: true }));
      const doer = k.box(x + 16, PY + 280, 104, 50, { tone: 'orange', label: 'Doer', size: 16 });
      const chk = k.box(x + PW - 120, PY + 280, 104, 50, { tone: 'orange', label: 'Checker', size: 16 });
      k.arrow(plan.cx, plan.bottom + 2, plan.cx, st.y - 2, { color: '#4b5563', label: 'writes plan', labelSize: 15 });
      k.arrow(doer.cx - 8, doer.y - 2, doer.cx - 8, st.bottom + 2, { color: '#4b5563' });
      k.arrow(doer.cx + 8, st.bottom + 2, doer.cx + 8, doer.y - 2, { color: '#4b5563' });
      k.arrow(chk.cx - 8, chk.y - 2, chk.cx - 8, st.bottom + 2, { color: '#4b5563' });
      k.arrow(chk.cx + 8, st.bottom + 2, chk.cx + 8, chk.y - 2, { color: '#4b5563' });
      k.text(cx, PY + 356, 'read + write', { size: 15, weight: 600, anchor: 'middle', color: k.MUTED });
      k.text(cx, PY + 390, 'One owner per key.', { size: 15, weight: 700, anchor: 'middle' });
    }

    k.note(24, 530, 812, 52,
      'Send a full brief down and a short, sourced summary up. Keep one writer for side effects.',
      { tone: 'yellow', size: 16 });
  },
};
