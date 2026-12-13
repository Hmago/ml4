// Ch 20 §1.3 — picking a model for a job: three questions choose the tier, then your evals
// choose the model inside it. Model names as of 3 December 2026 (same line-up as §1.1).
module.exports = {
  name: 'ls20_s1_pick_tree',
  title: 'Picking a model: three questions choose the tier',
  desc: 'A decision tree for a new job. Must the data stay in-house or on the device? Yes: open weights or an on-device model. If not, is it a simple task at high volume? Yes: the small tier at low effort. If not, is it hard reasoning or long agentic work? Yes: the top tier with effort raised. Otherwise: the mid tier at low effort, the default. Each box lists December 2026 models; your golden set then picks one, plus a fallback.',
  width: 840,
  height: 660,
  draw(k) {
    k.title('Picking a model: three questions choose the tier', 'December 2026 names. Then your own evals pick the model inside the tier.', { size: 22, subSize: 15 });

    const QX = 24, QW = 320, AX = 404, AW = 412;
    const job = k.box(QX, 88, QW, 44, { tone: 'blue', label: 'A new job', size: 17 });

    const rows = [
      { y: 160, q: 'Must the data stay in-house\nor on the device?', tone: 'teal',
        a: 'Open weights or on-device', sub: 'self-hosted: Qwen3.8 · DeepSeek V4 · gpt-oss · Gemma 4\non-device: Gemini Nano · Gemma 4 E2B or E4B' },
      { y: 272, q: 'A simple task\nat high volume?', tone: 'green',
        a: 'Small tier, low effort', sub: 'GPT-6 Luna · Claude Haiku 5.5\nGemini 3.5 Flash-Lite' },
      { y: 384, q: 'Hard reasoning or\nlong agentic work?', tone: 'violet',
        a: 'Top tier, effort raised', sub: 'GPT-6.2 Astra · Claude Fable 5.2\nGemini 4 Carbon' },
    ];
    let prev = job;
    rows.forEach((r, i) => {
      const q = k.box(QX, r.y, QW, 76, { tone: 'yellow', label: r.q, size: 16, weight: 650 });
      k.arrow(QX + QW / 2, prev.bottom + 2, QX + QW / 2, q.y - 2, { width: 2.2, label: i === 0 ? null : 'no', labelSize: 15 });
      const a = k.box(AX, r.y - 6, AW, 88, { tone: r.tone, label: r.a, sub: r.sub, size: 17, subSize: 15, subColor: k.INK });
      k.arrow(q.right + 2, r.y + 38, a.x - 2, r.y + 38, { width: 2.2, label: 'yes', labelSize: 15 });
      prev = q;
    });
    const mid = k.box(QX, 500, 792, 66, { tone: 'blue', label: 'Mid tier, low effort: the default',
      sub: 'GPT-6.2 Sol · Claude Sonnet 5.5 · Gemini 4 Hydrogen', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(QX + QW / 2, prev.bottom + 2, QX + QW / 2, mid.y - 2, { width: 2.2, label: 'no', labelSize: 15 });

    k.note(24, 588, 792, 52, 'Then run your golden set on the models in that tier. Keep the cheapest that passes, plus a tested fallback.', { tone: 'yellow', size: 15 });
  },
};
