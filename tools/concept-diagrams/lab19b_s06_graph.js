// Ch 19b §6.1 — the IT-help agent as a LangGraph graph: the typed state on top
// (history appends through a reducer; caller, steps, spentUsd and stop are last-value
// keys), the model node (an injected ModelClient) and the tools node joined by one
// conditional edge and a loop back, and the 3-super-step trace for a ticket question.
module.exports = {
  name: 'lab19b_s06_graph',
  title: 'The IT-help agent as a LangGraph graph',
  desc: 'Top: the typed state, AgentState, with three cards. history is a list of items whose reducer appends each update to the old list. caller comes from the login session; nodes read it and the model never sees it. steps, spentUsd and stop keep the last value written and are reset with each new question. Middle: the graph. START leads to the model node, which calls the injected ModelClient (FakeModel in tests) and stops with out_of_steps after 6 model calls. A dashed conditional edge, route, goes to the tools node when the last reply has unanswered tool calls. The tools node checks, asks, then acts: check_ticket_status is allowed and runs; start_password_reset needs approval and calls interrupt(), covered in section 6.2. An arrow returns one output per call id to the model node. Another dashed edge goes from model to END when there are no pending calls or a stop reason is set. A note says recursionLimit 14 is only a backstop; the step cap stops first, with a reason. Bottom: the trace for "Is my ticket INC-48213 fixed yet?": 1 model calls c1; 2 tools returns In progress for c1; 3 model answers; END. Two model calls, three super-steps, five checkpoints.',
  width: 860,
  height: 610,
  draw(k) {
    k.title('The IT-help agent as a graph', 'Typed state, two nodes, one conditional edge and a loop.', { size: 23 });

    // State
    k.group(18, 108, 824, 104, { label: 'STATE · AgentState', tone: 'teal' });
    k.box(34, 128, 250, 66, { tone: 'teal', label: 'history: Item[]', sub: 'reducer: append each update', size: 16, subSize: 13, mono: true });
    k.box(300, 128, 250, 66, { tone: 'teal', label: 'caller: Caller', sub: 'from login; the model never sees it', size: 16, subSize: 13, mono: true });
    k.box(566, 128, 260, 66, { tone: 'teal', label: 'steps · spentUsd · stop', sub: 'last value; reset per question', size: 16, subSize: 13 });

    // Graph
    const start = k.chip(24, 296, 'START', { tone: 'gray', size: 15, h: 36 });
    const model = k.box(126, 250, 220, 128, {
      tone: 'orange', label: 'model', size: 19,
      sub: 'ModelClient (injected)\nFakeModel in tests\nstop after 6 calls', subSize: 14,
    });
    k.arrow(start.right + 2, 314, model.x - 2, 314);

    const tools = k.box(522, 240, 300, 158, { tone: 'blue' });
    k.text(tools.cx, 262, 'tools', { size: 19, weight: 650, anchor: 'middle', color: k.TONES.blue.text });
    k.text(tools.cx, 286, 'check → ask → act', { size: 14, anchor: 'middle', color: k.MUTED });
    k.chip(tools.cx, 304, 'check_ticket_status · allow', { tone: 'green', size: 14, h: 32, r: 8, anchor: 'middle' });
    k.chip(tools.cx, 346, 'start_password_reset · ask', { tone: 'red', size: 14, h: 32, r: 8, anchor: 'middle' });
    k.text(tools.cx, 388, 'interrupt() and resume: §6.2', { size: 13, anchor: 'middle', color: k.MUTED });

    k.arrow(model.right + 2, 284, tools.x - 2, 284, { dashed: true, label: 'route: pending calls', labelSize: 14, color: k.TONES.orange.stroke, labelColor: k.TONES.orange.text });
    k.arrow(tools.x - 2, 350, model.right + 2, 350, { label: 'one output per call id', labelSize: 14, color: k.TONES.blue.stroke, labelColor: k.TONES.blue.text });

    const end = k.chip(model.cx - 28, 432, 'END', { tone: 'gray', size: 15, h: 36 });
    k.arrow(model.cx, model.bottom + 2, model.cx, end.y - 2, { dashed: true });
    k.text(model.cx + 44, 404, 'no pending calls, or a stop reason', { size: 14, color: k.MUTED });
    k.note(522, 418, 300, 56, 'recursionLimit 14 is only a backstop:\nthe step cap stops first, with a reason.', { tone: 'gray', size: 14 });

    // Trace
    k.text(24, 506, 'Trace · “Is my ticket INC-48213 fixed yet?”', { size: 15, weight: 700 });
    const steps = [
      { label: '1 model → call c1', tone: 'orange' },
      { label: '2 tools → c1: In progress', tone: 'blue' },
      { label: '3 model → answer', tone: 'orange' },
      { label: 'END', tone: 'gray' },
    ];
    let x = 24;
    steps.forEach((st, i) => {
      const c = k.chip(x, 524, st.label, { tone: st.tone, size: 14, h: 34, r: 8 });
      if (i < steps.length - 1) k.arrow(c.right + 3, 541, c.right + 25, 541, { width: 1.8 });
      x = c.right + 28;
    });
    k.text(24, 584, '2 model calls · 3 super-steps · 5 checkpoints (input, start, model, tools, model)', { size: 14, color: k.MUTED });
  },
};
