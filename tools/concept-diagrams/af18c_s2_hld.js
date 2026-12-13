// Ch 18c §2.1 — HLD of an issue-to-PR factory for about 1,000 repos, numbered like the station
// line: ① intake, ② triage and route, a fair queue, then a durable workflow with ③ plan,
// ④ execute and ⑥ repair inside a sandbox, ⑤ judge outside it, ⑦ approve and ship (owner,
// merge queue, deploy) and ⑧ learn and operate (the metrics store).
module.exports = {
  name: 'af18c_s2_hld',
  title: 'An issue-to-PR factory for 1,000 repos',
  desc: 'High-level design of the factory. Signals (issues, alerts and scheduled jobs) enter station 1, intake: dedupe, then add the owner and criteria. Station 2, triage and route, sets the risk tier from 0 to 3; tier 3 or vague work leaves the line with an analysis and a plan only, and a person acts. Tier 0 to 2 work enters a queue with a fair share per team and at most 2 runs per repo. A durable workflow holds one run per issue, with idempotent retries. Inside a sandbox (a fresh devbox, no secrets, an allow-listed network), agent loops do station 3, plan, where a person approves tier-2 plans, and station 4, execute; each run is capped at 40 calls, 30 minutes and USD 5. Outside the sandbox, station 5, judge, runs independent CI, security scans and a read-only review agent; green is evidence, not proof. Failures go to station 6, repair, and back to the judge; after 2 CI or 3 review rounds the run stops and hands the issue to the owner. When the judge is green, station 7: the owner reviews the draft PR, a merge queue rebases on main, re-runs CI and merges, and a staged deploy ships it with rollback ready. Station 8, a metrics store, logs every run and the funnel to kept PRs; lessons go back into AGENTS.md and skills.',
  width: 860,
  height: 878,
  draw(k) {
    const T = k.TONES;
    const tag = (x, y, s, o = {}) => {
      const size = o.size || 15, w = k.textWidth(s, size, 700) + 14, h = 24;
      const x0 = o.right ? x - w : x;
      k.rect(x0, y - h / 2, w, h, { fill: '#ffffff', r: 6 });
      k.text(x0 + 7, y, s, { size, weight: o.weight ?? 700, color: o.color || T.gray.text });
    };
    const B = (x, y, w, h, tone, label, sub, o = {}) =>
      k.box(x, y, w, h, { tone, label, sub, size: 16, subSize: 15, subColor: k.INK, fill: o.fill });

    k.title('An issue-to-PR factory for 1,000 repos',
      'Code moves each issue along; agents work only in the orange boxes; people own every merge.',
      { size: 22, subSize: 15 });

    // ── ① ② and the exit for work the agent must not do ──
    const AY = 96, AH = 78;
    const sig = B(24, AY, 150, AH, 'blue', 'Signals', 'issues, alerts,\nscheduled jobs');
    const s1 = B(201, AY, 190, AH, 'gray', '① Intake', 'dedupe; add owner\nand criteria', { fill: '#ffffff' });
    const s2 = B(418, AY, 200, AH, 'gray', '② Triage and route', 'tier 0–3; code,\nagent or person', { fill: '#ffffff' });
    const ex = B(645, AY, 191, AH, 'red', 'Tier 3 or vague', 'analysis and plan\nonly; a person acts');
    k.arrow(sig.right + 2, sig.cy, s1.x - 2, s1.cy);
    k.arrow(s1.right + 2, s1.cy, s2.x - 2, s2.cy);
    k.arrow(s2.right + 2, s2.cy, ex.x - 2, ex.cy, { color: T.red.stroke });

    const q = k.box(24, 206, 812, 40, { tone: 'teal', label: 'Queue · fair share per team · at most 2 runs per repo', size: 16 });
    k.arrow(s2.cx, s2.bottom + 2, s2.cx, q.y - 2, { label: 'tier 0–2', labelSize: 15, labelDx: 44 });

    // ── The durable workflow ──
    k.group(24, 276, 812, 480, { tone: 'violet' });
    tag(820, 276, 'Durable workflow: one run per issue, idempotent retries', { right: true, color: T.violet.text });

    k.group(40, 304, 460, 226, { tone: 'teal', label: 'Sandbox', labelSize: 15 });
    tag(54, 530, 'fresh devbox · no secrets · allow-listed network', { weight: 600, color: T.teal.text });
    const RY1 = 330, RY2 = 432, BH = 80;
    const p3 = B(56, RY1, 210, BH, 'orange', '③ Plan', 'repo map, AGENTS.md;\ntier 2: a person\napproves');
    const p4 = B(294, RY1, 190, BH, 'orange', '④ Execute', 'the coding agent\nedits, runs tests');
    k.note(56, RY2, 210, BH, 'Caps per run:\n40 calls, 30 minutes,\nUSD 5', { tone: 'yellow', size: 15 });
    const p6 = B(294, RY2, 190, BH, 'orange', '⑥ Repair', 'fix CI failures and\nreview comments');
    k.arrow(160, q.bottom + 2, 160, p3.y - 2, { color: T.teal.stroke });
    k.arrow(p3.right + 2, p3.cy, p4.x - 2, p4.cy);

    // ⑤ Judge: outside the sandbox.
    const j5 = B(548, RY1, 272, RY2 + BH - RY1, 'blue', '⑤ Judge', 'independent CI\nsecurity scans\nreview agent (read-only)\n\ngreen is evidence,\nnot proof');
    k.arrow(p4.right + 2, p4.cy, j5.x - 2, p4.cy);
    k.arrow(j5.x - 2, p6.y + 22, p6.right + 2, p6.y + 22, { color: T.red.stroke });
    k.arrow(p6.right + 2, p6.y + 58, j5.x - 2, p6.y + 58);

    const cap = B(56, 560, 428, 60, 'red', 'Caps hit: stop, comment, hand to the owner', 'after 2 CI or 3 review rounds');
    k.arrow(456, p6.bottom + 2, 456, cap.y - 2, { color: T.red.stroke });

    // ⑦ Approve and ship: right to left under the judge.
    k.group(40, 646, 780, 96, { tone: 'green', label: '⑦ Approve and ship', labelSize: 15 });
    const SY = 664, SH = 64, SW = 230;
    const own = B(576, SY, SW, SH, 'green', 'Owner reviews', 'approves the draft PR\nor sends it back');
    const mq = B(316, SY, SW, SH, 'green', 'Merge queue', 'rebase on main,\nre-run CI, merge');
    const ship = B(56, SY, SW, SH, 'green', 'Ship', 'staged deploy;\nrollback ready');
    k.arrow(own.cx, j5.bottom + 2, own.cx, own.y - 2, { color: T.green.stroke, label: 'green', labelSize: 15 });
    k.arrow(own.x - 2, own.cy, mq.right + 2, mq.cy, { color: T.green.stroke });
    k.arrow(mq.x - 2, mq.cy, ship.right + 2, ship.cy, { color: T.green.stroke });

    // ⑧ Learn and operate.
    const m8 = k.box(24, 780, 812, 82, { tone: 'gray', fill: '#f9fafb', label: '⑧ Learn and operate · metrics store',
      sub: 'every run logs its trace, cost and outcome; the funnel runs from attempted to kept 30 days\nlessons go back into AGENTS.md and skills', size: 16, subSize: 15, subColor: k.INK });
    k.arrow(ship.cx, ship.bottom + 2, ship.cx, m8.y - 2, { dashed: true });
  },
};
