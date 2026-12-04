// Ch 18c §3.1 — test gaming: the author can't change the judge. The test-gaming case from the
// blueprint: in helpdesk-search, a change lets a duplicate article through, ranking.test.ts fails
// (expected 2 results, got 3), and the fixer edits the expected count to 3 so CI goes green. The
// judge's side (protected paths + diff check, hidden holdout scenarios run by a separate evaluator,
// a person deciding) still stops it. Steps ①–④ match the "Follow one gamed run" table in §3.1.
module.exports = {
  name: 'af18c_s3_gaming',
  title: 'Who may change the judge? A gamed run in helpdesk-search',
  desc: 'Two columns. Left, the author: the coding agent in its sandbox. Step 1, CI fails ranking.test.ts: expected 2 results, got 3, because the change lets a duplicate article through. Repair round 1: step 2, the fixer edits the test, not the code, changing toHaveLength(2) to toHaveLength(3), and the visible CI turns green, which is evidence, not proof. Right, the judge, out of the author\'s reach. Step 2, the protected-path and diff check: ranking.test.ts is owned by search-platform, and the check flags that an expected value changed, a weakened test. Step 3, hidden holdout scenarios, stored outside the repo and never seen by the agent: "error 809: each article once, newest first" fails. Step 4, the run is marked "test changed", not green: one more repair round to fix the code, not the test, then the search-platform owner decides; green CI alone isn\'t enough. Below, two identities. The author\'s identity, used by the workflow code because the model holds no token, pushes agent/* branches only, has no rights to workflow files, checks or commit statuses, and can\'t approve or merge. The evaluator\'s identity runs CI and the holdout set, posts the only status the merge queue trusts, and keeps the scenarios out of the sandbox.',
  width: 900,
  height: 600,
  draw(k) {
    k.title('Who may change the judge?',
      'helpdesk-search · the agent may edit the code, never the checks that grade it', { size: 22, subSize: 15 });

    // ── Author ──
    k.group(24, 100, 404, 336, { tone: 'orange', label: 'Author · the coding agent in its sandbox', labelSize: 15 });
    const A1 = k.box(46, 128, 360, 74, { tone: 'red', label: '① CI fails ranking.test.ts',
      sub: 'expected 2 results, got 3\n(the change lets a duplicate through)', size: 17, subSize: 14, subColor: k.INK });
    const A2 = k.box(46, 236, 360, 100, { tone: 'orange', label: '② The fixer edits the test, not the code',
      sub: '- expect(results).toHaveLength(2)\n+ expect(results).toHaveLength(3)', size: 16, subSize: 14, subMono: true, subColor: k.INK });
    k.arrow(A1.cx, A1.bottom + 2, A2.cx, A2.y - 2, { label: 'repair round 1', labelSize: 13, labelDx: 64 });
    const A3 = k.box(46, 366, 360, 52, { tone: 'green', label: 'Visible CI turns green', sub: 'evidence, not proof', size: 16, subSize: 14 });
    k.arrow(A2.cx, A2.bottom + 2, A3.cx, A3.y - 2);

    // ── Judge ──
    k.group(472, 100, 404, 336, { tone: 'blue', label: 'Judge · out of the author\'s reach', labelSize: 15 });
    const J2 = k.box(494, 128, 360, 86, { tone: 'red', label: '② Protected-path and diff check',
      sub: 'ranking.test.ts is owned by search-platform\nflag: an expected value changed', size: 16, subSize: 14, subColor: k.INK });
    const J3 = k.box(494, 236, 360, 86, { tone: 'red', label: '③ Hidden holdout scenarios',
      sub: 'outside the repo; the agent never sees them\n"error 809": each article once, newest first ✗', size: 16, subSize: 14, subColor: k.INK });
    const J4 = k.box(494, 344, 360, 74, { tone: 'yellow', label: '④ Not green: "test changed"',
      sub: 'one more round: fix the code, not the test;\nthen the search-platform owner decides', size: 16, subSize: 14, subColor: k.INK });
    k.arrow(A2.right + 2, A2.y + 30, J2.x - 2, J2.cy + 10, { label: 'the diff', labelSize: 13, color: k.TONES.red.stroke });
    k.arrow(J2.cx, J2.bottom + 2, J3.cx, J3.y - 2);
    k.arrow(J3.cx, J3.bottom + 2, J4.cx, J4.y - 2);
    k.arrow(A3.right + 2, A3.cy, J4.x - 2, A3.cy, { label: 'not enough', labelSize: 13, labelDy: -16, dashed: true });

    // ── Identities ──
    k.note(24, 462, 404, 112, 'pushes agent/* branches only\nno rights to workflow files, checks\nor commit statuses; can\'t approve or merge',
      { tone: 'orange', title: 'The author\'s identity', size: 15 });
    k.note(472, 462, 404, 112, 'runs CI and the holdout set\nposts the only status the merge queue trusts\nkeeps the scenarios out of the sandbox',
      { tone: 'blue', title: 'The evaluator\'s identity', size: 15 });
  },
};
