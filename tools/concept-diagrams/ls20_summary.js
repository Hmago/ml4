// Ch 20 one-page summary: two strips (how to pick a model; how to read a number), one tile per section
// (1–10) with three key points each and a Core/Deeper chip, and a band of dated facts to quote.
module.exports = {
  name: 'ls20_summary',
  title: 'The 2026 AI landscape on one page',
  desc: 'A one-page summary. Two strips: pick a model by job, tier, effort, your evals and a fallback; read a number with its date, version, harness, effort and source. Ten tiles, one per section, with three points each, from tiers and the effort dial to Google\'s stack and classical ML; section 10 is marked deeper. A band of dated facts to quote.',
  width: 860,
  height: 1124,
  draw(k) {
    k.title('The 2026 AI landscape on one page', 'Snapshot as of 3 December 2026.  Sections 1–9: core.  Section 10: deeper.', { size: 24, subSize: 15 });

    const strip = (y, head, items, tone, arrows) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 160;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + (arrows ? 24 : 12);
        if (arrows && i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 22, y + 17, { width: 2 });
      });
    };
    strip(92, 'Pick a model', ['the job', 'the tier', 'the effort', 'your evals', 'a fallback'], 'blue', true);
    strip(146, 'Read a number', ['date', 'version', 'harness', 'effort', 'source'], 'green', false);

    const tiles = [
      { n: 1, t: 'Frontier Models', tone: 'violet', lvl: 'Core', pts: ['3 labs × 3 tiers: top = 80× small', 'The leader depends on the test', 'Cheapest tier that passes your evals'] },
      { n: 2, t: 'The Reasoning Dial', tone: 'orange', lvl: 'Core', pts: ['Same dial, different names and scales', 'Thinking tokens bill as output', 'Sweep; keep the lowest that passes'] },
      { n: 3, t: 'Open-Weight Models', tone: 'teal', lvl: 'Core', pts: ['About 4 months behind the frontier', 'Memory = total params, compute = active', 'Licence, then memory, then evals'] },
      { n: 4, t: 'Agents Today', tone: 'blue', lvl: 'Core', pts: ['Score = model + harness + effort', 'Router 71.2%, best single 65.8%', 'Computer use: 90% short, 44% long'] },
      { n: 5, t: 'Multimodal and On-Device', tone: 'green', lvl: 'Core', pts: ['Products churn: own interface, 2 vendors', 'Voice: one full-duplex model', 'On-device 2–4B; the cloud for the tail'] },
      { n: 6, t: 'Cost, Context, Benchmarks', tone: 'yellow', lvl: 'Core', pts: ['≈ 13× cheaper a year, yet bills rise', '≈ 1M tokens; thresholds reprice', 'Saturated tests give no signal'] },
      { n: 7, t: 'Regulation', tone: 'red', lvl: 'Core', pts: ['EU bans, GPAI, transparency: in force', 'High-risk: Dec 2027 and Aug 2028', 'Know whom each rule binds'] },
      { n: 8, t: "Google's AI Stack", tone: 'blue', lvl: 'Core', pts: ['Gemini 4: Carbon, Neon, Hydrogen', 'Agent Platform replaced Vertex AI', 'TPU7x: 4,614 FP8 TFLOPS a chip'] },
      { n: 9, t: 'What Still Wins', tone: 'green', lvl: 'Core', pts: ['Trees beat LLMs on tabular data', 'LLM per transaction: USD 43,200 a day', 'Quote every fact with its context'] },
      { n: 10, t: 'Staying Current', tone: 'gray', lvl: 'Deeper', pts: ['SWE-bench Verified retired, Pro broken', 'Re-run your golden set each release', 'Learn the shape; date every number'] },
    ];
    const TW = 400, TH = 140, X = [24, 436], Y0 = 204, GAP = 12;
    tiles.forEach((tl, i) => {
      const x = X[i % 2], y = Y0 + Math.floor(i / 2) * (TH + GAP), t = k.TONES[tl.tone];
      k.rect(x, y, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(tl.n), { size: 15, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 50, y + 26, tl.t, { size: 18, weight: 750, color: t.text });
      k.chip(x + TW - 14 - (k.textWidth(tl.lvl, 15, 600) + 20), y + 12, tl.lvl, { tone: 'white', size: 15, h: 28, padX: 10 });
      tl.pts.forEach((p, j) => {
        k.text(x + 22, y + 64 + j * 26, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(x + 36, y + 64 + j * 26, p, { size: 15 });
      });
    });

    k.note(24, 966, 812, 138,
      'Prices per million tokens, in / out: top 8 / 40 · mid 2 / 10 · small 0.10 / 0.50\n' +
      'IT-help assistant a day: top USD 136 · mid USD 34 · small USD 1.70 · cascade USD 8.50\n' +
      'Terminal-Bench 4.1: router 71.2%, best single 65.8% · OSWorld 2.0: 44.3% completed\n' +
      'Fixed capability: −47% a quarter ≈ 13× a year · EU high-risk (Annex III): 2 December 2027\n' +
      'Ironwood pod: 9,216 × 4,614 TFLOPS ≈ 42.5 exaFLOPS (FP8)',
      { tone: 'yellow', size: 15, title: 'Facts to quote, as of 3 December 2026' });
  },
};
