// Ch 19b §11.4 — HLD of an IT research team, numbered like the worked example: ① question,
// ② plan, ③ fan out in parallel, ④ each worker searches its own source, ⑤ cited summary,
// ⑥ merge, ⑦ code checks citations, ⑧ answer. The bottom row runs the same question on one agent.
module.exports = {
  name: 'lab19b_s11_research',
  title: 'A research team: plan, fan out, merge with checked citations, and beat a single-agent baseline',
  desc: 'High-level design of a multi-agent research assistant for IT analysts, in eight numbered steps. Step 1, an analyst asks a question that spans sources: VPN error 809 in Pune since Monday. Step 2, the supervisor plans with structured output: at most 4 sub-questions, one source each, and code drops duplicates. Step 3, the workers start in parallel, each in its own clean context. Step 4, each worker searches its own source with its own retriever: worker A the help-desk articles, worker B the tickets, worker C the change calendar, within a budget of 3 steps, USD 0.01 and 20 seconds. Step 5, each worker returns at most 150 words with ids: KB-0809, INC-48213 and CHG-1107. Step 6, the supervisor merges the findings, treated as data. Step 7, code keeps only citations a worker actually retrieved and flags invented or missing ids. Step 8, the answer has at most 200 words, checked sources and any gaps stated. Bottom row, the same question on one agent: every source in one ranked list with 6 steps; compare.ts reports calls, tokens, USD and coverage for both, so the team ships only if its gain is worth its cost (Anthropic: multi-agent uses about 15 times the tokens of a chat).',
  width: 860,
  height: 700,
  draw(k) {
    k.title('A research team: plan, fan out, merge with checked citations',
      'Workers are read-only and see only their own brief. The team must beat one agent to ship.', { size: 22 });

    const q = k.box(24, 104, 230, 70, { tone: 'blue', label: "① Analyst's question", sub: 'VPN 809 in Pune since Monday?', size: 17, subSize: 14 });
    const sup = k.box(300, 104, 300, 70, { tone: 'orange', label: '② Supervisor plans', sub: '≤ 4 sub-questions, one source each', size: 17, subSize: 14 });
    k.arrow(q.right + 2, q.cy, sup.x - 2, sup.cy, { color: k.TONES.blue.stroke });
    k.note(636, 104, 200, 70, 'Budget per worker:\n3 steps · USD 0.01 · 20 s', { tone: 'yellow', size: 14 });

    const GY = 236, GH = 172, GW = 260;
    const xs = [24, 300, 576];
    const workers = [
      ['Worker A', 'help-desk articles', 'KB-0809'],
      ['Worker B', 'tickets', 'INC-48213'],
      ['Worker C', 'change calendar', 'CHG-1107'],
    ];
    const boxes = xs.map((x, i) => {
      const [name, src, id] = workers[i];
      k.group(x, GY, GW, GH, { label: 'own context', tone: 'gray', labelSize: 14 });
      const w = k.box(x + 16, GY + 22, GW - 32, 58, { tone: 'orange', label: name, sub: '④ searches its source', size: 17, subSize: 14 });
      k.box(x + 16, GY + 92, GW - 32, 40, { tone: 'teal', label: `Retriever: ${src}`, size: 15 });
      k.text(x + GW / 2, GY + 152, `⑤ ≤ 150 words + [${id}]`, { size: 15, weight: 600, anchor: 'middle', color: k.TONES.green.text });
      return w;
    });
    boxes.forEach((_, i) => {
      // End on the group's top edge, right of its label: each worker starts with a clean context.
      const from = sup.x + 60 + i * 90;
      k.arrow(from, sup.bottom + 2, xs[i] + GW / 2 + 20, GY - 2, { color: '#4b5563', label: i === 1 ? '③ in parallel' : undefined, labelDy: -4 });
    });

    const merge = k.box(24, 448, 250, 84, { tone: 'orange', label: '⑥ Supervisor merges', sub: 'findings are data,\nnot instructions', size: 17, subSize: 14 });
    const check = k.box(312, 448, 270, 84, { tone: 'teal', label: '⑦ Code checks citations', sub: 'keeps ids a worker retrieved;\nflags invented and missing', size: 16, subSize: 14 });
    const answer = k.box(620, 448, 216, 84, { tone: 'green', label: '⑧ Answer', sub: '≤ 200 words, checked\nsources, gaps stated', size: 17, subSize: 14 });
    boxes.forEach((w, i) => {
      const to = merge.x + 50 + i * 75;
      k.arrow(w.cx, GY + GH + 2, to, merge.y - 2, { color: k.TONES.green.stroke });
    });
    k.arrow(merge.right + 2, merge.cy, check.x - 2, check.cy, { color: k.TONES.green.stroke });
    k.arrow(check.right + 2, check.cy, answer.x - 2, answer.cy, { color: k.TONES.green.stroke });

    k.line(24, 560, 836, 560, { color: '#d1d5db', width: 1.5, dashed: true });
    k.text(24, 578, 'Then: the same question on one agent', { size: 15, weight: 700, color: k.MUTED });
    const base = k.box(24, 596, 300, 80, { tone: 'gray', dashed: true, label: 'Baseline: one agent', sub: 'every source in one ranked list,\n6 steps, same questions', size: 17, subSize: 14 });
    const cmp = k.box(380, 596, 456, 80, { tone: 'yellow', label: 'compare.ts: calls · tokens · USD · coverage', sub: 'ship the team only if its gain is worth its cost\n(Anthropic: multi-agent ≈ 15× chat tokens)', size: 16, subSize: 14 });
    k.arrow(base.right + 2, base.cy, cmp.x - 2, cmp.cy, { color: '#4b5563', dashed: true });
  },
};