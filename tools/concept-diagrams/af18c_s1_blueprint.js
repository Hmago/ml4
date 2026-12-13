// Ch 18c §1.3 — one run of ISSUE-4471 drawn as a blueprint (Stripe's word): a workflow fixed in
// code whose nodes are either plain code (grey, square corners) or a capped agent loop (orange,
// round), plus the person who decides (yellow). Station numbers match the chapter map. Below:
// when plain code, an agent loop or a person should do a step. Caps match §2.2 (2 CI rounds,
// 3 review rounds) and the coding run's budget (40 calls, 30 minutes, USD 5).
module.exports = {
  name: 'af18c_s1_blueprint',
  title: 'A blueprint: fixed code steps, with agent loops inside',
  desc: 'One run of ISSUE-4471 drawn as a blueprint, Stripe\'s word for a workflow in code whose steps are plain code (grey, the same every time), capped agent loops (orange, where the model picks its own moves) or a person (yellow). Row 1: dedupe and add the owner (code); set tier 1 and agent-ok (code); plan from the code and AGENTS.md (agent); edit and test, where the new test fails, then passes (agent); lint, then code opens the PR (code). Row 2: CI and scans, independent of the author (code); a review agent with a clean context that only comments (agent); the owner approves the draft PR (person); the merge queue re-tests on the latest main (code); log the cost and outcome to the funnel (code). Under the judge, a fix loop (agent) gets CI failures and review comments and pushes again, at most 2 CI and 3 review rounds. Every coding run is capped at 40 model calls, 30 minutes and USD 5; at a cap, the issue goes back to its owner. Below, who should do a step. Plain code: the steps are known first, a rule checks the result, and it must be repeatable. An agent loop: the next step depends on what it finds, the input is messy text, and a check outside judges it. A person: the risk is high (tier 3), nothing can check the result, or someone must be accountable.',
  width: 860,
  height: 670,
  draw(k) {
    const T = k.TONES;
    k.title('A blueprint: fixed code steps, with agent loops inside',
      'One run of ISSUE-4471. Grey steps never change; in orange ones the model picks its own moves.',
      { size: 22, subSize: 15 });

    const W = 140, H = 88;
    const xs = i => 24 + i * 168;
    const node = (i, y, kind, label, sub) => {
      const tone = kind === 'agent' ? 'orange' : kind === 'person' ? 'yellow' : 'gray';
      const t = T[tone], x = xs(i);
      k.rect(x, y, W, H, { fill: t.fill, stroke: t.stroke, sw: kind === 'agent' ? 2.4 : 2, r: kind === 'agent' ? 22 : 4 });
      k.text(x + W / 2, y + 22, label, { size: 15, weight: 700, anchor: 'middle', color: t.text });
      k.text(x + W / 2, y + 40, sub, { size: 15, anchor: 'middle', color: k.INK, baseline: 'top' });
      return { x, y, w: W, h: H, cx: x + W / 2, cy: y + H / 2, right: x + W, bottom: y + H };
    };
    const link = (a, b) => k.arrow(a.right + 2, a.cy, b.x - 2, b.cy);

    const Y1 = 104;
    const r1 = [
      node(0, Y1, 'code', '① Dedupe', 'merge reports;\nadd the owner'),
      node(1, Y1, 'code', '② Set the tier', 'rules: tier 1,\nagent-ok'),
      node(2, Y1, 'agent', '③ Plan', 'read code and\nAGENTS.md'),
      node(3, Y1, 'agent', '④ Edit and test', 'new test fails,\nthen passes'),
      node(4, Y1, 'code', '④ Lint and push', 'linters, then\ncode opens PR'),
    ];
    for (let i = 0; i < 4; i++) link(r1[i], r1[i + 1]);

    const Y2 = 252;
    const r2 = [
      node(0, Y2, 'code', '⑤ CI and scans', 'independent\nof the author'),
      node(1, Y2, 'agent', '⑤ Review agent', 'clean context;\ncomments only'),
      node(2, Y2, 'person', '⑦ Owner', 'approves the\ndraft PR'),
      node(3, Y2, 'code', '⑦ Merge queue', 're-tests on\nlatest main'),
      node(4, Y2, 'code', '⑧ Log the run', 'cost, outcome\nto the funnel'),
    ];
    for (let i = 0; i < 4; i++) link(r2[i], r2[i + 1]);

    // Wrap from the end of row 1 to the start of row 2.
    const last = r1[4], first = r2[0], wy = 222;
    k.line(last.cx, last.bottom + 2, last.cx, wy, { color: '#4b5563', width: 2.2 });
    k.line(last.cx, wy, first.cx, wy, { color: '#4b5563', width: 2.2 });
    k.arrow(first.cx, wy, first.cx, first.y - 2);

    // ⑥ Fix under the judge.
    const ci = r2[0], rv = r2[1];
    const fx = { x: 24, y: 392, w: 324, h: 64 };
    k.rect(fx.x, fx.y, fx.w, fx.h, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2.4, r: 22 });
    k.text(fx.x + fx.w / 2, fx.y + 20, '⑥ Fix · agent loop', { size: 15, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(fx.x + fx.w / 2, fx.y + 43, 'pushes again: ≤ 2 CI, ≤ 3 review rounds', { size: 15, anchor: 'middle' });
    k.arrow(ci.cx - 24, ci.bottom + 2, ci.cx - 24, fx.y - 2, { color: T.red.stroke, label: 'fails', labelSize: 15, labelDx: -30 });
    k.arrow(ci.cx + 24, fx.y - 2, ci.cx + 24, ci.bottom + 2, { color: T.green.stroke, label: 'again', labelSize: 15, labelDx: 32 });
    k.arrow(rv.cx + 20, rv.bottom + 2, rv.cx + 20, fx.y - 2, { color: T.red.stroke, label: 'comments', labelSize: 15, labelDx: 46 });

    k.note(380, 392, 456, 64, 'Every coding run is capped: 40 model calls, 30 minutes,\nUSD 5. At a cap, the issue goes back to its owner.', { tone: 'gray', size: 15 });

    // Who should do each step?
    k.text(24, 492, 'Who should do each step?', { size: 17, weight: 750 });
    const CW = 261, CY = 510, CH = 142;
    const card = (i, tone, title, body) => k.note(24 + i * (CW + 14), CY, CW, CH, body, { tone, title, size: 15 });
    card(0, 'gray', 'Plain code, when…',
      '• the steps are known first\n• a rule checks the result\n• it must be repeatable\ne.g. dedupe, tier, lint, merge');
    card(1, 'orange', 'An agent loop, when…',
      '• the next step depends on\n   what it finds\n• the input is messy text\n• a check outside judges it\ne.g. plan, edit, fix');
    card(2, 'yellow', 'A person, when…',
      '• the risk is high (tier 3)\n• nothing can check the result\n• someone must be accountable\ne.g. tier-2 plan, review, merge');
  },
};
