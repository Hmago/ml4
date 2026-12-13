// Ch 19c §3.1 Who runs the loop? A two-question decision tree to the four kinds of Microsoft 365 agent,
// ordered from least to most control (and work) left to right.
module.exports = {
  name: 'ms19c_s3_pick_kind',
  title: 'Who runs the loop? Pick the kind of agent',
  desc: "A decision tree. Copilot's model and loop enough, and no triggers or approvals: a declarative agent. With them: a Copilot Studio agent. Not enough, and Foundry hosts it: a Foundry agent. You host it: a custom engine agent. Left to right means more control and more work.",
  width: 840,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('Who runs the loop? Pick the kind of agent', 'Ask the questions top-down. The answers run from least to most control.', { size: 22, subSize: 15 });

    const q1 = k.box(250, 96, 340, 58, { tone: 'yellow', label: 'Are Copilot\u2019s model and loop enough?', size: 17 });
    const q2 = k.box(40, 206, 330, 74, { tone: 'yellow', label: 'Does the job need triggers,', sub: 'connectors or approvals?', size: 17, subSize: 17, subColor: T.yellow.text });
    const q3 = k.box(470, 206, 330, 74, { tone: 'yellow', label: 'Who will host your code?', size: 17 });
    k.arrow(q1.x + 60, q1.bottom + 2, q2.cx, q2.y - 2, { label: 'yes', labelSize: 15 });
    k.arrow(q1.right - 60, q1.bottom + 2, q3.cx, q3.y - 2, { label: 'no', labelSize: 15 });

    const LW = 188, LY = 340, LH = 92;
    const xs = [16, 220, 424, 628];
    const leaves = [
      { l: 'Declarative agent', s: 'Copilot harness\nyou host: actions', tone: 'green' },
      { l: 'Copilot Studio agent', s: 'a Studio harness\nyou host: nothing', tone: 'blue' },
      { l: 'Foundry agent', s: 'Foundry hosts it\nyou host: nothing', tone: 'violet' },
      { l: 'Custom engine agent', s: 'your code runs it\nyou host: all', tone: 'orange' },
    ].map((d, i) => k.box(xs[i], LY, LW, LH, { tone: d.tone, label: d.l, sub: d.s, size: 15, subSize: 15 }));

    k.arrow(q2.x + 70, q2.bottom + 2, leaves[0].cx, LY - 2, { label: 'no', labelSize: 15 });
    k.arrow(q2.right - 70, q2.bottom + 2, leaves[1].cx, LY - 2, { label: 'yes', labelSize: 15 });
    k.arrow(q3.x + 70, q3.bottom + 2, leaves[2].cx, LY - 2, { label: 'Foundry', labelSize: 15 });
    k.arrow(q3.right - 70, q3.bottom + 2, leaves[3].cx, LY - 2, { label: 'you', labelSize: 15 });

    k.arrow(40, 470, 800, 470, { color: k.MUTED, width: 2.4 });
    k.text(420, 494, 'more control — and more to build, host and secure yourself', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
