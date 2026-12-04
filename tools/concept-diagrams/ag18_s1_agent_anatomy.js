// Ch 18 §1.1 — anatomy of an agent, using the IT-help agent:
// a trigger starts a loop (model thinks → tools act → result observed → model again),
// the loop holds instructions, context, memory and limits, and ends in an output
// (done) or a handoff (budget hit). Controls wrap the whole thing.
module.exports = {
  name: 'ag18_s1_agent_anatomy',
  title: 'An agent: a trigger, a loop and an output, wrapped in controls',
  desc: 'Anatomy of the IT-help agent. On the left, a trigger: an employee\'s chat message. In the middle, the loop, run by the harness: the model thinks and picks the next step; your code runs the tool call (search_articles, check_ticket_status, get_service_status, start_password_reset); the result is added to the history and observed; then the model decides again. Inside the loop sit the instructions, the context, the memory and the limits: 12 steps, 2 minutes and USD 0.25 per question. On the right, the output: an answer with citations. Two exits lead there: "done", when the model answers, and "budget hit", when a limit runs out, which stops the run and hands off to the help desk with a summary. Around everything, the controls: guardrails, permission checks, human approval for actions, evals and tracing. Footer: the model proposes each step; the harness decides what runs and when to stop.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('An agent: a trigger, a loop and an output, wrapped in controls',
      'The IT-help agent. The model proposes each step; the harness runs it and enforces the limits.', { size: 22, subSize: 15 });

    // Outer controls frame
    k.group(20, 104, 820, 430, { tone: 'gray', label: 'Controls around everything', labelSize: 15 });

    // Trigger
    const trig = k.box(40, 236, 150, 96, { tone: 'blue', label: 'Trigger', sub: 'an employee’s\nchat message', size: 18, subSize: 15 });

    // The loop
    k.group(214, 132, 440, 326, { tone: 'orange', label: 'The loop, run by the harness', labelSize: 15 });
    const model = k.box(334, 156, 200, 70, { tone: 'orange', label: 'Model: think', sub: 'pick the next step', size: 18, subSize: 15 });
    const tools = k.box(476, 282, 160, 84, { tone: 'orange', label: 'Tools: act', sub: 'your code runs\nthe call', size: 18, subSize: 15, fill: '#ffffff' });
    const obs = k.box(232, 282, 160, 84, { tone: 'teal', label: 'Observe', sub: 'result added\nto the history', size: 18, subSize: 15 });

    k.arrow(model.right - 34, model.bottom + 2, tools.cx + 10, tools.y - 3, { color: '#ea580c', width: 2.4, label: 'tool call', labelSize: 14, labelDx: 26 });
    k.arrow(tools.x - 3, tools.cy, obs.right + 3, obs.cy, { color: '#0d9488', width: 2.4, label: 'result', labelSize: 14, labelDy: -16 });
    k.arrow(obs.cx - 10, obs.y - 3, model.x + 34, model.bottom + 2, { color: '#4b5563', width: 2.4, label: 'repeat', labelSize: 14, labelDx: -26 });

    // What the loop holds
    let cx = 234;
    [{ label: 'instructions', tone: 'gray' }, { label: 'context', tone: 'violet' }, { label: 'memory', tone: 'teal' }].forEach(c => {
      const g = k.chip(cx, 400, c.label, { tone: c.tone, size: 14, h: 32 });
      cx += g.w + 10;
    });
    const lim = k.box(522, 386, 118, 62, { tone: 'red', label: 'Limits', sub: '12 steps · 2 min\nUSD 0.25', size: 16, subSize: 13, subColor: '#7f1d1d' });

    // Output
    const out = k.box(676, 214, 150, 140, { tone: 'green', label: 'Output', sub: 'answer with\ncitations, or a\nhandoff with\na summary', size: 18, subSize: 15 });

    // Arrows in and out
    k.arrow(trig.right + 2, trig.y + 30, model.x - 3, model.cy, { color: '#2563eb', width: 2.4, bend: 30, label: 'goal', labelSize: 14 });
    k.arrow(model.right + 3, model.cy, out.x + 40, out.y - 3, { color: '#16a34a', width: 2.4, bend: -28, label: 'done', labelSize: 14 });
    k.arrow(lim.right + 2, lim.cy + 6, out.cx, out.bottom + 3, { color: '#dc2626', width: 2.2, dashed: true, bend: 40, label: 'budget hit:\nhand off', labelSize: 14, labelDx: 34, labelDy: 30 });
    // Controls row
    k.text(44, 500, 'Controls:', { size: 16, weight: 700, color: k.INK });
    k.tokens(134, 482, [
      { label: 'guardrails', tone: 'yellow' },
      { label: 'permission checks', tone: 'yellow' },
      { label: 'human approval for actions', tone: 'yellow' },
      { label: 'evals', tone: 'yellow' },
      { label: 'tracing', tone: 'yellow' },
    ], { size: 15, h: 34, gap: 10 });

    k.text(430, 566, 'The model proposes each step; the harness decides what runs and when to stop.',
      { size: 16, weight: 650, anchor: 'middle', color: k.INK });
  },
};
