// §9.4 GRPO group-relative advantages for one prompt ("What is 12 × 15?"):
// 8 sampled answers, 3 correct → rewards [1,0,0,1,0,0,0,1], mean 0.375,
// std √(0.375·0.625) = 0.484 → A = +1.29 (correct), −0.77 (wrong); sum 0.
module.exports = {
  name: 'llm17_s9_grpo_group',
  title: 'GRPO: each answer is scored against its own group',
  desc: 'One prompt, "What is 12 × 15?", and a group of 8 sampled answers: 180, 170, 190, 180, 168, 150, 175 and 180. Three are correct (reward 1) and five are wrong (reward 0). The group mean reward is 0.375 and the standard deviation is 0.484. Each answer\'s advantage is its reward minus the mean, divided by the standard deviation: +1.29 for every correct answer (green bars up) and −0.77 for every wrong answer (red bars down); the advantages sum to zero. Every token of an answer shares its advantage. A note compares other groups: with 1 of 8 correct the advantages are +2.65 and −0.38; with 8 of 8 or 0 of 8 correct every advantage is 0, so the prompt teaches nothing.',
  width: 840,
  height: 520,
  draw(k) {
    k.title('GRPO: each answer is scored against its own group',
      'Prompt: “What is 12 × 15?” · 8 sampled answers · reward 1 if correct, else 0.', { size: 22 });

    const answers = ['180', '170', '190', '180', '168', '150', '175', '180'];
    const ok = answers.map(a => a === '180');
    const X0 = 140, STEP = 78, CW = 64;
    const cx = i => X0 + i * STEP + CW / 2;

    k.text(32, 120, 'answer', { size: 16, weight: 700 });
    k.text(32, 166, 'reward r', { size: 16, weight: 700 });
    answers.forEach((a, i) => {
      k.box(X0 + i * STEP, 100, CW, 40, { tone: ok[i] ? 'green' : 'red', label: a + (ok[i] ? ' ✓' : ' ✗'), size: 17 });
      k.text(cx(i), 166, ok[i] ? '1' : '0', { size: 19, weight: 750, anchor: 'middle', color: ok[i] ? k.TONES.green.text : k.TONES.red.text });
    });

    k.box(X0, 190, 7 * STEP + CW, 44, { tone: 'yellow', size: 17, weight: 650,
      label: 'group mean = 3 ÷ 8 = 0.375   ·   std = √(0.375 × 0.625) = 0.484' });

    // Advantage bars around a zero line.
    const ZY = 340, SC = 60;
    k.text(32, ZY - 16, 'advantage A', { size: 16, weight: 700 });
    k.text(32, ZY + 22, '(r − mean) ÷ std', { size: 15, color: k.MUTED });
    k.line(X0 - 4, ZY, X0 + 7 * STEP + CW + 4, ZY, { color: '#6b7280', width: 1.8 });
    answers.forEach((a, i) => {
      const v = ok[i] ? 1.291 : -0.775;
      const h = Math.abs(v) * SC;
      const t = ok[i] ? k.TONES.green : k.TONES.red;
      k.rect(X0 + i * STEP + 12, v > 0 ? ZY - h : ZY, CW - 24, h, { fill: t.stroke, opacity: 0.85, r: 4 });
      k.text(cx(i), v > 0 ? ZY - h - 14 : ZY + h + 14, v > 0 ? '+1.29' : '−0.77', { size: 16, weight: 700, anchor: 'middle', color: t.text });
    });
    k.text(X0 + 7 * STEP + CW + 10, ZY, 'sum = 0', { size: 15, weight: 700, color: k.MUTED });

    k.note(32, 432, 776, 72,
      '1 of 8 correct → +2.65 for the lone success, −0.38 for the rest: rare wins teach the most.\n8 of 8 or 0 of 8 correct → every A = 0: the prompt gives no gradient, so filter by difficulty.',
      { tone: 'gray', size: 15 });
  },
};
