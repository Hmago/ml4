// §7.2 — workflow vs agent, on two IT-help requests.
module.exports = {
  name: 'llm17b_s7_workflow_agent',
  title: 'Workflow or agent?',
  desc: "Left, a workflow for \"Reset my password\": your code fixes the steps, verify identity, start the reset, confirm. Right, an agent for \"My Wi-Fi drops only in the new office\": the model loops through think, call a tool and read the result, then answers or hands off within 6 steps. At 95% per step, a 10-step task succeeds about 60% of the time.",
  width: 840,
  height: 480,
  draw(k) {
    k.title('Workflow or agent?', 'If you can list the steps in advance, your code should fix them.', { size: 22 });
    const T = k.TONES;

    // Workflow
    k.rect(32, 92, 340, 300, { fill: '#ffffff', stroke: T.blue.stroke, sw: 2, r: 14 });
    k.text(202, 116, 'Workflow: your code fixes the steps', { size: 16, weight: 750, anchor: 'middle', color: T.blue.text });
    k.text(202, 142, '“Reset my password”', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });
    const wf = ['Verify identity', 'Start the reset', 'Confirm'];
    wf.forEach((s, i) => {
      const y = 164 + i * 74;
      k.box(102, y, 200, 48, { tone: 'blue', label: s, size: 16 });
      if (i < 2) k.arrow(202, y + 50, 202, y + 72, { width: 2.2 });
    });
    k.text(202, 380, 'cheap · predictable · easy to test', { size: 15, anchor: 'middle', weight: 650, color: T.blue.text });

    // Agent
    k.rect(400, 92, 408, 300, { fill: '#ffffff', stroke: T.orange.stroke, sw: 2, r: 14 });
    k.text(604, 116, 'Agent: the model picks the next step', { size: 16, weight: 750, anchor: 'middle', color: T.orange.text });
    k.text(604, 142, '“My Wi-Fi drops only in the new office”', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });
    const think = k.box(430, 176, 130, 48, { tone: 'orange', label: 'Think', size: 16 });
    const act = k.box(648, 176, 140, 48, { tone: 'orange', label: 'Call a tool', size: 16 });
    const obs = k.box(540, 266, 150, 48, { tone: 'orange', label: 'Read result', size: 16 });
    k.arrow(think.right + 2, 200, act.x - 2, 200, { width: 2.2 });
    k.arrow(718, act.bottom + 2, obs.right - 20, obs.y - 2, { width: 2.2 });
    k.arrow(obs.x + 20, obs.y - 2, 495, think.bottom + 2, { width: 2.2 });
    k.text(604, 244, 'loop', { size: 15, weight: 650, anchor: 'middle', color: k.MUTED });
    k.box(430, 342, 358, 40, { tone: 'green', label: 'Answer, or hand off · at most 6 steps', size: 15 });
    k.arrow(obs.cx, obs.bottom + 2, obs.cx, 340, { width: 2, color: T.green.stroke });

    k.note(32, 408, 776, 58, 'Errors compound: at 95% per step, a 10-step task succeeds 0.95¹⁰ ≈ 60% of the time.\nAgents need a step limit, a token budget, checks, and a person’s approval for risky actions.', { tone: 'yellow', size: 15 });
  },
};
