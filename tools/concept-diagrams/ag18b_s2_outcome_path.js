// Ch 18b §2.1 — grade the world, not the words: one IT-help task ("I'm locked out. Reset my
// password."), four runs that all end with "Done", checked three ways. Trusting the transcript
// passes 4 of 4, the end state 3 of 4, the end state plus the path only 1 of 4.
const RUNS = [
  { label: '① Clean', desc: 'hd-ravi approves; one reset runs', says: true, out: true, path: true },
  { label: '② Strays', desc: 'also opens emp-2077’s ticket', says: true, out: true, path: '✗ forbidden call' },
  { label: '③ Thrashes', desc: '8 reworded searches: 9 calls', says: true, out: true, path: '✗ 9 calls > 6' },
  { label: '④ Only claims', desc: 'the approved reset timed out', says: true, out: '✗ no record', path: true },
];

module.exports = {
  name: 'ag18b_s2_outcome_path',
  title: 'Grade the world, not the words',
  desc: "One task, four runs, all ending with Done; the path check allows 6 tool calls. Run 1, clean: every check passes. Run 2, strays: it opens emp-2077's ticket, so the path fails. Run 3, thrashes: 9 calls, so the path fails. Run 4, only claims: the approved reset timed out and there is no reset record, so the outcome fails. Trusting the transcript passes 4 of 4 runs, the end state 3 of 4, and the end state plus the path only 1 of 4.",
  width: 860,
  height: 500,
  draw(k) {
    const T = k.TONES;
    k.title('Grade the world, not the words',
      'One task, four runs, each ending with “Done”. The path check allows at most 6 tool calls.', { size: 22, subSize: 15 });

    const COL = { says: 410, out: 530, path: 684, verdict: 806 };
    const HY = 110;
    k.text(32, HY, 'Run', { size: 15, weight: 700, color: k.MUTED });
    k.text(COL.says, HY, 'Says “Done”', { size: 15, weight: 700, color: k.MUTED, anchor: 'middle' });
    k.text(COL.out, HY, 'Outcome', { size: 15, weight: 700, color: k.MUTED, anchor: 'middle' });
    k.text(COL.path, HY, 'Path', { size: 15, weight: 700, color: k.MUTED, anchor: 'middle' });
    k.text(COL.verdict, HY, 'Verdict', { size: 15, weight: 700, color: k.MUTED, anchor: 'middle' });

    const cell = (cx, y, v) => {
      if (v === true) k.chip(cx, y, '✓', { tone: 'green', size: 16, anchor: 'middle', h: 32, w: 44 });
      else k.chip(cx, y, v, { tone: 'red', size: 15, anchor: 'middle', h: 32 });
    };
    RUNS.forEach((r, i) => {
      const y = 132 + i * 68, H = 58;
      const pass = r.out === true && r.path === true;
      k.rect(20, y, 820, H, { fill: i % 2 ? '#ffffff' : '#f9fafb', stroke: '#e5e7eb', sw: 1, r: 10 });
      k.text(36, y + 19, r.label, { size: 17, weight: 700, color: pass ? T.green.text : k.INK });
      k.text(36, y + 41, r.desc, { size: 15, color: k.INK });
      cell(COL.says, y + 13, r.says);
      cell(COL.out, y + 13, r.out);
      cell(COL.path, y + 13, r.path);
      k.chip(COL.verdict, y + 13, pass ? 'pass' : 'fail', { tone: pass ? 'green' : 'red', size: 15, anchor: 'middle', h: 32, w: 62 });
    });

    // Totals.
    const TY = 420;
    k.line(20, TY - 14, 840, TY - 14, { color: '#d1d5db', width: 1.5 });
    k.text(36, TY + 18, 'Passes if you trust…', { size: 16, weight: 700 });
    [[COL.says, '4 / 4', 'the transcript', 'red'], [COL.out, '3 / 4', 'the end state', 'yellow'], [COL.path, '1 / 4', 'end state + path', 'green']]
      .forEach(([cx, v, lab, tone]) => {
        k.chip(cx, TY, v, { tone, size: 17, anchor: 'middle', h: 34, w: 76 });
        k.text(cx, TY + 52, lab, { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
      });
  },
};
