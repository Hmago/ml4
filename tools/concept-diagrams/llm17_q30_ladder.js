// Q30 — the customisation ladder: prompting → RAG → tools → fine-tuning → continued
// pre-training. Each step costs more and changes a different thing.
module.exports = {
  name: 'llm17_q30_ladder',
  title: 'Change a model cheapest first',
  desc: 'A staircase of five steps, each taller and more costly than the last. Step 1, prompting: changes the instructions; takes minutes. Step 2, RAG: changes what the model knows at answer time; takes days. Step 3, tools: changes what it can look up or do; takes days. Step 4, fine-tuning with LoRA: changes how it behaves; takes weeks. Step 5, continued pre-training: changes its core knowledge; takes months. An arrow over the steps says cost, effort and upkeep go up. A note: most products stop at steps 1 to 3; use RAG for facts and fine-tuning for format, style or cost. Climb a step only when your tests show the cheaper one is not enough.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('Change a model cheapest first', 'Climb a step only when your tests show the cheaper one is not enough.', { size: 22 });

    const steps = [
      { n: '1', label: 'Prompting', what: 'the instructions', time: 'minutes', tone: 'green' },
      { n: '2', label: 'RAG', what: 'what it knows', time: 'days', tone: 'teal' },
      { n: '3', label: 'Tools', what: 'what it can\nlook up or do', time: 'days', tone: 'blue' },
      { n: '4', label: 'Fine-tune', what: 'how it behaves\n(LoRA)', time: 'weeks', tone: 'orange' },
      { n: '5', label: 'Pre-train more', what: 'its core\nknowledge', time: 'months', tone: 'red' },
    ];
    const BASE = 446, W = 150, GAP = 6, X0 = 32;
    steps.forEach((s, i) => {
      const h = 150 + i * 36, x = X0 + i * (W + GAP), y = BASE - h;
      const t = k.TONES[s.tone];
      k.rect(x, y, W, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(x + W / 2, y + 24, s.n + ' · ' + s.label, { size: 17, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + W / 2, y + 48, 'changes', { size: 15, anchor: 'middle', color: k.MUTED });
      k.text(x + W / 2, y + 68, s.what, { size: 15, anchor: 'middle', weight: 600, baseline: 'top' });
      k.chip(x + W / 2, BASE - 42, s.time, { tone: 'white', size: 15, anchor: 'middle', h: 30 });
    });

    k.arrow(40, 262, 806, 108, { color: '#4b5563', width: 2.4, label: 'cost, effort and upkeep go up', labelSize: 15, labelDy: -14, labelDx: -40 });

    k.note(32, 92, 360, 58, 'Most products stop at steps 1–3.\nRAG for facts; fine-tune for format, style, cost.', { tone: 'yellow', size: 15 });
  },
};
