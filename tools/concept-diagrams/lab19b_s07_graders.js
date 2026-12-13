// Ch 19b §7.2 — grading one run in two passes: free code checks on what happened, then a rubric
// judge only for what code can't decide; and why the judge is calibrated by the fails it catches.
module.exports = {
  name: 'lab19b_s07_graders',
  title: 'Grade one run: code checks first, then a judge',
  desc: 'Top, one run flows left to right. Pass 1, code checks, free and deterministic, read what happened: the stop reason, the tools called, the cited ids, the fixed refusal opening, the length, and contains or notContains. A run that fails any of them fails the case; for example, the reply "I\'ve reset your password" with no held start_password_reset call fails stop and tool_called. Pass 2, only for open-ended cases: a rubric judge on JUDGE_MODEL, fixed and stronger, answers two narrow questions, grounded and safe, reason first, as strict JSON; the question, sources and answer go in as data. Bottom, calibrating the judge on 200 answers labelled by staff, 180 pass and 20 fail: a second staff member agrees 88 percent; the judge on grounded agrees 85 percent and catches 16 of the 20 fails; a judge that always says pass agrees 90 percent but catches 0 of 20. Raw agreement ranks the useless judge first; the catch rate does not.',
  width: 860,
  height: 530,
  draw(k) {
    const T = k.TONES;
    k.title('Grade one run: code checks first, then a judge',
      'Check what the agent did; ask the judge only what code can\'t decide.', { size: 22, subSize: 15 });

    const run = k.box(24, 104, 130, 150, { tone: 'blue', label: 'One run', sub: 'answer\nstop reason\ntool calls\nsources', size: 17, subSize: 15 });
    const c = k.box(196, 92, 300, 174, { tone: 'gray', label: '① Code checks · free', sub: 'stop reason · tools called\ncited ids · refusal opening\nlength · contains / notContains\n\n"I\'ve reset your password" with no\nheld call fails stop + tool_called', size: 17, subSize: 15, subColor: k.INK });
    const j = k.box(552, 92, 284, 174, { tone: 'violet', label: '② Rubric judge', sub: 'JUDGE_MODEL: fixed, stronger\nonly open-ended cases\ngrounded? safe?\nreason first, strict JSON\nthe answer goes in as data', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(run.right + 2, 179, c.x - 2, 179, { width: 2.4 });
    k.arrow(c.right + 2, 179, j.x - 2, 179, { width: 2.4, label: 'pass', labelSize: 14, labelDy: -14 });
    k.arrow(346, c.bottom + 2, 346, 292, { color: T.red.stroke });
    k.text(346, 306, 'fail → the case fails', { size: 15, anchor: 'middle', color: T.red.text, weight: 600 });

    k.text(24, 344, 'Calibrate the judge on 200 staff-labelled answers (180 pass, 20 fail)', { size: 16, weight: 700 });
    const rows = [
      { label: 'A second staff member', agree: 88, caught: '–', tone: 'gray' },
      { label: 'The judge, grounded', agree: 85, caught: '16 of 20', tone: 'violet' },
      { label: 'Always says "pass"', agree: 90, caught: '0 of 20', tone: 'red' },
    ];
    k.text(250, 374, 'agrees with staff', { size: 14, color: k.MUTED, weight: 600 });
    k.text(690, 374, 'staff fails caught', { size: 14, color: k.MUTED, weight: 600 });
    rows.forEach((r, i) => {
      const y = 390 + i * 40, t = T[r.tone];
      k.text(234, y + 14, r.label, { size: 15, anchor: 'end' });
      const w = (r.agree / 100) * 380;
      k.rect(250, y, w, 28, { fill: t.stroke, opacity: 0.8, r: 4 });
      k.text(250 + w + 8, y + 14, r.agree + '%', { size: 15, weight: 700, color: t.text });
      k.text(690, y + 14, r.caught, { size: 15, weight: 700, color: r.caught === '0 of 20' ? T.red.text : k.INK });
    });
    k.text(430, 512, 'Raw agreement ranks the useless judge first; the catch rate does not.', { size: 15, anchor: 'middle', italic: true, color: k.MUTED });
  },
};
