// Ch 19b front — the journey strip: what works after each section, as chevrons grouped by Part.
// Row 1: Part A (§1–§2) and Part B (§3–§6). Row 2: Part C (§7–§9) and Part D (§10–§11).
const STEPS = [
  { n: '§1', label: 'logged call\n+ golden set', part: 0 },
  { n: '§2', label: 'cited answers\n+ scoreboard', part: 0 },
  { n: '§3', label: 'safe tools\n+ policy', part: 1 },
  { n: '§4', label: 'agent loop\n+ approval', part: 1 },
  { n: '§5', label: 'tools over\nMCP', part: 1 },
  { n: '§6', label: 'durable\nLangGraph', part: 1 },
  { n: '§7', label: 'eval gate\nin CI', part: 2 },
  { n: '§8', label: 'guards\n+ red-team', part: 2 },
  { n: '§9', label: 'cache\n+ router', part: 2 },
  { n: '§10', label: 'PR-review\nagent', part: 3 },
  { n: '§11', label: 'four agents and\na mini factory', part: 3 },
];
const PARTS = [
  { label: 'A · Build the assistant', tone: 'blue' },
  { label: 'B · Make it an agent', tone: 'violet' },
  { label: 'C · Make it production-ready', tone: 'orange' },
  { label: 'D · Design tutorials', tone: 'green' },
];

module.exports = {
  name: 'lab19b_map_journey',
  title: 'What works after each section of the lab',
  desc: 'A strip of eleven steps in two rows, grouped by Part, each naming what works when the section is done. Row 1, Part A, build the assistant: section 1, a logged model call and a golden set; section 2, cited answers and a scoreboard. Part B, make it an agent: section 3, safe tools with a policy; section 4, an agent loop with human approval; section 5, the tools over MCP; section 6, a durable LangGraph version. Row 2, Part C, make it production-ready: section 7, an eval gate in CI; section 8, guards and red-teaming; section 9, a cache and a model router. Part D, design tutorials: section 10, a PR-review agent; section 11, four more agents and a mini factory that chains them. Footer: every step ends with a check, its tests passing offline against FakeModel.',
  width: 860,
  height: 420,
  draw(k) {
    k.title('What works after each section',
      'Each step adds one working piece to the same project.', { size: 22, subSize: 15 });

    const w = 146, h = 92, n = 16, pitch = w - n + 6, x0 = 17;
    const rows = [{ y: 126, steps: STEPS.slice(0, 6) }, { y: 274, steps: STEPS.slice(6) }];

    const chev = (x, y, tone, first) => {
      const t = k.TONES[tone];
      const p = [[x, y], [x + w - n, y], [x + w, y + h / 2], [x + w - n, y + h], [x, y + h]];
      if (!first) p.push([x + n, y + h / 2]);
      k.raw(`<polygon points="${p.map(q => q.join(',')).join(' ')}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="2" stroke-linejoin="round"/>`);
    };

    rows.forEach(({ y, steps }) => {
      steps.forEach((s, i) => {
        const x = x0 + i * pitch;
        const tone = PARTS[s.part].tone;
        chev(x, y, tone, i === 0);
        const cx = x + w / 2 + (i === 0 ? -n / 4 : 0);
        k.text(cx, y + 24, s.n, { size: 17, weight: 750, anchor: 'middle', color: k.TONES[tone].text });
        k.text(cx, y + 62, s.label, { size: 15, weight: 600, anchor: 'middle', color: k.INK, lineHeight: 1.25 });
      });
      // Part labels with a rule above each run of chevrons.
      let i = 0;
      while (i < steps.length) {
        const part = steps[i].part;
        let j = i;
        while (j + 1 < steps.length && steps[j + 1].part === part) j++;
        const xa = x0 + i * pitch + 4, xb = x0 + j * pitch + w - n - 4;
        const t = k.TONES[PARTS[part].tone];
        k.text(xa, y - 26, PARTS[part].label, { size: 15, weight: 700, color: t.text });
        k.line(xa, y - 12, xb, y - 12, { color: t.stroke, width: 2.5 });
        i = j + 1;
      }
    });

    k.text(430, 396, 'Every step ends with a check: its tests pass offline against FakeModel.',
      { size: 15, weight: 600, anchor: 'middle', color: k.MUTED });
  },
};
