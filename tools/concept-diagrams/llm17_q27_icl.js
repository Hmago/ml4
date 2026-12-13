// Q27 — in-context learning: the same model, two calls. With examples in the prompt it
// translates; without them the "skill" is gone, because no weight changed.
module.exports = {
  name: 'llm17_q27_icl',
  title: 'In-context learning: the prompt teaches, the weights stay the same',
  desc: 'Two calls to the same model. Call 1: the prompt holds two examples, "cheese → fromage" and "house → maison", then "cat →"; the model continues the pattern and writes "chat", the French word. Call 2, a new call with only "cat →" and no examples: the model just continues the text, for example "a small furry animal", and does not translate. The weights never changed; the skill lived only in the prompt.',
  width: 840,
  height: 430,
  draw(k) {
    k.title('In-context learning: the prompt teaches, the weights stay the same',
      'Same model, two separate calls.', { size: 22 });

    const rows = [
      { y: 104, head: 'Call 1 · with examples', prompt: 'cheese → fromage\nhouse → maison\ncat →', ph: 104,
        out: '“chat”', sub: 'it copied the pattern', tone: 'green' },
      { y: 266, head: 'Call 2 · new call, no examples', prompt: 'cat →', ph: 56,
        out: '“a small furry animal…”', sub: 'no examples, no translation', tone: 'red' },
    ];
    rows.forEach(r => {
      k.text(32, r.y, r.head, { size: 17, weight: 750 });
      const top = r.y + 18;
      k.rect(32, top, 250, r.ph, { fill: k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 2, r: 10 });
      k.text(50, top + r.ph / 2, r.prompt, { size: 18, mono: true, color: k.TONES.blue.text });
      const cy = top + r.ph / 2;
      k.arrow(288, cy, 344, cy, { width: 2.4 });
      k.box(350, cy - 40, 170, 80, { tone: 'violet', label: 'LLM', sub: 'weights unchanged', size: 20, subSize: 15 });
      k.arrow(526, cy, 582, cy, { width: 2.4 });
      k.box(588, cy - 40, 220, 80, { tone: r.tone, label: r.out, sub: r.sub, size: 18, subSize: 15 });
    });

    k.note(32, 362, 776, 56,
      'The skill lives in the prompt, not in the weights.\nStart a new call without the examples and it is gone.', { tone: 'yellow', size: 16 });
  },
};
