// Ch 18c §2.3 — where people stay in control of the factory line, by risk tier. One row per
// control point (stations ② Triage and route, ③ Plan, ④–⑥ agent work, ⑦ owner review, merge queue
// and ship). The middle column says who decides (violet = a person, gray = code); the right column
// says what happens on a "no" (yellow = back for another round, red = stop or undo). Tier 3 leaves
// the line at triage: an analysis and a plan only; a person implements. The caps match §2.2
// (2 CI repair rounds, 3 review rounds); the footer is the review-capacity rule (15 minutes a PR).
const ROWS = [
  { st: '② Triage and route', stSub: 'code, not the model',
    who: { tone: 'gray', label: 'Code sets the risk tier (0–3)', sub: 'from the repo and the paths touched;\nre-checked on the diff, it only goes up' },
    no: { tone: 'red', label: 'Tier 3: no code change', sub: 'analysis + plan on the\nissue; a person implements' } },
  { st: '③ Plan', stSub: 'files, approach, tests',
    who: { tone: 'violet', label: 'Tier 2: a person approves the plan', sub: 'tiers 0–1: the plan goes ahead\nwithout a person' },
    no: { tone: 'yellow', label: 'Plan rejected', sub: 'back to the owner;\nno code is written' } },
  { st: '④–⑥ Agent work', stSub: 'execute, judge, repair',
    who: { tone: 'gray', label: 'Code caps the fix loops (§2.2)', sub: 'sandbox, CI, review agent and fixer' },
    no: { tone: 'red', label: 'Cap hit: escalate', sub: 'comment on the issue;\nthe owner is assigned' } },
  { st: '⑦ Owner review', stSub: 'a named owner',
    who: { tone: 'violet', label: 'A person reviews a small diff', sub: 'PR template with evidence; tier 0: one\nreviewer, tiers 1–2: a code owner' },
    no: { tone: 'yellow', label: 'Changes requested', sub: 'another review round\n(at most 3)' } },
  { st: '⑦ Merge queue', stSub: 'only people merge',
    who: { tone: 'gray', label: 'Rebase on the latest main, re-run CI', sub: 'the owner’s approval puts it in the queue;\nbranch protection blocks the agent' },
    no: { tone: 'yellow', label: 'Red in the queue', sub: 'back to CI repair\n(at most 2 rounds)' } },
  { st: '⑦ Ship', stSub: 'normal deploy',
    who: { tone: 'violet', label: 'Tier 2 ships as a canary first', sub: 'the owner watches the rollout' },
    no: { tone: 'red', label: 'Roll back', sub: 'revert the PR; a kill switch\nturns agent-ok off' } },
];

module.exports = {
  name: 'af18c_s2_tiers',
  title: 'Where people stay in control of an agentic factory, by risk tier',
  desc: 'Where people stay in control of the factory line, one row per control point, with who decides and what happens on a no. Station 2, triage and route: code, not the model, sets the risk tier from 0 to 3 from the repo and the paths the change touches, re-checks it on the diff, and the tier only goes up; tier 3 stops here with no code change: the factory posts an analysis and a plan on the issue, and a person implements. Station 3, plan: for tier 2 a person approves the plan; for tiers 0 and 1 the plan goes ahead without a person; a rejected plan goes back to the owner and no code is written. Stations 4 to 6, agent work (execute, judge, repair): code caps the fix loops of section 2.2 for the sandbox, CI, review agent and fixer; a cap hit escalates: a comment on the issue, and the owner is assigned. Station 7, owner review: a person, a named owner, reviews a small diff with a PR template full of evidence; tier 0 needs one reviewer, tiers 1 and 2 a code owner; changes requested start another review round, at most 3. Station 7, merge queue: the owner\'s approval puts the PR in the queue, which rebases it on the latest main and re-runs CI; branch protection blocks the agent, so only people merge; red in the queue goes back to CI repair, at most 2 rounds. Station 7, ship: a normal deploy; tier 2 ships as a canary first and the owner watches the rollout; if it goes wrong, revert the PR, and a kill switch turns agent-ok off for the repo. Footer: review capacity is the real limit; each team\'s open agent PRs are capped at what its owners can review; at about 15 minutes a PR, one engineer-hour reviews 4. Legend: violet, a person decides; gray, code enforces; yellow, back for another round; red, stop or undo.',
  width: 860,
  height: 742,
  draw(k) {
    const T = k.TONES;
    k.title('Where people stay in control',
      'Code sets the risk tier; the tier picks the human checkpoints. Only people merge.', { size: 22, subSize: 15 });

    const SX = 20, SW = 196, WX = 250, WW = 356, NX = 640, NW = 200;
    const RH = 66, GAP = 18, TOP = 136;
    k.text(SX, 112, 'Station', { size: 15, weight: 700, color: k.MUTED });
    k.text(WX, 112, 'Who decides', { size: 15, weight: 700, color: k.MUTED });
    k.text(NX, 112, 'On a “no”', { size: 15, weight: 700, color: k.MUTED });

    ROWS.forEach((r, i) => {
      const y = TOP + i * (RH + GAP);
      const st = k.box(SX, y, SW, RH, { tone: 'blue', label: r.st, sub: r.stSub, size: 16, subSize: 13 });
      const who = k.box(WX, y, WW, RH, { tone: r.who.tone, label: r.who.label, sub: r.who.sub, size: 15, subSize: 13, subColor: k.INK });
      k.box(NX, y, NW, RH, { tone: r.no.tone, label: r.no.label, sub: r.no.sub, size: 15, subSize: 13, subColor: k.INK });
      k.line(st.right + 2, y + RH / 2, who.x - 2, y + RH / 2, { color: '#9ca3af', width: 2 });
      k.arrow(who.right + 2, y + RH / 2, NX - 2, y + RH / 2, { color: T[r.no.tone].stroke });
      if (i < ROWS.length - 1) k.arrow(SX + SW / 2, y + RH + 2, SX + SW / 2, y + RH + GAP - 2, { color: '#4b5563', width: 2 });
    });

    const last = TOP + ROWS.length * (RH + GAP) - GAP;
    k.note(SX, last + 22, 820, 58,
      'Review capacity is the real limit: cap each team’s open agent PRs at what its owners can review.\nAt about 15 minutes a PR, one engineer-hour reviews 4.',
      { tone: 'yellow', size: 14 });

    k.legend(SX, last + 106, [
      { tone: 'violet', label: 'a person decides' },
      { tone: 'gray', label: 'code enforces' },
      { tone: 'yellow', label: 'back for another round' },
      { tone: 'red', label: 'stop or undo' },
    ], { size: 14 });
  },
};
