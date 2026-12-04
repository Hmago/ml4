// Ch 20 §4.2 — how far computer use has come (checked 3 December 2026).
// Short tasks: OSWorld (Apr 2024, 369 tasks): humans 72.36%, best model at launch 12.24% (paper).
//   OSWorld-Verified (Jul 2025, same tasks repaired): top verified entry 90.19% (an agent
//   framework, Jul 2026; os-world verified results sheet). Best plain model: Claude Fable 5, 85.96%.
// Long workflows: OSWorld 2.0 (Jun 2026, 108 tasks, median ≈1.6 h for a person, ≈318 tool calls):
//   paper, best agent (Claude Opus 4.8, 500 steps): 20.6% completed, 54.8% partial;
//   leaderboard (updated 1 Dec 2026, task release v2.1, 500 steps), best official run
//   (Claude Opus 5, max effort): 44.33% completed, 77.67% partial.
module.exports = {
  name: 'ls20_s4_osworld',
  title: 'Computer use: short tasks are solved, long workflows are not',
  desc: 'Two bar charts, as of 3 December 2026. Left, short desktop tasks on OSWorld (369 tasks, about 30 tool calls each): the best model at launch in April 2024 scored 12%, people score about 72%, and the top verified entry on OSWorld-Verified in 2026 scores 90%. Right, long workflows on OSWorld 2.0 (108 tasks, a median of about 1.6 hours for a person, about 318 tool calls): in the June 2026 paper the best agent completed 20.6% of tasks (54.8% partial score); on the leaderboard updated 1 December 2026 the best official run, Claude Opus 5 at max effort, completed 44.3% (77.7% partial). A note warns to ask which OSWorld, which metric (completion or partial), which task release and how many steps.',
  width: 840,
  height: 560,
  draw(k) {
    k.title('Computer use: short tasks solved, long workflows not', 'OSWorld family · completion rate unless marked · checked 3 December 2026', { size: 22 });

    const Y = 150, H = 250, MAX = 100;
    function panel(x, w, head, sub, bars) {
      k.group(x, 104, w, 368, { tone: 'gray', label: head });
      k.text(x + 16, 128, sub, { size: 13, color: k.MUTED });
      const n = bars.length, bw = 64, gap = (w - 40 - n * bw) / (n - 1 || 1);
      k.line(x + 16, Y + H, x + w - 16, Y + H, { color: '#9ca3af', width: 1.5 });
      bars.forEach((b, i) => {
        const bx = x + 20 + i * (bw + gap);
        if (b.partial != null) {
          const ph = (b.partial / MAX) * H;
          k.rect(bx, Y + H - ph, bw, ph, { fill: k.TONES[b.tone].stroke, opacity: 0.25, r: 4, stroke: k.TONES[b.tone].stroke, sw: 1 });
          k.text(bx + bw / 2, Y + H - ph - 11, `${b.partial}% partial`, { size: 12, anchor: 'middle', color: k.MUTED, weight: 600 });
        }
        const h = (b.v / MAX) * H;
        k.rect(bx + (b.partial != null ? 8 : 0), Y + H - h, bw - (b.partial != null ? 16 : 0), h, { fill: k.TONES[b.tone].stroke, opacity: 0.9, r: 4 });
        k.text(bx + bw / 2, b.partial != null ? Y + H - h + 14 : Y + H - h - 12, `${b.v}%`, { size: 15, anchor: 'middle', weight: 750, color: b.partial != null ? '#ffffff' : k.TONES[b.tone].text });
        k.text(bx + bw / 2, Y + H + 22, b.label, { size: 13, anchor: 'middle', weight: 600, baseline: 'top' });
      });
    }
    panel(24, 380, 'Short tasks: OSWorld / OSWorld-Verified', '369 tasks · about 30 tool calls each', [
      { label: 'best model\nApr 2024', v: 12, tone: 'gray' },
      { label: 'people', v: 72, tone: 'yellow' },
      { label: 'top verified\nentry, 2026', v: 90, tone: 'green' },
    ]);
    panel(436, 380, 'Long workflows: OSWorld 2.0', '108 tasks · median 1.6 h for a person · ≈ 318 tool calls', [
      { label: 'paper\nJun 2026', v: 20.6, partial: 54.8, tone: 'red' },
      { label: 'leaderboard\nDec 2026', v: 44.3, partial: 77.7, tone: 'orange' },
    ]);

    k.note(24, 488, 792, 58,
      'Before you trust a computer-use score, ask: which OSWorld? completion or partial score?\nwhich task release? how many steps? official run or self-reported?',
      { tone: 'yellow', size: 15 });
  },
};
