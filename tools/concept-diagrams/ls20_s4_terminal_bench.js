// Ch 20 §4.1 — Terminal-Bench 4.1 leaderboard (tbench.ai, checked 3 December 2026).
// Each row: model (effort) · agent harness, resolution rate ± 95% interval, and the total
// inference cost of that leaderboard run (USD thousands), as listed on tbench.ai.
//   Copilot Fusion (max) · GitHub Copilot   71.2 ± 2.9   2.0k
//   Claude Opus 5.5 (max) · Claude Code     65.8 ± 3.1   4.7k
//   Claude Fable 5.2 (max) · Claude Code    65.8 ± 2.8  16.5k
//   Gemini 4 Carbon (high) · Antigravity CLI 64.5 ± 3.2  1.4k
//   Claude Sonnet 5.5 (max) · Claude Code   63.9 ± 3.0   7.3k
//   GPT-6.2 Astra (max) · Codex             62.1 ± 2.3   1.4k
//   GPT-6.2 Sol (max) · Codex               61.5 ± 2.8   0.3k
//   Kimi K3.1 Pro (max, open weights) · Claude Code 59.7 ± 4.2 1.1k
//   Grok 4.7 (xhigh) · Grok Build           38.8 ± 3.6   3.7k
// Fable 5.2 vs Opus 5.5: same score, 16.5 / 4.7 = 3.5× the cost.
const ROWS = [
  { m: 'Copilot Fusion', h: 'GitHub Copilot', v: 71.2, ci: 2.9, cost: '2.0k', tone: 'orange', tag: 'router' },
  { m: 'Claude Opus 5.5', h: 'Claude Code', v: 65.8, ci: 3.1, cost: '4.7k', tone: 'blue' },
  { m: 'Claude Fable 5.2', h: 'Claude Code', v: 65.8, ci: 2.8, cost: '16.5k', tone: 'blue' },
  { m: 'Gemini 4 Carbon', h: 'Antigravity CLI', v: 64.5, ci: 3.2, cost: '1.4k', tone: 'blue' },
  { m: 'Claude Sonnet 5.5', h: 'Claude Code', v: 63.9, ci: 3.0, cost: '7.3k', tone: 'blue' },
  { m: 'GPT-6.2 Astra', h: 'Codex', v: 62.1, ci: 2.3, cost: '1.4k', tone: 'blue' },
  { m: 'GPT-6.2 Sol', h: 'Codex', v: 61.5, ci: 2.8, cost: '0.3k', tone: 'blue' },
  { m: 'Kimi K3.1 Pro', h: 'Claude Code', v: 59.7, ci: 4.2, cost: '1.1k', tone: 'green', tag: 'open' },
  { m: 'Grok 4.7', h: 'Grok Build', v: 38.8, ci: 3.6, cost: '3.7k', tone: 'gray' },
];

module.exports = {
  name: 'ls20_s4_terminal_bench',
  title: 'Terminal-Bench 4.1: the score belongs to model plus harness',
  desc: 'Terminal-Bench 4.1 on 3 December 2026, with 95% intervals and run costs. Copilot Fusion, a router, scores 71.2%. Then Claude Opus 5.5 and Fable 5.2 at 65.8% (runs costing USD 4.7k and 16.5k), Gemini 4 Carbon 64.5%, Claude Sonnet 5.5 63.9%, GPT-6.2 Astra 62.1%, GPT-6.2 Sol 61.5%, open-weight Kimi K3.1 Pro 59.7% and Grok 4.7 38.8%. Ranks two to seven are a statistical tie.',
  width: 840,
  height: 676,
  draw(k) {
    k.title('Terminal-Bench 4.1: model + harness, at each entry\'s top effort', 'tbench.ai, checked 3 December 2026 · whisker = 95% interval · cost = the whole run', { size: 21, subSize: 15 });

    const LX = 290, BX = 300, BW = 350, MAX = 80, Y0 = 108, RH = 48;
    k.text(LX, Y0 - 14, 'model · harness', { size: 15, anchor: 'end', color: k.MUTED, weight: 600 });
    k.text(BX + BW + 100, Y0 - 14, 'run cost', { size: 15, anchor: 'end', color: k.MUTED, weight: 600 });
    // grid
    [0, 20, 40, 60, 80].forEach(v => {
      const xx = BX + (v / MAX) * BW;
      k.line(xx, Y0 - 2, xx, Y0 + ROWS.length * RH - 6, { color: '#eef0f3', width: 1 });
      k.text(xx, Y0 + ROWS.length * RH + 8, `${v}%`, { size: 15, anchor: 'middle', color: k.MUTED });
    });
    ROWS.forEach((r, i) => {
      const y = Y0 + i * RH;
      const t = k.TONES[r.tone];
      k.text(LX, y + 10, r.m + (r.tag ? `  (${r.tag})` : ''), { size: 15, anchor: 'end', weight: 650, color: t.text });
      k.text(LX, y + 30, r.h, { size: 15, anchor: 'end', color: k.MUTED });
      const w = (r.v / MAX) * BW;
      k.rect(BX, y + 5, w, 28, { fill: t.stroke, opacity: 0.85, r: 4 });
      const lo = BX + ((r.v - r.ci) / MAX) * BW, hi = BX + ((r.v + r.ci) / MAX) * BW;
      k.line(lo, y + 19, hi, y + 19, { color: '#111827', width: 1.6 });
      k.line(lo, y + 13, lo, y + 25, { color: '#111827', width: 1.6 });
      k.line(hi, y + 13, hi, y + 25, { color: '#111827', width: 1.6 });
      k.text(hi + 8, y + 19, `${r.v.toFixed(1)}%`, { size: 15, weight: 700, color: t.text });
      k.text(BX + BW + 100, y + 19, `USD ${r.cost}`, { size: 15, anchor: 'end', weight: 600 });
    });
    // bracket for the tie (rows 2–7)
    const ty1 = Y0 + 1 * RH + 5, ty2 = Y0 + 6 * RH + 33, tx = BX + BW + 112;
    k.line(tx, ty1, tx, ty2, { color: k.TONES.yellow.stroke, width: 2 });
    k.line(tx - 6, ty1, tx, ty1, { color: k.TONES.yellow.stroke, width: 2 });
    k.line(tx - 6, ty2, tx, ty2, { color: k.TONES.yellow.stroke, width: 2 });
    k.text(tx + 8, (ty1 + ty2) / 2, 'tie:\nintervals\noverlap', { size: 15, color: k.TONES.yellow.text, weight: 600 });

    k.note(24, 564, 792, 96,
      'A router over several models tops the board, though its interval just touches the next one.\nThe best single models are statistically tied. Same score, 3.5× the cost: Fable 5.2 vs Opus 5.5.\nBest open weights, Kimi K3.1 Pro, sits about 6 points behind the best single model.',
      { tone: 'yellow', size: 15 });
  },
};
