// §4.1 — from the last position's vector to next-token probabilities, on the
// section's running example "The capital of France is …" (8 of 128,256 tokens shown).
// Logits 3.0 … −3.0 → softmax (T = 1) → 0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006, 0.001.
const TOK = ['Paris', 'Lyon', 'Nice', 'Rome', 'Bern', 'pizza', 'the', 'cat'];
const Z = [3.0, 2.2, 1.6, 1.0, 0.4, -0.5, -1.5, -3.0];
const P = [0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006, 0.001];

module.exports = {
  name: 'llm17_s4_logits',
  title: 'From the last vector to next-token probabilities',
  desc: 'Top: the vector at the last position (4,096 numbers) is multiplied by the unembedding matrix (4,096 × 128,256) to give one score, a logit, per vocabulary token; softmax turns the logits into probabilities that sum to 1. Bottom, for "The capital of France is", eight tokens shown: logits Paris 3.0, Lyon 2.2, Nice 1.6, Rome 1.0, Bern 0.4, pizza −0.5, the −1.5, cat −3.0 become probabilities 0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006 and 0.001. Logits can be negative; probabilities cannot. A logit gap of 0.8 between Paris and Lyon means odds of about 2.2 to 1, because e to the power 0.8 is 2.2.',
  width: 840,
  height: 548,
  draw(k) {
    k.title('From the last vector to next-token probabilities',
      '“The capital of France is …” — 8 of the 128,256 vocabulary tokens shown.', { size: 22 });

    // Pipeline strip.
    const steps = [
      { label: 'last vector h', sub: '4,096 numbers', tone: 'violet' },
      { label: '× unembedding', sub: '4,096 × 128,256', tone: 'gray' },
      { label: 'logits', sub: '128,256 scores', tone: 'orange' },
      { label: 'softmax', sub: 'all positive', tone: 'gray' },
      { label: 'probabilities', sub: 'sum = 1', tone: 'green' },
    ];
    const W = 140, G = 23, X0 = 24, Y = 96;
    steps.forEach((s, i) => {
      const x = X0 + i * (W + G);
      k.box(x, Y, W, 58, { tone: s.tone, label: s.label, sub: s.sub, size: 17, subSize: 15 });
      if (i < steps.length - 1) k.arrow(x + W + 3, Y + 29, x + W + G - 3, Y + 29, { color: '#4b5563', width: 2 });
    });

    // Bars.
    const top = 222, RH = 34;
    const ZERO = 250, ZS = 38;            // logit axis: 38 px per unit
    const PX = 540, PS = 440;             // probability bars: 440 px per 1.0
    k.text(ZERO, top - 26, 'logit z (any number)', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.text(PX + 110, top - 26, 'probability p', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.green.text });
    k.line(ZERO, top - 8, ZERO, top + TOK.length * RH - 2, { color: '#9ca3af', width: 1.5 });
    TOK.forEach((t, i) => {
      const y = top + i * RH, cy = y + RH / 2 - 2;
      k.text(100, cy, t, { size: 17, weight: i === 0 ? 700 : 500, anchor: 'end' });
      const z = Z[i], len = Math.abs(z) * ZS;
      k.rect(z >= 0 ? ZERO : ZERO - len, y + 6, len, RH - 16, { fill: k.TONES.orange.stroke, opacity: 0.85, r: 3 });
      k.text(408, cy, z.toFixed(1).replace('-', '−'), { size: 16, weight: 650, anchor: 'end', color: k.TONES.orange.text });
      const pl = Math.max(2, P[i] * PS);
      k.rect(PX, y + 6, pl, RH - 16, { fill: k.TONES.green.stroke, opacity: 0.85, r: 3 });
      k.text(PX + pl + 8, cy, P[i].toFixed(3), { size: 16, weight: 650, color: k.TONES.green.text });
    });
    const midY = top + 3.5 * RH;
    k.text(474, midY - 22, 'softmax', { size: 16, weight: 700, anchor: 'middle' });
    k.arrow(432, midY, 518, midY, { color: '#4b5563', width: 2.6 });

    k.note(30, 498, 780, 38,
      'Only gaps matter: Paris − Lyon = 3.0 − 2.2 = 0.8 → odds of about 2.2 : 1 (0.513 vs 0.231).',
      { tone: 'yellow', size: 16 });
  },
};
