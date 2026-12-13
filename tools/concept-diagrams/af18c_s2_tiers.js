// Ch 18c §2.3 — risk tiers set the human checkpoints. One lane per tier (0–3) across the
// stations where people can step in: ③ plan, ④–⑥ agent work, ⑦ review and ⑦ ship. Violet cells
// are a person deciding; the higher the tier, the more violet. Tier 3 never reaches code.
// Below: only people merge, and review capacity is the real limit (15 minutes a PR).
const LANES = [
  { tone: 'green', tier: 'Tier 0', what: 'docs, lint, patch bumps', cells: [['gray', 'auto plan'], ['orange', 'agent, capped'], ['violet', 'one reviewer'], ['gray', 'normal deploy']] },
  { tone: 'blue', tier: 'Tier 1', what: 'small fixes in\ntested code', cells: [['gray', 'auto plan'], ['orange', 'agent, capped'], ['violet', 'a code owner'], ['gray', 'normal deploy']] },
  { tone: 'orange', tier: 'Tier 2', what: 'shared libraries,\nconfig, migrations', cells: [['violet', 'a person\napproves it'], ['orange', 'agent, capped'], ['violet', 'a code owner'], ['violet', 'canary first;\nowner watches']] },
  { tone: 'red', tier: 'Tier 3', what: 'auth, payments,\nsecurity, prod access', cells: [['orange', 'read-only\nanalysis + plan']], stop: 'No branch, no PR: a person writes the change' },
];

module.exports = {
  name: 'af18c_s2_tiers',
  title: 'Risk tiers set the human checkpoints',
  desc: 'One lane per risk tier across the stations where people can step in: plan, agent work, review and ship. Tier 0, docs, lint and patch bumps: an automatic plan, a capped agent, one reviewer and the normal deploy. Tier 1, small fixes in tested code: an automatic plan, a capped agent, a code owner\'s review and the normal deploy. Tier 2, shared libraries, config and migrations: a person approves the plan, a capped agent, a code owner\'s review, and a canary release first that the owner watches. Tier 3, auth, payments, security and production access: only a read-only analysis and plan, then no branch and no PR; a person writes the change. The higher the tier, the more checkpoints a person holds. Code sets the tier at triage from the repo and the paths touched, and it only goes up. Below: only people merge, because branch protection blocks the agent and a merge queue re-tests each PR on the latest main. A note: review capacity is the real limit; at 15 minutes a PR, one engineer-hour reviews 4, so cap each team\'s open agent PRs at what its owners can review.',
  width: 860,
  height: 662,
  draw(k) {
    const T = k.TONES;
    k.title('Risk tiers set the human checkpoints',
      'Code sets the tier at ② from the repo and the paths touched; it only goes up.', { size: 22, subSize: 15 });

    const TX = 24, TW = 190, CX0 = 228, CW = 143, CG = 12, RH = 74, RG = 14, Y0 = 128;
    const cx = i => CX0 + i * (CW + CG);
    ['③ Plan', '④–⑥ Agent work', '⑦ Review', '⑦ Ship'].forEach((h, i) =>
      k.text(cx(i) + CW / 2, 108, h, { size: 15, weight: 700, anchor: 'middle', color: k.MUTED }));

    LANES.forEach((l, r) => {
      const y = Y0 + r * (RH + RG), t = T[l.tone];
      k.rect(TX, y, TW, RH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(TX + 12, y + 17, l.tier, { size: 16, weight: 750, color: t.text });
      k.text(TX + 12, y + 31, l.what, { size: 15, baseline: 'top' });
      l.cells.forEach(([tone, s], i) => k.box(cx(i), y, CW, RH, { tone, label: s, size: 15, weight: 600 }));
      if (l.stop) {
        const x0 = cx(1), w = cx(3) + CW - x0;
        k.box(x0, y, w, RH, { tone: 'red', label: l.stop, size: 16, weight: 700 });
      }
    });

    const by = Y0 + 4 * (RH + RG) + 6;
    k.box(24, by, 812, 46, { tone: 'violet', label: 'Only people merge: branch protection blocks the agent; a merge queue re-tests on the latest main', size: 15, weight: 650 });
    k.note(24, by + 62, 812, 62,
      'Review capacity is the real limit: at 15 minutes a PR, one engineer-hour reviews 4.\nCap each team\u2019s open agent PRs at what its owners can review.', { tone: 'yellow', size: 15 });
    k.legend(24, by + 150, [
      { tone: 'violet', label: 'a person decides' },
      { tone: 'gray', label: 'code' },
      { tone: 'orange', label: 'an agent loop' },
      { tone: 'red', label: 'stop' },
    ], { size: 15 });
  },
};
