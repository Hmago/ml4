// §9.2 PPO's clipped objective min(ρ·A, clip(ρ, 0.8, 1.2)·A) against the ratio ρ,
// for a good token (A = +1) and a bad token (A = −1), with the five cases of the text:
// A=+1: ρ 1.0 → 1.0 (grad on), ρ 1.5 → 1.2 (grad 0), ρ 0.5 → 0.5 (grad on);
// A=−1: ρ 0.5 → −0.8 (grad 0), ρ 1.5 → −1.5 (grad on).
module.exports = {
  name: 'llm17_s9_ppo_clip',
  title: 'PPO’s clip: stop pushing once a token has moved enough',
  desc: 'Two plots of the PPO clipped objective against the probability ratio rho = pi_new / pi_old, from 0.4 to 1.6, with epsilon = 0.2 and the band 0.8 to 1.2 shaded. Left, a good token with advantage A = +1: the objective equals rho up to 1.2, then stays flat at 1.2, where the gradient is 0; the dashed unclipped line rho times A keeps rising but is ignored. Cases: 1, rho 1.0 gives 1.0 with the gradient on; 2, rho 1.5 gives 1.2 with gradient 0; 3, rho 0.5 gives 0.5 with the gradient on, so the update repairs a good token that became less likely. Right, a bad token with A = −1: the objective is flat at −0.8 for rho below 0.8, gradient 0, and equals −rho above it. Cases: 4, rho 0.5 gives −0.8 with gradient 0; 5, rho 1.5 gives −1.5 with the gradient on, so the update repairs a bad token that became more likely.',
  width: 840,
  height: 530,
  draw(k) {
    k.title('PPO’s clip: stop pushing once a token has moved enough',
      'Objective = min(ρ·A, clip(ρ, 1 − ε, 1 + ε)·A) with ε = 0.2; ρ = π_new(token) ÷ π_old(token).', { size: 22 });

    const G = k.TONES.green.stroke, R = k.TONES.red.stroke;
    const PT = 128, PB = 330;
    const plot = (x0, A, label, cases) => {
      const L = x0 + 58, Wd = 300;
      const xOf = r => L + ((r - 0.4) / 1.2) * Wd;
      const [lo, hi] = A > 0 ? [0.3, 1.6] : [-1.6, -0.3];
      const yOf = v => PB - ((v - lo) / (hi - lo)) * (PB - PT);
      k.text(x0 + 8, 102, label, { size: 17, weight: 700 });
      k.rect(xOf(0.8), PT, xOf(1.2) - xOf(0.8), PB - PT, { fill: k.TONES.yellow.fill, r: 0 });
      k.line(L, PB, L + Wd, PB, { color: '#9ca3af', width: 1.5 });
      k.line(L, PT, L, PB, { color: '#9ca3af', width: 1.5 });
      [0.5, 0.8, 1.0, 1.2, 1.5].forEach(r => {
        k.line(xOf(r), PB, xOf(r), PB + 5, { color: '#9ca3af', width: 1.5 });
        k.text(xOf(r), PB + 18, String(r), { size: 15, anchor: 'middle', color: k.MUTED });
      });
      (A > 0 ? [0.5, 1.0, 1.5] : [-1.5, -1.0, -0.5]).forEach(v => {
        k.text(L - 8, yOf(v), String(v), { size: 15, anchor: 'end', color: k.MUTED });
      });
      k.text(L + Wd / 2, PB + 40, 'ratio ρ', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
      if (A > 0) {
        k.line(xOf(1.2), yOf(1.2), xOf(1.6), yOf(1.6), { color: '#9ca3af', width: 2, dashed: true });
        k.line(xOf(0.4), yOf(0.4), xOf(1.2), yOf(1.2), { color: G, width: 4 });
        k.line(xOf(1.2), yOf(1.2), xOf(1.6), yOf(1.2), { color: R, width: 4 });
      } else {
        k.line(xOf(0.4), yOf(-0.4), xOf(0.8), yOf(-0.8), { color: '#9ca3af', width: 2, dashed: true });
        k.line(xOf(0.4), yOf(-0.8), xOf(0.8), yOf(-0.8), { color: R, width: 4 });
        k.line(xOf(0.8), yOf(-0.8), xOf(1.6), yOf(-1.6), { color: G, width: 4 });
      }
      cases.forEach(c => {
        const px = xOf(c.r), py = yOf(c.v);
        k.circle(px, py, 6, { fill: '#ffffff', stroke: k.INK, sw: 2.5 });
        const lx = px + (c.dx || 0), ly = py + (c.dy || -22);
        k.circle(lx, ly, 12, { fill: k.INK, stroke: k.INK, sw: 1 });
        k.text(lx, ly + 1, String(c.n), { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
      });
      cases.forEach((c, i) => {
        const y = 400 + i * 26;
        k.circle(x0 + 20, y, 11, { fill: k.INK, stroke: k.INK, sw: 1 });
        k.text(x0 + 20, y + 1, String(c.n), { size: 14, weight: 700, anchor: 'middle', color: '#ffffff' });
        k.text(x0 + 40, y, c.text, { size: 15, color: c.on ? k.TONES.green.text : k.TONES.red.text, weight: 600 });
      });
    };
    plot(24, 1, 'Good token (A = +1)', [
      { n: 1, r: 1.0, v: 1.0, dx: -22, dy: -14, on: true, text: 'ρ 1.0 → 1.0 · gradient on (plain update)' },
      { n: 2, r: 1.5, v: 1.2, dy: 24, text: 'ρ 1.5 → 1.2 · gradient 0 (enough)' },
      { n: 3, r: 0.5, v: 0.5, dx: 20, dy: 14, on: true, text: 'ρ 0.5 → 0.5 · gradient on (repair)' },
    ]);
    plot(432, -1, 'Bad token (A = −1)', [
      { n: 4, r: 0.5, v: -0.8, dy: 24, text: 'ρ 0.5 → −0.8 · gradient 0 (enough)' },
      { n: 5, r: 1.5, v: -1.5, dx: 0, dy: -30, on: true, text: 'ρ 1.5 → −1.5 · gradient on (repair)' },
    ]);

    // Legend.
    const ly = 500;
    k.line(32, ly, 62, ly, { color: G, width: 4 });
    k.text(70, ly, 'gradient on', { size: 15, color: k.MUTED });
    k.line(176, ly, 206, ly, { color: R, width: 4 });
    k.text(214, ly, 'flat: gradient 0', { size: 15, color: k.MUTED });
    k.line(352, ly, 382, ly, { color: '#9ca3af', width: 2, dashed: true });
    k.text(390, ly, 'ρ·A without the clip (ignored)', { size: 15, color: k.MUTED });
    k.rect(612, ly - 9, 26, 18, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1, r: 3 });
    k.text(646, ly, 'band 1 ± ε', { size: 15, color: k.MUTED });
  },
};
