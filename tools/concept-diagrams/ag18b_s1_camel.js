// Ch 18b §1.2 (Go deeper) — the dual-LLM pattern vs CaMeL, on the IT-help agent.
// Row 1: untrusted ticket text → quarantined model (no tools) → only schema-checked values →
// privileged model (holds the tools, never sees the raw text); the gap: a bad value can still
// pass the schema. Row 2: CaMeL — the trusted request becomes a small program; an interpreter
// runs it, uses the quarantined model only to parse data and tags every value with its source;
// a policy in code is checked before every tool call, so a reset target taken from ticket text
// is blocked. Footer: AgentDojo 77% of tasks with provable security vs 84% undefended.
module.exports = {
  name: 'ag18b_s1_camel',
  title: 'From the dual-LLM pattern to CaMeL',
  desc: 'Two rows showing how the IT-help agent can keep injected ticket text away from its tools. Row 1, the dual-LLM pattern (Simon Willison, 2023): untrusted text such as a ticket comment, web page or email goes only to a quarantined model, which reads it but has no tools. Only schema-checked values, for example {"ticket_id": "INC-48213"}, cross to the privileged model, which plans and holds the tools but never sees the raw text. The gap: a bad value can still pass the schema, such as an attacker\'s account name. Row 2, CaMeL (Google, Google DeepMind and ETH Zurich, 2025): the trusted user request, "reset my password", goes to the privileged model, which turns it into a small program. An interpreter, ordinary code, runs the program, calls the quarantined model only to parse data, and tags every value with its source. Before every tool call a policy in code is checked: the reset target must come from the login session, not from ticket text. Resetting the caller\'s own account, whose source is the login session, is allowed; resetting a.khan, a name that came from ticket text, is blocked. Footer: on the AgentDojo benchmark CaMeL solved 77% of tasks with provable security, against 84% for an undefended agent.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('From the dual-LLM pattern to CaMeL',
      'IT-help agent · keep injected ticket text away from what the tools do', { size: 22 });

    // Row 1 — dual-LLM.
    k.group(24, 104, 812, 196, { tone: 'gray', label: 'Dual-LLM pattern (Willison, 2023)', labelSize: 15 });
    const u = k.box(44, 134, 190, 84, { tone: 'red', label: 'Untrusted text', sub: 'ticket comment,\nweb page, email', size: 17, subSize: 15, subColor: k.INK });
    const q = k.box(276, 134, 200, 84, { tone: 'yellow', label: 'Quarantined model', sub: 'reads the text\nhas NO tools', size: 17, subSize: 15, subColor: k.INK });
    const p = k.box(600, 134, 216, 84, { tone: 'green', label: 'Privileged model', sub: 'plans · holds the tools\nnever sees raw text', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(u.right, u.cy, q.x, q.cy, { color: k.TONES.red.stroke });
    k.arrow(q.right, q.cy, p.x, p.cy, { color: k.TONES.green.stroke, label: 'values only', labelSize: 14 });
    k.chip(538, 226, '{"ticket_id": "INC-48213"}', { tone: 'gray', size: 14, mono: true, anchor: 'middle', h: 30, r: 6, w: 250 });
    k.text(44, 274, 'Gap: a bad value can still pass the schema — e.g. an attacker’s account name.', { size: 15, weight: 600, color: k.TONES.red.text });

    // Row 2 — CaMeL.
    k.group(24, 340, 812, 236, { tone: 'violet', label: 'CaMeL (Google, Google DeepMind and ETH Zürich, 2025)', labelSize: 15 });
    const r = k.box(44, 368, 190, 84, { tone: 'blue', label: 'User request', sub: 'trusted:\n“reset my password”', size: 17, subSize: 15, subColor: k.INK });
    const pm = k.box(276, 368, 200, 84, { tone: 'green', label: 'Privileged model', sub: 'turns the request\ninto a small program', size: 17, subSize: 15, subColor: k.INK });
    const it = k.box(518, 368, 298, 84, { tone: 'orange', label: 'Interpreter (code)', sub: 'runs the program · uses the quarantined\nmodel only to parse data · tags\nevery value with its source', size: 17, subSize: 14, subColor: k.INK });
    k.arrow(r.right, r.cy, pm.x, pm.cy, { color: k.TONES.blue.stroke });
    k.arrow(pm.right, pm.cy, it.x, it.cy, { color: '#4b5563' });

    const pol = k.box(44, 482, 432, 74, { tone: 'red', label: 'Policy check before every tool call', sub: 'the reset target must come from the login session,\nnot from ticket text', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(it.x + 40, it.bottom, pol.right - 60, pol.y, { color: '#4b5563' });
    const ok = k.box(560, 474, 256, 40, { tone: 'green', label: '✓ reset own account · source: login', size: 15 });
    const no = k.box(560, 524, 256, 40, { tone: 'red', label: '✗ reset a.khan · source: ticket text', size: 15 });
    k.line(pol.right, pol.cy, 540, ok.cy, { color: k.TONES.green.stroke, width: 2 });
    k.arrow(540, ok.cy, ok.x, ok.cy, { color: k.TONES.green.stroke, width: 2 });
    k.line(pol.right, pol.cy, 540, no.cy, { color: k.TONES.red.stroke, width: 2 });
    k.arrow(540, no.cy, no.x, no.cy, { color: k.TONES.red.stroke, width: 2 });

    k.text(430, 610, 'AgentDojo: CaMeL solved 77% of tasks with provable security, vs 84% for an undefended agent.',
      { size: 15, weight: 600, anchor: 'middle', color: k.MUTED });
  },
};
