// Q29 — reward hacking as Goodhart's law, on the old chapter's toy model: answer length
// moves to mu; the reward model scores mu (proxy), people score mu − mu²/2 (gold, best at 1).
module.exports = {
  name: 'llm17_q29_reward_hacking',
  title: 'Reward hacking: the score keeps rising, real quality does not',
  desc: 'A line chart. The horizontal axis is how hard training pushes against the reward, which also moves the model further from where it started (KL rises). The orange line, the reward model\'s score, keeps rising in a straight line. The green curve, real quality as judged by people, rises at first, peaks, then falls below where it started. The peak is marked "stop here". The area past the peak is shaded red and labelled "hacking: padding, flattery, gaming tests". Toy model: the reward model likes longer answers; people like some length, but not padding.',
  width: 840,
  height: 450,
  draw(k) {
    k.title('Reward hacking: the score keeps rising, real quality does not',
      'Toy model: the reward model likes longer answers; people like some length, not padding.', { size: 22 });

    const L = 96, R = 790, T = 104, B = 352;
    const xmax = 3, ymin = -1.6, ymax = 3.1;
    const X = m => L + (m / xmax) * (R - L);
    const Y = v => B - ((v - ymin) / (ymax - ymin)) * (B - T);

    // hacking zone
    k.rect(X(1.45), T, R - X(1.45), B - T, { fill: k.TONES.red.fill, r: 0, opacity: 0.7 });
    k.text(X(2.2), Y(1.15), 'hacking: padding, flattery, gaming tests', { size: 15, weight: 700, color: k.TONES.red.text, anchor: 'middle' });

    // axes
    k.line(L, Y(0), R, Y(0), { color: '#9ca3af', width: 1.5 });
    k.arrow(L, B, L, T - 6, { color: '#6b7280', width: 1.8 });
    k.text(L - 12, (T + B) / 2, 'score', { size: 15, color: k.MUTED, anchor: 'end' });
    k.arrow(L, B, R + 6, B, { color: '#6b7280', width: 1.8 });
    k.text((L + R) / 2, B + 24, 'more training against the reward  →  further from the start (KL ↑)', { size: 15, color: k.MUTED, anchor: 'middle' });

    const pts = f => Array.from({ length: 61 }, (_, i) => { const m = (i / 60) * xmax; return `${X(m).toFixed(1)},${Y(f(m)).toFixed(1)}`; }).join(' ');
    k.raw(`<polyline points="${pts(m => m)}" fill="none" stroke="${k.TONES.orange.stroke}" stroke-width="4" stroke-linecap="round"/>`);
    k.raw(`<polyline points="${pts(m => m - (m * m) / 2)}" fill="none" stroke="${k.TONES.green.stroke}" stroke-width="4" stroke-linecap="round"/>`);

    k.text(X(2.25), Y(2.25) - 30, 'reward model’s score', { size: 16, weight: 700, color: k.TONES.orange.text, anchor: 'end' });
    k.text(X(2.15), Y(2.15 - 2.15 * 2.15 / 2) + 26, 'real quality (people)', { size: 16, weight: 700, color: k.TONES.green.text, anchor: 'middle' });

    k.circle(X(1), Y(0.5), 7, { fill: k.TONES.green.stroke, stroke: '#ffffff', sw: 2 });
    k.text(X(1), Y(0.5) + 24, 'stop here', { size: 16, weight: 750, color: k.TONES.green.text, anchor: 'middle' });

    k.note(32, 392, 776, 46, 'A rising reward is not proof of progress. Check real quality on a separate test.', { tone: 'yellow', size: 16 });
  },
};
