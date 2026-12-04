// §4.4 — top-k, top-p and min-p filters on the running example at T = 1.
// Probabilities 0.513 … 0.001; running totals 0.513, 0.744, 0.870, 0.939 …
// top-k 3 keeps 3; top-p 0.9 keeps 4 (Rome crosses 0.9); min-p 0.1 keeps p ≥ 0.051 → 4.
const TOK = ['Paris', 'Lyon', 'Nice', 'Rome', 'Bern', 'pizza', 'the', 'cat'];
const P = [0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006, 0.001];
const CUM = ['0.513', '0.744', '0.870', '0.939', '0.978', '0.993', '0.999', '1.000'];

module.exports = {
  name: 'llm17_s4_filters',
  title: 'Top-k, top-p and min-p on the same distribution',
  desc: 'The eight next-token probabilities for "The capital of France is" at temperature 1 (Paris 0.513, Lyon 0.231, Nice 0.127, Rome 0.069, Bern 0.038, pizza 0.015, the 0.006, cat 0.001) with their running totals (0.513, 0.744, 0.870, 0.939, 0.978, 0.993, 0.999, 1.000). Top-k = 3 keeps Paris, Lyon and Nice. Top-p = 0.9 keeps Paris, Lyon, Nice and Rome, because Rome is the token whose running total (0.939) first reaches 0.9. Min-p = 0.1 keeps tokens with at least 0.1 × 0.513 = 0.051, which is also Paris, Lyon, Nice and Rome. The kept tokens are then rescaled to sum to 1, for example Paris 0.513 ÷ 0.870 = 0.590 under top-k and 0.513 ÷ 0.939 = 0.546 under top-p.',
  width: 840,
  height: 546,
  draw(k) {
    k.title('Top-k, top-p and min-p on the same distribution',
      'T = 1. Each rule keeps some tokens, drops the rest, then rescales the kept ones to sum to 1.', { size: 22 });
    const top = 158, RH = 32, BX = 112, SCALE = 390;
    const cols = [
      { x: 548, head: 'top-k = 3', sub: '3 most likely', keep: 3 },
      { x: 660, head: 'top-p = 0.9', sub: 'total reaches 0.9', keep: 4 },
      { x: 772, head: 'min-p = 0.1', sub: 'p ≥ 0.051', keep: 4 },
    ];
    k.text(BX, 112, 'probability', { size: 16, weight: 700, color: k.TONES.green.text });
    k.text(426, 112, 'running', { size: 16, weight: 700, anchor: 'middle' });
    k.text(426, 134, 'total', { size: 16, weight: 700, anchor: 'middle' });
    cols.forEach(c => {
      k.text(c.x, 112, c.head, { size: 16, weight: 750, anchor: 'middle', color: k.TONES.orange.text });
      k.text(c.x, 134, c.sub, { size: 15, anchor: 'middle', color: k.MUTED });
    });
    TOK.forEach((t, i) => {
      const y = top + i * RH, cy = y + RH / 2;
      k.text(100, cy, t, { size: 17, weight: i < 4 ? 650 : 400, anchor: 'end' });
      const len = Math.max(2, P[i] * SCALE);
      k.rect(BX, y + 7, len, RH - 14, { fill: k.TONES.green.stroke, opacity: 0.85, r: 3 });
      k.text(BX + len + 7, cy, P[i].toFixed(3), { size: 15, weight: 650, color: k.TONES.green.text });
      if (i === 3) k.rect(426 - 34, y + 3, 68, RH - 6, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1.5, r: 6 });
      k.text(426, cy, CUM[i], { size: 16, weight: i === 3 ? 750 : 500, anchor: 'middle', color: i === 3 ? k.TONES.yellow.text : k.INK });
      cols.forEach(c => {
        if (i < c.keep) {
          k.rect(c.x - 30, y + 4, 60, RH - 8, { fill: k.TONES.green.fill, stroke: k.TONES.green.stroke, sw: 1.5, r: 6 });
          k.text(c.x, cy, '✓ keep', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.green.text });
        } else {
          k.text(c.x, cy, '—', { size: 16, anchor: 'middle', color: '#9ca3af' });
        }
      });
    });
    k.note(28, 434, 784, 92,
      'Top-p keeps Rome: its running total (0.939) is the first to reach 0.9.\nRescale the kept tokens: Paris 0.513 ÷ 0.870 = 0.590 (top-k), or ÷ 0.939 = 0.546 (top-p).\nTop-k always keeps exactly k tokens; top-p and min-p keep fewer when the model is sure.',
      { tone: 'yellow', size: 16 });
  },
};
