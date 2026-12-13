// Ch 18 §4.1 — three reasoning patterns side by side: ReAct (think → act → observe, repeat),
// Plan-and-Execute (a strong model writes a to-do list, a cheap one runs it, re-plan on
// failure) and Reflexion (attempt → outside check → lesson → retry). Bottom: the
// laptop-setup run that uses all three.
module.exports = {
  name: 'ag18_s4_reasoning_patterns',
  title: 'Three reasoning patterns',
  desc: "Three panels. ReAct: Thought, Action, Observation, repeat; it adapts but can drift. Plan-and-Execute: a strong model writes a to-do list, a cheap model does the steps, and a failure triggers a re-plan; it follows a wrong plan to the end. Reflexion: an attempt, an outside check, and on failure a written lesson and a retry, capped at 2 to 3. Bottom, one laptop-setup run: gpt-6.2-sol plans 5 steps, gpt-6-luna does them with ReAct, a test fails with the lesson “wrong gateway profile”, and the retry passes.",
  width: 860,
  height: 560,
  draw(k) {
    const T = k.TONES;
    k.title('Three reasoning patterns',
      'How one agent decides its next step. One laptop-setup run uses all three.', { size: 22, subSize: 15 });

    const W = 258, GAP = 19, Y = 104, H = 300;
    const col = i => 24 + i * (W + GAP);
    const heads = [['ReAct', 'orange'], ['Plan-and-Execute', 'blue'], ['Reflexion', 'green']];
    heads.forEach(([h, tone], i) => k.group(col(i), Y, W, H, { tone, label: h, labelSize: 16 }));

    // ReAct: vertical loop
    const rx = col(0) + 24, rw = 140;
    const th = k.box(rx, Y + 28, rw, 40, { tone: 'violet', label: 'Thought', size: 15 });
    const ac = k.box(rx, Y + 100, rw, 40, { tone: 'orange', label: 'Action', size: 15 });
    const ob = k.box(rx, Y + 172, rw, 40, { tone: 'teal', label: 'Observation', size: 15 });
    k.arrow(th.cx, th.bottom + 2, ac.cx, ac.y - 2);
    k.arrow(ac.cx, ac.bottom + 2, ob.cx, ob.y - 2);
    k.arrow(ob.right + 2, ob.cy, th.right + 2, th.cy, { bend: -36, color: k.MUTED });
    k.text(rx + rw + 30, ac.cy, 'repeat', { size: 15, color: k.MUTED, weight: 600 });
    k.text(col(0) + 16, Y + 250, 'one step at a time;\nadapts, but can drift', { size: 15, baseline: 'top' });

    // Plan-and-Execute
    const px = col(1) + 16, pw = 170;
    const pl = k.box(px, Y + 20, pw, 40, { tone: 'blue', label: 'Plan: strong model', size: 15 });
    k.rect(px, Y + 86, pw, 86, { fill: '#ffffff', stroke: T.blue.stroke, sw: 1.5, r: 8 });
    k.text(px + 12, Y + 94, '☐ VPN client  ☐ MFA\n☐ mail  ☐ printer\n☐ connection test', { size: 15, baseline: 'top', lineHeight: 1.4 });
    const ex = k.box(px, Y + 198, pw, 40, { tone: 'gray', label: 'Do: cheap model', size: 15 });
    k.arrow(pl.cx, pl.bottom + 2, pl.cx, Y + 84);
    k.arrow(pl.cx, Y + 174, pl.cx, ex.y - 2);
    k.arrow(ex.right + 2, ex.cy, pl.right + 2, pl.cy, { bend: -24, color: T.red.stroke, dashed: true });
    k.text(px + pw + 44, Y + 129, 're-\nplan', { size: 15, color: T.red.text, weight: 650, anchor: 'middle' });
    k.text(col(1) + 16, Y + 250, 'few strong calls; a wrong\nplan is followed to the end', { size: 15, baseline: 'top' });

    // Reflexion
    const fx = col(2) + 16, fw = 92, fx2 = fx + 134;
    const at = k.box(fx, Y + 24, fw, 40, { tone: 'gray', label: 'Attempt', size: 15 });
    const ck = k.box(fx2, Y + 24, fw, 40, { tone: 'yellow', label: 'Check', size: 15 });
    const ls = k.box(fx2, Y + 130, fw, 40, { tone: 'red', label: 'Lesson', size: 15 });
    const rt = k.box(fx, Y + 130, fw, 40, { tone: 'green', label: 'Retry', size: 15 });
    k.arrow(at.right + 2, at.cy, ck.x - 2, ck.cy);
    k.arrow(ck.cx, ck.bottom + 2, ls.cx, ls.y - 2, { label: 'fail', labelSize: 15, color: T.red.stroke });
    k.arrow(ls.x - 2, ls.cy, rt.right + 2, rt.cy);
    k.arrow(rt.cx, rt.y - 2, at.cx, at.bottom + 2);
    k.text(fx, Y + 190, 'check = a test, not\n“look again”', { size: 15, baseline: 'top', color: k.MUTED });
    k.text(col(2) + 16, Y + 250, 'needs a real pass/fail\ncheck; cap at 2–3 retries', { size: 15, baseline: 'top' });

    // Laptop run
    k.text(24, 434, 'One laptop-setup run', { size: 16, weight: 750 });
    const run = [
      { label: '① Plan', sub: 'gpt-6.2-sol lists\n5 steps', tone: 'blue' },
      { label: '② Do (ReAct)', sub: 'gpt-6-luna works\nstep by step', tone: 'orange' },
      { label: '③ Check fails', sub: 'lesson: “wrong\ngateway profile”', tone: 'red' },
      { label: '④ Retry', sub: 'right profile:\nthe test passes', tone: 'green' },
    ];
    const RW = 186, RG = 24;
    run.forEach((r, i) => {
      const x0 = 24 + i * (RW + RG);
      k.box(x0, 452, RW, 84, { tone: r.tone, label: r.label, sub: r.sub, size: 16, subSize: 15, subColor: k.INK });
      if (i < run.length - 1) k.arrow(x0 + RW + 2, 494, x0 + RW + RG - 2, 494, { width: 2 });
    });
  },
};
