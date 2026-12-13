// Ch 20 chapter map (flat kit style): a new job flows left to right through the core sections
// (§1–§5), then is checked against the numbers, the rules and Google's stack (§6–§8);
// §9 is the counterweight, §10 goes deeper, §11 is the cheat sheet.
module.exports = {
  name: 'ls20_map',
  title: 'The 2026 AI landscape: the chapter on one map',
  desc: 'The chapter on one map. A new job flows left to right: pick a tier and a model (§1), set the effort (§2), choose open or closed weights (§3), then build agents (§4) or media, voice and on-device features (§5). Before shipping, check cost, context and benchmarks (§6), the rules (§7) and Google\'s stack (§8). Then what still wins (§9), staying current (§10, deeper) and the cheat sheet (§11).',
  width: 860,
  height: 640,
  draw(k) {
    const T = k.TONES;
    k.title('The 2026 AI landscape: the chapter on one map',
      'A new job flows left to right. Each tag is the section that teaches it.', { size: 22, subSize: 15 });

    // Row 1: the core path for one job
    const Y1 = 100, H1 = 150;
    const cols = [
      { x: 24, w: 104, tone: 'blue', label: 'A new job', sub: 'data?\ndifficulty?\nvolume?' },
      { x: 150, w: 146, tone: 'violet', label: 'Frontier', sub: '§1.1 line-up\n§1.2 who leads\n§1.3 picking one' },
      { x: 318, w: 146, tone: 'orange', label: 'Effort', sub: '§2.1 the dial\nby vendor\n§2.2 effort or size' },
      { x: 486, w: 146, tone: 'teal', label: 'Open weights', sub: '§3.1 line-up\n§3.2 open or\nclosed?' },
      { x: 654, w: 182, tone: 'green', label: 'Build it', sub: '§4 coding and\ncomputer-use agents\n§5 image, video,\nvoice, on-device' },
    ];
    const boxes = cols.map(c => k.box(c.x, Y1, c.w, H1, { tone: c.tone, label: c.label, sub: c.sub, size: 17, subSize: 15, subColor: k.INK }));
    for (let i = 0; i < boxes.length - 1; i++) k.arrow(boxes[i].right + 2, Y1 + H1 / 2, boxes[i + 1].x - 2, Y1 + H1 / 2, { width: 2.4 });

    // Row 2: check the numbers, the rules and the platform
    const Y2 = 300;
    k.group(24, Y2, 812, 170, { tone: 'gray', label: 'Before you ship: check the numbers, the rules and the platform', labelSize: 15 });
    const checks = [
      { tone: 'blue', label: '§6 Cost and benchmarks', sub: 'prices fall, bills rise\n≈ 1M-token windows\nwhich scores still count' },
      { tone: 'red', label: '§7 Regulation', sub: 'EU AI Act dates\nrules outside the EU\nprinciples, your duties' },
      { tone: 'yellow', label: "§8 Google's stack", sub: 'Gemini 4 models\nAgent Platform\nTPU7x Ironwood' },
    ];
    checks.forEach((c, i) => k.box(44 + i * 262, Y2 + 24, 250, 128, { tone: c.tone, label: c.label, sub: c.sub, size: 17, subSize: 15, subColor: k.INK }));
    k.arrow(430, Y1 + H1 + 2, 430, Y2 - 12, { width: 2.2, color: k.MUTED });

    // Row 3: counterweight, deeper, revision
    k.box(24, 492, 812, 44, { tone: 'green', label: '§9 What still wins: classical ML for tabular data · common pitfalls', size: 16 });
    k.group(24, 562, 400, 58, { tone: 'gray', label: 'Deeper', labelSize: 15 });
    k.text(44, 594, '§10 how scoreboards change · keeping up', { size: 15 });
    k.group(436, 562, 400, 58, { tone: 'yellow', label: 'Revision', labelSize: 15 });
    k.text(456, 594, '§11 numbers · takeaways · one page', { size: 15 });
  },
};
