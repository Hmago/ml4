// Why long agent tasks fail: if each step succeeds with probability p, an n-step task with no
// recovery succeeds with probability pⁿ. Grouped bars for p = 0.95 and p = 0.99 at 5…100 steps.
// 0.95: 77, 60, 36, 8, 0.6 %   0.99: 95, 90, 82, 61, 37 %
const STEPS = [5, 10, 20, 50, 100];
const P = [{ p: 0.95, tone: 'red', label: '95% per step' }, { p: 0.99, tone: 'green', label: '99% per step' }];
const pct = v => {
  const x = v * 100;
  return (x < 1 ? x.toFixed(1) : String(Math.round(x))) + '%';
};

module.exports = {
  name: 'llm17_s10_agent_reliability',
  title: 'Long tasks fail even when each step is reliable',
  desc: 'Grouped bar chart of the chance of finishing an n-step task when every step must succeed and nothing is retried: chance = p to the power n. With 95% success per step: 5 steps 77%, 10 steps 60%, 20 steps 36%, 50 steps 8%, 100 steps 0.6%. With 99% per step: 5 steps 95%, 10 steps 90%, 20 steps 82%, 50 steps 61%, 100 steps 37%. The 20-step pair (36% versus 82%) and the 100-step bar at 99% (37%) are highlighted: a coding agent doing 20 steps at 95% each finishes only about one time in three.',
  width: 820,
  height: 500,
  draw(k) {
    k.title('Long tasks fail even when each step is reliable',
      'Chance of finishing an n-step task = pⁿ (every step must succeed; no retries).', { size: 22 });
    k.legend(32, 102, P.map(d => ({ tone: d.tone, label: d.label })), { size: 16 });

    const X = 96, Y = 140, W = 690, H = 250;
    // axis + gridlines at 0, 25, 50, 75, 100 %
    [0, 25, 50, 75, 100].forEach(g => {
      const yy = Y + H - (g / 100) * H;
      k.line(X, yy, X + W, yy, { color: g === 0 ? '#9ca3af' : '#e5e7eb', width: g === 0 ? 1.8 : 1.2 });
      k.text(X - 10, yy, g + '%', { size: 15, anchor: 'end', color: k.MUTED });
    });

    const groupW = W / STEPS.length, barW = 46, inner = 8;
    STEPS.forEach((n, i) => {
      const gx = X + i * groupW + groupW / 2;
      const highlight = n === 20;
      if (highlight) k.rect(gx - barW - inner / 2 - 12, Y - 18, 2 * barW + inner + 24, H + 18 + 38, { fill: '#fef9c3', stroke: '#ca8a04', sw: 1.5, r: 10, opacity: 0.9 });
      P.forEach((d, j) => {
        const v = Math.pow(d.p, n);
        const t = k.TONES[d.tone];
        const bx = gx - barW - inner / 2 + j * (barW + inner);
        const bh = Math.max(v * H, 2);
        k.rect(bx, Y + H - bh, barW, bh, { fill: t.stroke, opacity: 0.85, r: 4 });
        const strong = highlight || (n === 100 && d.p === 0.99);
        k.text(bx + barW / 2, Y + H - bh - 13, pct(v), { size: strong ? 16 : 15, weight: strong ? 800 : 650, anchor: 'middle', color: t.text });
      });
      k.text(gx, Y + H + 24, n + ' steps', { size: 16, anchor: 'middle', weight: highlight ? 750 : 500 });
    });

    k.note(32, 438, 756, 54,
      'Our coding agent: 20 steps at 95% each finishes 36% of the time; at 99% each, 82%.\nEven 99% per step gives only 37% over 100 steps — long tasks need checkpoints that catch errors.',
      { tone: 'gray', size: 15 });
  },
};
