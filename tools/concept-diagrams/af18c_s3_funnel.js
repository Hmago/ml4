// Ch 18c §3.3 — one illustrative day of the issue-to-PR factory (1,000 repos):
// 120 attempted → 100 pass CI within 2 repair rounds (83%) → 95 reviewed by an owner (79%)
// → 66 merged (55%) → 63 still merged after 30 days (52.5%). Percentages are shares of
// attempts; the circled numbers are stations. Below: the day's spend, compute USD 216
// (120 × ≈ USD 1.8) vs human review USD 2,400 (95 PRs × 15 min at USD 100 an hour) = 92%,
// and the cost per kept PR (USD 216 ÷ 63 ≈ 3.4; review ≈ 38).
const ROWS = [
  { label: '② Attempted', value: 120, pct: '', tone: 'blue', why: 'agent-ok issues' },
  { label: '⑤⑥ Passes CI', value: 100, pct: '83%', tone: 'gray', why: '−20: red after 2 rounds' },
  { label: '⑦ Reviewed by an owner', value: 95, pct: '79%', tone: 'gray', why: '−5: out of review rounds' },
  { label: '⑦ Merged', value: 66, pct: '55%', tone: 'gray', why: '−29: closed by reviewer' },
  { label: '⑧ Still merged after 30 days', value: 63, pct: '52.5%', tone: 'green', why: '−3: reverted', bold: true },
];

module.exports = {
  name: 'af18c_s3_funnel',
  title: 'One day of the factory: 120 attempts, 63 kept PRs, and where the money goes',
  desc: 'Top, a funnel for one illustrative weekday of the issue-to-PR factory across 1,000 repos; percentages are shares of attempts and the circled numbers are stations. Station 2: 120 agent-ok issues are attempted. Stations 5 and 6: 100 pass CI (83%); 20 are still red after 2 repair rounds. Station 7: 95 are reviewed by an owner (79%); 5 ran out of review rounds. Station 7: 66 are merged (55%); 29 are closed by the reviewer. Station 8: 63 are still merged after 30 days (52.5%); 3 were reverted. Bottom, where the day\'s spend of about USD 2,616 goes, as one stacked bar. Compute is USD 216 (8%): 120 attempts at about USD 1.8 each (coding run 0.82, review agent 0.09, repairs 0.40, sandbox and CI 0.50). Human review is USD 2,400 (92%): 95 PRs at about 15 minutes each, about 24 engineer-hours at USD 100 an hour, including the 29 PRs that reviewers closed. Three results: compute per kept PR is USD 216 divided by 63, about USD 3.4; review per kept PR is USD 2,400 divided by 63, about USD 38; the bottleneck is reviewers\' time, not tokens.',
  width: 860,
  height: 712,
  draw(k) {
    const T = k.TONES;
    k.title('One day of the factory: 120 attempts, 63 kept PRs',
      'Illustrative, 1,000 repos. Percentages are shares of attempts; circled numbers are stations.', { size: 22, subSize: 15 });

    // ── The funnel ──
    k.group(24, 106, 812, 290, { label: 'The funnel', tone: 'blue', labelSize: 15 });
    const LX = 44, BX = 316, BMAX = 200, Y0 = 132, BH = 34, GAP = 18, WX = 612;
    ROWS.forEach((r, i) => {
      const y = Y0 + i * (BH + GAP), t = T[r.tone];
      k.text(LX, y + BH / 2, r.label, { size: 16, weight: r.bold ? 700 : 600 });
      const w = (BMAX * r.value) / 120;
      k.rect(BX, y, w, BH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(BX + w + 10, y + BH / 2, String(r.value) + (r.pct ? ` (${r.pct})` : ''), { size: 16, weight: 700, color: t.text });
      k.text(WX, y + BH / 2, r.why, { size: 15, color: r.bold ? T.green.text : k.MUTED, weight: r.bold ? 650 : 400 });
    });

    // ── The money ──
    k.group(24, 424, 812, 272, { label: 'Where a day\u2019s spend goes: ≈ USD 2,616', tone: 'orange', labelSize: 15 });
    const SX = 44, SY = 450, SW = 772, SH = 44;
    const cw = (SW * 216) / 2616;
    k.rect(SX, SY, cw, SH, { fill: T.teal.fill, stroke: T.teal.stroke, sw: 2, r: 6 });
    k.rect(SX + cw, SY, SW - cw, SH, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 2, r: 6 });
    k.text(SX + cw / 2, SY + SH / 2, '8%', { size: 15, weight: 700, anchor: 'middle', color: T.teal.text });
    k.text(SX + cw + (SW - cw) / 2, SY + SH / 2, 'Human review: USD 2,400 (92%)', { size: 17, weight: 700, anchor: 'middle', color: T.orange.text });

    const TY = SY + SH + 16;
    k.text(SX, TY, 'Compute: USD 216', { size: 15, weight: 700, color: T.teal.text, baseline: 'top' });
    k.text(SX, TY + 22, '120 attempts × ≈ USD 1.8: coding run 0.82,\nreview agent 0.09, repairs 0.40,\nsandbox and CI 0.50', { size: 15, baseline: 'top' });
    k.text(440, TY, 'Review: USD 2,400', { size: 15, weight: 700, color: T.orange.text, baseline: 'top' });
    k.text(440, TY + 22, '95 PRs × ≈ 15 minutes ≈ 24 engineer-\nhours at USD 100 an hour, including\nthe 29 PRs that reviewers closed', { size: 15, baseline: 'top' });

    const RY = 612, RW = 246, RH = 66, RG = 17;
    k.box(SX, RY, RW, RH, { tone: 'teal', label: 'Compute per kept PR', sub: 'USD 216 ÷ 63 ≈ USD 3.4', size: 16, subSize: 15, subColor: k.INK });
    k.box(SX + RW + RG, RY, RW, RH, { tone: 'orange', label: 'Review per kept PR', sub: 'USD 2,400 ÷ 63 ≈ USD 38', size: 16, subSize: 15, subColor: k.INK });
    k.box(SX + 2 * (RW + RG), RY, RW, RH, { tone: 'red', label: 'The bottleneck', sub: 'reviewers\u2019 time, not tokens', size: 16, subSize: 15, subColor: k.INK });
  },
};
