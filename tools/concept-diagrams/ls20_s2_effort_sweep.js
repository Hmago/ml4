// Ch 20 §2.2 — one model family, five effort levels. ARC-AGI-3 scores with the ARC Prize
// "Standard" harness, from arcprize.org/results/openai-gpt-6-2-sol and …/openai-gpt-6-2-astra
// (checked 3 December 2026). List prices: Sol USD 2 | 10, Astra USD 8 | 40 per million tokens.
//   Sol:   low 8.2  medium 22.1  high 31.1  xhigh 40.1  max 54.9
//   Astra: low 38.7 medium 44.0  high 58.0  xhigh 56.5  max 70.3
// Takeaways drawn on the figure: Sol at max (54.9) beats Astra at low and medium (38.7, 44.0);
// Astra's xhigh (56.5) is below its high (58.0).
const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];
const SOL = [8.2, 22.1, 31.1, 40.1, 54.9];
const ASTRA = [38.7, 44.0, 58.0, 56.5, 70.3];

module.exports = {
  name: 'ls20_s2_effort_sweep',
  title: 'One dial, two models: ARC-AGI-3 score at each reasoning effort',
  desc: 'ARC-AGI-3 scores in the Standard harness at five effort levels, checked 3 December 2026. GPT-6.2 Sol, at USD 2 in and 10 out: 8.2, 22.1, 31.1, 40.1 and 54.9% from low to max. GPT-6.2 Astra, at USD 8 and 40: 38.7, 44.0, 58.0, 56.5 and 70.3%. Sol at max beats Astra at low and medium, and Astra scores lower at xhigh than at high.',
  width: 840,
  height: 500,
  draw(k) {
    k.title('One dial, two models: ARC-AGI-3 score by reasoning effort', 'Standard harness · arcprize.org, checked 3 December 2026', { size: 22 });
    k.legend(32, 100, [{ tone: 'blue', label: 'GPT-6.2 Sol (USD 2 | 10)' }, { tone: 'violet', label: 'GPT-6.2 Astra (USD 8 | 40)' }], { size: 15 });

    const X = 84, Y = 130, W = 516, H = 300, MAX = 80;
    // axis + gridlines
    [0, 20, 40, 60, 80].forEach(v => {
      const yy = Y + H - (v / MAX) * H;
      k.line(X, yy, X + W, yy, { color: '#e5e7eb', width: 1 });
      k.text(X - 10, yy, `${v}%`, { size: 15, anchor: 'end', color: k.MUTED });
    });
    k.line(X, Y + H, X + W, Y + H, { color: '#9ca3af', width: 1.5 });

    const groupW = W / LEVELS.length, bw = 40;
    LEVELS.forEach((lv, i) => {
      const gx = X + i * groupW + groupW / 2;
      [[SOL[i], 'blue', -bw - 2], [ASTRA[i], 'violet', 2]].forEach(([v, tone, dx]) => {
        const h = (v / MAX) * H;
        k.rect(gx + dx, Y + H - h, bw, h, { fill: k.TONES[tone].stroke, opacity: 0.85, r: 4 });
        k.text(gx + dx + bw / 2, Y + H - h - 11, v.toFixed(1), { size: 15, anchor: 'middle', weight: 700, color: k.TONES[tone].text });
      });
      k.text(gx, Y + H + 20, lv, { size: 15, anchor: 'middle', weight: 600 });
    });
    k.text(X + W / 2, Y + H + 46, 'reasoning effort (reasoning.effort)', { size: 15, anchor: 'middle', color: k.MUTED });

    // notes
    k.note(624, 128, 192, 96, 'Sol at max (54.9)\nbeats Astra at low\nand medium, at ¼\nthe token price.', { tone: 'green', size: 15 });
    k.note(624, 236, 192, 96, 'Astra: xhigh (56.5)\nscores below high\n(58.0). More thinking\nis not always better.', { tone: 'red', size: 15 });
    k.note(624, 344, 192, 96, 'Effort alone moves\nSol from 8% to 55%:\nquote a score with\nits effort level.', { tone: 'yellow', size: 15 });
  },
};
