// Ch 20 §7.1 — the EU AI Act timeline as amended by the AI Omnibus (Regulation (EU) 2026/1744, in force
// 27 July 2026). Sources: European Commission AI Act Service Desk timeline and "AI Omnibus enters into
// force" notice; checked 4 December 2026. Events spaced evenly, not to scale.
//   2 Feb 2025 bans · 2 Aug 2025 GPAI duties · 2 Aug 2026 transparency, enforcement and GPAI fines ·
//   2 Dec 2026 new bans (non-consensual sexual deepfakes, child sexual abuse material) and marking deadline
//   for systems already on the market · 2 Aug 2027 GPAI models placed before 2 Aug 2025 ·
//   2 Dec 2027 high-risk Annex III · 2 Aug 2028 high-risk AI in products (Annex I).
// Fines: banned practice up to EUR 35M or 7% of worldwide turnover; GPAI up to EUR 15M or 3%.
const EVENTS = [
  { d: '2 Feb 2025', t: 'Bans: social scoring,\nemotion recognition\nat work or school', tone: 'red' },
  { d: '2 Aug 2025', t: 'GPAI duties: docs,\ntraining summary,\ncopyright policy', tone: 'blue' },
  { d: '2 Aug 2026', t: 'Transparency: say\nit\'s an AI, mark\ncontent; fines start', tone: 'blue' },
  { d: '2 Dec 2026', t: 'New bans: sexual\ndeepfakes, child\nabuse material', tone: 'red' },
  { d: '2 Aug 2027', t: 'GPAI models from\nbefore Aug 2025\nmust comply', tone: 'violet' },
  { d: '2 Dec 2027', t: 'High-risk, Annex III:\nhiring, credit,\neducation', tone: 'orange' },
  { d: '2 Aug 2028', t: 'High-risk AI\ninside products\n(Annex I)', tone: 'orange' },
];

module.exports = {
  name: 'ls20_s7_eu_timeline',
  title: 'EU AI Act: what applies when, after the AI Omnibus',
  desc: 'EU AI Act dates after the AI Omnibus. Already applying: bans from 2 February 2025, general-purpose AI duties from 2 August 2025, transparency and fines from 2 August 2026, and new deepfake and abuse-material bans from 2 December 2026. Still to come: older general-purpose models on 2 August 2027, high-risk uses in Annex III on 2 December 2027, high-risk AI in products on 2 August 2028. Fines reach EUR 35M or 7% of turnover.',
  width: 860,
  height: 500,
  draw(k) {
    k.title('EU AI Act: what applies when', 'As amended by the AI Omnibus (in force 27 July 2026) · spaced evenly, not to scale', { size: 22, subSize: 15 });

    const AY = 272, X0 = 92, X1 = 768, step = (X1 - X0) / (EVENTS.length - 1);
    const todayX = X0 + 3.5 * step;
    k.rect(20, AY - 7, todayX - 20, 14, { fill: k.TONES.green.fill, stroke: 'none', r: 7 });
    k.line(24, AY, 836, AY, { color: '#9ca3af', width: 3 });
    EVENTS.forEach((e, i) => {
      const x = X0 + i * step, up = i % 2 === 0, t = k.TONES[e.tone], past = i <= 3;
      k.line(x, AY, x, up ? AY - 36 : AY + 36, { color: t.stroke, width: 1.5 });
      k.circle(x, AY, 9, { fill: past ? t.stroke : '#ffffff', stroke: t.stroke, sw: 2.5 });
      if (up) {
        k.text(x, AY - 162, e.d, { size: 15, weight: 750, anchor: 'middle', color: t.text });
        k.text(x, AY - 116, e.t, { size: 15, anchor: 'middle' });
      } else {
        k.text(x, AY + 54, e.d, { size: 15, weight: 750, anchor: 'middle', color: t.text });
        k.text(x, AY + 108, e.t, { size: 15, anchor: 'middle' });
      }
    });
    k.line(todayX, AY - 40, todayX, AY + 40, { color: k.INK, width: 2, dashed: true });
    k.chip(todayX, AY - 72, 'today: 3 Dec 2026', { tone: 'white', size: 15, h: 26, padX: 8, anchor: 'middle' });

    k.note(24, 420, 812, 62, 'Fines: up to EUR 35M or 7% of worldwide turnover for a banned practice, whichever is higher;\nup to EUR 15M or 3% for GPAI breaches. Filled dots already apply.', { tone: 'yellow', size: 15 });
  },
};
