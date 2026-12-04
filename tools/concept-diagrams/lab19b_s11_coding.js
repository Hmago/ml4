// Ch 19b §11.3 — HLD of a coding agent that turns an issue into a draft PR, numbered like the
// worked example (issue #212): ① trigger, ② sandbox, ③ plan, ④ run tests, ⑤ fix, ⑥ judge,
// ⑦ branch + draft PR, ⑧ CI + review, ⑨ review comments start a new run. A cap ends the loop.
module.exports = {
  name: 'lab19b_s11_coding',
  title: 'A coding agent: an issue in, a draft PR out, with the tests as the judge',
  desc: 'High-level design of a coding agent in nine numbered steps. Step 1, an issue with a clear goal and acceptance criteria is assigned to the agent. Step 2, a sandbox starts: a fresh container per issue with a fresh copy of the repository, no production secrets and a network limited to an allow-list. Inside the sandbox: step 3, plan, the model reads the issue, AGENTS.md and the code; step 4, run the tests with a fixed command; if they are red, step 5, fix: read the failures and edit files inside the repository only, then run the tests again. When the model says it is done, step 6, the judge, re-runs the tests itself; if they are still red the failures go back to step 5. If a cap is hit (40 model calls, 30 minutes or USD 5), the run stops and comments on the issue with its log. When the judge sees green, step 7, code pushes a branch and opens a draft PR. Step 8, CI runs and a person reviews; only people merge, and branch protection blocks the agent. Step 9, review comments start a new run on the same branch. Footer: the controls live outside the model: a GitHub App token for one repository that expires in an hour, branch protection, every command and outbound request logged, tests decide "done", people merge.',
  width: 860,
  height: 650,
  draw(k) {
    k.title('A coding agent: an issue in, a draft PR out',
      'The tests judge the work; people merge it. Every control sits outside the model.', { size: 22 });

    const issue = k.box(20, 176, 176, 100, { tone: 'blue', label: '① Issue assigned', sub: 'clear goal and\nacceptance criteria', size: 17, subSize: 14 });

    // ② The sandbox and the loop inside it.
    k.group(216, 100, 424, 440, { label: '② Sandbox: a fresh container per issue', tone: 'teal', labelSize: 15 });
    k.note(234, 120, 388, 52, 'Fresh copy of the repo · no production secrets\nNetwork: allow-list only', { tone: 'teal', size: 14 });
    const LX = 246, W = 160, H = 56;
    const plan = k.box(LX, 196, W, H, { tone: 'gray', label: '③ Plan', sub: 'issue, AGENTS.md, code', size: 17, subSize: 13 });
    const test = k.box(LX, 284, W, H, { tone: 'teal', label: '④ Run tests', sub: 'fixed command', size: 17, subSize: 14 });
    const fix = k.box(LX, 372, W, H, { tone: 'orange', label: '⑤ Fix', sub: 'read failures, edit', size: 17, subSize: 14 });
    const judge = k.box(488, 284, 132, H, { tone: 'green', label: '⑥ Judge', sub: 're-runs the tests', size: 17, subSize: 13 });
    k.arrow(issue.right + 2, plan.cy, plan.x - 2, plan.cy, { color: k.TONES.blue.stroke });
    k.arrow(plan.cx, plan.bottom + 2, test.cx, test.y - 2);
    k.arrow(test.cx, test.bottom + 2, fix.cx, fix.y - 2, { label: 'red', labelDx: 22, color: k.TONES.red.stroke });
    const gx = 230; // loop back from ⑤ to ④ along the left edge
    k.line(fix.x - 2, fix.cy, gx, fix.cy, { color: '#4b5563', width: 2.2 });
    k.line(gx, fix.cy, gx, test.cy, { color: '#4b5563', width: 2.2 });
    k.arrow(gx, test.cy, test.x - 2, test.cy, { color: '#4b5563' });
    k.arrow(test.right + 2, test.cy, judge.x - 2, judge.cy, { label: 'done?' });
    k.arrow(judge.cx, judge.bottom + 2, fix.right + 2, fix.cy, { color: k.TONES.red.stroke, label: 'still red', labelDx: 8, labelDy: 4 });

    const cap = k.box(LX, 462, 374, 58, { tone: 'red', label: 'Cap hit: stop, comment on the issue', sub: '40 calls · 30 min · USD 5', size: 16, subSize: 14 });
    k.arrow(fix.cx, fix.bottom + 2, fix.cx, cap.y - 2, { color: k.TONES.red.stroke });

    // ⑦–⑨ outside the sandbox.
    const RX = 660, RW = 164;
    const again = k.box(RX, 120, RW, 84, { tone: 'yellow', label: '⑨ Review comments', sub: 'start a new run\non the same branch', size: 16, subSize: 14 });
    const pr = k.box(RX, test.cy - 38, RW, 76, { tone: 'green', label: '⑦ Branch + draft PR', sub: 'code pushes it;\ndraft: true', size: 16, subSize: 14 });
    const review = k.box(RX, 400, RW, 96, { tone: 'blue', label: '⑧ CI + review', sub: 'a person reviews\nand merges; the\nagent never can', size: 16, subSize: 14 });
    k.arrow(judge.right + 2, judge.cy, pr.x - 2, pr.cy, { color: k.TONES.green.stroke, label: 'green' });
    k.arrow(pr.cx, pr.bottom + 2, review.cx, review.y - 2);
    const mx = 846;
    k.line(review.right + 2, review.cy, mx, review.cy, { color: k.TONES.yellow.stroke, width: 2.2, dashed: true });
    k.line(mx, review.cy, mx, again.cy, { color: k.TONES.yellow.stroke, width: 2.2, dashed: true });
    k.arrow(mx, again.cy, again.right + 2, again.cy, { color: k.TONES.yellow.stroke, dashed: true });
    k.arrow(again.x - 2, again.cy + 22, plan.right + 2, plan.cy, { color: k.TONES.yellow.stroke, dashed: true });

    k.note(20, 562, 820, 66,
      'Controls outside the model: a GitHub App token for one repo that expires in an hour,\nbranch protection, every command and outbound request logged, tests decide "done", people merge.',
      { tone: 'yellow', size: 15 });
  },
};