// Ch 18c §1.3 — one run of ISSUE-4471 drawn as a blueprint (Stripe's word): a workflow
// fixed in code whose nodes are either deterministic code (grey, square corners) or a capped
// agent loop (orange, round), plus the people who decide (yellow). Station numbers ①–⑧ match
// the chapter map. Below: when plain code, an agent loop or a person should do a step.
// Caps match §2.2 (2 CI rounds, 3 review rounds) and Ch 19b §11.3 (40 calls, 30 min, USD 5).
module.exports = {
  name: 'af18c_s1_blueprint',
  title: 'A blueprint: a fixed workflow in code, with agent loops only where judgment is needed',
  desc: 'One run of ISSUE-4471 drawn as a blueprint, Stripe\'s word for a workflow defined in code whose nodes run either plain code or an agent loop. Grey nodes are plain code and run the same way every time; orange nodes are agent loops in which the model chooses its own steps, within caps; yellow nodes are a person. First row, left to right: 1 dedupe and attach the owner (code); 2 rules set tier 1 and the agent-ok route (code); 3 write the plan by reading the code and AGENTS.md (agent loop); 4 edit and test in the sandbox, where the new test must fail first (agent loop); 4 run the configured linters (code); 4 push the branch and open a draft PR, done by code, not the model (code). The line wraps to the second row: 5 CI and security scans (code); 5 a review agent with a clean context that comments only (agent loop); 7 the owner approves (person); 7 the merge queue re-tests on the latest main (code); 8 log the cost and the outcome (code). Under the judge, 6 fix (agent loop): CI failures and review comments go to a fixer, which pushes again; at most 2 CI rounds and 3 review rounds. A note: the whole coding run is capped at 40 model calls, 30 minutes and USD 5, and when a cap is hit the issue goes back to its owner. Bottom panel, who should do each step: plain code when the steps are known in advance, a rule can check the result and the same input must give the same output, for example dedupe, tiering, lint, push and merge; an agent loop when the next step depends on what it finds in messy code or text and a check outside the loop can judge the result, for example plan, edit and test, fix; a person when the risk is high, as in tier 3 auth or payments, when nothing can check the result, or when someone must be accountable, for example approving a tier-2 plan, reviewing and merging.',
  width: 1000,
  height: 690,
  draw(k) {
    const T = k.TONES;
    k.title('A blueprint: a fixed workflow in code, with agent loops inside',
      'One run of ISSUE-4471. Grey steps run the same way every time; in orange steps the model picks its own moves, within caps.',
      { size: 22, subSize: 15 });

    const W = 138, GAP = 24, X0 = 22, H = 96;
    const xs = i => X0 + i * (W + GAP);
    const node = (i, y, kind, label, sub) => {
      const tone = kind === 'agent' ? 'orange' : kind === 'person' ? 'yellow' : 'gray';
      const t = T[tone], x = xs(i);
      k.rect(x, y, W, H, { fill: t.fill, stroke: t.stroke, sw: kind === 'agent' ? 2.4 : 2, r: kind === 'agent' ? 24 : 4 });
      k.text(x + W / 2, y + 22, label, { size: 14, weight: 700, anchor: 'middle', color: t.text });
      k.text(x + W / 2, y + 38, sub, { size: 12.5, anchor: 'middle', color: k.INK, baseline: 'top', lineHeight: 1.3 });
      if (kind === 'agent') k.chip(x + W / 2, y + H - 25, 'agent loop', { tone: 'orange', size: 11.5, h: 19, anchor: 'middle', fill: '#ffffff' });
      return { x, y, w: W, h: H, cx: x + W / 2, cy: y + H / 2, right: x + W, bottom: y + H };
    };
    const link = (a, b) => k.arrow(a.right + 2, a.cy, b.x - 2, b.cy, { color: '#4b5563' });

    // ── Row 1 ──
    const Y1 = 104;
    const r1 = [
      node(0, Y1, 'code', '① Dedupe', 'merge duplicates;\nattach repo\nand owner'),
      node(1, Y1, 'code', '② Set the tier', 'rules: tier 1,\nagent-ok route'),
      node(2, Y1, 'agent', '③ Write the plan', 'read the code\nand AGENTS.md'),
      node(3, Y1, 'agent', '④ Edit and test', 'new test fails\nfirst, then passes'),
      node(4, Y1, 'code', '④ Run linters', 'configured lint\nrules, locally'),
      node(5, Y1, 'code', '④ Push, draft PR', 'code talks to\nGitHub, not\nthe model'),
    ];
    for (let i = 0; i < r1.length - 1; i++) link(r1[i], r1[i + 1]);

    // ── Row 2 ──
    const Y2 = 262;
    const r2 = [
      node(0, Y2, 'code', '⑤ CI and scans', 'independent of\nthe author'),
      node(1, Y2, 'agent', '⑤ Review agent', 'clean context;\ncomments only'),
      node(2, Y2, 'person', '⑦ Owner approves', 'reviews the\ndraft PR'),
      node(3, Y2, 'code', '⑦ Merge queue', 're-tests on the\nlatest main'),
      node(4, Y2, 'code', '⑧ Log the run', 'cost and outcome\nto the funnel'),
    ];
    for (let i = 0; i < r2.length - 1; i++) link(r2[i], r2[i + 1]);

    // Wrap from the end of row 1 to the start of row 2.
    const last = r1[r1.length - 1], first = r2[0], wy = 232;
    k.line(last.cx, last.bottom + 2, last.cx, wy, { color: '#4b5563', width: 2.2 });
    k.line(last.cx, wy, first.cx, wy, { color: '#4b5563', width: 2.2 });
    k.arrow(first.cx, wy, first.cx, first.y - 2, { color: '#4b5563' });

    // ⑥ Fix, under the judge.
    const ci = r2[0], rv = r2[1];
    const fx = { x: ci.x + 20, y: 410, w: 268, h: 64 };
    Object.assign(fx, { right: fx.x + fx.w, bottom: fx.y + fx.h, cx: fx.x + fx.w / 2 });
    k.rect(fx.x, fx.y, fx.w, fx.h, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2.4, r: 24 });
    k.text(fx.cx, fx.y + 20, '⑥ Fix · agent loop', { size: 14, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(fx.cx, fx.y + 42, 'pushes again: at most 2 CI\nand 3 review rounds', { size: 12.5, anchor: 'middle', color: k.INK, lineHeight: 1.25 });
    k.arrow(ci.cx - 30, ci.bottom + 2, ci.cx - 30, fx.y - 2, { color: T.red.stroke, label: 'fails', labelSize: 13, labelDx: -26 });
    k.arrow(ci.cx + 22, fx.y - 2, ci.cx + 22, ci.bottom + 2, { color: T.green.stroke, label: 'again', labelSize: 13, labelDx: 30 });
    k.arrow(rv.cx, rv.bottom + 2, rv.cx, fx.y - 2, { color: T.red.stroke, label: 'comments', labelSize: 13, labelDx: 44 });

    // Caps note.
    k.note(352, 410, 470, 64, 'The whole coding run is capped: 40 model calls, 30 minutes and\nUSD 5. When a cap is hit, the issue goes back to its owner.', { tone: 'gray', size: 13.5 });

    // ── Who should do each step? ──
    k.text(22, 512, 'Who should do each step?', { size: 17, weight: 750 });
    const CW = 310, CY = 530, CH = 140;
    const card = (x, tone, title, body) => k.note(x, CY, CW, CH, body, { tone, title, size: 13.5 });
    card(22, 'gray', 'Plain code, when…',
      '• the steps are known in advance\n• a rule can check the result\n• the result must be repeatable\n\ne.g. dedupe, tiering, lint, push, merge');
    card(345, 'orange', 'An agent loop, when…',
      '• the next step depends on what it finds\n• the input is messy code or text\n• a check outside the loop can judge it\n\ne.g. plan, edit and test, fix failures');
    card(668, 'yellow', 'A person, when…',
      '• the risk is high (tier 3: auth, payments)\n• nothing can check the result\n• someone must be accountable for it\n\ne.g. approve a tier-2 plan, review, merge');
  },
};
