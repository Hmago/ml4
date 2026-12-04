// Ch 18 §8.1 — progressive disclosure of an Agent Skill, shown on the IT-help
// agent's vpn-troubleshooting skill (3 files). The agent has 12 skills; only the
// name + description of each is always in context (≈100 tokens each), the body
// loads when the question matches, and the reference file / script output only
// when a step needs them. Numbers: 12 × 100 = 1,200; 1,200 + 600 + 3,000 + 50 =
// 4,850; every skill in full = 12 × (100 + 600 + 3,000) = 44,400.
module.exports = {
  name: 'ag18_s8_skill_disclosure',
  title: 'Agent Skills load in three stages',
  desc: 'Left: the IT-help agent\'s skill folder vpn-troubleshooting with four parts: the SKILL.md front matter (name and description), the SKILL.md body (the four steps), references/error-codes.md and scripts/check_vpn_status.py. Right: three loading stages, each fed by the matching part. Stage 1, discovery, at startup and always: the name and description of all 12 installed skills, 12 × about 100 = about 1,200 tokens. Stage 2, activation, when the question "VPN error 809 after the update" matches the description: the full SKILL.md body, about 600 tokens. Stage 3, execution, only if a step needs it: error-codes.md is read, about 3,000 tokens; the script runs and only its output enters the context, about 50 tokens. Bottom bar chart of tokens in each call\'s context: every skill loaded in full 44,400; progressive, for the VPN question 4,850; progressive, for an unrelated question 1,200. Footer: the description is all the model sees at stage 1, so it must say what the skill does and when to use it.',
  width: 840,
  height: 650,
  draw(k) {
    k.title('Agent Skills load in three stages (progressive disclosure)',
      'IT-help agent with 12 skills. Question: “VPN error 809 after the update — how do I fix it?”', { size: 22 });

    // Left: the skill folder, each part coloured like the stage that loads it.
    k.rect(30, 104, 300, 304, { fill: '#ffffff', stroke: '#9ca3af', sw: 1.8, r: 12 });
    k.text(46, 128, 'vpn-troubleshooting/', { size: 17, weight: 750, mono: true });
    const items = [
      { tone: 'blue', label: 'SKILL.md · front matter', sub: 'name + description' },
      { tone: 'orange', label: 'SKILL.md · body', sub: 'the 4 steps' },
      { tone: 'green', label: 'references/error-codes.md', sub: 'a fix for each error code' },
      { tone: 'green', label: 'scripts/check_vpn_status.py', sub: 'reads client version, gateway' },
    ];
    const it = items.map((d, i) => {
      const y = 148 + i * 64;
      const t = k.TONES[d.tone];
      k.rect(44, y, 272, 56, { fill: t.fill, stroke: t.stroke, sw: 1.8, r: 8 });
      k.text(56, y + 18, d.label, { size: 15, weight: 700, mono: true, color: t.text });
      k.text(56, y + 40, d.sub, { size: 15, color: k.INK });
      return { right: 316, cy: y + 28 };
    });

    // Right: the three stages.
    const SX = 382, SW = 428, SH = 92;
    const stage = (y, tone, label, sub) => k.box(SX, y, SW, SH, { tone, label, sub, size: 17, subSize: 15, subColor: k.INK });
    const s1 = stage(104, 'blue', '① Discovery — at startup, always', 'name + description of all 12 skills\n12 × ≈ 100 = ≈ 1,200 tokens');
    const s2 = stage(210, 'orange', '② Activation — the question matches', 'the full SKILL.md body is read\n≈ 600 tokens');
    const s3 = stage(316, 'green', '③ Execution — only if a step needs it', 'error-codes.md is read: ≈ 3,000 tokens\nthe script runs; only its output enters: ≈ 50');

    k.arrow(it[0].right + 4, it[0].cy, SX - 4, s1.cy, { color: k.TONES.blue.stroke });
    k.arrow(it[1].right + 4, it[1].cy, SX - 4, s2.cy, { color: k.TONES.orange.stroke });
    k.arrow(it[2].right + 4, it[2].cy, SX - 4, s3.cy - 14, { color: k.TONES.green.stroke });
    k.arrow(it[3].right + 4, it[3].cy, SX - 4, s3.cy + 18, { color: k.TONES.green.stroke });

    // Bottom: tokens in context per call.
    k.text(30, 444, 'Tokens in every call’s context (12 skills)', { size: 17, weight: 700 });
    k.hbars(30, 466, 780, [
      { label: 'Every skill loaded in full', value: 44400, tone: 'red' },
      { label: 'Progressive: the VPN question', value: 4850, tone: 'green', bold: true },
      { label: 'Progressive: any other question', value: 1200, tone: 'green', dim: true },
    ], { labelWidth: 270, barHeight: 28, gap: 12, labelSize: 15, valueSize: 15, format: v => v.toLocaleString('en-US') });

    k.note(30, 588, 780, 44,
      'The description is all the model sees at stage ①: say what the skill does and when to use it.',
      { tone: 'yellow', size: 15 });
  },
};
