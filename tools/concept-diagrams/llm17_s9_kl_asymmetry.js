// §9.1 KL asymmetry with the chapter's two examples (natural logs, nats):
// P = [0.9, 0.1], Q = [0.5, 0.5]: KL(P‖Q) = 0.368, KL(Q‖P) = 0.511.
// P = [0.5, 0.5], Q = [1, 0]:     KL(P‖Q) = ∞,     KL(Q‖P) = ln 2 = 0.693.
// Cross-entropy check: H(P,Q) = ln 2 = 0.693 = H(P) 0.325 + KL 0.368.
module.exports = {
  name: 'llm17_s9_kl_asymmetry',
  title: 'KL divergence is not symmetric',
  desc: 'Two examples of KL divergence in nats. Example 1: P = [0.9, 0.1] and Q = [0.5, 0.5], drawn as paired bars for outcomes x1 and x2. KL(P‖Q) = 0.368 but KL(Q‖P) = 0.511: swapping the arguments changes the answer. Example 2: P = [0.5, 0.5] and Q = [1, 0]; Q gives probability 0 to x2, which P produces half the time, so KL(P‖Q) is infinite, while KL(Q‖P) = ln 2 = 0.693. A footer shows cross-entropy = entropy + KL for example 1: H(P, Q) = 0.693 = H(P) 0.325 + KL(P‖Q) 0.368.',
  width: 840,
  height: 500,
  draw(k) {
    k.title('KL divergence is not symmetric',
      'KL(P‖Q) = Σ P(x) · log(P(x) / Q(x)), in nats. Swap P and Q and the number changes.', { size: 22 });

    const P = k.TONES.blue, Q = k.TONES.violet;
    k.legend(560, 36, [{ tone: 'blue', label: 'P' }, { tone: 'violet', label: 'Q' }], { size: 16 });

    const panel = (x0, label, p, q, res) => {
      k.group(x0, 108, 380, 312, { tone: 'gray', label, labelSize: 15 });
      const baseY = 290, H = 140, BW = 48;
      k.line(x0 + 30, baseY, x0 + 350, baseY, { color: '#d1d5db', width: 1.5 });
      ['x₁', 'x₂'].forEach((name, j) => {
        const gx = x0 + 60 + j * 160;
        [[p[j], P, 'P'], [q[j], Q, 'Q']].forEach(([v, t], m) => {
          const bx = gx + m * (BW + 10), bh = v * H;
          if (v > 0) k.rect(bx, baseY - bh, BW, bh, { fill: t.stroke, opacity: 0.85, r: 4 });
          else k.rect(bx, baseY - 4, BW, 4, { fill: k.TONES.red.stroke, r: 2 });
          k.text(bx + BW / 2, baseY - bh - 13, v === 0 ? '0 !' : String(v), { size: 16, weight: 700, anchor: 'middle', color: v === 0 ? k.TONES.red.stroke : t.text });
        });
        k.text(gx + BW + 5, baseY + 18, name, { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
      });
      res.forEach((r, i) => k.box(x0 + 20, 330 + i * 42, 340, 36, { tone: r.tone, label: r.label, size: 17 }));
    };
    panel(24, 'Example 1: two outcomes', [0.9, 0.1], [0.5, 0.5], [
      { label: 'KL(P‖Q) = 0.368', tone: 'orange' },
      { label: 'KL(Q‖P) = 0.511', tone: 'orange' },
    ]);
    panel(436, 'Example 2: Q says “impossible”', [0.5, 0.5], [1, 0], [
      { label: 'KL(P‖Q) = ∞   (Q(x₂) = 0)', tone: 'red' },
      { label: 'KL(Q‖P) = 0.693', tone: 'orange' },
    ]);

    k.text(32, 450, 'Cross-entropy = entropy + KL.  Example 1:  H(P, Q) = 0.693 = H(P) 0.325 + KL(P‖Q) 0.368', { size: 16, weight: 600 });
    k.text(32, 476, 'Minimising cross-entropy against fixed data P is the same as minimising KL(P‖model).', { size: 15, color: k.MUTED });
  },
};
