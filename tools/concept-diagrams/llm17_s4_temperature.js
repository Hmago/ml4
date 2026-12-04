// §4.1 — temperature on the running example: same 8 logits, divided by T before
// softmax. T = 0.5 / 1 / 2 → Paris 0.777 / 0.513 / 0.319 (values checked by hand).
const TOK = ['Paris', 'Lyon', 'Nice', 'Rome', 'Bern', 'pizza', 'the', 'cat'];
const COLS = [
  { T: '0.5', note: 'sharper', p: [0.777, 0.157, 0.047, 0.014, 0.004, 0.001, 0.000, 0.000] },
  { T: '1', note: 'as trained', p: [0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006, 0.001] },
  { T: '2', note: 'flatter', p: [0.319, 0.214, 0.158, 0.117, 0.087, 0.055, 0.034, 0.016] },
];

module.exports = {
  name: 'llm17_s4_temperature',
  title: 'Temperature: divide the logits by T, then softmax',
  desc: 'Three columns of probability bars for the same eight logits of "The capital of France is". T = 0.5 (sharper): Paris 0.777, Lyon 0.157, Nice 0.047, Rome 0.014, Bern 0.004, pizza 0.001, the and cat 0.000. T = 1 (the model as trained): 0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006, 0.001. T = 2 (flatter): 0.319, 0.214, 0.158, 0.117, 0.087, 0.055, 0.034, 0.016. The ranking never changes; only how lopsided the probabilities are. T near 0 is greedy; a very large T makes every token equally likely.',
  width: 840,
  height: 452,
  draw(k) {
    k.title('Temperature: divide the logits by T, then softmax',
      'Same 8 logits as before. Lower T sharpens, higher T flattens; the order never changes.', { size: 22 });
    const top = 150, RH = 30, LX = 100, CW = 240, X0 = 120, SCALE = 190;
    TOK.forEach((t, i) => k.text(LX, top + i * RH + RH / 2, t, { size: 17, weight: i === 0 ? 700 : 500, anchor: 'end' }));
    COLS.forEach((c, j) => {
      const x = X0 + j * CW;
      const tone = j === 1 ? k.TONES.green : k.TONES.blue;
      k.text(x + 4, 104, `T = ${c.T}`, { size: 18, weight: 750, color: tone.text });
      k.text(x + 4, 127, c.note, { size: 15, color: k.MUTED, weight: 600 });
      if (j > 0) k.line(x - 12, 96, x - 12, top + TOK.length * RH, { color: '#e5e7eb', width: 1.5 });
      c.p.forEach((v, i) => {
        const y = top + i * RH;
        const len = Math.max(2, v * SCALE);
        k.rect(x, y + 6, len, RH - 12, { fill: tone.stroke, opacity: 0.85, r: 3 });
        k.text(x + len + 7, y + RH / 2, v.toFixed(3), { size: 15, weight: 650, color: tone.text });
      });
    });
    k.note(30, 398, 780, 40,
      'T → 0: always Paris (greedy).   T = 1: the model’s own odds.   Very large T: every token equally likely.',
      { tone: 'yellow', size: 16 });
  },
};
