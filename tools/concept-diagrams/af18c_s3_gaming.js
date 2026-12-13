// Ch 18c §3.1 — test gaming: the author can't change the judge. In helpdesk-search a change lets a
// duplicate article through, ranking.test.ts fails (expected 2 results, got 3), and the fixer edits
// the expected count to 3 so the visible CI goes green. The judge's side — the diff check on
// protected paths, hidden holdout scenarios run by a separate evaluator, and a person deciding —
// still stops it. Below: the two identities that keep author and judge apart.
module.exports = {
  name: 'af18c_s3_gaming',
  title: 'Who may change the judge? A gamed run in helpdesk-search',
  desc: 'Two columns. Left, the author: the coding agent in its sandbox. Step 1, CI fails ranking.test.ts: expected 2 results, got 3, because the change lets a duplicate article through. In repair round 1, step 2, the fixer edits the test, not the code, changing toHaveLength(2) to toHaveLength(3), and the visible CI turns green, which is evidence, not proof. Right, the judge, out of the author\'s reach. Step 2, the diff check on protected paths: ranking.test.ts is owned by search-platform, and an expected value changed. Step 3, hidden holdout scenarios, kept outside the repo and never seen by the agent: "each article once, newest first" fails. Step 4, the run is marked "test changed", not green: one more round to fix the code, not the test, then the search-platform owner decides. Below, two identities. The author\'s identity pushes agent/* branches only, has no rights to CI files, checks or statuses, and cannot approve or merge. The evaluator\'s identity runs CI and the holdout set, posts the only status the merge queue trusts, and keeps the scenarios out of the sandbox.',
  width: 860,
  height: 604,
  draw(k) {
    const T = k.TONES;
    k.title('Who may change the judge?',
      'helpdesk-search · the agent may edit the code, never the checks that grade it', { size: 22, subSize: 15 });
    const B = (x, y, w, h, tone, label, sub, o = {}) =>
      k.box(x, y, w, h, { tone, label, sub, size: 16, subSize: 15, subColor: k.INK, subMono: o.mono });

    // ── Author ──
    k.group(24, 102, 390, 340, { tone: 'orange', label: 'Author · the coding agent in its sandbox', labelSize: 15 });
    const A1 = B(40, 128, 358, 74, 'red', '1 · CI fails ranking.test.ts', 'expected 2 results, got 3\n(the change lets a duplicate through)');
    const A2 = B(40, 238, 358, 88, 'orange', '2 · The fixer edits the test, not the code', '- expect(results).toHaveLength(2)\n+ expect(results).toHaveLength(3)', { mono: true });
    const A3 = B(40, 362, 358, 60, 'green', 'Visible CI turns green', 'evidence, not proof');
    k.arrow(A1.cx, A1.bottom + 2, A2.cx, A2.y - 2, { label: 'repair round 1', labelSize: 15, labelDx: 70 });
    k.arrow(A2.cx, A2.bottom + 2, A3.cx, A3.y - 2);

    // ── Judge ──
    k.group(446, 102, 390, 340, { tone: 'blue', label: 'Judge · out of the author\u2019s reach', labelSize: 15 });
    const J2 = B(462, 128, 358, 80, 'red', '2 · Diff check on protected paths', 'ranking.test.ts is owned by\nsearch-platform; an expected value changed');
    const J3 = B(462, 236, 358, 80, 'red', '3 · Hidden holdout scenarios', 'outside the repo; the agent never sees them\n"each article once, newest first" ✗');
    const J4 = B(462, 344, 358, 80, 'yellow', '4 · Marked "test changed", not green', 'one more round: fix the code, not the test;\nthen the search-platform owner decides');
    k.arrow(A2.right + 2, A2.y + 24, J2.x - 2, J2.cy + 12, { color: T.red.stroke });
    k.arrow(J2.cx, J2.bottom + 2, J3.cx, J3.y - 2);
    k.arrow(J3.cx, J3.bottom + 2, J4.cx, J4.y - 2);

    // ── Identities ──
    k.note(24, 466, 390, 118, 'pushes agent/* branches only\nno rights to CI files, checks or statuses\ncan\u2019t approve or merge',
      { tone: 'orange', title: 'The author\u2019s identity', size: 15 });
    k.note(446, 466, 390, 118, 'runs CI and the holdout set\nposts the only status the merge queue trusts\nkeeps the scenarios out of the sandbox',
      { tone: 'blue', title: 'The evaluator\u2019s identity', size: 15 });
  },
};
