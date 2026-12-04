// Ch 18b §2.3 The agent eval loop for the IT-help agent: eval tasks run k = 5 times
// each in a sandbox, graded on end state and path, gated against a frozen baseline;
// after deploy, shadow mode, a canary and an AgentOps dashboard feed bad traces back
// into the task suite. 40 tasks × 5 trials = 200 runs ≈ USD 15 at 7.5 US cents a run.
module.exports = {
  name: 'ag18b_s2_eval_loop',
  title: 'The agent eval loop: every bad trace becomes a new eval task',
  desc: 'Two rows for the IT-help agent. Top row, offline, on every change: eval tasks (40 tasks, each with a start state and a success check, mined from traces and escalations) go to a harness run (reset the sandbox before every trial, mocked or test tools, 5 trials per task, about 15 US dollars a run), then to graders (code checks the end state, the tool order, at most 6 steps and no forbidden calls; an LLM judge grades only the open-ended parts), then to a CI gate (pass^5, cost and steps compared with a frozen baseline, case by case; otherwise the merge is blocked). If the gate passes, the change moves down to the bottom row, online, all the time: shadow mode then a canary (the agent proposes but nothing executes, then 5% of employees), then the AgentOps dashboard (success, tool errors, steps p95, cost per task, hand-off rate), then a bad trace is found, for example a wrong reset, a 9-step thrash or an escalation. A long arrow takes that bad trace back up into the eval tasks as a new task.',
  width: 860,
  height: 548,
  draw(k) {
    k.title('The agent eval loop for the IT-help agent',
      'Grade the end state and the path, k times per task; every bad trace becomes a new task.', { size: 22 });

    k.group(20, 100, 820, 176, { label: 'OFFLINE · on every change to a prompt, model, tool or policy', tone: 'orange' });
    k.group(20, 316, 820, 176, { label: 'ONLINE · all the time', tone: 'teal' });

    const Y1 = 124, Y2 = 340, H = 132, SUB = 15;
    const a = k.box(34, Y1, 180, H, { tone: 'blue', label: 'Eval tasks', sub: '40 tasks: start state\n+ success check,\nfrom real traces', subSize: SUB });
    const b = k.box(234, Y1, 180, H, { tone: 'orange', label: 'Harness run', sub: 'reset the sandbox,\nmocked tools,\n5 trials per task\n≈ USD 15 a run', subSize: SUB });
    const c = k.box(434, Y1, 196, H, { tone: 'orange', label: 'Graders', sub: 'code: end state, order,\n≤ 6 steps, no forbidden\ncalls · judge: only the\nopen-ended parts', subSize: SUB });
    const d = k.box(650, Y1, 176, H, { tone: 'yellow', label: 'CI gate', sub: 'pass^5, cost, steps\nvs frozen baseline,\ncase by case', subSize: SUB });

    const mid1 = Y1 + H / 2;
    k.arrow(a.right + 2, mid1, b.x - 2, mid1);
    k.arrow(b.right + 2, mid1, c.x - 2, mid1);
    k.arrow(c.right + 2, mid1, d.x - 2, mid1);

    const e = k.box(646, Y2, 184, H, { tone: 'green', label: 'Shadow, canary', sub: 'proposes, nothing\nexecutes; then 5%\nof employees', subSize: SUB });
    const f = k.box(356, Y2, 254, H, { tone: 'teal', label: 'AgentOps dashboard', sub: 'success, tool errors,\nsteps p95, cost per task,\nhand-off rate', subSize: SUB });
    const g = k.box(34, Y2, 296, H, { tone: 'red', label: 'A bad trace', sub: 'a wrong reset, a 9-step\nthrash, an escalation', subSize: SUB });

    k.arrow(d.cx, d.bottom + 2, e.cx, e.y - 2, { color: k.TONES.green.stroke, width: 2.4, label: 'pass', labelSize: 15 });
    const mid2 = Y2 + H / 2;
    k.arrow(e.x - 2, mid2, f.right + 2, mid2);
    k.arrow(f.x - 2, mid2, g.right + 2, mid2);

    k.arrow(202, g.y - 2, 202, a.bottom + 2, { color: k.TONES.red.stroke, width: 2.6, label: 'becomes a new task', labelSize: 15 });

    k.text(430, 520, 'Never grade the agent’s own claim that it finished: check the systems it touched.', { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
