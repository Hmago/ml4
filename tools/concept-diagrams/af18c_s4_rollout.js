// Ch 18c §4.1 — scaling a factory: widen from a 5-repo pilot to 50 repos to all, only while the
// gates hold (merged ≥ 50% of attempts, reverted ≤ 5% of merges, per repo and overall). The worked
// example: after two months the pilot merged 56% of attempts and 2% of merges were reverted; owners
// chose 45 repos, 6 failed the devbox dry run and waited, 39 went live. Below: what each new repo needs.
module.exports = {
  name: 'af18c_s4_rollout',
  title: 'Widen in stages, only while the gates hold',
  desc: 'A staircase of three rollout stages. A band across the top gives the gates to widen: merged PRs at least 50% of attempts and 30-day reverts at most 5% of merges, checked per repo and overall. Step 1, the pilot: 5 well-tested repos with tier 0 and 1 issues only. Step 2: 50 repos that owners volunteer, with fast, reliable tests. Step 3: all of about 1,000 repos, each with an owner, tests and an AGENTS.md. A note on the first widening: the pilot merged 56% of attempts and 2% of merges were reverted, so it widened; owners picked 45 repos, 6 failed the devbox dry run and waited, and 39 went live. Below, what each new repo needs: an inventory row with an owner, tests that run green in its devbox, its own AGENTS.md, and a team quota its reviewers can keep up with.',
  width: 860,
  height: 640,
  draw(k) {
    const T = k.TONES;
    k.title('Widen in stages, only while the gates hold',
      'From a 5-repo pilot to 50 repos to all, over months. Check the gates per repo, not just overall.', { size: 22, subSize: 15 });

    k.box(24, 96, 812, 44, { tone: 'violet', label: 'Gates to widen: merged ≥ 50% of attempts · reverted ≤ 5% of merges', size: 16, weight: 700 });

    const BASE = 400, W = 230;
    const steps = [
      { x: 24, h: 120, tone: 'blue', label: '① Pilot · 5 repos', sub: 'well-tested repos;\ntier 0–1 issues only' },
      { x: 315, h: 180, tone: 'teal', label: '② 50 repos', sub: 'owners volunteer\nrepos with fast,\nreliable tests' },
      { x: 606, h: 240, tone: 'green', label: '③ All ≈ 1,000 repos', sub: 'every repo with an\nowner, tests and\nan AGENTS.md' },
    ];
    const geo = steps.map(s => {
      const y = BASE - s.h, t = T[s.tone];
      k.rect(s.x, y, W, s.h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(s.x + 14, y + 26, s.label, { size: 17, weight: 750, color: t.text });
      k.text(s.x + 14, y + 46, s.sub, { size: 15, baseline: 'top' });
      return { x: s.x, y, right: s.x + W };
    });
    for (let i = 0; i < 2; i++) {
      const y = BASE - 40;
      k.arrow(geo[i].right + 4, y, geo[i + 1].x - 4, y, { color: T.violet.stroke, width: 2.6 });
    }
    k.text(geo[0].right + 30, BASE - 62, 'gates', { size: 15, weight: 600, anchor: 'middle', color: T.violet.text });
    k.text(geo[1].right + 30, BASE - 62, 'gates', { size: 15, weight: 600, anchor: 'middle', color: T.violet.text });

    k.note(24, 424, 812, 80,
      'The pilot merged 56% of attempts, and 2% of its merges were reverted, so it widened.\nOwners picked 45 repos; 6 failed the devbox dry run and waited; 39 went live.',
      { tone: 'yellow', title: 'The first widening, after two months', size: 15 });

    k.text(24, 530, 'Each new repo needs', { size: 16, weight: 750 });
    const chips = ['an inventory row with an owner', 'tests that run green in its devbox', 'its own AGENTS.md', 'a quota reviewers can keep up with'];
    chips.forEach((s, i) => k.chip(24 + (i % 2) * 414, 548 + Math.floor(i / 2) * 44, s, { tone: 'gray', size: 15, h: 36, w: 398 }));
  },
};
