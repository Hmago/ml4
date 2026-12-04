// Ch 19 §2.2 — LangGraph anatomy on the IT-help assistant: typed state with reducers, nodes,
// fixed / conditional / looping edges, and the checkpointer timeline for one run that pauses
// with interrupt() for a help-desk agent and resumes with Command(resume=...) on the same thread_id.
// The interrupted node runs again from its start on resume (LangGraph interrupts docs, Dec 2026).
module.exports = {
  name: 'fw19_s2_stategraph',
  title: 'LangGraph: state, nodes, edges and a checkpoint after every step',
  desc: 'Top: the shared, typed state of the IT-help graph. messages uses the reducer add_messages, so updates are appended; user_id and approved have no reducer, so updates overwrite. Middle: the graph. START leads to the agent node, an LLM that answers or proposes a tool call. A conditional edge from agent goes to tools on a tool call, to approve on a password reset, or to END with an answer. tools loops back to agent with the result. approve calls interrupt() to wait for a help-desk agent, then goes to tools when approved. Bottom: the checkpointer, PostgresSaver, saving a checkpoint after every step under thread_id emp-1042-chat-7: step 1 agent proposes the reset; step 2 approve calls interrupt() and the run pauses; 40 minutes later the help-desk agent approves and the app sends Command(resume=True) on the same thread_id; approve runs again from its start and interrupt() returns the resume value; step 3 tools runs the reset; step 4 agent replies "Done: check your email". Note: on resume the interrupted node runs again from its start, so code before interrupt() must be idempotent; InMemorySaver forgets everything on restart, so production uses PostgresSaver.',
  width: 860,
  height: 770,
  draw(k) {
    k.title('LangGraph: state, nodes, edges and a checkpoint after every step',
      'IT-help: “I’m locked out — reset my password.” The reset waits for the help desk.', { size: 22 });

    // State card.
    k.group(28, 112, 804, 86, { tone: 'teal', label: 'State — shared and typed; each node returns only what it changes', labelSize: 14, fill: '#f0fdfa', dashed: false });
    const fields = [
      { n: 'messages', s: 'add_messages: append' },
      { n: 'user_id', s: 'no reducer: overwrite' },
      { n: 'approved', s: 'no reducer: overwrite' },
    ];
    fields.forEach((f, i) => {
      k.box(48 + i * 262, 130, 240, 52, { tone: 'white', stroke: k.TONES.teal.stroke, label: f.n, sub: f.s, size: 16, mono: true, subSize: 14, color: k.TONES.teal.text, subColor: k.INK });
    });

    // Graph.
    const start = k.box(36, 304, 84, 36, { tone: 'gray', label: 'START', size: 14, r: 18 });
    const agent = k.box(166, 290, 176, 64, { tone: 'orange', label: 'agent', sub: 'LLM: answer or\ntool call', size: 17, subSize: 14, mono: true });
    const tools = k.box(536, 246, 176, 56, { tone: 'teal', label: 'tools', sub: 'runs the tool calls', size: 17, subSize: 14, mono: true });
    const appr = k.box(536, 392, 236, 60, { tone: 'red', label: 'approve', sub: 'interrupt(): wait for help desk', size: 17, subSize: 14, mono: true });
    const end = k.box(212, 430, 84, 36, { tone: 'gray', label: 'END', size: 14, r: 18 });

    k.arrow(start.right, 322, agent.x, 322, { color: '#4b5563' });
    k.arrow(agent.right, 300, tools.x, 268, { color: '#4b5563', label: 'tool call', labelDy: -12 });
    k.arrow(tools.x + 50, tools.y, agent.x + 120, agent.y, { color: k.TONES.teal.stroke, bend: -64, label: 'result (loop)' });
    k.arrow(agent.right, 342, appr.x, 412, { color: '#4b5563', label: 'reset', labelDy: 4 });
    k.arrow(624, appr.y, 624, tools.bottom, { color: k.TONES.green.stroke, label: 'approved', labelDx: 0 });
    k.arrow(254, agent.bottom, 254, end.y, { color: '#4b5563', label: 'answer' });
    k.text(330, 446, 'one conditional edge:\nroute() picks the next node', { size: 13, italic: true, color: k.MUTED, anchor: 'start' });

    // Checkpointer timeline.
    const GY = 506;
    k.group(28, GY, 804, 164, { tone: 'teal', label: 'Checkpointer: PostgresSaver · thread_id = "emp-1042-chat-7" · one checkpoint per step', labelSize: 14 });
    const tiles = [
      { n: '① agent', s: 'proposes the reset', tone: 'orange' },
      { n: '② approve', s: 'interrupt(): paused', tone: 'red' },
      { n: '② approve again', s: 'gets resume value', tone: 'red' },
      { n: '③ tools', s: 'the reset runs', tone: 'teal' },
      { n: '④ agent', s: '“Done: check email”', tone: 'green' },
    ];
    const TW = 144, TY = GY + 24;
    let x = 40;
    const pos = [];
    tiles.forEach((t, i) => {
      const g = k.box(x, TY, TW, 56, { tone: t.tone, label: t.n, sub: t.s, size: 15, subSize: 13, subColor: k.INK });
      pos.push(g);
      x += TW + (i === 1 ? 44 : 10);
    });
    // Saved marker under the paused tile, and the gap.
    k.line(pos[1].right + 22, TY - 6, pos[1].right + 22, TY + 62, { color: k.TONES.red.stroke, dashed: true, width: 2 });
    k.chip(pos[1].right + 22, TY + 70, 'paused 40 min: state already saved, the process may stop', { tone: 'yellow', size: 13, h: 26, anchor: 'middle' });
    k.chip(pos[1].right + 22, TY + 102, 'resume: invoke(Command(resume=True), same thread_id)', { tone: 'green', size: 13, h: 26, anchor: 'middle', mono: true, w: 480 });

    k.note(28, 686, 804, 62,
      'On resume, the interrupted node runs again from its start: keep code before interrupt() idempotent.\nInMemorySaver forgets everything on restart; production uses PostgresSaver (or another database saver).',
      { tone: 'yellow', size: 15 });
  },
};
