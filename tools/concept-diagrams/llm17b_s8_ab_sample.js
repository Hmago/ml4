// §8.5 — A/B sample size per arm vs the lift to detect, from a 60% baseline ("solved without a
// ticket"), 5% two-sided false positives, 80% power: 37,510 / 9,333 / 1,468 per arm.
module.exports = {
  name: 'llm17b_s8_ab_sample',
  title: 'Small lifts need a lot of traffic',
  desc: "Conversations needed per arm to detect a lift from 60% of IT-help chats solved without a ticket, at 5% false positives and 80% power. To 61%: 37,510, about 38 days at 1,000 a day. To 62%: 9,333, about 9.3 days. To 65%: 1,468, about 1.5 days. Halving the lift needs about four times the traffic.",
  width: 840,
  height: 400,
  draw(k) {
    k.title('Small lifts need a lot of traffic', 'Conversations per arm to detect a lift from 60% solved without a ticket (5% false positives, 80% power).', { size: 22, subSize: 15 });
    const T = k.TONES;
    const rows = [
      { l: '60% → 61%', v: 37510, d: '≈ 38 days' },
      { l: '60% → 62%', v: 9333, d: '≈ 9.3 days → run 14' },
      { l: '60% → 65%', v: 1468, d: '≈ 1.5 days → run a week' },
    ];
    const LX = 140, X1 = 600, sc = (X1 - LX) / 37510, Y0 = 108, H = 44, G = 22;
    k.text(620, Y0 - 18, 'at 1,000 per arm a day', { size: 15, color: k.MUTED, weight: 650 });
    rows.forEach((r, i) => {
      const y = Y0 + i * (H + G);
      k.text(LX - 12, y + H / 2, r.l, { size: 16, anchor: 'end', weight: 650 });
      const w = Math.max(6, r.v * sc);
      k.rect(LX, y, w, H, { fill: T.blue.stroke, opacity: 0.85, r: 5 });
      const label = r.v.toLocaleString('en-US') + ' per arm';
      if (w > 200) k.text(LX + 14, y + H / 2, label, { size: 16, weight: 700, color: '#ffffff' });
      else k.text(LX + w + 10, y + H / 2, label, { size: 16, weight: 700, color: T.blue.text });
      k.text(620, y + H / 2, r.d, { size: 15, color: k.INK });
    });
    k.note(32, 318, 776, 58, 'Halve the lift and you need about four times the traffic. Fix the size before launch and look once:\nten daily peeks raise false positives from 5% to about 19%.', { tone: 'yellow', size: 15 });
  },
};
