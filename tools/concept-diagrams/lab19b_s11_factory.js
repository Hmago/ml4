// Ch 19b §11.5 — HLD of the mini factory, numbered like Ch 18c's eight stations and the worked
// example (ISSUE-212): ① intake, ② triage and route, ③ plan, ④ execute, ⑤ judge (CI, then the
// §10 review passes), ⑥ repair within caps, ⑦ draft PR opened once by code, ⑧ funnel counters.
module.exports = {
  name: 'lab19b_s11_factory',
  title: 'A mini factory: one issue down a fixed line of stations',
  desc: 'High-level design of the mini factory in eight numbered stations. Step 1, intake: code claims the run key ISSUE-212:attempt-1, so a repeated event is skipped. Step 2, triage and route: the triage automation from section 11.1 labels the issue, and code turns the area label into a risk tier and routes it. A tier 3 issue gets an analysis comment only, with no sandbox and no PR; a tier 2 issue, or one not labelled agent-ok, is left to people; tier 0 or 1 goes on to the sandbox from section 11.3. Inside the sandbox: step 3, plan: the fixer reads the issue and the code; step 4, execute: the fix loop runs until the repository\'s tests pass; step 5, judge: CI runs the repository\'s tests and lint, then three review passes from section 10 read the diff. If a judge has findings, step 6, repair: a fresh fixer run gets the issue and the findings and goes back to step 4. If the caps are hit (2 CI rounds or 3 review rounds), the factory escalates: it comments, labels the issue and opens no PR. When both judges are clean, step 7: code opens one draft PR, and people review and merge it. Step 8, a funnel counts each stage once per run key: received, attempted, passed CI, passed review, draft PR. A note lists the idempotency keys: the run key ISSUE-212:attempt-1 and the PR key ISSUE-212:attempt-1:open-pr, which also names the branch.',
  width: 880,
  height: 640,
  draw(k) {
    k.title('A mini factory: one issue down a fixed line',
      'Code owns the order, the caps and every write to GitHub; models work inside the stations.', { size: 22 });

    const H = 80;
    const intake = k.box(20, 112, 156, H, { tone: 'blue', label: '① Intake', sub: 'claim the run key;\na repeat is skipped', size: 17, subSize: 13 });
    const tri = k.box(196, 112, 180, H, { tone: 'violet', label: '② Triage + route', sub: 'labels (§11.1) set\nthe tier; code routes', size: 16, subSize: 13 });
    k.arrow(intake.right + 2, intake.cy, tri.x - 2, tri.cy, { color: k.TONES.blue.stroke });

    // Off the line: tier 3 and work that stays with people.
    const t3 = k.box(20, 246, 156, 70, { tone: 'red', label: 'Tier 3', sub: 'an analysis comment;\nno sandbox, no PR', size: 16, subSize: 13 });
    const ppl = k.box(196, 246, 180, 70, { tone: 'gray', label: 'Tier 2, not agent-ok', sub: 'left to people', size: 15, subSize: 13 });
    k.arrow(tri.x + 24, tri.bottom + 2, t3.cx + 24, t3.y - 2, { color: k.TONES.red.stroke });
    k.arrow(tri.cx + 30, tri.bottom + 2, tri.cx + 30, ppl.y - 2);

    // ③–⑥ inside the sandbox.
    k.group(424, 90, 436, 318, { label: '③–⑥ Sandbox (§11.3)', tone: 'teal', labelSize: 15 });
    const plan = k.box(444, 112, 160, H, { tone: 'gray', label: '③ Plan', sub: 'read the issue\nand the code', size: 17, subSize: 13 });
    const exec = k.box(680, 112, 160, H, { tone: 'teal', label: '④ Execute', sub: 'fix loop until the\nrepo\'s tests pass', size: 17, subSize: 13 });
    const judge = k.box(680, 296, 160, 92, { tone: 'green', label: '⑤ Judge', sub: 'CI: tests + lint,\nthen 3 review\npasses (§10)', size: 17, subSize: 13 });
    const fix = k.box(444, 296, 160, 92, { tone: 'orange', label: '⑥ Repair', sub: 'a fresh fixer run\nwith the issue and\nthe findings', size: 17, subSize: 13 });
    k.arrow(tri.right + 2, tri.cy, plan.x - 2, plan.cy, { color: k.TONES.green.stroke, label: 'tier 0–1', labelDy: -16 });
    k.arrow(plan.right + 2, plan.cy, exec.x - 2, exec.cy);
    k.arrow(exec.cx, exec.bottom + 2, judge.cx, judge.y - 2, { label: 'tests green', labelDx: 0 });
    k.arrow(judge.x - 2, judge.cy, fix.right + 2, fix.cy, { color: k.TONES.red.stroke, label: 'findings', labelDy: -16 });
    k.arrow(fix.right - 20, fix.y - 2, exec.x + 20, exec.bottom + 2, { color: k.TONES.orange.stroke, dashed: true });

    // Ways out of the sandbox.
    const cap = k.box(444, 444, 160, 76, { tone: 'red', label: 'Cap hit: escalate', sub: '2 CI or 3 review\nrounds; no PR', size: 15, subSize: 13 });
    const pr = k.box(680, 444, 160, 76, { tone: 'green', label: '⑦ Draft PR', sub: 'code opens it once;\npeople review, merge', size: 16, subSize: 13 });
    k.arrow(fix.cx, fix.bottom + 2, cap.cx, cap.y - 2, { color: k.TONES.red.stroke });
    k.arrow(judge.cx, judge.bottom + 2, pr.cx, pr.y - 2, { color: k.TONES.green.stroke, label: 'clean' });

    k.note(20, 350, 356, 150,
      'Run: ISSUE-212:attempt-1\n(claimed before any work)\n\nPR: ISSUE-212:attempt-1:open-pr\n(the branch is named after it,\nso a retry finds the same PR)',
      { tone: 'blue', title: 'Idempotency keys', size: 14 });

    k.note(20, 548, 820, 70,
      'received → attempted → passed CI → passed review → draft PR; also escalated, analysis only, failed.\nEach stage counts a run key once, so a retried run never inflates the numbers.',
      { tone: 'yellow', title: '⑧ Funnel', size: 14 });
  },
};
