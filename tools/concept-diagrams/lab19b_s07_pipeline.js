// Ch 19b §7 — the eval pipeline, file by file. Offline on every pull request: mine traces ->
// golden set (150 cases, 7 slices) -> run each case 3 times -> grade (code checks, then a judge)
// -> report per slice and gate against the main baseline. Online: live traffic (2,000 a day)
// -> sample 25% at random plus every flagged run, judged off the request path (≈ USD 100 a month)
// -> dashboards and per-slice alerts -> failures go back to mining as candidate cases.
module.exports = {
  name: 'lab19b_s07_pipeline',
  title: 'The eval pipeline for the IT-help agent, file by file',
  desc: 'The eval pipeline for the IT-help agent, in two rows. Top row, offline, on every pull request: mine traces with mine.ts, picking runs with a signal, removing duplicates and having a person label them; the golden set golden.jsonl grows from 50 to 150 cases in 7 slices; passk.ts runs every case 3 times, 450 agent runs at about USD 1.60 a pull request on Luna; graders.ts runs cheap code checks first and judge.ts grades the rest with a rubric; gate.ts reports each slice against the frozen main baseline with an error bar and blocks the merge on a real drop. If the gate passes, the change is merged and goes to the bottom row, online, all the time: live traffic of 2,000 questions a day, every run traced; online.ts samples a random 25% plus every flagged run and judges them off the request path, about USD 100 a month; then dashboards, per-slice alerts and a weekly triage. A long arrow takes failures back up to mining as new candidate cases.',
  width: 860,
  height: 580,
  draw(k) {
    k.title('The eval pipeline you build in §7',
      'Offline on every pull request; online on live traffic. Failures come back as new cases.', { size: 22 });

    k.group(18, 104, 824, 190, { label: 'OFFLINE · on every pull request', tone: 'orange' });
    k.group(18, 336, 824, 180, { label: 'ONLINE', tone: 'teal' });

    const Y1 = 128, H1 = 146, W = 140, GAP = 28, X0 = 26, SUB = 14;
    const top = [
      { tone: 'blue', label: 'Mine traces', sub: 'mine.ts\nsignals, dedupe;\na person labels' },
      { tone: 'blue', label: 'Golden set', sub: 'golden.jsonl\n50 → 150 cases\nin 7 slices' },
      { tone: 'orange', label: 'Run × 3', sub: 'passk.ts\n450 agent runs\n≈ USD 1.60 a PR' },
      { tone: 'orange', label: 'Grade', sub: 'graders.ts first,\nthen judge.ts\nfor the rest' },
      { tone: 'yellow', label: 'Report + gate', sub: 'gate.ts: each\nslice vs main,\n± error bar' },
    ].map((b, i) => k.box(X0 + i * (W + GAP), Y1, W, H1, { ...b, size: 17, subSize: SUB }));
    const mid1 = Y1 + H1 / 2;
    for (let i = 0; i < top.length - 1; i++) k.arrow(top[i].right + 2, mid1, top[i + 1].x - 2, mid1);

    const Y2 = 360, H2 = 132;
    const live = k.box(626, Y2, 200, H2, { tone: 'teal', label: 'Live traffic', sub: '2,000 questions\na day; every\nrun traced', size: 17, subSize: 15 });
    const sample = k.box(332, Y2, 270, H2, { tone: 'teal', label: 'Sample + judge', sub: 'online.ts: random 25%\n+ every flagged run,\njudged off the request\npath · ≈ USD 100 a month', size: 17, subSize: 15 });
    const alerts = k.box(34, Y2, 274, H2, { tone: 'red', label: 'Dashboards + alerts', sub: 'pass rate per slice;\nalert on a real drop;\nweekly triage', size: 17, subSize: 15 });

    const gate = top[top.length - 1];
    k.arrow(gate.cx, gate.bottom + 2, gate.cx, live.y - 2, { color: k.TONES.green.stroke, width: 2.4, label: 'merge', labelSize: 15 });
    const mid2 = Y2 + H2 / 2;
    k.arrow(live.x - 2, mid2, sample.right + 2, mid2);
    k.arrow(sample.x - 2, mid2, alerts.right + 2, mid2);
    k.arrow(146, alerts.y - 2, 146, top[0].bottom + 2, { color: k.TONES.red.stroke, width: 2.6, label: 'new candidate cases', labelSize: 15 });

    k.text(430, 548, 'Code checks run first and cost nothing; the judge only grades what code cannot.', { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
