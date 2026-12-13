// Ch 19 §6.3 — a fair bake-off: freeze everything but the framework (pinned model, prompts, tools,
// golden set, budgets), run both finalists, compare pass^3, cost per task and latency, read failing
// traces, and on a tie keep the stack the team can debug. Budget = the IT-help production profile.
module.exports = {
  name: 'fw19_s6_bakeoff',
  title: 'A fair bake-off: change only the framework',
  desc: "Frozen for both finalists: the pinned gpt-6.2-sol, the same prompts, four tools on MCP, the 150-case golden set and one budget per task. Both create_agent and Google ADK are measured on pass^3, cost per task and latency, with a read of the failing traces. Note: on a tie, keep the one your team can debug.",
  width: 860,
  height: 470,
  draw(k) {
    k.title('A fair bake-off: change only the framework', 'The IT-help team: create_agent against Google ADK.', { size: 22 });

    k.group(14, 100, 832, 112, { tone: 'gray', label: 'Frozen: the same for both', labelSize: 15 });
    k.tokens(32, 120, [
      { label: 'gpt-6.2-sol, pinned', tone: 'blue' },
      { label: 'same prompts', tone: 'blue' },
      { label: 'same 4 tools on MCP', tone: 'green' },
      { label: '150-case golden set', tone: 'yellow' },
    ], { size: 15, h: 34, gap: 12 });
    k.tokens(32, 162, [
      { label: 'budget per task: 12 steps · 60,000 input tokens · USD 0.25', tone: 'red' },
    ], { size: 15, h: 34 });

    const A = k.box(110, 246, 270, 56, { tone: 'orange', label: 'create_agent', size: 18, mono: true });
    const B = k.box(480, 246, 270, 56, { tone: 'teal', label: 'Google ADK', size: 18 });
    k.arrow(A.cx, 214, A.cx, A.y - 2, { width: 2.2 });
    k.arrow(B.cx, 214, B.cx, B.y - 2, { width: 2.2 });
    [A, B].forEach(f => {
      const m = k.box(f.x, 330, f.w, 66, { tone: 'white', stroke: '#9ca3af', label: 'pass^3 · cost per task · latency', sub: 'and read the failing traces', size: 15, subSize: 15, subColor: k.INK });
      k.arrow(f.cx, f.bottom + 2, f.cx, m.y - 2, { width: 2 });
    });

    k.note(14, 412, 832, 44, 'Scores tie? Keep the one your team can debug. For IT help, that is create_agent, the simpler stack.', { tone: 'yellow', size: 15 });
  },
};
