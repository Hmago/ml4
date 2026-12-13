// Ch 18c §1.2 — the eight stations of a factory line as cards: each does one job and stops one
// kind of problem. Below: a check is cheaper the earlier it catches a bad job (② vs ⑦).
const CARDS = [
  ['gray', '① Intake', 'merge duplicates;\nadd owner, criteria', 'duplicate runs,\nownerless work'],
  ['gray', '② Triage and route', 'set the risk tier;\nchoose the route', 'vague or unsafe\nwork'],
  ['orange', '③ Plan', 'read the code;\nwrite a short plan', 'wide, unfocused\nchanges'],
  ['orange', '④ Execute', 'edit and test in\na fresh sandbox', 'changes that\nnever ran'],
  ['gray', '⑤ Judge', 'CI, scans and a\nreview agent', 'broken builds,\nmissed cases'],
  ['orange', '⑥ Repair', 'fix failures,\nwithin caps', 'endless retry\nloops'],
  ['yellow', '⑦ Approve and ship', 'owner review;\nre-test on main', 'unowned or stale\nchanges'],
  ['gray', '⑧ Learn and operate', 'log cost and\noutcome', 'a line nobody\ncan measure'],
];

module.exports = {
  name: 'af18c_s1_stations',
  title: 'Eight stations, one check each',
  desc: 'Eight station cards in two rows, each with its job and the problem it stops. Intake merges duplicates and adds the owner and criteria; it stops duplicate runs and ownerless work. Triage and route sets the risk tier and the route; it stops vague or unsafe work. Plan, an agent loop, reads the code and writes a short plan; it stops wide, unfocused changes. Execute, an agent loop, edits and tests in a fresh sandbox; it stops changes that never ran. Judge runs CI, scans and a review agent; it stops broken builds and missed cases. Repair, an agent loop, fixes failures within caps; it stops endless retry loops. Approve and ship, a person, reviews and re-tests on main; it stops unowned or stale changes. Learn and operate logs cost and outcome; it stops a line nobody can measure. Below: triage rejecting a vague issue costs about nothing, while catching a bad PR at review costs about 15 engineer-minutes, so the later the catch, the higher the cost.',
  width: 860,
  height: 556,
  draw(k) {
    const T = k.TONES;
    k.title('Eight stations, one check each',
      'Code moves the work from ① to ⑧. A job moves on only when the station\u2019s check passes.', { size: 22, subSize: 15 });

    const W = 191, GAP = 16, H = 156, Y = [104, 278];
    CARDS.forEach(([tone, label, job, stops], i) => {
      const x = 24 + (i % 4) * (W + GAP), y = Y[Math.floor(i / 4)], t = T[tone];
      k.rect(x, y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(x + 12, y + 24, label, { size: 16, weight: 700, color: t.text });
      k.text(x + 12, y + 42, job, { size: 15, baseline: 'top' });
      k.line(x + 12, y + 92, x + W - 12, y + 92, { color: t.stroke, width: 1, opacity: 0.5 });
      k.text(x + 12, y + 100, 'stops', { size: 15, weight: 700, color: T.red.text, baseline: 'top' });
      k.text(x + 62, y + 100, stops, { size: 15, color: T.red.text, baseline: 'top' });
    });

    // The cost of a late catch.
    const CY = 470;
    const a = k.chip(24, CY, '② rejects a vague issue: ≈ free', { tone: 'green', size: 15, h: 36 });
    const bw = k.textWidth('⑦ catches a bad PR: ≈ 15 engineer-minutes', 15, 600) + 24;
    const b = k.chip(836 - bw, CY, '⑦ catches a bad PR: ≈ 15 engineer-minutes', { tone: 'red', size: 15, h: 36, w: bw });
    k.arrow(a.right + 8, CY + 18, b.x - 8, CY + 18, { color: '#4b5563', label: 'later = costlier', labelSize: 15 });

    k.legend(24, 532, [
      { tone: 'gray', label: 'plain code' },
      { tone: 'orange', label: 'an agent loop' },
      { tone: 'yellow', label: 'a person' },
    ], { size: 15 });
  },
};
