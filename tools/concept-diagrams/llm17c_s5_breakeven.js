// §5.3 — break-even between an API and owned GPUs. API at a blended USD 8.57 per million tokens
// (USD 6,000 a day ÷ 700M tokens). One 8 × H100 node at USD 3/GPU-hour × 730 h = USD 17,520 a month
// → break-even 17,520 ÷ 8.57 ≈ 2,044M tokens. Two B200s at USD 6/h = USD 8,760 → ≈ 1,022M.
// IT-help assistant ≈ 440M tokens a month; the 1M-requests-a-day chat feature 21.3B.
module.exports = {
  name: 'llm17c_s5_breakeven',
  title: 'When does self-hosting beat an API?',
  desc: 'A line chart of monthly cost against monthly volume, from 0 to 5 billion tokens. The API line rises at a blended USD 8.57 per million tokens. One 8 × H100 node is flat at USD 17,520 a month and crosses the API at about 2.0 billion tokens; two B200s are flat at USD 8,760 and cross at about 1.0 billion. The IT-help assistant, at about 0.44 billion, stays on the API; a chat feature with 1M requests a day, at 21.3 billion, is far to the right.',
  width: 840,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('When does self-hosting beat an API?',
      'Monthly cost against monthly volume. GPUs at USD 3 (H100) or USD 6 (B200) per GPU-hour, 730 hours a month.', { size: 22, subSize: 15 });

    const X0 = 110, X1 = 770, Y0 = 400, Y1 = 124, XMAX = 5, YMAX = 45000;
    const sx = b => X0 + (b / XMAX) * (X1 - X0);
    const sy = usd => Y0 - (usd / YMAX) * (Y0 - Y1);

    // grid + axes
    [10000, 20000, 30000, 40000].forEach(v => {
      k.line(X0, sy(v), X1, sy(v), { color: '#eef0f3', width: 1 });
      k.text(X0 - 10, sy(v), `USD ${v / 1000}K`, { size: 15, anchor: 'end', color: k.MUTED });
    });
    k.line(X0, Y0, X1, Y0, { color: '#9ca3af', width: 1.5 });
    k.line(X0, Y0, X0, Y1 - 6, { color: '#9ca3af', width: 1.5 });
    [0, 1, 2, 3, 4, 5].forEach(b => {
      k.line(sx(b), Y0, sx(b), Y0 + 5, { color: '#9ca3af', width: 1.5 });
      k.text(sx(b), Y0 + 18, String(b), { size: 15, anchor: 'middle', color: k.MUTED });
    });
    k.text((X0 + X1) / 2, Y0 + 42, 'billions of tokens per month', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });

    // IT-help marker
    const xi = sx(0.44);
    k.line(xi, Y0, xi, Y1 + 34, { color: T.green.stroke, width: 2, dashed: true });
    k.text(xi + 8, Y1 + 30, 'IT-help ≈ 0.44B:', { size: 15, weight: 700, color: T.green.text });
    k.text(xi + 8, Y1 + 50, 'stay on the API', { size: 15, weight: 700, color: T.green.text });

    // lines
    k.line(X0, sy(17520), X1, sy(17520), { color: T.blue.stroke, width: 3 });
    k.text(X1, sy(17520) - 14, '8 × H100 node: USD 17,520', { size: 15, weight: 700, anchor: 'end', color: T.blue.text });
    k.line(X0, sy(8760), X1, sy(8760), { color: T.violet.stroke, width: 3 });
    k.text(X1, sy(8760) - 14, '2 × B200: USD 8,760', { size: 15, weight: 700, anchor: 'end', color: T.violet.text });
    k.line(X0, sy(0), sx(5), sy(5000 * 8.57), { color: T.orange.stroke, width: 3 });
    k.text(sx(3.55) - 8, sy(3550 * 8.57) - 14, 'API: USD 8.57 per million tokens', { size: 15, weight: 700, anchor: 'end', color: T.orange.text });

    // crossings
    [[2.044, 17520, '≈ 2.0B', T.blue], [1.022, 8760, '≈ 1.0B', T.violet]].forEach(([b, v, l, t]) => {
      k.circle(sx(b), sy(v), 7, { fill: t.stroke, stroke: '#ffffff', sw: 2 });
      k.text(sx(b) + 10, sy(v) + 18, l, { size: 16, weight: 800, color: t.text });
    });

    k.note(24, 462, 792, 46,
      'The 1M-requests-a-day chat feature (21.3B a month) is far off to the right: self-hosting wins on paper.',
      { tone: 'yellow', size: 15 });
  },
};
