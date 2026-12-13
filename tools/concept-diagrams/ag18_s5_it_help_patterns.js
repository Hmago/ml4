// Ch 18 §5.2 — one IT-help assistant built from several workflow patterns:
// a router (your code picks the lane after one cheap classification call)
// sends each question to a lane; two lanes are workflows (code fixes the steps),
// two are agentic (the model picks the steps), and "other" falls back to a person.
// An evaluator-optimizer check can wrap any lane.
module.exports = {
  name: 'ag18_s5_it_help_patterns',
  title: 'One IT-help assistant, several workflow patterns behind a router',
  desc: "One IT-help assistant built from several patterns. A router, one cheap call with fixed labels plus “other”, picks a lane. Password: a pipeline that verifies identity, resets and confirms. Ticket status: one call and one tool. How-to or error: a ReAct agent of at most 6 steps. Outage: orchestrator-workers that check the status page, tickets and articles in parallel, then merge. Other: a handoff to the help desk. Note: an evaluator-optimizer can wrap any lane, sending a draft back with feedback at most twice.",
  width: 840,
  height: 650,
  draw(k) {
    k.title('One IT-help assistant, several patterns',
      'Your code picks the lane after one cheap call; in the orange lanes the model picks the steps.', { size: 22 });

    const q = k.box(24, 282, 136, 84, { tone: 'blue', label: 'Employee\nquestion', size: 17 });
    const r = k.box(190, 262, 134, 124, { tone: 'orange', label: 'Router', sub: '1 cheap call\nfixed labels\n+ “other”', size: 18, subSize: 15 });
    k.arrow(q.right + 2, q.cy, r.x - 2, q.cy);

    const LX = 368, LW = 448, LH = 80, GAP = 12, TOP = 104;
    const lanes = [
      { route: 'password', name: 'Pipeline', tag: 'workflow', tone: 'gray', flow: 'verify identity → start_password_reset → confirm' },
      { route: 'ticket status', name: 'One call + one tool', tag: 'workflow', tone: 'gray', flow: 'check_ticket_status → answer with the status' },
      { route: 'how-to / error', name: 'Single agent (ReAct)', tag: 'agent', tone: 'orange', flow: 'search → read → ask the user … at most 6 steps' },
      { route: 'outage?', name: 'Orchestrator-workers', tag: 'agent', tone: 'orange', flow: 'plan → status page · tickets · articles → merge' },
      { route: 'other', name: 'Fallback', tag: 'human', tone: 'yellow', flow: 'hand off to the help desk, with a summary' },
    ];
    lanes.forEach((l, i) => {
      const y = TOP + i * (LH + GAP);
      const t = k.TONES[l.tone];
      k.rect(LX, y, LW, LH, { fill: '#ffffff', stroke: t.stroke, sw: 2, r: 10 });
      const c = k.chip(LX + 12, y + 9, l.route, { tone: 'blue', size: 15, h: 28 });
      k.text(c.right + 12, y + 23, l.name, { size: 16, weight: 700, color: t.text });
      k.chip(LX + LW - 12 - 96, y + 9, l.tag, { tone: l.tone, size: 15, h: 28, w: 96 });
      k.text(LX + 16, y + 58, l.flow, { size: 15, color: k.INK });
      k.arrow(r.right + 2, r.cy, LX - 2, y + LH / 2, { color: '#6b7280', width: 2 });
    });

    k.note(24, 576, 792, 60,
      'Evaluator-optimizer can wrap any lane: a checker tests the draft (cites a source? safe to send?)\nand sends it back with feedback, at most twice.',
      { tone: 'yellow', size: 15 });
  },
};
