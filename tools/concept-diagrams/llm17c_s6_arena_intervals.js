// §6.4 — how to read an Arena score. Top five of the Arena text leaderboard, default
// (style-controlled) view, published 22 November 2026 (lmarena-ai/leaderboard-dataset,
// subsets text_style_control and text; checked 3 December 2026). Each row: the 95%
// interval as a bar, the style-controlled rating as a dot, the raw rating (no style
// control) as a hollow ring. Notes: 20-point gap = 53% win rate; overlapping bars = tie.
const ROWS = [
  { name: 'Gemini 4 Carbon', r: 1526.5, lo: 1516.9, hi: 1536.2, raw: 1538.9 },
  { name: 'Gemini 4 Argon', r: 1519.8, lo: 1514.8, hi: 1524.8, raw: 1527.7 },
  { name: 'Gemini 4 Neon', r: 1512.2, lo: 1503.8, hi: 1520.7, raw: 1522.9 },
  { name: 'Muse Wonder (Meta)', r: 1511.9, lo: 1506.2, hi: 1517.6, raw: 1503.7 },
  { name: 'Claude Opus 5.5', r: 1507.0, lo: 1501.4, hi: 1512.7, raw: 1514.1 },
];

module.exports = {
  name: 'llm17c_s6_arena_intervals',
  title: 'Arena text leaderboard: ratings with their 95% intervals',
  desc: 'The top five models on the Arena text leaderboard in its default view, which controls for answer style, published 22 November 2026. Each row shows the rating as a dot and its 95% confidence interval as a bar, on a scale from 1,495 to 1,545. Gemini 4 Carbon 1527 (1517 to 1536), Gemini 4 Argon 1520 (1515 to 1525), Gemini 4 Neon 1512 (1504 to 1521), Muse Wonder from Meta 1512 (1506 to 1518) and Claude Opus 5.5 1507 (1501 to 1513). A hollow ring marks each model\'s raw rating without style control: 1539, 1528, 1523, 1504 and 1514, so without style control Muse Wonder drops from fourth to seventh on the full board. Notes: Carbon leads Opus 5.5 by 20 points, which by P = 1 / (1 + 10^(-20/400)) is a 53% win rate in head-to-head votes; Carbon leads Argon by 7 points, a 51% win rate, and their intervals overlap, so they are statistically tied.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('Arena text leaderboard: read the interval, not the rank',
      'Default view (style control on), published 22 November 2026 · a snapshot: it changes weekly', { size: 22 });

    const X0 = 330, X1 = 820, MIN = 1495, MAX = 1545;
    const sx = v => X0 + ((v - MIN) / (MAX - MIN)) * (X1 - X0);
    const TOP = 150, RH = 52;

    // Axis and grid.
    for (let t = 1500; t <= 1540; t += 10) {
      k.line(sx(t), TOP - 22, sx(t), TOP + ROWS.length * RH - 14, { color: '#e5e7eb', width: 1.5 });
      k.text(sx(t), TOP - 36, String(t), { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
    }
    k.text(292, TOP - 36, 'Rating', { size: 15, color: k.MUTED, weight: 700, anchor: 'end' });
    k.text(32, TOP - 36, 'Model', { size: 15, color: k.MUTED, weight: 700 });

    ROWS.forEach((row, i) => {
      const y = TOP + i * RH + 6;
      k.text(226, y, row.name, { size: 17, anchor: 'end', weight: 650 });
      k.rect(sx(row.lo), y - 9, sx(row.hi) - sx(row.lo), 18, { fill: k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 1.5, r: 9 });
      k.circle(sx(row.raw), y, 8, { fill: '#ffffff', stroke: k.TONES.orange.stroke, sw: 2.5 });
      k.circle(sx(row.r), y, 7, { fill: k.TONES.blue.stroke, stroke: k.TONES.blue.stroke, sw: 1.5 });
      k.text(292, y, String(Math.round(row.r)), { size: 17, anchor: 'end', weight: 700, color: k.TONES.blue.text });
    });

    // Legend.
    const LY = TOP + ROWS.length * RH + 8;
    k.circle(48, LY, 7, { fill: k.TONES.blue.stroke, stroke: k.TONES.blue.stroke });
    k.text(64, LY, 'rating, style controlled (the default)', { size: 15, color: k.MUTED });
    k.rect(360, LY - 9, 40, 18, { fill: k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 1.5, r: 9 });
    k.text(410, LY, '95% interval', { size: 15, color: k.MUTED });
    k.circle(538, LY, 8, { fill: '#ffffff', stroke: k.TONES.orange.stroke, sw: 2.5 });
    k.text(554, LY, 'raw votes, no style control', { size: 15, color: k.MUTED });

    // Notes.
    const NY = LY + 34;
    k.note(32, NY, 390, 112,
      'Carbon vs Opus 5.5: 1527 − 1507 = 20\nP = 1 / (1 + 10^(−20/400)) ≈ 53%\nCarbon wins only 53 of 100 votes.',
      { title: 'A 20-point lead is a 53% win rate', tone: 'yellow', size: 15 });
    k.note(440, NY, 388, 112,
      'Carbon vs Argon: 7 points, a 51% win rate,\nand the bars overlap: a statistical tie.\nWithout style control, Muse Wonder falls 4th → 7th.',
      { title: 'Overlapping bars mean a tie', tone: 'gray', size: 15 });
  },
};
