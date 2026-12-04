// Ch 19b §10.2 — the PR-review agent's core parts (LLD, in the style of Ch 34 AG4) and
// one run through them. Left: the five calls of one run, each labelled with its file.
// Right: the types they use — the Reviewer strategy and its three LLM passes, Finding,
// ReviewConfig, and the ReviewSink interface with a GitHub adapter and a test fake.
module.exports = {
  name: 'lab19b_s10_classes',
  title: 'PR-review agent: the core parts and one run',
  desc: 'Left, one run in five steps, each with its file. 1, parseDiff(diff) in diff.ts returns one FileDiff per file: its added lines, numbered as in the new file. 2, buildPack in context.ts skips lockfiles, puts the riskiest files first and stops at 10,000 tokens. 3, reviewer.review(pack), three times in reviewers.ts, the only model step, run with Promise.allSettled so one failed pass does not stop the others. 4, reviewPr in review.ts grounds, thresholds, de-duplicates, ranks and caps the findings. 5, reviewOnce in post.ts calls sink.createReview: one COMMENT review per PR and head SHA. Right, the types they use, each joined to its step by a dashed line. ReviewConfig, used by buildPack, holds minConfidence 0.7, maxComments 10, maxPackTokens 10,000, and the skip and sensitive path patterns. The Reviewer interface (a name, and review(pack), which returns a list of findings) is a strategy with three LLM implementations, correctness, security and tests, plus a dashed SAST reviewer that could be added later. Finding, used by the filters, holds file, line, quote, severity, category, message and confidence. The ReviewSink interface has state(pr) and createReview(pr, payload), implemented by octokitSink for GitHub and FakeSink for tests. A footer says: the model suggests, code enforces, and only the sink writes.',
  width: 860,
  height: 690,
  draw(k) {
    k.title('PR-review agent: the core parts and one run',
      'Left: one run, step by step. Right: the types each step uses.', { size: 22 });

    // Left: one run.
    const LX = 32, LW = 380, LH = 76, LG = 24;
    const steps = [
      { tone: 'gray', label: '1 · parseDiff(diff)', file: 'diff.ts', sub: '→ FileDiff[]: added lines, new-file numbers' },
      { tone: 'gray', label: '2 · buildPack(...)', file: 'context.ts', sub: 'skip lockfiles · riskiest first · ≤ 10,000 tokens' },
      { tone: 'orange', label: '3 · review(pack) × 3', file: 'reviewers.ts', sub: 'Promise.allSettled: one failure stops nothing' },
      { tone: 'gray', label: '4 · reviewPr filters', file: 'review.ts', sub: 'ground · threshold · dedupe · rank · cap' },
      { tone: 'green', label: '5 · reviewOnce → createReview', file: 'post.ts', sub: 'one COMMENT review per PR + head SHA' },
    ];
    const S = steps.map((s, i) => {
      const y = 104 + i * (LH + LG);
      const t = k.TONES[s.tone];
      k.rect(LX, y, LW, LH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(LX + 14, y + 22, s.label, { size: 16, weight: 700, mono: true, color: t.text });
      k.text(LX + LW - 12, y + 22, s.file, { size: 14, anchor: 'end', color: k.MUTED, mono: true });
      k.text(LX + 14, y + 52, s.sub, { size: 15, color: k.INK });
      if (i > 0) k.arrow(LX + LW / 2, y - LG + 2, LX + LW / 2, y - 2);
      return { right: LX + LW, cy: y + LH / 2 };
    });

    // Right: the types.
    const RX = 472, RW = 356;
    const cls = (y, h, tone, head, lines) => {
      const t = k.TONES[tone];
      k.rect(RX, y, RW, h, { fill: '#ffffff', stroke: t.stroke, sw: 2, r: 10 });
      k.rect(RX, y, RW, 34, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(RX + 14, y + 17, head, { size: 16, weight: 700, mono: true, color: t.text });
      lines.forEach((ln, i) => k.text(RX + 14, y + 52 + i * 22, ln, { size: 14, mono: true, color: k.INK }));
      return { x: RX, y, h, cy: y + h / 2 };
    };
    const cfg = cls(104, 112, 'gray', 'ReviewConfig', ['minConfidence 0.7 · maxComments 10', 'maxPackTokens 10,000', 'skip · sensitive (path patterns)']);
    const rev = cls(232, 140, 'orange', '«interface» Reviewer', ['name', 'review(pack) → Finding[]']);
    k.tokens(RX + 14, rev.y + 98, [
      { label: 'correctness', tone: 'orange' }, { label: 'security', tone: 'orange' }, { label: 'tests', tone: 'orange' },
      { label: 'SAST', tone: 'gray', dashed: true },
    ], { size: 14, h: 30, gap: 8 });
    k.text(RX + RW - 12, rev.y + 17, 'Strategy', { size: 14, anchor: 'end', color: k.MUTED, italic: true });

    const fin = cls(388, 112, 'blue', 'Finding', ['file · line · quote', 'severity · category', 'message · confidence']);
    const sink = cls(516, 112, 'green', '«interface» ReviewSink', ['state(pr)', 'createReview(pr, payload)', 'octokitSink · FakeSink (tests)']);

    const link = (from, to) => k.line(from.right + 4, from.cy, RX - 4, to, { dashed: true, color: '#9ca3af', width: 1.8 });
    link(S[1], cfg.cy);
    link(S[2], rev.cy);
    link(S[3], fin.cy);
    link(S[4], sink.cy);

    k.note(32, 644, 796, 34, 'The model suggests (orange). Code enforces (gray). Only the sink writes (green), and only as COMMENT.', { tone: 'yellow', size: 15 });
  },
};
