// §9.2 — OWASP Top 10 for LLM Applications: 2025 numbers → 2026 numbers (edition of August 2026).
const RISKS = [
  // [2026 rank, name, 2025 rank, highlight]
  [1, 'Prompt injection', 1, true],
  [2, 'Sensitive information disclosure', 2, false],
  [3, 'Excessive agency', 6, true],
  [4, 'Supply chain', 3, false],
  [5, 'Data and model poisoning', 4, false],
  [6, 'Unbounded consumption', 10, true],
  [7, 'Misinformation', 9, false],
  [8, 'Hidden context exposure', 7, false],
  [9, 'Vector and embedding weaknesses', 8, false],
  [10, 'Improper output handling', 5, true],
];
module.exports = {
  name: 'llm17b_s9_owasp_moves',
  title: 'OWASP Top 10 for LLM apps: 2025 to 2026',
  desc: "A slope chart from each risk's 2025 number to its 2026 number in the OWASP Top 10 for LLM Applications. Prompt injection stays first. Excessive agency rises from 6 to 3. Unbounded consumption rises from 10 to 6. Improper output handling falls from 5 to 10. Hidden context exposure, formerly system prompt leakage, moves from 7 to 8. So LLM06 names a different risk in each edition.",
  width: 840,
  height: 500,
  draw(k) {
    k.title('OWASP Top 10 for LLM apps: 2025 → 2026', 'Eight of the ten moved. Highlighted: the moves worth remembering.', { size: 22 });
    const T = k.TONES;
    const LX = 120, RX = 400, Y0 = 118, STEP = 31;
    k.text(LX, Y0 - 26, '2025', { size: 16, weight: 750, anchor: 'middle', color: k.MUTED });
    k.text(RX, Y0 - 26, '2026', { size: 16, weight: 750, anchor: 'middle', color: k.MUTED });
    const yOf = n => Y0 + (n - 1) * STEP;
    for (let n = 1; n <= 10; n++) {
      k.text(LX - 22, yOf(n), 'LLM' + String(n).padStart(2, '0'), { size: 15, anchor: 'end', color: k.MUTED, weight: 600 });
    }
    RISKS.forEach(([n26, name, n25, hi]) => {
      const col = hi ? T.red.stroke : '#c4c8cf';
      k.line(LX, yOf(n25), RX, yOf(n26), { color: col, width: hi ? 3 : 1.8 });
    });
    RISKS.forEach(([n26, name, n25, hi]) => {
      const col = hi ? T.red.stroke : '#9ca3af';
      k.circle(LX, yOf(n25), 6, { fill: col, stroke: col });
      k.circle(RX, yOf(n26), 6, { fill: col, stroke: col });
      k.text(RX + 18, yOf(n26), 'LLM' + String(n26).padStart(2, '0') + '  ' + name + (n25 !== n26 ? '  (was ' + String(n25).padStart(2, '0') + ')' : ''), { size: 15, weight: hi ? 750 : 400, color: hi ? T.red.text : k.INK });
    });
    k.note(32, 432, 776, 56, 'LLM06 is excessive agency in 2025 but unbounded consumption in 2026.\nMany tools still cite the 2025 numbers: say the risk’s name, not just its number.', { tone: 'yellow', size: 15 });
  },
};
