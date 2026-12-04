// §2.5 — losslessness by hand: a uniform drafter against the target (Ch 17c).
// Target p = 0.50 / 0.30 / 0.15 / 0.05; drafter q = 0.25 each.
// Accepted mass min(p, q) = 0.25 / 0.25 / 0.15 / 0.05 → α = 0.70; rejected 0.30.
// Leftover max(p − q, 0) = 0.25 / 0.05 / 0 / 0 → renormalised 5/6, 1/6 → × 0.30 = 0.25 / 0.05 / 0 / 0.
// Output = accepted + resampled = 0.50 / 0.30 / 0.15 / 0.05 = p exactly.
module.exports = {
  name: 'llm17c_s2_spec_lossless',
  title: 'Speculative decoding is lossless: a bad drafter costs speed, never correctness',
  desc: 'Grouped bar chart over four possible next tokens A, B, C and D. For each token there are three bars: the target model\'s probability p (0.50, 0.30, 0.15, 0.05), a deliberately bad, uniform drafter\'s probability q (0.25 each), and the final output probability after the accept-or-resample rule, drawn as a stack of two parts. The accepted part is min(p, q): 0.25, 0.25, 0.15 and 0.05, which add up to the acceptance rate α = 0.70. The resampled part comes from the 30% of drafts that are rejected and redrawn from the leftover max(p − q, 0) = 0.25, 0.05, 0 and 0, renormalised to 5/6 and 1/6: 0.25, 0.05, 0 and 0. Each stack therefore equals the target exactly (0.50, 0.30, 0.15, 0.05). A side note gives the rule: keep a draft token with probability min(1, p ÷ q); on rejection, resample from max(p − q, 0) renormalised.',
  width: 860,
  height: 470,
  draw(k) {
    k.title('Speculative decoding is lossless: a bad drafter costs speed, never correctness',
      'Four possible next tokens. Target p against a uniform drafter q; acceptance α = Σ min(p, q) = 0.70.', { size: 20, subSize: 15 });

    const X0 = 70, BASE = 380, SCALE = 440;   // 0.50 → 220 px
    const p = [0.5, 0.3, 0.15, 0.05], q = [0.25, 0.25, 0.25, 0.25];
    const acc = p.map((v, i) => Math.min(v, q[i]));
    const res = [0.25, 0.05, 0, 0];
    const GW = 132, BW = 30, BG = 6;
    k.line(X0 - 10, BASE, X0 + 4 * GW, BASE, { color: '#d1d5db', width: 1.5 });
    [0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => {
      k.line(X0 - 10, BASE - v * SCALE, X0 + 4 * GW, BASE - v * SCALE, { color: '#f3f4f6', width: 1 });
      k.text(X0 - 16, BASE - v * SCALE, v.toFixed(1), { size: 13, anchor: 'end', color: k.MUTED });
    });
    const col = (x, v, tone, label) => {
      const t = k.TONES[tone];
      const h = v * SCALE;
      k.rect(x, BASE - h, BW, Math.max(h, 1), { fill: t.stroke, opacity: 0.85, r: 3 });
      if (label) k.text(x + BW / 2, BASE - h - 12, label, { size: 13, weight: 700, anchor: 'middle', color: t.text });
    };
    ['A', 'B', 'C', 'D'].forEach((name, i) => {
      const gx = X0 + i * GW + 12;
      col(gx, p[i], 'green', p[i].toFixed(2));
      col(gx + BW + BG, q[i], 'violet', q[i].toFixed(2));
      // output = accepted (teal) + resampled (orange) stacked
      const ox = gx + 2 * (BW + BG);
      const ha = acc[i] * SCALE, hr = res[i] * SCALE;
      k.rect(ox, BASE - ha, BW, Math.max(ha, 1), { fill: k.TONES.teal.stroke, opacity: 0.85, r: 3 });
      if (hr > 0) k.rect(ox, BASE - ha - hr, BW, hr, { fill: k.TONES.orange.stroke, opacity: 0.85, r: 3 });
      k.text(ox + BW / 2, BASE - ha - hr - 12, (acc[i] + res[i]).toFixed(2), { size: 13, weight: 700, anchor: 'middle', color: k.TONES.teal.text });
      k.text(gx + (3 * BW + 2 * BG) / 2, BASE + 20, 'token ' + name, { size: 15, weight: 650, anchor: 'middle' });
    });

    k.legend(X0, 436, [
      { tone: 'green', label: 'target p' },
      { tone: 'violet', label: 'drafter q' },
      { tone: 'teal', label: 'accepted: min(p, q)' },
      { tone: 'orange', label: 'resampled after a rejection' },
    ], { size: 14 });

    k.note(620, 112, 210, 268,
      'Keep a draft token with\nprobability min(1, p ÷ q).\n\nOn rejection (30% here),\nredraw from max(p − q, 0)\n= 0.25 / 0.05 / 0 / 0,\nrenormalised to 5/6, 1/6.\n\nAccepted + resampled\n= p for every token.',
      { tone: 'yellow', size: 15, title: 'The rule' });
  },
};
