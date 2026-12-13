// §8.1 — the evaluation stack: six layers from cheap code checks to A/B tests.
module.exports = {
  name: 'llm17b_s8_eval_stack',
  title: 'The evaluation stack',
  desc: "Six evaluation layers as a pyramid, cheapest at the bottom: code assertions on every commit, the golden set on every change, an LLM judge nightly and on live samples, weekly human review, online monitoring all the time, and A/B tests for big changes. An arrow takes every production failure back into the golden set.",
  width: 840,
  height: 480,
  draw(k) {
    k.title('The evaluation stack', 'Cheap and fast at the bottom; slow and closest to the truth at the top.', { size: 22 });
    const layers = [
      { l: '1 · Code assertions', r: 'every commit · free', tone: 'green' },
      { l: '2 · Golden set', r: 'every change · a few USD', tone: 'teal' },
      { l: '3 · LLM judge', r: 'nightly + live samples', tone: 'blue' },
      { l: '4 · Human review', r: 'weekly · keeps the judge honest', tone: 'violet' },
      { l: '5 · Online monitoring', r: 'all the time', tone: 'orange' },
      { l: '6 · A/B test', r: 'big changes · weeks of traffic', tone: 'red' },
    ];
    const CX = 320, H = 46, G = 8, BASE = 418, W0 = 420, DW = 50;
    layers.forEach((L, i) => {
      const w = W0 - i * DW, y = BASE - (i + 1) * H - i * G;
      k.box(CX - w / 2, y, w, H, { tone: L.tone, label: L.l, size: 16 });
      k.line(CX + w / 2 + 6, y + H / 2, 552, y + H / 2, { color: '#d1d5db', width: 1.5, dashed: true });
      k.text(560, y + H / 2, L.r, { size: 15, color: k.MUTED });
    });
    // feedback loop: a failure found at the top becomes a golden case (layer 2)
    const red = k.TONES.red.stroke;
    const y6 = BASE - 6 * H - 5 * G + H / 2, y2 = BASE - 2 * H - G + H / 2;
    const x6 = CX - (W0 - 5 * DW) / 2, x2 = CX - (W0 - DW) / 2;
    k.line(x6 - 4, y6, 52, y6, { color: red, width: 2, dashed: true });
    k.line(52, y6, 52, y2, { color: red, width: 2, dashed: true });
    k.arrow(52, y2, x2 - 3, y2, { width: 2, color: red });
    k.text(64, 185, 'every failure\nbecomes a new\ngolden case', { size: 15, weight: 650, color: k.TONES.red.text });
    k.note(32, 434, 776, 34, 'Push every check as low as it will go: if code can check it, don’t pay a judge.', { tone: 'yellow', size: 15 });
  },
};
