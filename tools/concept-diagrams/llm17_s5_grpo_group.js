// §5.6 GRPO's idea on one prompt: 8 sampled answers to 17 × 24, 3 correct.
// Reward 1/0 from a checker; group average 0.375 is the baseline; advantage =
// reward − average = +0.625 for right answers, −0.375 for wrong ones.
module.exports = {
  name: 'llm17_s5_grpo_group',
  title: 'GRPO scores each answer against its own group',
  desc: 'The prompt "17 × 24 = ?" is answered 8 times: 408, 398, 418, 408, 388, 368, 428, 408. A checker marks the three answers 408 correct, reward 1, and the other five wrong, reward 0. The group average reward is 3 ÷ 8 = 0.375 and acts as the baseline, so no critic network is needed. Each answer\'s advantage is its reward minus the average: plus 0.625 for each correct answer, pushed up, and minus 0.375 for each wrong one, pushed down. The advantages sum to zero. If all 8 answers were right, or all wrong, every advantage would be 0 and the prompt would teach nothing.',
  width: 820,
  height: 590,
  draw(k) {
    k.title('GRPO: grade each answer against its own group',
      'One prompt, 8 sampled answers, a checker. The group average is the baseline.', { size: 22 });
    k.chip(30, 92, 'prompt:  17 × 24 = ?', { tone: 'blue', size: 17, h: 38 });
    const ans = ['408', '398', '418', '408', '388', '368', '428', '408'];
    const r = [1, 0, 0, 1, 0, 0, 0, 1];
    const X0 = 140, CW = 82;
    const cx = i => X0 + i * CW + CW / 2;
    k.text(30, 168, 'answer', { size: 16, weight: 700, color: k.MUTED });
    k.text(30, 214, 'checker', { size: 16, weight: 700, color: k.MUTED });
    k.text(30, 254, 'reward', { size: 16, weight: 700, color: k.MUTED });
    k.text(30, 370, 'advantage', { size: 16, weight: 700, color: k.MUTED });
    k.text(30, 392, '= reward − 0.375', { size: 15, color: k.MUTED });
    const ZERO = 380, SCALE = 120;
    k.line(X0, ZERO, X0 + 8 * CW, ZERO, { color: '#9ca3af', width: 1.5 });
    ans.forEach((a, i) => {
      const ok = r[i] === 1;
      k.chip(cx(i), 150, a, { tone: ok ? 'green' : 'gray', size: 17, anchor: 'middle', h: 36, w: 66, r: 8 });
      k.text(cx(i), 214, ok ? '✓' : '✗', { size: 22, weight: 800, anchor: 'middle', color: ok ? k.TONES.green.stroke : k.TONES.red.stroke });
      k.text(cx(i), 254, String(r[i]), { size: 18, weight: 700, anchor: 'middle' });
      const adv = r[i] - 0.375;
      const h = Math.abs(adv) * SCALE;
      const tone = ok ? k.TONES.green : k.TONES.red;
      k.rect(cx(i) - 22, ok ? ZERO - h : ZERO, 44, h, { fill: tone.stroke, opacity: 0.85, r: 4 });
      k.text(cx(i), ok ? ZERO - h - 14 : ZERO + h + 16, (adv > 0 ? '+' : '−') + Math.abs(adv).toFixed(3),
        { size: 15, weight: 700, anchor: 'middle', color: tone.text });
    });
    k.note(30, 472, 370, 92, 'Group average = 3 ÷ 8 = 0.375.\nRight answers are pushed up,\nwrong ones down; the pushes sum to 0.', { tone: 'yellow', size: 16 });
    k.note(420, 472, 370, 92, 'If all 8 were right, or all 8 wrong,\nevery advantage would be 0:\nthat prompt teaches nothing.', { tone: 'red', size: 16 });
  },
};
