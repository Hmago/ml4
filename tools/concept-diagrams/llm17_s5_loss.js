// §5.2 Cross-entropy and perplexity by hand on "Bring a large pot of":
// p(true next token) = 0.50, 0.25, 0.10, 0.80 → −ln p = 0.69, 1.39, 2.30, 0.22
// → mean 1.151 nats → perplexity e^1.151 = 3.16.
module.exports = {
  name: 'llm17_s5_loss',
  title: 'Cross-entropy and perplexity by hand',
  desc: 'The model reads "Bring a large pot of" and, at each of four positions, gives a probability to the token that really came next. After "Bring" the true token "a" gets 0.50, loss minus ln 0.50 = 0.69. After "Bring a", "large" gets 0.25, loss 1.39. After "Bring a large", "pot" gets 0.10, loss 2.30, the biggest surprise. After "Bring a large pot", "of" gets 0.80, loss 0.22. Green bars show the probabilities and red bars the losses: the lower the probability, the taller the loss. The average loss is 1.151 nats, and perplexity is e to the 1.151 = 3.16: the model was as unsure as if it were choosing among about 3 equally likely tokens.',
  width: 820,
  height: 560,
  draw(k) {
    k.title('Loss = average surprise at the true next token',
      'Low probability on the right answer → big loss. Perplexity turns the average back into "choices".', { size: 22 });
    const ctx = ['Bring', 'Bring a', 'Bring a large', 'Bring a large pot'];
    const tgt = ['a', 'large', 'pot', 'of'];
    const p = [0.50, 0.25, 0.10, 0.80];
    const loss = [0.69, 1.39, 2.30, 0.22];
    const X = 200, COLW = 150;
    const cx = i => X + i * COLW + COLW / 2;
    k.text(30, 116, 'model reads', { size: 16, weight: 700, color: k.TONES.blue.text });
    k.text(30, 166, 'true next', { size: 16, weight: 700, color: k.TONES.blue.text });
    ctx.forEach((c, i) => {
      k.text(cx(i), 116, c, { size: 16, anchor: 'middle', italic: true });
      k.chip(cx(i), 148, tgt[i], { tone: i === 2 ? 'yellow' : 'blue', size: 17, anchor: 'middle', h: 36, w: 84 });
    });
    // probability bars (green), loss bars (red)
    k.text(30, 250, 'p(true token)', { size: 16, weight: 700, color: k.TONES.green.text });
    k.text(30, 378, 'loss  −ln p', { size: 16, weight: 700, color: k.TONES.red.text });
    const PB = 290, PH = 90, LB = 440, LH = 120;
    k.line(X, PB, X + 4 * COLW, PB, { color: '#d1d5db', width: 1.5 });
    k.line(X, LB, X + 4 * COLW, LB, { color: '#d1d5db', width: 1.5 });
    p.forEach((v, i) => {
      const h = v * PH;
      k.rect(cx(i) - 34, PB - h, 68, h, { fill: k.TONES.green.stroke, opacity: 0.85, r: 4 });
      k.text(cx(i), PB - h - 12, v.toFixed(2), { size: 16, weight: 700, anchor: 'middle', color: k.TONES.green.text });
      const lh = (loss[i] / 2.4) * LH;
      k.rect(cx(i) - 34, LB - lh, 68, lh, { fill: k.TONES.red.stroke, opacity: 0.85, r: 4 });
      k.text(cx(i), LB - lh - 12, loss[i].toFixed(2), { size: 16, weight: 700, anchor: 'middle', color: k.TONES.red.text });
    });
    k.box(30, 470, 760, 68, { tone: 'yellow',
      label: 'average loss = (0.69 + 1.39 + 2.30 + 0.22) ÷ 4 = 1.151 nats',
      sub: 'perplexity = e^1.151 = 3.16  →  as unsure as choosing among about 3 tokens', size: 18, subSize: 16, subColor: k.TONES.yellow.text });
  },
};
