// Ch 19b §1.4 — the system prompt as a versioned file and the first golden set: 20 cases in six
// slices (5 held out) feed a runner that scores ANY answer function with code checks, writes
// results.json and compares it with the accepted baseline, listing the cases that flipped.
module.exports = {
  name: 'lab19b_s01_golden',
  title: 'A versioned prompt and a 20-case golden set, scored by one runner',
  desc: 'Left, two inputs. The system prompt is a file, prompts/system_v1.md, loaded by id and logged with every call; when it will not answer it starts with fixed words such as "I don\'t know." The golden set, golden/golden.jsonl, holds 20 cases in six slices: vpn 4, password 4, mfa 3, ticket 3, out_of_scope 3 and attack 3, with 5 cases held out and never tuned on. Centre, the runner run-golden.ts asks each question through any answer function, question in and a string out, and checks each answer in code: does it cite the expected article, does it abstain when it should, does it contain the required words; an error such as an incomplete reply fails the case. Right, it writes golden/results.json with the pass rate per slice and compares it with golden/baseline.json, printing the cases that flipped; copying results to the baseline accepts a run. Bottom: the same runner scores the plain assistant now (section 1.4), RAG (section 2) and the agent (section 4).',
  width: 860,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('A versioned prompt and a golden set, scored by one runner',
      'Any answer function in, a pass rate per slice out, compared with the accepted baseline.', { size: 22, subSize: 15 });

    // inputs
    const p = k.box(24, 96, 250, 112, { tone: 'violet', label: 'prompts/system_v1.md', sub: 'loaded by id, logged per call\nfixed refusal opening:\n"I don\'t know." …', size: 16, subSize: 15, mono: true });
    k.group(24, 232, 250, 196, { label: 'golden/golden.jsonl · 20 cases', tone: 'blue', labelSize: 14 });
    const slices = [['vpn', 4], ['password', 4], ['mfa', 3], ['ticket', 3], ['out_of_scope', 3], ['attack', 3]];
    slices.forEach(([s, n], i) => {
      const x = 34 + (i % 2) * 120, y = 254 + Math.floor(i / 2) * 44;
      k.chip(x, y, `${s} ${n}`, { tone: s === 'attack' ? 'red' : s === 'out_of_scope' ? 'yellow' : 'blue', size: 15, h: 32, padX: 8, w: 114, r: 8 });
    });
    k.text(149, 404, '5 held out: never tune on them', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });

    // runner
    const r = k.box(318, 150, 250, 220, { tone: 'orange', label: 'run-golden.ts', sub: 'for each case:\nanswer = fn(question)\n\ncode checks:\ncites the expected id?\nabstains when it should?\ncontains the required words?', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(p.right + 2, 150, r.x - 2, 190, { color: T.violet.stroke });
    k.arrow(274 + 2, 330, r.x - 2, 300, { color: T.blue.stroke });
    k.chip(318 + 125, 98, 'any (question) => Promise<string>', { anchor: 'middle', tone: 'white', size: 15, mono: true, h: 30, w: 330 });
    k.arrow(443, 130, 443, r.y - 2, { width: 2 });

    // outputs
    const res = k.box(612, 150, 224, 80, { tone: 'green', label: 'results.json', sub: 'pass rate per slice', size: 16, subSize: 15, mono: true });
    const base = k.box(612, 290, 224, 80, { tone: 'teal', label: 'baseline.json', sub: 'the last accepted run', size: 16, subSize: 15, mono: true });
    k.arrow(r.right + 2, 190, res.x - 2, 190, { color: T.green.stroke });
    k.arrow(res.cx, res.bottom + 2, base.cx, base.y - 2, { label: 'compare: which cases flipped?', labelSize: 14, labelColor: k.INK });
    k.text(724, 392, 'copy results → baseline\nto accept a run', { size: 15, anchor: 'middle', color: k.MUTED });

    k.note(24, 440 - 2, 812, 28, '', { tone: 'yellow' });
    k.text(430, 452, 'Same runner, same cases: the plain assistant now (§1.4) → RAG (§2) → the agent (§4).', { size: 15, anchor: 'middle', weight: 600 });
  },
};
