// Ch 18c §2.2 — the fix loops of an agentic factory as states, with their caps. A draft PR goes
// to CI; a real failure starts a CI repair round (at most 2), an infrastructure error gets one free
// re-run; a green build goes to the review agent, whose comments (and later an owner's change
// requests) start a review repair round (at most 3). Every repair pushes to the same branch and CI
// runs again. Each run stops at 40 model calls, 30 minutes or USD 5 (Ch 19b §11.3). Any cap ends
// in "escalate". ISSUE-4471 goes round each loop once: CI round 1 fixes lint, review round 1 adds
// the equal-dates test. State badges use the station numbers ④–⑦ of the chapter map.
module.exports = {
  name: 'af18c_s2_fixloop',
  title: 'The fix loops of an agentic factory, and when they stop',
  desc: 'A state diagram of the fix loops, with their caps. Top row, left to right: station 4, a draft PR, opened once with an idempotency key; station 5, CI and security scans, which run on every push; station 5, the review agent; station 7, ready for the owner: a person reviews, and an approval goes to the merge queue. A loop over CI says an infrastructure error, such as a lost runner, gets one free re-run. From CI, a real failure goes down to station 6, CI repair: rounds 1 and 2 only; the fixer gets the failing step and pushes a new commit, which goes back to CI. For ISSUE-4471, round 1 fixes a lint error. From the review agent, comments go down to station 6, review repair, and so do an owner\'s change requests: one new run per review, on the same branch, rounds 1 to 3 only; its new commit goes back to CI. For ISSUE-4471, round 1 adds a test with equal dates. If CI is still red after repair round 2, or a fourth review round would be needed, or any run reaches 40 model calls, 30 minutes or USD 5, the PR goes to escalate: the factory stops, comments on the issue with the cap it hit, what was tried, the failing log, the cost so far and a suggested next step, and assigns the owning team. Footer: the counters belong to the PR and live in the durable workflow, so a crash or a retry cannot reset them; the agent can never mark a test flaky or skip it.',
  width: 860,
  height: 690,
  draw(k) {
    const T = k.TONES;
    k.title('The fix loops, and when they stop',
      'Code moves the PR between states and counts every round. The model never decides to stop.', { size: 22, subSize: 15 });
    k.legend(32, 104, [
      { tone: 'teal', label: 'checks: CI and the review agent' },
      { tone: 'orange', label: 'fixer runs, each with its own budget' },
      { tone: 'red', label: 'stop' },
    ], { size: 14 });

    // Top row: the happy path.
    const Y = 176, H = 80;
    const draft = k.box(20, Y, 150, H, { tone: 'blue', label: '④ Draft PR', sub: 'opened once, with\nan idempotency key', size: 17, subSize: 13, subColor: k.INK });
    const ci = k.box(214, Y, 170, H, { tone: 'teal', label: '⑤ CI + scans', sub: 'runs on every push', size: 17, subSize: 13, subColor: k.INK });
    const rev = k.box(428, Y, 170, H, { tone: 'teal', label: '⑤ Review agent', sub: 'comments, or no\nblocking issues', size: 17, subSize: 13, subColor: k.INK });
    const ready = k.box(642, Y, 198, H, { tone: 'green', label: '⑦ Ready for the owner', sub: 'a person reviews;\napproval → merge queue', size: 16, subSize: 13, subColor: k.INK });
    k.arrow(draft.right + 2, draft.cy, ci.x - 2, ci.cy);
    k.arrow(ci.right + 2, ci.cy, rev.x - 2, rev.cy, { color: T.green.stroke, label: 'green', labelDy: -16 });
    k.arrow(rev.right + 2, rev.cy, ready.x - 2, ready.cy, { color: T.green.stroke, label: 'clean', labelDy: -16 });

    // Infrastructure error: one free re-run, drawn as a loop over the CI box.
    k.arrow(ci.x + 34, Y - 2, ci.right - 34, Y - 2, { bend: 34, color: T.teal.stroke, label: 'infrastructure error: re-run once', labelSize: 13, labelDy: -10 });

    // Second row: the two repair states.
    const Y2 = 340, H2 = 92;
    const cirep = k.box(184, Y2, 230, H2, { tone: 'orange', label: '⑥ CI repair', sub: 'rounds 1–2 only; the fixer\ngets the failing step\nISSUE-4471: fixes lint', size: 17, subSize: 13, subColor: k.INK });
    const revrep = k.box(470, Y2, 300, H2, { tone: 'orange', label: '⑥ Review repair', sub: 'one new run per review, same branch;\nrounds 1–3 only\nISSUE-4471: adds an equal-dates test', size: 17, subSize: 13, subColor: k.INK });

    k.arrow(ci.cx - 34, ci.bottom + 2, ci.cx - 34, cirep.y - 2, { color: T.red.stroke, label: 'real failure', labelDx: -6 });
    k.arrow(ci.cx + 40, cirep.y - 2, ci.cx + 40, ci.bottom + 2, { color: T.orange.stroke, label: 'new commit', labelDx: 8 });
    k.arrow(rev.cx + 10, rev.bottom + 2, rev.cx + 10, revrep.y - 2, { color: T.orange.stroke, label: 'comments' });
    k.arrow(ready.x + 70, ready.bottom + 2, ready.x + 70, revrep.y - 2, { color: T.orange.stroke, label: 'changes requested', labelDx: 6 });
    k.arrow(revrep.x - 2, revrep.y + 14, ci.right + 2, ci.bottom - 6, { color: T.orange.stroke, label: 'new commit', labelDx: 6, labelDy: 8 });

    // Escalation.
    const Y3 = 500, H3 = 76;
    const esc = k.box(184, Y3, 586, H3, { tone: 'red', label: 'Escalate: stop and hand it to the owner', sub: 'comment on the issue: the cap hit, what was tried, the failing log,\nthe cost so far and a next step; assign the owning team', size: 17, subSize: 13, subColor: k.INK });
    k.arrow(cirep.cx, cirep.bottom + 2, cirep.cx, esc.y - 2, { color: T.red.stroke, label: 'still red after round 2' });
    k.arrow(revrep.cx, revrep.bottom + 2, revrep.cx, esc.y - 2, { color: T.red.stroke, label: 'a 4th round needed' });

    // Per-run budget, which can end any run.
    const cap = k.note(20, Y2, 148, 112, '≤ 40 model calls\n≤ 30 minutes\n≤ USD 5', { title: 'Every run', tone: 'red', size: 14 });
    k.line(cap.x + cap.w / 2, cap.y + cap.h, cap.x + cap.w / 2, esc.y + esc.h / 2, { color: T.red.stroke, width: 2.2 });
    k.arrow(cap.x + cap.w / 2, esc.y + esc.h / 2, esc.x - 2, esc.y + esc.h / 2, { color: T.red.stroke });
    k.text(cap.x + cap.w / 2 + 8, (cap.y + cap.h + esc.y) / 2 + 12, 'hit one', { size: 13, weight: 600, color: T.red.stroke });

    k.note(20, 604, 820, 66,
      'The counters belong to the PR and live in the durable workflow, so a crash cannot reset them.\nThe agent can never mark a test flaky or skip it; a person quarantines a flaky test.',
      { tone: 'yellow', size: 14 });
  },
};
