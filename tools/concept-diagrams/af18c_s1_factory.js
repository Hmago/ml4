// Ch 18c §1.1 — what an agentic factory is: the same coding agent alone (left) and as one
// capped station inside a line (right) that adds intake and routing, an independent judge,
// owner review and metrics. Bottom: the three rules of a factory.
module.exports = {
  name: 'af18c_s1_factory',
  title: 'One coding agent, or an agentic factory?',
  desc: 'Two panels. Left, one coding agent: one issue goes to the agent, which plans, edits and tests, and out comes a draft PR. It helps one person with one issue at a time, and its own word that it is done is the only check. Right, an agentic factory: hundreds of issues, alerts and jobs pass intake and routing (dedupe, a risk tier, a fair queue), then the same coding agent, now capped on calls, time and money, then an independent judge (CI, scans and a review agent), then owner review, where only people merge, and finally metrics on the cost and outcome of every run. A dashed line marks the agent as the same in both panels. Below, the three rules of a factory: code sets the order, checks judge each change, and people approve what ships.',
  width: 860,
  height: 600,
  draw(k) {
    const T = k.TONES;
    k.title('One coding agent, or an agentic factory?',
      'The coding agent is the same in both. The factory builds a line around it.', { size: 22, subSize: 15 });

    // ── Left: one coding agent ──
    k.group(24, 104, 290, 418, { tone: 'orange', label: 'One coding agent', labelSize: 15 });
    const issue = k.chip(169, 150, 'one issue', { tone: 'blue', size: 15, h: 34, anchor: 'middle' });
    const agent = k.box(54, 252, 230, 58, { tone: 'orange', label: 'Coding agent', sub: 'plans, edits, tests', size: 17, subSize: 15, subColor: k.INK });
    const pr = k.chip(169, 360, 'a draft PR', { tone: 'green', size: 15, h: 34, anchor: 'middle' });
    k.arrow(169, issue.bottom + 2, 169, agent.y - 2);
    k.arrow(169, agent.bottom + 2, 169, pr.y - 2);
    k.text(169, 450, 'helps one person,\none issue at a time;\nits own "done" is\nthe only check', { size: 15, anchor: 'middle', color: k.MUTED });

    // ── Right: the factory line ──
    k.group(338, 104, 498, 418, { tone: 'gray', label: 'An agentic factory', labelSize: 15 });
    const rows = [
      ['blue', 'Hundreds of issues, alerts and jobs', ''],
      ['gray', 'Intake and routing', 'dedupe, risk tier, fair queue'],
      ['orange', 'The same coding agent', 'capped: calls, time, money'],
      ['gray', 'An independent judge', 'CI, scans, a review agent'],
      ['yellow', 'Owner review', 'only people merge'],
      ['gray', 'Metrics', 'cost and outcome of every run'],
    ];
    const RX = 362, RW = 450, RH = 42, STEP = 66, RY = 132;
    const geo = rows.map(([tone, label, sub], i) => {
      const y = RY + i * STEP, t = T[tone];
      k.rect(RX, y, RW, RH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      const lw = k.text(RX + 16, y + RH / 2, label, { size: 16, weight: 700, color: t.text });
      if (sub) k.text(RX + 16 + lw.w + 14, y + RH / 2, '· ' + sub, { size: 15, color: k.INK });
      return { y, cy: y + RH / 2, bottom: y + RH };
    });
    for (let i = 0; i < geo.length - 1; i++) k.arrow(RX + 40, geo[i].bottom + 2, RX + 40, geo[i + 1].y - 2);

    // The agent is the same in both panels.
    k.arrow(agent.right + 4, agent.cy, RX - 4, geo[2].cy, { color: T.orange.stroke, dashed: true });

    // ── The three rules ──
    const rules = [['gray', 'code sets the order'], ['blue', 'checks judge each change'], ['yellow', 'people approve what ships']];
    let x = 24;
    const widths = rules.map(([, s]) => k.textWidth(s, 16, 600) + 28);
    const gap = (812 - widths.reduce((a, b) => a + b, 0)) / 2;
    rules.forEach(([tone, s], i) => {
      k.chip(x, 546, s, { tone, size: 16, h: 36, w: widths[i] });
      x += widths[i] + gap;
    });
  },
};
