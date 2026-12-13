// Q4 — the four steps inside the model for one prompt, with the shape after each step,
// then pick a token, append it, and run again.
module.exports = {
  name: 'llm17_s2_journey',
  title: 'Inside the model: four steps',
  desc: 'The prompt "What is the capital of France?" passes four steps in a row. 1, Tokenize: text becomes 7 token ids; shape 7. 2, Embed: each id becomes a vector of d numbers; shape 7 × d. 3, Transformer, repeated L times: tokens share information and each vector is refined; shape still 7 × d. 4, Score: the last token\'s vector becomes one score for every token in the vocabulary; shape V. The top token, " Paris", is picked and appended to the text, and the loop runs again.',
  width: 840,
  height: 410,
  draw(k) {
    k.title('Inside the model: four steps', 'Prompt: “What is the capital of France?” = 7 tokens. d = numbers per vector.', { size: 22 });
    k.box(32, 96, 360, 40, { tone: 'white', label: 'What is the capital of France?', size: 17, weight: 500 });
    const steps = [
      { t: '1 · Tokenize', s: 'text → 7 token ids', shape: 'shape: 7', tone: 'blue' },
      { t: '2 · Embed', s: 'each id → a vector\nof d numbers', shape: 'shape: 7 × d', tone: 'violet' },
      { t: '3 · Transformer × L', s: 'tokens share info;\nvectors get refined', shape: 'shape: 7 × d', tone: 'orange' },
      { t: '4 · Score', s: 'last vector → a score\nfor every token', shape: 'shape: V', tone: 'green' },
    ];
    const Y = 164, W = 172, H = 136;
    k.arrow(118, 138, 118, Y - 2, { width: 2.2 });
    steps.forEach((st, i) => {
      const x = 32 + i * 202, t = k.TONES[st.tone];
      k.rect(x, Y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 10 });
      k.text(x + W / 2, Y + 24, st.t, { size: 17, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + W / 2, Y + 44, st.s, { size: 15, anchor: 'middle', baseline: 'top' });
      k.chip(x + W / 2, Y + H - 38, st.shape, { tone: 'white', size: 15, anchor: 'middle', h: 28 });
      if (i < 3) k.arrow(x + W + 2, Y + H / 2, x + 200, Y + H / 2, { width: 2.4 });
    });
    const out = k.chip(718, 324, 'pick “ Paris”', { tone: 'green', size: 17, anchor: 'middle', h: 36 });
    k.arrow(718, Y + H + 2, 718, 322, { width: 2.2 });
    k.arrow(out.x - 4, out.cy, 118, Y + H + 4, { width: 2, color: k.TONES.teal.stroke, dashed: true, bend: 44, label: 'append it and run again', labelSize: 15 });
  },
};
