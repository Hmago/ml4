// Ch 20 §7.2 — which rules bind the model maker and which bind the app builder, as of December 2026.
// EU AI Act (GPAI duties since 2 Aug 2025; transparency since 2 Aug 2026; Annex III high-risk from
// 2 Dec 2027); California SB 53 (since 1 Jan 2026; developers training above 10^26 operations);
// UK AI Security Institute (voluntary pre-release tests); Colorado SB 26-189 (from 1 Jan 2027);
// US federal: no AI statute, Executive Order 14365 binds federal agencies; China: CAC filing, labels
// since 1 Sep 2025.
module.exports = {
  name: 'ls20_s7_who_binds',
  title: 'Who does each AI rule bind: the model maker or you?',
  desc: 'Rules that bind the model maker: EU general-purpose AI duties, California SB 53 for developers above 10²⁶ operations, and voluntary UK pre-release tests. Rules that bind you, the app builder: EU transparency, EU high-risk uses from 2 December 2027, and Colorado SB 26-189 from 1 January 2027. Below: the US has no federal AI statute; China requires filing and labels.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('Who does each rule bind?', 'The model maker, or you who build on the model · December 2026', { size: 22, subSize: 15 });

    const cols = [
      { x: 24, head: 'The model maker', tone: 'violet', cards: [
        ['EU AI Act: GPAI duties', 'since 2 Aug 2025 · docs, training\nsummary; evaluations above 10²⁵ FLOPs'],
        ['California SB 53', 'since 1 Jan 2026 · developers above\n10²⁶ operations: reports, incidents'],
        ['UK AI Security Institute', 'tests frontier models before release,\nwith the labs\' cooperation'],
      ] },
      { x: 432, head: 'You, the app builder', tone: 'blue', cards: [
        ['EU AI Act: transparency', 'since 2 Aug 2026 · say it is an AI,\nlabel deepfakes, mark content'],
        ['EU AI Act: high-risk uses', 'from 2 Dec 2027 · hiring, credit:\nrisk management, human oversight'],
        ['Colorado SB 26-189', 'from 1 Jan 2027 · notice, explain\nrejections in 30 days, human review'],
      ] },
    ];
    cols.forEach(c => {
      const t = k.TONES[c.tone];
      k.text(c.x + 192, 100, c.head, { size: 18, weight: 750, anchor: 'middle', color: t.text });
      c.cards.forEach(([h, s], i) => k.box(c.x, 120 + i * 90, 384, 80, { tone: c.tone, label: h, sub: s, size: 16, subSize: 15, subColor: k.INK }));
    });
    k.note(24, 400, 792, 52, 'US federal: no AI statute; Executive Order 14365 binds federal agencies, not companies.\nChina: services file with the CAC; AI content carries labels since 1 September 2025.', { tone: 'gray', size: 15 });
  },
};
