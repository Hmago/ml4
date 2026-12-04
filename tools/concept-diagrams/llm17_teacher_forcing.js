// Teacher forcing: with the causal mask, one forward pass over "The cat sat on the"
// yields a next-token prediction at every position (cat, sat, on, the, mat).
// Position 2 sees only "The cat sat" and must predict "on".
module.exports = {
  name: 'llm17_teacher_forcing',
  title: 'Training: one pass gives a prediction at every position',
  desc: 'The input tokens "The cat sat on the" (positions 0 to 4) go through the Transformer with a causal mask in a single forward pass. Each position predicts the next token: position 0 predicts "cat", 1 predicts "sat", 2 predicts "on", 3 predicts "the", 4 predicts "mat". A brace under "The cat sat" shows that position 2 can only see those three tokens when it predicts "on". One pass over 5 tokens gives 5 training predictions; generation, by contrast, must produce one token, append it and run again.',
  width: 820,
  height: 512,
  draw(k) {
    k.title('Training: one pass gives a prediction at every position',
      'The causal mask lets position i see only tokens 0…i, so every position is a fair test.', { size: 22 });
    const inputs = ['The', 'cat', 'sat', 'on', 'the'];
    const targets = ['cat', 'sat', 'on', 'the', 'mat'];
    const X0 = 146, W = 112, GAP = 20;
    const focus = 2;
    k.text(30, 133, 'predicts', { size: 17, weight: 700, color: k.TONES.green.text });
    k.text(30, 319, 'input', { size: 17, weight: 700, color: k.TONES.blue.text });
    const tg = k.tokens(X0, 112, targets.map((s, i) => ({ label: s, tone: i === focus ? 'yellow' : 'green' })), { w: W, h: 44, gap: GAP, size: 18 });
    const band = k.box(X0, 198, tg[4].right - X0, 58, { tone: 'orange', label: 'Transformer with causal mask', sub: 'one forward pass', size: 18, subSize: 16 });
    const inp = k.tokens(X0, 298, inputs.map(s => ({ label: s })), { w: W, h: 44, gap: GAP, size: 18 });
    inp.forEach((t, i) => {
      const c = i === focus ? '#ea580c' : '#9ca3af', w = i === focus ? 2.8 : 1.8;
      k.arrow(t.cx, t.y - 4, t.cx, band.bottom + 4, { color: c, width: w });
      k.arrow(t.cx, band.y - 4, t.cx, tg[i].bottom + 4, { color: c, width: w });
      k.text(t.cx, t.bottom + 18, 'pos ' + i, { size: 15, anchor: 'middle', color: k.MUTED });
    });
    k.brace(inp[0].x, inp[focus].right, inp[0].bottom + 34, '', { color: '#ea580c' });
    k.text((inp[0].x + inp[focus].right) / 2, inp[0].bottom + 74, 'position 2 sees only “The cat sat” → must predict “on”', { size: 16, weight: 650, anchor: 'middle', color: k.TONES.orange.text });
    k.note(30, 438, 760, 58,
      'One pass over 5 tokens = 5 next-token predictions to learn from.\nGeneration can’t do this: it makes one token, appends it, and runs again.',
      { tone: 'gray', size: 16 });
  },
};
