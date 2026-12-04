// Ch 19b §1.1 — HLD of the IT-help assistant, numbered to match the "Follow three requests" table:
// ① sign in, ② search articles, ③ model answers or asks for a tool, ④ policy, ⑤ tools (a write waits
// for a person), ⑥ cited answer, ⑦ log and golden set. The RAG path ships first; ④⑤ arrive with the
// tools in §3–§4.
module.exports = {
  name: 'lab19b_s01_design',
  title: 'HLD of the IT-help assistant: one request path, with an agent part for tools',
  desc: 'High-level design of the IT-help assistant, numbered in request order. Top row, left to right: an employee, Asha in Teams; 1 sign in: the chat API takes the caller from the login; 2 search: the top 5 help-article chunks (section 2); 3 the model either answers or asks for a tool; 6 the answer, cited or "I don\'t know", goes back to the employee. Below, a dashed box labelled agent part, sections 3 and 4, used only for tickets and resets: 4 the policy allows reads, asks a person for writes and denies unknown tools; 5 the tools check_ticket_status (read) and start_password_reset (write), whose result goes back to the model; a write waits until a help-desk agent approves it (section 4.2). Bottom left, 7: every request is logged (logs/calls.jsonl, section 1.3) and every change is scored on the golden set (section 1.4). A red note says no tool argument names the user: the caller always comes from step 1 (section 3.2). Footer: the least autonomy that works; a how-to question never enters the agent part.',
  width: 860,
  height: 540,
  draw(k) {
    k.title('The IT-help assistant: one request path',
      'A how-to question takes ① ② ③ ⑥ ⑦. A ticket or a reset also takes ④ ⑤.', { size: 22, subSize: 15 });

    const y = 116, h = 84, S = 13;
    const emp = k.box(20, y, 120, h, { tone: 'gray', label: 'Employee', sub: 'Asha, in Teams', subSize: S, size: 16 });
    const s1 = k.box(166, y, 150, h, { tone: 'blue', label: '① Sign in', sub: 'chat API; caller\nfrom the login', subSize: S, size: 16 });
    const s2 = k.box(342, y, 150, h, { tone: 'teal', label: '② Search', sub: 'top 5 article\nchunks (§2)', subSize: S, size: 16 });
    const s3 = k.box(518, y, 150, h, { tone: 'violet', label: '③ Model', sub: 'answers, or asks\nfor a tool', subSize: S, size: 16 });
    const s6 = k.box(694, y, 146, h, { tone: 'green', label: '⑥ Answer', sub: 'cited, or\n"I don\'t know"', subSize: S, size: 16 });
    const mid = y + h / 2;
    k.arrow(emp.right + 2, mid, s1.x - 2, mid);
    k.arrow(s1.right + 2, mid, s2.x - 2, mid);
    k.arrow(s2.right + 2, mid, s3.x - 2, mid);
    k.arrow(s3.right + 2, mid, s6.x - 2, mid);
    // The answer goes back to the employee, above the row.
    const top = y - 26;
    k.line(s6.cx, s6.y - 2, s6.cx, top, { color: k.TONES.green.stroke, width: 2.2 });
    k.line(s6.cx, top, emp.cx, top, { color: k.TONES.green.stroke, width: 2.2 });
    k.arrow(emp.cx, top, emp.cx, emp.y - 2, { color: k.TONES.green.stroke });

    // Agent part
    k.group(330, 250, 510, 214, { tone: 'orange' });
    k.text(346, 444, 'AGENT PART · §3–§4', { size: 14, weight: 700, color: k.TONES.orange.text });
    const s4 = k.box(350, 280, 160, 88, { tone: 'orange', label: '④ Policy', sub: 'read: allow\nwrite: ask a person\nunknown: deny', subSize: S, size: 16 });
    const s5 = k.box(560, 280, 260, 88, { tone: 'orange', label: '⑤ Tools', sub: 'check_ticket_status (read)\nstart_password_reset (write)', subSize: S, subMono: true, size: 16 });
    const ok = k.box(560, 390, 260, 60, { tone: 'yellow', label: 'A help-desk agent approves', sub: 'every reset waits (§4.2)', subSize: S, size: 15 });
    k.arrow(545, s3.bottom + 2, s4.cx, s4.y - 2, { color: k.TONES.violet.stroke, label: 'tool call', labelSize: 13, labelDy: -6 });
    k.arrow(s4.right + 2, s4.cy, s5.x - 2, s5.cy, { color: k.TONES.orange.stroke });
    k.arrow(s5.cx, s5.bottom + 2, s5.cx, ok.y - 2, { color: k.TONES.yellow.stroke, label: 'write', labelSize: 13 });
    k.arrow(640, s5.y - 2, 640, s3.bottom + 2, { color: k.TONES.orange.stroke, label: 'result', labelSize: 13, labelDy: -6 });

    // Log and the identity rule
    const s7 = k.box(20, 280, 290, 88, { tone: 'gray', label: '⑦ Log and score', sub: 'every call: logs/calls.jsonl (§1.3)\nevery change: golden set (§1.4)', subSize: S, size: 16 });
    k.arrow(s1.cx, s1.bottom + 2, s1.cx, s7.y - 2, { color: '#6b7280', dashed: true, label: 'every request', labelSize: 13 });
    k.note(20, 390, 290, 60, 'No tool argument names the user:\nthe caller comes from ① (§3.2).', { tone: 'red', size: 14 });

    k.text(430, 500, 'The least autonomy that works: a how-to question never enters the agent part.',
      { size: 15, weight: 650, anchor: 'middle', color: k.INK });
  },
};
