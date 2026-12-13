// Ch 18c chapter map (flat kit style): the agentic factory line. Row 1 runs ① intake →
// ④ execute left to right; the line turns down to ⑤ judge and runs back right to left to
// ⑦ approve and ship and ⑧ learn and operate; ⑥ repair hangs under the judge as the fix
// loop. A legend box (who does each step, §1.3) fills the free slot; the human checkpoints
// (§2.3) and the deeper section (§4) sit in bands below. Tags use this chapter's numbers.
module.exports = {
  name: 'af18c_map',
  title: 'Agentic factories: the chapter on one map',
  desc: 'The chapter on one map: the factory line, with a tag on each box naming the section that teaches it. Issues, alerts and jobs enter station 1, intake (§1.2), which merges duplicates and adds the owner and the test of done. Station 2, triage and route (§2.3), sets the risk tier and sends tier 3 or vague work to a person. Station 3, plan (§2.1), and station 4, execute (§3.2), are agent loops: read the code and AGENTS.md, then edit and test in a sandbox with no secrets. Station 5, judge (§3.1): CI, scans and a review agent that the author cannot touch. A failure goes to station 6, repair (§2.2), an agent loop with at most 2 CI and 3 review rounds, and back to the judge. A pass goes to station 7, approve and ship (§2.3), where an owner reviews and a merge queue re-tests, then to station 8, learn and operate (§3.3): the funnel and cost per kept PR, with lessons going back into AGENTS.md. A legend (§1.3): grey is plain code, orange an agent loop, yellow a person. A band of human checkpoints (§2.3): a person approves tier-2 plans, the owner takes over when caps are hit, an owner reviews every PR, and only people merge. Deeper, §4: scaling across repos and teams, factories in production, and your story.',
  width: 860,
  height: 712,
  draw(k) {
    const T = k.TONES;
    k.title('Agentic factories: the chapter on one map',
      'Code moves each job through eight stations (§1.2), designed in §2.1. Each tag is the section that teaches that part.',
      { size: 22, subSize: 15 });

    const tag = (right, y, s, tone) => {
      const w = k.textWidth(s, 15, 700) + 16;
      k.rect(right - w, y - 12, w, 24, { fill: T[tone].stroke, r: 12 });
      k.text(right - w / 2, y, s, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    };
    const X = [24, 236, 448, 660], W = 176;
    const station = (col, y, h, tone, label, sub, sec) => {
      const t = T[tone], x = X[col];
      k.rect(x, y, W, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(x + 12, y + 28, label, { size: 16, weight: 700, color: t.text });
      k.text(x + 12, y + 46, sub, { size: 15, color: k.INK, baseline: 'top' });
      tag(x + W - 10, y, sec, tone);
      return { x, y, w: W, h, cx: x + W / 2, cy: y + h / 2, right: x + W, bottom: y + h };
    };

    // Input.
    const inp = k.chip(X[0] + W / 2, 92, 'issues · alerts · jobs', { tone: 'blue', size: 15, h: 32, anchor: 'middle' });

    // Row 1, left to right.
    const Y1 = 146, H1 = 112;
    const s1 = station(0, Y1, H1, 'gray', '① Intake', 'merge duplicates;\nadd the owner and\nthe test of done', '§1.2');
    const s2 = station(1, Y1, H1, 'gray', '② Triage and route', 'set the risk tier;\ntier 3 or vague\nwork → a person', '§2.3');
    const s3 = station(2, Y1, H1, 'orange', '③ Plan', 'read the code and\nAGENTS.md; write\na short plan', '§2.1');
    const s4 = station(3, Y1, H1, 'orange', '④ Execute', 'edit and test in a\nsandbox with no\nsecrets', '§3.2');
    k.arrow(inp.cx, inp.bottom + 2, inp.cx, Y1 - 2, { color: T.blue.stroke });
    [[s1, s2], [s2, s3], [s3, s4]].forEach(([a, b]) => k.arrow(a.right + 2, a.cy, b.x - 2, b.cy));

    // Row 2, right to left.
    const Y2 = 318, H2 = 112;
    const s5 = station(3, Y2, H2, 'gray', '⑤ Judge', 'CI, scans and a\nreview agent; the\nauthor can\u2019t touch it', '§3.1');
    const s7 = station(2, Y2, H2, 'yellow', '⑦ Approve and ship', 'owner reviews;\nmerge queue\nre-tests; ships', '§2.3');
    const s8 = station(1, Y2, H2, 'gray', '⑧ Learn and operate', 'funnel and cost\nper kept PR; lessons\n→ AGENTS.md', '§3.3');
    k.arrow(s4.cx, s4.bottom + 2, s5.cx, s5.y - 2);
    k.arrow(s5.x - 2, s5.cy, s7.right + 2, s7.cy, { color: T.green.stroke });
    k.arrow(s7.x - 2, s7.cy, s8.right + 2, s8.cy);

    // Legend in the free slot: who does each step (§1.3).
    const L = { x: X[0], y: Y2, w: W, h: H2 };
    k.rect(L.x, L.y, L.w, L.h, { fill: '#ffffff', stroke: T.gray.stroke, sw: 1.5, r: 10, dashed: true });
    k.text(L.x + 12, L.y + 24, 'Who does it', { size: 15, weight: 700, color: k.MUTED });
    tag(L.x + L.w - 10, L.y, '§1.3', 'gray');
    [['gray', 'plain code'], ['orange', 'an agent loop'], ['yellow', 'a person']].forEach(([tone, s], i) => {
      const y = L.y + 52 + i * 24;
      k.rect(L.x + 12, y - 8, 16, 16, { fill: T[tone].fill, stroke: T[tone].stroke, sw: 1.5, r: 4 });
      k.text(L.x + 36, y, s, { size: 15 });
    });

    // ⑥ Repair: the fix loop under the judge.
    const Y3 = 486;
    const s6 = station(3, Y3, 108, 'orange', '⑥ Repair', 'a fixer answers\nfailures: ≤ 2 CI,\n≤ 3 review rounds', '§2.2');
    k.arrow(s5.cx - 50, s5.bottom + 2, s5.cx - 50, s6.y - 2, { color: T.red.stroke, label: 'fails', labelSize: 15, labelDx: -30 });
    k.arrow(s5.cx + 6, s6.y - 2, s5.cx + 6, s5.bottom + 2, { color: T.green.stroke, label: 'fixed', labelSize: 15, labelDx: 32 });

    // Human checkpoints.
    const hb = { x: 24, y: Y3, w: 600, h: 108 };
    k.rect(hb.x, hb.y, hb.w, hb.h, { fill: T.yellow.fill, stroke: T.yellow.stroke, sw: 1.5, r: 10 });
    k.text(hb.x + 14, hb.y + 30, 'People hold the checkpoints', { size: 16, weight: 700, color: T.yellow.text });
    tag(hb.x + hb.w - 10, hb.y, '§2.3', 'yellow');
    k.text(hb.x + 14, hb.y + 52, 'tier 2: a person approves the plan · caps hit: the owner takes over\nan owner reviews every PR · only people merge', { size: 15, baseline: 'top' });

    // Deeper.
    k.group(24, 628, 812, 60, { tone: 'gray', label: 'Deeper · §4', labelSize: 15 });
    k.text(44, 660, '§4.1 scaling across repos and teams · §4.2 factories in production · §4.3 your story', { size: 15 });
  },
};
