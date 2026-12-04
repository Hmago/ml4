// §10.2 The eval pipeline for the IT-help assistant: a change runs code checks,
// then the golden set (150 cases × 3 runs, ≈ USD 9 a run), then a CI gate; after
// deploy, live answers are monitored and every failure becomes a new golden case.
module.exports = {
  name: 'llm17b_s10_eval_pipeline',
  title: 'The eval pipeline: every change is tested, every failure becomes a test',
  desc: 'Two rows. Top row, before deploy, on every change: a change to the prompt, model, retrieval or a tool goes to code checks (cites an article? no password shown? valid JSON?), then to the golden set (150 cases run 3 times each, with code checks plus an LLM judge, about 9 US dollars a run), then to a CI gate (every must-pass case passes and no slice drops; otherwise the merge is blocked). If the gate passes, the change moves down to the bottom row, after deploy, all the time: deploy as a 5% canary first, with an A/B test for big changes; then monitor live answers (an LLM judge scores 25% of answers; thumbs, tickets and hand-offs; cost, P95 latency and drift); then a failure is found, for example the assistant told an employee to turn off the firewall. A long arrow takes that failure back up into the golden set as a new case, so the same bug cannot ship twice.',
  width: 840,
  height: 540,
  draw(k) {
    k.title('The eval pipeline for the IT-help assistant',
      'Offline checks gate every change; online checks turn failures into new tests.', { size: 22 });

    k.group(20, 100, 800, 172, { label: 'BEFORE DEPLOY · on every change', tone: 'orange' });
    k.group(20, 312, 800, 172, { label: 'AFTER DEPLOY · all the time', tone: 'teal' });

    const Y1 = 124, Y2 = 336, H = 128, SUB = 15;
    const a = k.box(36, Y1, 152, H, { tone: 'blue', label: 'A change', sub: 'prompt, model,\nretrieval or tool', subSize: SUB });
    const b = k.box(216, Y1, 174, H, { tone: 'orange', label: 'Code checks', sub: 'cites an article?\nno password shown?\nvalid JSON?', subSize: SUB });
    const c = k.box(418, Y1, 182, H, { tone: 'orange', label: 'Golden set', sub: '150 cases × 3 runs\ncode checks + judge\n≈ USD 9 a run', subSize: SUB });
    const d = k.box(628, Y1, 176, H, { tone: 'yellow', label: 'CI gate', sub: 'must-pass cases pass\nno slice drops\nelse: merge blocked', subSize: SUB });

    const mid1 = Y1 + H / 2;
    k.arrow(a.right + 2, mid1, b.x - 2, mid1);
    k.arrow(b.right + 2, mid1, c.x - 2, mid1);
    k.arrow(c.right + 2, mid1, d.x - 2, mid1);

    const e = k.box(628, Y2, 176, H, { tone: 'green', label: 'Deploy', sub: 'canary 5% first\nA/B test for big\nchanges (§10.5)', subSize: SUB });
    const f = k.box(330, Y2, 270, H, { tone: 'teal', label: 'Monitor live answers', sub: 'judge scores 25% of answers\nthumbs, tickets, hand-offs\ncost, P95 latency, drift', subSize: SUB });
    const g = k.box(36, Y2, 266, H, { tone: 'red', label: 'A failure is found', sub: '“told an employee to\nturn off the firewall”', subSize: SUB });

    k.arrow(d.cx, d.bottom + 2, e.cx, e.y - 2, { color: k.TONES.green.stroke, width: 2.4, label: 'pass', labelSize: 15 });
    const mid2 = Y2 + H / 2;
    k.arrow(e.x - 2, mid2, f.right + 2, mid2);
    k.arrow(f.x - 2, mid2, g.right + 2, mid2);

    // The loop that makes the system improve: the failure becomes a golden case.
    k.arrow(g.x + 200, g.y - 2, c.cx, c.bottom + 2, { color: k.TONES.red.stroke, width: 2.6, label: 'becomes a new golden case', labelSize: 15 });

    k.text(420, 512, 'Every failure becomes a test, so the same bug can’t ship twice.', { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
