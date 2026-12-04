// §8.2 Tokens per parameter on a log scale: under-trained (GPT-3, Gopher) →
// Chinchilla-optimal 20 → deliberately over-trained small models.
// Values: 300B/280B = 1.07 · 300B/175B = 1.71 · 1.4T/70B = 20 · 15.6T/405B = 38.5 ·
// 1.0T/13B = 77 · 15T/8B = 1,875 · DeepSeek-V4-Flash 32T/13B active = 2,462.
module.exports = {
  name: 'llm17_s8_tokens_per_param',
  title: 'Tokens per parameter: under-trained, Chinchilla-optimal, over-trained',
  desc: 'Horizontal bars on a log scale from 1 to 10,000 training tokens per parameter, with a dashed line at the Chinchilla-optimal value of 20. Under-trained: Gopher (2021, 280B parameters, 300B tokens) 1.1 and GPT-3 (2020, 175B, 300B) 1.7. Chinchilla (2022, 70B, 1.4T) 20. Over-trained, to make serving cheaper: Llama 3.1 405B (2024, 15.6T tokens) 38.5, LLaMA-13B (2023, 1.0T) 77, Llama 3 8B (2024, 15T) about 1,900, and DeepSeek-V4-Flash (2026, 13B active parameters, 32T tokens) about 2,500 per active parameter.',
  width: 840,
  height: 500,
  draw(k) {
    k.title('Tokens per parameter: under-trained → Chinchilla → over-trained',
      'Training tokens ÷ parameters, log scale. Chinchilla-optimal ≈ 20.', { size: 22 });

    const rows = [
      { name: 'Gopher (2021)', sub: '280B · 300B tokens', v: 1.07, show: '1.1', tone: 'red' },
      { name: 'GPT-3 (2020)', sub: '175B · 300B', v: 1.71, show: '1.7', tone: 'red' },
      { name: 'Chinchilla (2022)', sub: '70B · 1.4T', v: 20, show: '20', tone: 'green' },
      { name: 'Llama 3.1 405B (2024)', sub: '405B · 15.6T', v: 38.5, show: '38.5', tone: 'blue' },
      { name: 'LLaMA-13B (2023)', sub: '13B · 1.0T', v: 77, show: '77', tone: 'blue' },
      { name: 'Llama 3 8B (2024)', sub: '8B · 15T', v: 1875, show: '≈ 1,900', tone: 'blue' },
      { name: 'DeepSeek-V4-Flash (2026)', sub: '13B active · 32T', v: 2462, show: '≈ 2,500*', tone: 'blue' },
    ];
    const X0 = 262, W = 480, TOP = 112, RH = 42, BH = 26;
    const xOf = v => X0 + (Math.log10(v) / 4) * W;

    // Axis ticks.
    const axisY = TOP + rows.length * RH + 4;
    k.line(X0, axisY, X0 + W, axisY, { color: '#9ca3af', width: 1.5 });
    [[1, '1'], [10, '10'], [100, '100'], [1000, '1,000'], [10000, '10,000']].forEach(([v, s]) => {
      k.line(xOf(v), TOP - 8, xOf(v), axisY, { color: '#e5e7eb', width: 1 });
      k.text(xOf(v), axisY + 18, s, { size: 15, anchor: 'middle', color: k.MUTED });
    });

    rows.forEach((r, i) => {
      const y = TOP + i * RH, cy = y + BH / 2;
      k.text(X0 - 12, cy - 8, r.name, { size: 16, weight: 650, anchor: 'end' });
      k.text(X0 - 12, cy + 11, r.sub, { size: 15, anchor: 'end', color: k.MUTED });
      const w = Math.max(4, xOf(r.v) - X0);
      k.rect(X0, y, w, BH, { fill: k.TONES[r.tone].stroke, opacity: 0.85, r: 4 });
      k.text(X0 + w + 8, cy, r.show, { size: 16, weight: 700, color: k.TONES[r.tone].text });
    });

    // Chinchilla line.
    const xc = xOf(20);
    k.line(xc, TOP - 10, xc, axisY, { color: k.TONES.green.stroke, width: 2.2, dashed: true });
    k.text(xc, TOP - 22, 'Chinchilla ≈ 20', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.green.text });

    k.text(32, axisY + 50, 'Left of the line: too little data for the size.   Right: a smaller model trained longer, cheaper to serve.', { size: 15, color: k.INK });
    k.text(32, axisY + 74, '* per active parameter (mixture of experts). Llama 3 8B is ≈ 94× past Chinchilla.', { size: 15, color: k.MUTED });
  },
};
