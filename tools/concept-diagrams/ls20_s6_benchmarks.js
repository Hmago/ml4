// Ch 20 §6.3 — the benchmark map, as of 4 December 2026: which tests still separate frontier models.
// Saturated: MMLU, HumanEval, GSM8K (90%+ for years); GPQA Diamond (96.8%, shared by GPT-6.2 Astra and
// Gemini 4 Hydrogen); ARC-AGI-2 (95.8%); FrontierMath Tiers 1–3 nearly (95%).
// Retired or contested: SWE-bench Verified (OpenAI stopped reporting it, Feb 2026); SWE-bench Pro (about
// 30% of public tasks estimated broken, Jul 2026).
// Current: Terminal-Bench 4.1, OSWorld 2.0, ARC-AGI-3, Humanity's Last Exam, Arena text (preference),
// Artificial Analysis Intelligence Index.
const COLS = [
  { head: 'Saturated', sub: 'every top model scores 90%+', tone: 'gray',
    items: ['MMLU · HumanEval · GSM8K', 'GPQA Diamond: 96.8%', 'ARC-AGI-2: 95.8%', 'FrontierMath T1–3: 95%'] },
  { head: 'Retired or contested', sub: 'flawed tests, leaked fixes', tone: 'red',
    items: ['SWE-bench Verified', 'SWE-bench Pro'] },
  { head: 'Current', sub: 'still separates the frontier', tone: 'green',
    items: ['Terminal-Bench 4.1', 'OSWorld 2.0', 'ARC-AGI-3', "Humanity's Last Exam", 'Arena text (preference)', 'Artificial Analysis index'] },
];

module.exports = {
  name: 'ls20_s6_benchmarks',
  title: 'Which benchmarks still separate frontier models?',
  desc: 'Benchmarks in three columns, December 2026. Saturated: MMLU, HumanEval and GSM8K, GPQA Diamond at 96.8%, ARC-AGI-2 at 95.8%, FrontierMath Tiers 1 to 3 at 95%. Retired or contested: SWE-bench Verified and SWE-bench Pro. Current: Terminal-Bench 4.1, OSWorld 2.0, ARC-AGI-3, Humanity\'s Last Exam, Arena text and the Artificial Analysis index.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('Which benchmarks still separate frontier models?', 'Status as of December 2026', { size: 22, subSize: 15 });

    const CW = 256, GAP = 12, Y = 96;
    COLS.forEach((c, i) => {
      const x = 24 + i * (CW + GAP), t = k.TONES[c.tone];
      k.rect(x, Y, CW, 300, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + CW / 2, Y + 26, c.head, { size: 18, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + CW / 2, Y + 52, c.sub, { size: 15, anchor: 'middle', color: k.MUTED });
      c.items.forEach((it, j) => {
        k.box(x + 14, Y + 74 + j * 37, CW - 28, 30, { tone: 'white', label: it, size: 15, weight: 600, r: 15, stroke: t.stroke });
      });
    });
    k.text(24 + 256 + 12 + 128, 96 + 74 + 2 * 37 + 62, 'OpenAI stopped reporting\nVerified in February 2026,\nthen found about 30% of\nPro\'s tasks broken (July)', { size: 15, anchor: 'middle', color: k.TONES.red.text });
    k.note(24, 412, 792, 44, 'Quote a score with its version, harness, effort, source and date — then run your own eval.', { tone: 'yellow', size: 15 });
  },
};
