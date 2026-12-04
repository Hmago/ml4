// Ch 18c §2.1 — HLD of an issue-to-PR factory for about 1,000 repos, numbered like the worked
// example (ISSUE-4471): ① intake, ② triage and route, a fair queue, then a durable workflow with
// ③ plan, ④ execute and ⑥ repair inside a sandbox, ⑤ judge outside it, ⑦ approve and ship
// (owner, merge queue, deploy) and ⑧ learn and operate (the metrics store).
module.exports = {
  name: 'af18c_s2_hld',
  title: 'An issue-to-PR factory for 1,000 repos',
  desc: 'High-level design of an issue-to-PR factory in eight numbered stations. Signals (issues, alerts and scheduled jobs) enter 1, intake, which removes duplicates and adds the owner and acceptance criteria. 2, triage and route, sets the risk tier from 0 to 3 and chooses plain code, an agent or a person; tier 3 or vague work leaves the line with an analysis and a plan only, and a person takes it. Tier 0 to 2 work enters a queue with a fair share per team and at most 2 runs per repo. A durable workflow then holds one run per issue, with idempotent retries. Inside a sandbox (a fresh devbox with no secrets and an allow-listed network), agent loops do 3, plan, reading the repo map and AGENTS.md, where a person approves the plan for tier 2, and 4, execute, where the coding agent edits and runs the tests; each coding run is capped at 40 model calls, 30 minutes and USD 5. Outside the sandbox, 5, judge, runs independent CI, security scans and a read-only review agent. Failures and review comments go to 6, repair, inside the sandbox, which sends new commits back to the judge; after 2 CI rounds or 3 review rounds the run stops, comments on the issue and hands it to the owner. When the judge is green, 7, approve and ship: the owner reviews the draft PR, a merge queue rebases on the latest main, re-runs CI and merges, and the change ships with the normal staged deploy, with rollback ready. Footer, 8, learn and operate: a metrics store records every run\'s trace, cost and outcome and the funnel from attempted to CI green to merged to kept after 30 days; lessons go back into AGENTS.md and skills. Orange boxes are agent loops; everything else is code or people.',
  width: 880,
  height: 836,
  draw(k) {
    const T = k.TONES;
    // A label pill on a group's border, at any x (left- or right-anchored).
    const tag = (x, y, s, o = {}) => {
      const size = o.size || 14, w = k.textWidth(s, size, 700) + 14, h = Math.round(size * 0.8) * 2;
      const x0 = o.right ? x - w : x;
      k.rect(x0, y - h / 2, w, h, { fill: '#ffffff', r: 6 });
      k.text(x0 + 7, y, s, { size, weight: o.weight ?? 700, color: o.color || T.gray.text });
    };

    k.title('An issue-to-PR factory for 1,000 repos',
      'Code moves each issue along; agents work only in the orange boxes; people own every merge.',
      { size: 22, subSize: 15 });

    // ── ① ② and the exit for work the agent must not do ──
    const AY = 92, AH = 76;
    const sig = k.box(20, AY, 146, AH, { tone: 'blue', label: 'Signals', sub: 'issues, alerts,\nscheduled jobs', size: 16, subSize: 13 });
    const s1 = k.box(194, AY, 198, AH, { tone: 'gray', fill: '#ffffff', label: '① Intake', sub: 'dedupe; add owner and\nacceptance criteria', size: 16, subSize: 13 });
    const s2 = k.box(420, AY, 210, AH, { tone: 'gray', fill: '#ffffff', label: '② Triage and route', sub: 'risk tier 0–3; plain code,\nan agent or a person', size: 16, subSize: 13 });
    const ex = k.box(658, AY, 202, AH, { tone: 'red', label: 'Tier 3 or vague', sub: 'analysis and plan only;\na person takes it', size: 16, subSize: 13 });
    k.arrow(sig.right + 2, sig.cy, s1.x - 2, s1.cy);
    k.arrow(s1.right + 2, s1.cy, s2.x - 2, s2.cy);
    k.arrow(s2.right + 2, s2.cy, ex.x - 2, ex.cy, { color: T.red.stroke });

    const q = k.box(20, 200, 840, 40, { tone: 'teal', label: 'Queue · fair share per team · at most 2 runs per repo', size: 15 });
    k.arrow(s2.cx, s2.bottom + 2, s2.cx, q.y - 2, { label: 'tier 0–2', labelSize: 13, labelDx: 40 });

    // ── The durable workflow: ③–⑦ ──
    k.group(20, 262, 840, 472, { tone: 'violet' });
    tag(846, 262, 'Durable workflow: one run per issue, idempotent retries', { right: true, color: T.violet.text });

    // Sandbox around the agent loops ③ ④ ⑥.
    k.group(40, 290, 480, 232, { tone: 'teal', label: 'Sandbox' });
    tag(54, 522, 'fresh devbox · no secrets · allow-listed network', { size: 13, weight: 600, color: T.teal.text });
    const RY1 = 318, RY2 = 424, BH = 70;
    const p3 = k.box(60, RY1, 200, BH, { tone: 'orange', label: '③ Plan', sub: 'reads repo map, AGENTS.md;\ntier 2: a person approves', size: 16, subSize: 13 });
    const p4 = k.box(300, RY1, 200, BH, { tone: 'orange', label: '④ Execute', sub: 'coding agent edits and\nruns tests (Ch 19b §11.3)', size: 16, subSize: 13 });
    k.note(60, RY2, 200, BH, 'Caps per coding run:\n40 calls, 30 minutes,\nUSD 5', { tone: 'yellow', size: 13 });
    const p6 = k.box(300, RY2, 200, BH, { tone: 'orange', label: '⑥ Repair', sub: 'fix CI failures and\nreview comments', size: 16, subSize: 13 });
    k.arrow(200, q.bottom + 2, 200, p3.y - 2, { color: T.teal.stroke });
    k.arrow(p3.right + 2, p3.cy, p4.x - 2, p4.cy);

    // ⑤ Judge: outside the sandbox, independent of the author.
    const j5 = k.box(580, RY1, 260, RY2 + BH - RY1, { tone: 'blue', label: '⑤ Judge', sub: 'independent CI\nsecurity scans\nreview agent (read-only)\n\ngreen is evidence,\nnot proof', size: 17, subSize: 14 });
    k.arrow(p4.right + 2, p4.cy, j5.x - 2, p4.cy);
    k.arrow(j5.x - 2, p6.y + 20, p6.right + 2, p6.y + 20, { color: T.red.stroke });
    k.arrow(p6.right + 2, p6.y + 50, j5.x - 2, p6.y + 50);

    const cap = k.box(60, 542, 440, 52, { tone: 'red', label: 'Caps hit: stop, comment, hand to the owner', sub: 'after 2 CI rounds or 3 review rounds', size: 15, subSize: 13 });
    k.arrow(460, p6.bottom + 2, 460, cap.y - 2, { color: T.red.stroke });

    // ⑦ Approve and ship: people decide, right to left under the judge.
    k.group(40, 618, 800, 100, { tone: 'green', label: '⑦ Approve and ship' });
    const SY = 638, SH = 66, SW = 230;
    const own = k.box(596, SY, SW, SH, { tone: 'green', label: 'Owner reviews', sub: 'the draft PR: approves\nor sends it back', size: 16, subSize: 13 });
    const mq = k.box(326, SY, SW, SH, { tone: 'green', label: 'Merge queue', sub: 'rebase on latest main,\nre-run CI, then merge', size: 16, subSize: 13 });
    const ship = k.box(56, SY, SW, SH, { tone: 'green', label: 'Ship', sub: 'normal staged deploy;\nrollback ready', size: 16, subSize: 13 });
    k.arrow(own.cx, j5.bottom + 2, own.cx, own.y - 2, { color: T.green.stroke, label: 'green', labelSize: 13 });
    k.arrow(own.x - 2, own.cy, mq.right + 2, mq.cy, { color: T.green.stroke });
    k.arrow(mq.x - 2, mq.cy, ship.right + 2, ship.cy, { color: T.green.stroke });

    // ⑧ Learn and operate.
    const m8 = k.box(20, 752, 840, 66, { tone: 'gray', fill: '#f9fafb', label: '⑧ Learn and operate · metrics store',
      sub: 'Every run logs its trace, cost and outcome; the funnel tracks attempted → CI green → merged → kept 30 days.\nLessons go back into AGENTS.md and skills.', size: 16, subSize: 13 });
    k.arrow(ship.cx, ship.bottom + 2, ship.cx, m8.y - 2, { dashed: true });
  },
};
