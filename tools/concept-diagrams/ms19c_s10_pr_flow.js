// Ch 19c §10.4 A pull-request review-and-merge agent: deterministic checks first, a read-only review that
// writes only a label and comments, and a merge gate written in code; code owners approve tiers 2–3.
module.exports = {
  name: 'ms19c_s10_pr_flow',
  title: 'Review everything, merge only the safe ones',
  desc: "A pull request runs checks first; a failure is commented with no model call. The agent gathers context read-only, classifies risk with rules first, and posts a few comments and one label through safe outputs. A merge gate in plain code merges tiers 0 and 1 and sends tiers 2 and 3 to code owners.",
  width: 850,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('Review everything, merge only the safe ones', 'The model comments and labels. Code decides the merge. People approve the risky tiers.', { size: 22, subSize: 15 });

    const Y1 = 104, H = 88;
    const pr = k.box(16, Y1, 150, H, { tone: 'gray', label: 'Pull request', sub: 'opened or\nupdated', size: 16, subSize: 15 });
    const ck = k.box(196, Y1, 186, H, { tone: 'green', label: 'Checks first', sub: 'CI · tests · lint\nsecret scans', size: 16, subSize: 15 });
    const cx = k.box(412, Y1, 196, H, { tone: 'blue', label: 'Gather context', sub: 'read-only: diff,\nissue, owners', size: 16, subSize: 15 });
    const rk = k.box(638, Y1, 196, H, { tone: 'yellow', label: 'Classify risk', sub: 'tier 0\u20133: rules first;\nthe model may only raise', size: 16, subSize: 15 });
    k.arrow(pr.right + 2, Y1 + 44, ck.x - 2, Y1 + 44);
    k.arrow(ck.right + 2, Y1 + 44, cx.x - 2, Y1 + 44, { color: T.green.stroke });
    k.arrow(cx.right + 2, Y1 + 44, rk.x - 2, Y1 + 44);

    const fail = k.box(196, 232, 186, 72, { tone: 'red', label: 'Comment the failure', sub: 'stop: no model call', size: 15, subSize: 15 });
    k.arrow(ck.cx, ck.bottom + 2, fail.cx, fail.y - 2, { color: T.red.stroke, label: 'fail', labelSize: 14 });

    const Y2 = 300;
    const rv = k.box(638, Y2, 196, 96, { tone: 'violet', label: 'Review', sub: 'a few line comments\n+ one risk label,\nvia safe outputs', size: 16, subSize: 15 });
    const gate = k.box(412, Y2, 196, 96, { tone: 'orange', label: 'Merge gate', sub: 'plain code reads\nthe label + checks', size: 16, subSize: 15 });
    k.arrow(rk.cx, rk.bottom + 2, rv.cx, rv.y - 2);
    k.arrow(rv.x - 2, Y2 + 48, gate.right + 2, Y2 + 48);

    const mq = k.box(16, 336, 300, 60, { tone: 'green', label: 'Tier 0\u20131, all green', sub: 'auto-merge via the merge queue', size: 15, subSize: 15 });
    const co = k.box(16, 420, 300, 60, { tone: 'red', label: 'Tier 2\u20133', sub: 'code owners approve, then merge', size: 15, subSize: 15 });
    k.arrow(gate.x - 2, Y2 + 40, mq.right + 2, mq.cy, { color: T.green.stroke });
    k.arrow(gate.x - 2, Y2 + 72, co.right + 2, co.cy, { color: T.red.stroke });

    k.text(638, 440, 'The agent holds read-only\ntokens; a separate job\nposts its comments.', { size: 15, color: k.MUTED, weight: 600 });
  },
};
