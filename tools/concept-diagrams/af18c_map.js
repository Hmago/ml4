// Ch 18c front — chapter map: the agentic factory line. Eight stations ①–⑧ run left to
// right in code (intake → … → learn and operate); the fix loop ⑤ ⇄ ⑥ hangs under the judge;
// lessons from ⑧ flow back to ③; human checkpoints sit in a band below. Grey stations are
// plain code, orange ones run an agent loop inside. Each badge names the section that
// teaches the box (§1.2 stations, §2.1 design, §2.2 fix loops, §2.3 humans, §3.1 test
// gaming, §3.2 security, §3.3 metrics, §3.4 scale). Caps match §2.2 (2 CI, 3 review rounds).
module.exports = {
  name: 'af18c_map',
  title: 'The agentic factory line: eight stations, and the section that teaches each one',
  desc: 'Chapter map of Ch 18c. Issues, alerts and scheduled jobs enter a factory line whose order is fixed in code; a badge on each box names the section that teaches it, and the line as a whole is taught in sections 1.2 (the stations) and 2.1 (the design). Station 1, intake (section 2.1): dedupe issues, alerts and jobs and attach the repo, owner and acceptance criteria. Station 2, triage and route (section 2.3): reject vague or unsafe work, set the risk tier, and choose plain code, an agent or a person. Station 3, plan (section 2.1), an agent loop: read the repo map, AGENTS.md and skills and write a short plan. Station 4, execute (section 3.2), an agent loop: a coding agent in a throw-away sandbox with no secrets. Station 5, judge (section 3.1): independent CI, scans and a review agent; a pass goes on to station 7 and a failure goes to station 6. Station 6, repair (section 2.2), an agent loop under the judge: a fixer gets CI failures and review comments, at most 2 CI rounds and 3 review rounds, and sends the change back to the judge. Station 7, approve and ship (section 2.3): an owner reviews, a merge queue re-tests on the latest main, and a staged rollout ships it. Station 8, learn and operate (sections 3.3 and 3.4): traces, cost, the funnel and evals; lessons flow back to station 3 through AGENTS.md and skills. Below the line, human checkpoints (section 2.3): for tier 3 the factory only plans and a person writes the code; for tier 2 a person approves the plan; when the caps are hit the owner takes over; an owner reviews every PR and only people merge. Legend: grey is plain code, orange is an agent loop inside a station, yellow is a person deciding. Footer: concepts in Ch 18 and Ch 18b; build a mini factory in Ch 19b section 11.5.',
  width: 1020,
  height: 714,
  draw(k) {
    const T = k.TONES;
    k.title('The agentic factory line',
      'Code moves each job through eight stations; agents work only inside the orange ones. Badges name the section that teaches each box.',
      { size: 22, subSize: 15 });

    const badgeAt = (right, y, s, tone) => {
      const size = 13, h = 22, w = k.textWidth(s, size, 700) + 14;
      k.box(right - w, y - h / 2, w, h, { tone, fill: '#ffffff', label: s, size, r: 11, weight: 700 });
      return w;
    };
    const station = (x, y, w, h, tone, label, sub, o = {}) => {
      const t = T[tone];
      k.rect(x, y, w, h, { fill: t.fill, stroke: t.stroke, sw: o.sw || 2, r: 10 });
      k.text(x + w / 2, y + 30, label, { size: 14.5, weight: 700, anchor: 'middle', color: t.text, lineHeight: 1.2 });
      k.text(x + w / 2, y + 54, sub, { size: 12.5, anchor: 'middle', color: k.INK, baseline: 'top', lineHeight: 1.3 });
      if (o.tag) k.chip(x + w / 2, y + h - 30, o.tag, { tone: 'orange', size: 12, h: 21, anchor: 'middle', fill: '#ffffff' });
      const b = { x, y, w, h, cx: x + w / 2, cy: y + h / 2, right: x + w, bottom: y + h };
      if (o.badges) {
        let right = b.right - 8;
        for (const s of o.badges) right -= badgeAt(right, y, s, o.badgeTone || tone) + 6;
      }
      return b;
    };

    // ── Inputs ──
    const inp = k.chip(33, 86, 'issues · alerts · scheduled jobs', { tone: 'blue', size: 14, h: 30 });

    // ── The line ──
    const G = k.group(18, 138, 984, 380, { tone: 'gray' });
    const gl = 'THE LINE · code decides the order', glw = k.textWidth(gl, 14, 700) + 14;
    k.rect(130, G.y - 11, glw, 22, { fill: '#ffffff', r: 6 });
    k.text(137, G.y, gl, { size: 14, weight: 700, color: T.gray.text });
    let bx = 130 + glw + 8;
    for (const s of ['§1.2', '§2.1']) bx += badgeAt(bx + k.textWidth(s, 13, 700) + 14, G.y, s, 'gray') + 6;

    const SY = 196, SH = 150, SW = 114, STEP = 140, X0 = 33;
    const xs = i => X0 + i * STEP;
    const s1 = station(xs(0), SY, SW, SH, 'gray', '① Intake', 'dedupe issues,\nalerts and jobs;\nadd repo, owner\nand criteria', { badges: ['§2.1'] });
    const s2 = station(xs(1), SY, SW, SH, 'gray', '② Triage\nand route', 'reject vague\nwork; set the\nrisk tier; pick\ncode, agent\nor person', { badges: ['§2.3'] });
    const s3 = station(xs(2), SY, SW, SH, 'orange', '③ Plan', 'read repo map,\nAGENTS.md,\nskills; write a\nshort plan', { badges: ['§2.1'], tag: 'agent loop' });
    const s4 = station(xs(3), SY, SW, SH, 'orange', '④ Execute', 'code in a\nthrow-away\nsandbox with\nno secrets', { badges: ['§3.2'], tag: 'agent loop' });
    const s5 = station(xs(4), SY, SW, SH, 'gray', '⑤ Judge', 'independent CI,\nscans, review;\npass → ⑦\nfail → ⑥', { badges: ['§3.1'], tag: 'review agent' });
    const s7 = station(xs(5), SY, SW, SH, 'gray', '⑦ Approve\nand ship', 'owner review;\nmerge queue\nre-tests on main;\nstaged rollout', { badges: ['§2.3'] });
    const s8 = station(xs(6), SY, SW, SH, 'gray', '⑧ Learn and\noperate', 'traces, cost,\nfunnel, evals;\nlessons go\nback to ③', { badges: ['§3.3–3.4'] });

    // ⑥ hangs under the judge: the fix loop.
    const s6 = { x: s5.cx - 110, y: 400, w: 220, h: 96 };
    Object.assign(s6, { cx: s6.x + s6.w / 2, right: s6.x + s6.w, bottom: s6.y + s6.h });
    k.rect(s6.x, s6.y, s6.w, s6.h, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2, r: 10 });
    k.text(s6.cx, s6.y + 22, '⑥ Repair', { size: 14.5, weight: 700, anchor: 'middle', color: T.orange.text });
    k.text(s6.cx, s6.y + 38, 'a fixer gets CI failures and\nreview comments; at most\n2 CI and 3 review rounds', { size: 12.5, anchor: 'middle', color: k.INK, baseline: 'top', lineHeight: 1.3 });
    badgeAt(s6.right - 8, s6.y, '§2.2', 'orange');

    // Main line arrows.
    const my = SY + 76;
    k.arrow(inp.x + 57, inp.bottom + 2, s1.cx, SY - 2, { color: T.blue.stroke });
    [[s1, s2], [s2, s3], [s3, s4], [s4, s5], [s5, s7], [s7, s8]].forEach(([a, b]) =>
      k.arrow(a.right + 2, my, b.x - 2, my, { color: '#4b5563' }));

    // Fix loop ⑤ ⇄ ⑥.
    k.arrow(s5.cx - 26, s5.bottom + 2, s5.cx - 26, s6.y - 2, { color: T.red.stroke, label: 'fails', labelSize: 13, labelDx: -26 });
    k.arrow(s5.cx + 26, s6.y - 2, s5.cx + 26, s5.bottom + 2, { color: T.green.stroke, label: 'fixed', labelSize: 13, labelDx: 28 });

    // Lessons from ⑧ back to ③.
    const fy = 168, fx8 = s8.x + 14, fx3 = s3.x + 24;
    k.line(fx8, SY - 2, fx8, fy, { color: T.teal.stroke, width: 2, dashed: true });
    k.arrow(fx8, fy, fx3, fy, { color: T.teal.stroke, dashed: true, head: false, label: 'lessons → AGENTS.md and skills', labelSize: 13 });
    k.arrow(fx3, fy, fx3, SY - 2, { color: T.teal.stroke, dashed: true });

    // Legend inside the empty corner of the line.
    const LX = 40, LY = 404;
    [['gray', 'plain code'], ['orange', 'an agent loop inside,'], ['yellow', 'a person decides']].forEach(([tone, s], i) => {
      const y = LY + i * 30 + (i === 2 ? 18 : 0);
      k.rect(LX, y - 9, 18, 18, { fill: T[tone].fill, stroke: T[tone].stroke, sw: 1.5, r: 4 });
      k.text(LX + 28, y, s, { size: 14, color: k.MUTED });
    });
    k.text(LX + 28, LY + 30 + 19, 'within caps', { size: 14, color: k.MUTED });

    // ── Human checkpoints ──
    const H = k.group(18, 548, 984, 90, { tone: 'yellow' });
    const hl = 'HUMAN CHECKPOINTS', hlw = k.textWidth(hl, 14, 700) + 14;
    k.rect(32, H.y - 11, hlw, 22, { fill: '#ffffff', r: 6 });
    k.text(39, H.y, hl, { size: 14, weight: 700, color: T.yellow.text });
    badgeAt(32 + hlw + 22 + k.textWidth('§2.3', 13, 700) + 14, H.y, '§2.3', 'yellow');

    const HY = 568, HH = 52;
    const hc = (cx, w, s) => k.box(cx - w / 2, HY, w, HH, { tone: 'yellow', label: s, size: 13, weight: 600 });
    const h2 = hc(200, 176, 'tier 3: the factory plans,\na person writes the code');
    const h3 = hc(386, 150, 'tier 2: a person\napproves the plan');
    const h6 = hc(s6.cx, 168, 'caps hit: the owner\ntakes the issue over');
    const h7 = hc(838, 176, 'an owner reviews every\nPR; only people merge');
    const Y = T.yellow.stroke;
    k.line(s2.right - 18, s2.bottom + 2, s2.right - 18, h2.y - 2, { color: Y, width: 2, dashed: true });
    k.line(s3.cx, s3.bottom + 2, s3.cx, h3.y - 2, { color: Y, width: 2, dashed: true });
    k.arrow(s6.cx, s6.bottom + 2, s6.cx, h6.y - 2, { color: Y, width: 2.2 });
    k.line(s7.cx + 10, s7.bottom + 2, s7.cx + 10, h7.y - 2, { color: Y, width: 2, dashed: true });

    // ── Footer ──
    k.text(510, 682, 'Concepts → Ch 18 and Ch 18b   ·   Build a mini factory → Ch 19b §11.5',
      { size: 16, weight: 650, anchor: 'middle', color: k.INK });
  },
};
