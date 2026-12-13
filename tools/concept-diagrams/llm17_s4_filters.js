// Q17 — top-k and top-p on the running example's eight next-token probabilities (T = 1).
module.exports = {
  name: 'llm17_s4_filters',
  title: 'Top-k and top-p: which tokens stay in the draw',
  desc: 'Bar chart of next-token probabilities after "The capital of France is" at temperature 1: Paris 0.513, Lyon 0.231, Nice 0.127, Rome 0.069, Bern 0.038, pizza 0.015, the 0.006, cat 0.001. Top-k with k = 3 keeps the three most likely tokens: Paris, Lyon and Nice. Top-p with p = 0.9 keeps tokens until their running total reaches 0.9: 0.513 + 0.231 + 0.127 + 0.069 = 0.94, so it also keeps Rome. The rest are dropped by both. The kept tokens are rescaled to add up to 1, then one is drawn at random.',
  width: 840,
  height: 500,
  draw(k) {
    k.title('Top-k and top-p: which tokens stay in the draw', 'Next-token probabilities after “The capital of France is” (temperature 1).', { size: 22 });
    const data = [['Paris', 0.513], ['Lyon', 0.231], ['Nice', 0.127], ['Rome', 0.069], ['Bern', 0.038], ['pizza', 0.015], ['the', 0.006], ['cat', 0.001]];
    const tones = ['green', 'green', 'green', 'orange', 'gray', 'gray', 'gray', 'gray'];
    const X0 = 70, BW = 70, GAP = 24, T = 120, B = 310;
    const bx = i => X0 + i * (BW + GAP);
    data.forEach(([label, p], i) => {
      const t = k.TONES[tones[i]], h = Math.max((p / 0.513) * (B - T), 2);
      k.rect(bx(i), B - h, BW, h, { fill: t.stroke, opacity: tones[i] === 'gray' ? 0.35 : 0.85, r: 4 });
      k.text(bx(i) + BW / 2, B - h - 12, p.toFixed(3), { size: 15, weight: 650, anchor: 'middle', color: t.text });
      k.text(bx(i) + BW / 2, B + 20, label, { size: 16, weight: 600, anchor: 'middle' });
    });
    k.line(X0 - 10, B, bx(7) + BW + 10, B, { color: '#d1d5db', width: 1.5 });
    k.text((bx(4) + bx(7) + BW) / 2, T + 70, 'dropped by both', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });

    k.brace(bx(0), bx(2) + BW, B + 42, null, { color: k.TONES.green.stroke });
    k.text(bx(0), B + 76, 'top-k = 3: keep the 3 most likely', { size: 16, weight: 700, color: k.TONES.green.text });
    k.brace(bx(0), bx(3) + BW, B + 98, null, { color: k.TONES.orange.stroke });
    k.text(bx(0), B + 132, 'top-p = 0.9: keep adding until the total reaches 0.9   (0.513 + 0.231 + 0.127 + 0.069 = 0.94)', { size: 16, weight: 700, color: k.TONES.orange.text });
    k.text(32, 476, 'The kept tokens are rescaled to add up to 1, then one is drawn at random.', { size: 15, color: k.MUTED, italic: true });
  },
};
