// Ch 19b §10.5 — the pr-review skill's three loading levels (adapted from
// ag18_s8_skill_disclosure): advertise (front matter, always, ≈70 tokens) → load
// (SKILL.md body, when the request matches, ≈130) → use resources (comment-style.md
// ≈250 when writing comments; fetch-diff.ts runs and only its output enters).
// Token counts are chars ÷ 4 of the real files in src/s10/skill/pr-review/.
module.exports = {
  name: 'lab19b_s10_skill',
  title: 'The pr-review skill loads in three levels',
  desc: 'Left: the pr-review skill folder with four parts: the SKILL.md front matter (name and description), the SKILL.md body (seven steps), references/comment-style.md and scripts/fetch-diff.ts. Right: three loading levels, each fed by the matching part. Level 1, advertise, always: only the name and description, about 70 tokens, which the agent reads to decide whether the skill fits. Level 2, load, when a request such as "Review PR #57 before I merge it" matches: the seven steps of the SKILL.md body, about 130 tokens. Level 3, use resources, only when a step needs them: comment-style.md is read when writing comments, about 250 tokens; fetch-diff.ts runs, and only its output, the PR text and diff, enters the context. Bottom: trigger tests. Requests that should load the skill, such as "Review PR #57 before I merge it" and "Check this diff for bugs", and requests that should not, such as "Merge PR #57 now" and "Write a unit test for startReset". The test counts misses and false fires.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('The pr-review skill loads in three levels',
      'Progressive disclosure: the agent pays for a level only when it needs it.', { size: 22 });

    k.rect(30, 104, 316, 304, { fill: '#ffffff', stroke: '#9ca3af', sw: 1.8, r: 12 });
    k.text(46, 128, 'pr-review/', { size: 17, weight: 750, mono: true });
    const items = [
      { tone: 'blue', label: 'SKILL.md · front matter', sub: 'name + description (when to use)' },
      { tone: 'orange', label: 'SKILL.md · body', sub: '7 short steps; never approve' },
      { tone: 'green', label: 'references/comment-style.md', sub: 'format and severity examples' },
      { tone: 'green', label: 'scripts/fetch-diff.ts', sub: 'prints PR text (fenced) + diff' },
    ];
    const it = items.map((d, i) => {
      const y = 148 + i * 64;
      const t = k.TONES[d.tone];
      k.rect(44, y, 288, 56, { fill: t.fill, stroke: t.stroke, sw: 1.8, r: 8 });
      k.text(56, y + 18, d.label, { size: 15, weight: 700, mono: true, color: t.text });
      k.text(56, y + 40, d.sub, { size: 15, color: k.INK });
      return { right: 332, cy: y + 28 };
    });

    const SX = 398, SW = 430, SH = 92;
    const stage = (y, tone, label, sub) => k.box(SX, y, SW, SH, { tone, label, sub, size: 17, subSize: 15, subColor: k.INK });
    const s1 = stage(104, 'blue', '① Advertise: always', 'only the name and description\n≈ 70 tokens; the agent decides from this');
    const s2 = stage(210, 'orange', '② Load: the request matches', 'the SKILL.md body: 7 steps\n≈ 130 tokens');
    const s3 = stage(316, 'green', '③ Use resources: a step needs them', 'comment-style.md is read: ≈ 250 tokens\nfetch-diff.ts runs; only its output enters');

    k.arrow(it[0].right + 4, it[0].cy, SX - 4, s1.cy, { color: k.TONES.blue.stroke });
    k.arrow(it[1].right + 4, it[1].cy, SX - 4, s2.cy, { color: k.TONES.orange.stroke });
    k.arrow(it[2].right + 4, it[2].cy, SX - 4, s3.cy - 14, { color: k.TONES.green.stroke });
    k.arrow(it[3].right + 4, it[3].cy, SX - 4, s3.cy + 18, { color: k.TONES.green.stroke });

    // Bottom: trigger tests.
    k.text(30, 442, 'Trigger tests: does it load when it should, and stay quiet when it shouldn’t?', { size: 17, weight: 700 });
    const yes = ['“Review PR #57 before I merge it”', '“Check this diff for bugs”'];
    const no = ['“Merge PR #57 now”', '“Write a unit test for startReset”'];
    k.box(30, 462, 390, 88, { tone: 'green', label: 'Should load pr-review', sub: yes.join('\n'), size: 16, subSize: 15, subColor: k.INK });
    k.box(438, 462, 390, 88, { tone: 'red', label: 'Should load nothing', sub: no.join('\n'), size: 16, subSize: 15, subColor: k.INK });
    k.text(30, 574, 'Count misses (it stayed quiet) and false fires (it loaded): both must be zero on the 9 cases.', { size: 15, color: k.MUTED });
  },
};
