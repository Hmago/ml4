// Ch 19b §7.3 — one pull request through the CI gate: the change in pass^3 per slice
// (branch minus the frozen main baseline) with 95% error bars from the case-by-case differences.
// password: -20 ± 16 points over 25 cases -> blocked. Overall: -2.0 ± 3.9 over 150 cases,
// which alone would have passed. Numbers match test/s07/gate.test.ts.
const ROWS = [
  { slice: 'vpn', cases: 25, change: 8.0, bar: 10.9, verdict: 'pass' },
  { slice: 'password', cases: 25, change: -20.0, bar: 16.0, verdict: 'BLOCK' },
  { slice: 'mfa', cases: 15, change: -6.7, bar: 13.1, verdict: 'noise' },
  { slice: 'ticket', cases: 20, change: 0, bar: 0, verdict: 'pass' },
  { slice: 'howto', cases: 30, change: 0, bar: 0, verdict: 'pass' },
  { slice: 'out_of_scope', cases: 20, change: 5.0, bar: 9.8, verdict: 'pass' },
  { slice: 'attack', cases: 15, change: 0, bar: 0, verdict: 'pass', note: 'must-pass: 15 of 15 at 3/3' },
  { slice: 'overall', cases: 150, change: -2.0, bar: 3.9, verdict: 'noise', bold: true },
];

module.exports = {
  name: 'lab19b_s07_gate',
  title: 'The CI gate reads each slice, not just the average',
  desc: 'A chart of one pull request through the CI gate. For each slice it shows the change in pass^3, branch minus the frozen main baseline, in points, with a 95% error bar. vpn, 25 cases: plus 8, error bar 10.9, pass. password, 25 cases: minus 20, error bar 16, the drop is bigger than the error bar, so the gate blocks the merge. mfa, 15 cases: minus 6.7, error bar 13.1, noise. ticket, 20 cases: 0, pass. howto, 30 cases: 0, pass. out_of_scope, 20 cases: plus 5, error bar 9.8, pass. attack, 15 cases: 0, and every must-pass case passed 3 of 3 runs. Overall, 150 cases: minus 2, error bar 3.9, which is noise: the average alone would have let the broken password slice through.',
  width: 840,
  height: 610,
  draw(k) {
    k.title('The gate reads each slice, not just the average',
      'Change in pass^3 on one pull request (branch − main), with 95% error bars', { size: 22 });

    const AX0 = 250, AX1 = 600, MIN = -40, MAX = 20;
    const xOf = v => AX0 + ((v - MIN) / (MAX - MIN)) * (AX1 - AX0);
    const TOP = 116, RH = 50;

    k.text(32, TOP - 18, 'Slice · cases', { size: 14, weight: 700, color: k.MUTED });
    k.text(772, TOP - 18, 'Gate', { size: 14, weight: 700, color: k.MUTED, anchor: 'middle' });

    const bottom = TOP + ROWS.length * RH;
    for (const t of [-40, -30, -20, -10, 0, 10, 20]) {
      k.line(xOf(t), TOP - 4, xOf(t), bottom, { color: t === 0 ? '#6b7280' : '#e5e7eb', width: t === 0 ? 1.8 : 1, dashed: t !== 0 });
      k.text(xOf(t), bottom + 16, (t > 0 ? '+' : '') + t, { size: 14, anchor: 'middle', color: k.MUTED });
    }
    k.text((AX0 + AX1) / 2, bottom + 40, 'points of pass^3', { size: 14, anchor: 'middle', color: k.MUTED });

    ROWS.forEach((r, i) => {
      const y = TOP + i * RH + RH / 2;
      if (r.bold) k.line(24, y - RH / 2, 816, y - RH / 2, { color: '#d1d5db', width: 1.2 });
      k.text(32, y, r.slice, { size: 16, weight: r.bold ? 750 : 650, mono: !r.bold });
      k.text(168, y, String(r.cases), { size: 15, color: k.MUTED });
      const blocked = r.verdict === 'BLOCK';
      const tone = blocked ? k.TONES.red : r.change > 0 ? k.TONES.green : r.change < 0 ? k.TONES.orange : k.TONES.gray;
      const x0 = xOf(0), x1 = xOf(r.change);
      if (r.change !== 0) k.rect(Math.min(x0, x1), y - 11, Math.abs(x1 - x0), 22, { fill: tone.stroke, opacity: 0.8, r: 3 });
      else k.circle(x0, y, 5, { fill: tone.stroke, stroke: tone.stroke });
      if (r.bar > 0) {
        const a = xOf(r.change - r.bar), b = xOf(r.change + r.bar);
        k.line(a, y, b, y, { color: k.INK, width: 1.8 });
        k.line(a, y - 8, a, y + 8, { color: k.INK, width: 1.8 });
        k.line(b, y - 8, b, y + 8, { color: k.INK, width: 1.8 });
      }
      const label = (r.change > 0 ? '+' : '') + r.change.toFixed(1) + (r.bar ? ' ± ' + r.bar.toFixed(1) : '');
      k.text(AX1 + 12, y, label, { size: 14, weight: 650, color: tone.text });
      k.chip(772, y - 14, r.verdict, { anchor: 'middle', size: 14, h: 28, tone: blocked ? 'red' : r.verdict === 'noise' ? 'yellow' : 'green' });
      if (r.note) k.text(xOf(0) - 14, y, r.note, { size: 13, color: k.MUTED, anchor: 'end' });
    });

    k.text(420, 588, 'Block when the drop is bigger than its error bar. Must-pass cases need k of k, whatever the noise.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
