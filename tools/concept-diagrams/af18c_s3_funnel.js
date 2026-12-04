// Ch 18c §3.3 — one illustrative day of the issue-to-PR factory (1,000 repos):
// 120 attempted → 100 pass CI within 2 repair rounds (83%) → 95 reviewed by an owner (79%)
// → 66 merged (55%) → 63 still merged after 30 days (52.5%). Percentages are shares of
// attempts; the circled numbers are the chapter's stations. Below: the day's spend,
// compute USD 216 (120 attempts × ≈USD 1.8) vs human review USD 2,400 (95 PRs × 15 min
// at USD 100 an hour) = 92%, and the cost per kept PR (USD 216 ÷ 63 ≈ 3.4; review ≈ 38).
const ROWS = [
  { st: '②', label: 'Attempted', value: 120, pct: '', tone: 'blue', why: 'agent-ok issues routed to an agent' },
  { st: '⑤ ⑥', label: 'Passes CI', value: 100, pct: '83%', tone: 'gray', why: '−20: still red after 2 repair rounds' },
  { st: '⑦', label: 'Reviewed by an owner', value: 95, pct: '79%', tone: 'gray', why: '−5: review-agent rounds ran out' },
  { st: '⑦', label: 'Merged', value: 66, pct: '55%', tone: 'gray', why: '−29: closed by the reviewer' },
  { st: '⑧', label: 'Still merged after 30 days', value: 63, pct: '52.5%', tone: 'green', why: '−3: reverted', bold: true },
];

module.exports = {
  name: 'af18c_s3_funnel',
  title: 'One day of the factory: 120 attempts, 63 kept PRs, and where the money goes',
  desc: 'Top: a horizontal bar funnel for one illustrative weekday of the issue-to-PR factory across 1,000 repos; percentages are shares of attempts and the circled numbers are stations. Station 2: 120 agent-ok issues are attempted. Stations 5 and 6: 100 pass CI (83%); 20 are still red after 2 repair rounds. Station 7: 95 are reviewed by an owner (79%); 5 ran out of review-agent rounds. Station 7: 66 are merged (55%); 29 are closed by the reviewer. Station 8: 63 are still merged after 30 days (52.5%); 3 were reverted. Bottom: where the day\'s spend of about USD 2,616 goes, as one stacked bar. Compute is USD 216 (8%): 120 attempts at about USD 1.8 each (coding run 0.82, review agent 0.09, repairs 0.40, sandbox and CI 0.50). Human review is USD 2,400 (92%): 95 PRs at about 15 minutes each, about 24 engineer-hours at USD 100 an hour, including the 29 PRs that reviewers closed. Three results: compute per kept PR is USD 216 divided by 63, about USD 3.4; review per kept PR is USD 2,400 divided by 63, about USD 38; the bottleneck is reviewers\' time, not tokens.',
  width: 1040,
  height: 690,
  draw(k) {
    k.title('One day of the factory: 120 attempts, 63 kept PRs',
      'Illustrative, 1,000 repos. Percentages are shares of attempts; the circled numbers are stations.', { size: 22 });

    // ── The funnel ──
    k.group(24, 100, 992, 284, { label: 'The funnel', tone: 'blue' });
    const LX = 340, Y = 126, BH = 36, GAP = 14, BW = 270;
    ROWS.forEach((r, i) => {
      const y = Y + i * (BH + GAP);
      const t = k.TONES[r.tone];
      k.chip(48, y + 2, r.st, { tone: 'violet', size: 21, h: BH - 4, w: 64 });
      k.text(LX - 14, y + BH / 2, r.label, { size: 16, anchor: 'end', weight: r.bold ? 700 : 600 });
      const w = (BW * r.value) / 120;
      k.rect(LX, y, w, BH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.text(LX + w + 10, y + BH / 2, String(r.value) + (r.pct ? `  (${r.pct})` : ''), { size: 17, weight: 700, color: t.text });
      k.text(724, y + BH / 2, r.why, { size: 15, color: r.bold ? k.TONES.green.text : k.MUTED, weight: r.bold ? 650 : 400 });
    });

    // ── The money ──
    k.group(24, 410, 992, 262, { label: 'Where a day’s spend goes: ≈ USD 2,616', tone: 'orange' });
    const BX = 56, BY = 436, BWID = 928, BHT = 46;
    const cw = (BWID * 216) / 2616;
    k.rect(BX, BY, cw, BHT, { fill: k.TONES.teal.fill, stroke: k.TONES.teal.stroke, sw: 2, r: 6 });
    k.rect(BX + cw, BY, BWID - cw, BHT, { fill: k.TONES.orange.fill, stroke: k.TONES.orange.stroke, sw: 2, r: 6 });
    k.text(BX + cw / 2, BY + BHT / 2, '8%', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.teal.text });
    k.text(BX + cw + (BWID - cw) / 2, BY + BHT / 2, 'Human review: USD 2,400 (92%)', { size: 18, weight: 700, anchor: 'middle', color: k.TONES.orange.text });

    const TY = BY + BHT + 16;
    k.text(BX, TY, 'Compute: USD 216', { size: 15, weight: 700, color: k.TONES.teal.text, baseline: 'top' });
    k.text(BX, TY + 22, '120 attempts × ≈ USD 1.8: coding run 0.82,\nreview agent 0.09, repairs 0.40, sandbox and CI 0.50', { size: 14, baseline: 'top' });
    k.text(BX + 476, TY, 'Review: USD 2,400', { size: 15, weight: 700, color: k.TONES.orange.text, baseline: 'top' });
    k.text(BX + 476, TY + 22, '95 PRs × ≈ 15 minutes ≈ 24 engineer-hours at USD 100 an hour,\nincluding the 29 PRs that reviewers closed', { size: 14, baseline: 'top' });

    const RY = 580, RW = 296, RH = 70, RG = 20;
    k.box(BX, RY, RW, RH, { tone: 'teal', label: 'Compute per kept PR', sub: 'USD 216 ÷ 63 ≈ USD 3.4', size: 16, subSize: 15 });
    k.box(BX + RW + RG, RY, RW, RH, { tone: 'orange', label: 'Review per kept PR', sub: 'USD 2,400 ÷ 63 ≈ USD 38', size: 16, subSize: 15 });
    k.box(BX + 2 * (RW + RG), RY, RW, RH, { tone: 'red', label: 'The bottleneck', sub: 'reviewers’ time, not tokens', size: 16, subSize: 15 });
  },
};
