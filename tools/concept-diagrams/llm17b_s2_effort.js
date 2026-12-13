// §2.3 — what reasoning effort does to IT-help's daily bill. Baseline USD 34 (no thinking).
// Medium everywhere: 2,000 × 2,000 thinking tokens = 4M × USD 10/M = +USD 40 → USD 74.
// Routed: easy 80% at low (≈ 200) + hard 20% at medium (≈ 2,000): 0.32M + 0.8M = 1.12M → +USD 11.20 → USD 45.20.
module.exports = {
  name: 'llm17b_s2_effort',
  title: 'Thinking is billed as output',
  desc: "IT-help's daily bill at three effort settings, with output at USD 10 per million tokens. No thinking: USD 34. Easy questions at low effort and the hard 20% at medium: 1.12 million thinking tokens, USD 45.20. Medium effort on every question: 4 million thinking tokens, USD 74.",
  width: 840,
  height: 422,
  draw(k) {
    k.title('Thinking is billed as output', 'IT-help’s daily bill at three effort settings. Gray = the baseline USD 34; orange = paid thinking.', { size: 22 });
    const T = k.TONES;
    const rows = [
      { l: 'No thinking', extra: 0, total: '34.00', note: 'baseline' },
      { l: 'Easy at low, hard at medium', extra: 11.2, total: '45.20', note: '+11.20: 1.12M thinking tokens' },
      { l: 'Medium on every question', extra: 40, total: '74.00', note: '+40: 4M thinking tokens' },
    ];
    const LX = 270, X1 = 808, sc = (X1 - LX - 10) / 74, Y0 = 108, H = 46, G = 44;
    rows.forEach((r, i) => {
      const y = Y0 + i * (H + G);
      k.text(LX - 14, y + H / 2, r.l, { size: 16, anchor: 'end', weight: 650 });
      k.rect(LX, y, 34 * sc, H, { fill: T.gray.stroke, opacity: 0.55, r: 6 });
      if (r.extra) k.rect(LX + 34 * sc, y, r.extra * sc, H, { fill: T.orange.stroke, opacity: 0.85, r: 6 });
      k.text(LX + 12, y + H / 2, 'USD ' + r.total, { size: 16, weight: 750, color: '#ffffff' });
      k.text(LX, y + H + 14, r.note, { size: 15, color: r.extra ? T.orange.text : k.MUTED });
    });
    k.note(32, 372, 776, 36, 'Start at low or medium effort; raise it only where evals show the gain is worth the cost.', { tone: 'yellow', size: 15 });
  },
};
