// §11.1 — the contamination cycle: published → copied → scraped → memorised → inflated → retired.
module.exports = {
  name: 'llm17b_s11_contamination',
  title: 'Every public test runs this cycle',
  desc: "A six-step cycle: a benchmark is published, copied across the web, scraped into training data and partly memorised by the model; its score inflates while the skill does not; and the test is retired, so a new one starts the cycle.",
  width: 840,
  height: 430,
  draw(k) {
    k.title('Every public test runs this cycle', 'Contamination: test items leak into training data, so a model can recall instead of reason.', { size: 22 });
    const W = 214, H = 84, G = 64, X = i => 40 + i * (W + G);
    const top = [
      ['1 · Published', 'a new benchmark', 'blue'],
      ['2 · Copied', 'papers, GitHub,\nforums', 'violet'],
      ['3 · Scraped', 'into pre-training\ndata', 'violet'],
    ];
    const bottom = [
      ['6 · Retired', 'saturated or broken;\na new test starts', 'gray'],
      ['5 · Inflated', 'the score rises,\nthe skill doesn’t', 'red'],
      ['4 · Memorised', 'the model recalls\nthe answers', 'orange'],
    ];
    top.forEach(([l, s, tone], i) => {
      k.box(X(i), 104, W, H, { tone, label: l, sub: s, size: 17, subSize: 15 });
      if (i < 2) k.arrow(X(i) + W + 4, 146, X(i + 1) - 4, 146, { width: 2.2 });
    });
    bottom.forEach(([l, s, tone], i) => {
      k.box(X(i), 248, W, H, { tone, label: l, sub: s, size: 17, subSize: 15 });
      if (i < 2) k.arrow(X(i + 1) - 4, 290, X(i) + W + 4, 290, { width: 2.2 });
    });
    k.arrow(X(2) + W / 2, 190, X(2) + W / 2, 246, { width: 2.2 });
    k.arrow(X(0) + W / 2, 246, X(0) + W / 2, 190, { width: 2.2, dashed: true, color: k.MUTED });
    k.note(32, 356, 776, 56, 'Defences: private held-out sets, live sets of questions written after the model’s cutoff,\nand your own private eval first. Treat a 1–2 point lead as noise.', { tone: 'yellow', size: 15 });
  },
};
