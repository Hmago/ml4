// Ch 18c §2.2 — the fix loops of an agentic factory as states, with their caps. A draft PR goes
// to CI; a real failure starts a CI repair round (at most 2), an infrastructure error gets one free
// re-run; a green build goes to the review agent, whose comments (and an owner's change requests)
// start a review repair round (at most 3). Every repair pushes a new commit and CI runs again.
// Each run stops at 40 model calls, 30 minutes or USD 5. Any cap ends in "escalate".
// ISSUE-4471 goes round each loop once: CI round 1 fixes lint, review round 1 adds a test.
module.exports = {
  name: 'af18c_s2_fixloop',
  title: 'The fix loops of an agentic factory, and when they stop',
  desc: 'The fix loops as states. Top row: station 4, a draft PR, opened once with an idempotency key; station 5, CI and scans on every push; station 5, the review agent; station 7, ready for the owner. An infrastructure error gets one free CI re-run. A real CI failure goes to station 6, CI repair, rounds 1 and 2 only, where the fixer gets the failing step; for ISSUE-4471 it fixes lint. Review comments and an owner\'s change requests go to station 6, review repair, rounds 1 to 3 only, one run per review; for ISSUE-4471 it adds an equal-dates test. Each repair pushes a new commit, and CI runs again. Still red after round 2, a fourth review round needed, or any run reaching 40 calls, 30 minutes or USD 5 leads to escalate: stop, comment with the cap hit, what was tried, the failing log, the cost so far and a next step, and assign the owning team. Footer: the counters live in the durable workflow, so a crash cannot reset them; the agent can never mark a test flaky or skip it, and only a person quarantines a flaky test.',
  width: 860,
  height: 668,
  draw(k) {
    const T = k.TONES;
    k.title('The fix loops, and when they stop',
      'Code counts every round; the model never decides to stop. Each orange arrow is a new commit.', { size: 22, subSize: 15 });
    const B = (x, y, w, h, tone, label, sub) => k.box(x, y, w, h, { tone, label, sub, size: 16, subSize: 15, subColor: k.INK });

    // Top row: the happy path.
    const Y = 150, H = 80, W = 176, X = [24, 236, 448, 660];
    const draft = B(X[0], Y, W, H, 'blue', '④ Draft PR', 'opened once, with\nan idempotency key');
    const ci = B(X[1], Y, W, H, 'teal', '⑤ CI + scans', 'runs on every push');
    const rev = B(X[2], Y, W, H, 'teal', '⑤ Review agent', 'comments, or no\nblocking issues');
    const ready = B(X[3], Y, W, H, 'green', '⑦ Ready for owner', 'a person reviews;\napproval → merge');
    k.arrow(draft.right + 2, draft.cy, ci.x - 2, ci.cy);
    k.arrow(ci.right + 2, ci.cy, rev.x - 2, rev.cy, { color: T.green.stroke });
    k.arrow(rev.right + 2, rev.cy, ready.x - 2, ready.cy, { color: T.green.stroke });

    // Infrastructure error: one free re-run, drawn as a loop over the CI box.
    k.arrow(ci.x + 30, Y - 2, ci.right - 30, Y - 2, { bend: 30, color: T.teal.stroke, label: 'infrastructure error: re-run once', labelSize: 15, labelDy: -8 });

    // Second row: the two repair states.
    const Y2 = 326, H2 = 96;
    const cirep = B(176, Y2, 268, H2, 'orange', '⑥ CI repair', 'rounds 1–2 only\nthe fixer gets the failing step\nISSUE-4471: fixes lint');
    const revrep = B(476, Y2, 360, H2, 'orange', '⑥ Review repair', 'rounds 1–3 only; one run per review\non the same branch\nISSUE-4471: adds an equal-dates test');

    k.arrow(ci.cx - 40, ci.bottom + 2, ci.cx - 40, cirep.y - 2, { color: T.red.stroke, label: 'real failure', labelSize: 15, labelDx: -58 });
    k.arrow(ci.cx + 30, cirep.y - 2, ci.cx + 30, ci.bottom + 2, { color: T.orange.stroke });
    k.arrow(rev.cx, rev.bottom + 2, rev.cx, revrep.y - 2, { color: T.red.stroke, label: 'comments', labelSize: 15, labelDx: 46 });
    k.arrow(ready.cx + 30, ready.bottom + 2, ready.cx + 30, revrep.y - 2, { color: T.red.stroke, label: 'changes requested', labelSize: 15, labelDx: -12 });
    k.arrow(revrep.x + 20, revrep.y - 2, ci.right - 14, ci.bottom + 2, { color: T.orange.stroke });

    // Escalation.
    const Y3 = 482;
    const esc = B(176, Y3, 660, 80, 'red', 'Escalate: stop and hand it to the owner', 'comment: the cap hit, what was tried, the failing log,\nthe cost so far and a next step; assign the owning team');
    k.arrow(cirep.cx, cirep.bottom + 2, cirep.cx, esc.y - 2, { color: T.red.stroke, label: 'still red after round 2', labelSize: 15 });
    k.arrow(revrep.cx, revrep.bottom + 2, revrep.cx, esc.y - 2, { color: T.red.stroke, label: 'a 4th round needed', labelSize: 15 });

    // Per-run budget, which can end any run.
    const cap = k.note(24, Y2, 128, H2, '≤ 40 calls\n≤ 30 minutes\n≤ USD 5', { title: 'Every run', tone: 'red', size: 15 });
    k.line(cap.x + 40, cap.y + cap.h, cap.x + 40, esc.y + 40, { color: T.red.stroke, width: 2.2 });
    k.arrow(cap.x + 40, esc.y + 40, esc.x - 2, esc.y + 40, { color: T.red.stroke });
    k.text(cap.x + 50, (cap.y + cap.h + esc.y) / 2 + 2, 'hit one', { size: 15, weight: 600, color: T.red.stroke });

    k.note(24, 588, 812, 62,
      'The counters belong to the PR and live in the durable workflow, so a crash can\u2019t reset them.\nThe agent can never mark a test flaky or skip it; a person quarantines a flaky test.',
      { tone: 'yellow', size: 15 });
  },
};
