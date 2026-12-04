// Softmax by hand on a toy three-token vocabulary for the §1 running example:
// logits 2.0, 1.0, 0.0 → e^z 7.389, 2.718, 1.000 (sum 11.107) → 0.665, 0.245, 0.090.
module.exports = {
  name: 'llm17_s1_softmax',
  title: 'Softmax: scores in, probabilities out',
  desc: 'Softmax on a toy vocabulary of three tokens after "The capital of France is". Step 1, the logits: Paris 2.0, Lyon 1.0, Nice 0.0. Step 2, exponentiate each one so it is positive: 7.389, 2.718 and 1.000, which add up to 11.107. Step 3, divide by that sum: 0.665, 0.245 and 0.090, which add up to 1. The order of the scores is kept. Adding 10 to every logit gives exactly the same probabilities, because only the differences between logits matter.',
  width: 820,
  height: 430,
  draw(k) {
    k.title('Softmax: scores in, probabilities out',
      'A toy vocabulary of three tokens after “The capital of France is”.', { size: 22 });
    const toks = ['“ Paris”', '“ Lyon”', '“ Nice”'];
    const z = [2, 1, 0];
    const e = z.map(v => Math.exp(v));
    const sum = e.reduce((a, b) => a + b, 0);
    const p = e.map(v => v / sum);
    const cols = [
      { x: 132, max: 110, vals: z.map(v => v / 2), fmt: z.map(v => v.toFixed(1)), tone: 'blue', head: '1 · logit z' },
      { x: 368, max: 120, vals: e.map(v => v / e[0]), fmt: e.map(v => v.toFixed(3)), tone: 'yellow', head: '2 · eᶻ (always > 0)' },
      { x: 598, max: 130, vals: p.map(v => v / p[0]), fmt: p.map(v => v.toFixed(3)), tone: 'green', head: '3 · ÷ sum' },
    ];
    const Y0 = 150, RH = 60, BH = 34;
    cols.forEach(c => k.text(c.x, 112, c.head, { size: 17, weight: 700, color: k.TONES[c.tone].text }));
    toks.forEach((t, r) => k.text(30, Y0 + r * RH + BH / 2, t, { size: 17, weight: r === 0 ? 700 : 500 }));
    cols.forEach(c => {
      c.vals.forEach((v, r) => {
        const y = Y0 + r * RH;
        const w = Math.max(3, v * c.max);
        k.rect(c.x, y, w, BH, { fill: k.TONES[c.tone].stroke, opacity: 0.8, r: 4 });
        k.text(c.x + w + 8, y + BH / 2, c.fmt[r], { size: 17, weight: 700, color: k.TONES[c.tone].text });
      });
    });
    k.arrow(292, Y0 + RH + BH / 2, 354, Y0 + RH + BH / 2, { width: 2.6, label: 'exp', labelSize: 15, labelDy: -24 });
    k.arrow(528, Y0 + RH + BH / 2, 588, Y0 + RH + BH / 2, { width: 2.6, label: '÷ 11.107', labelSize: 15, labelDy: -24 });
    const sy = Y0 + 3 * RH + 4;
    k.line(368, sy - 10, 520, sy - 10, { color: '#d1d5db', width: 1.5 });
    k.line(598, sy - 10, 790, sy - 10, { color: '#d1d5db', width: 1.5 });
    k.text(368, sy + 8, `sum = ${sum.toFixed(3)}`, { size: 16, weight: 650, color: k.TONES.yellow.text });
    k.text(598, sy + 8, `sum = ${p.reduce((a, b) => a + b, 0).toFixed(3)}`, { size: 16, weight: 650, color: k.TONES.green.text });
    k.note(30, 360, 760, 52,
      'Only the gaps between logits matter: add 10 to every logit and you still get 0.665 / 0.245 / 0.090.',
      { tone: 'gray', size: 16 });
  },
};
