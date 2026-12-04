// Why long multi-step tasks fail (§1.3): if each step is right 95% of the time,
// the chance that every step is right is 0.95^n.
module.exports = {
  name: 'llm17_s1_compounding',
  title: 'Small errors compound over many steps',
  desc: 'Bar chart of the chance that a task succeeds when each step is right 95% of the time, so the whole task succeeds with probability 0.95 to the power n: 1 step 95%, 5 steps 77%, 10 steps 60%, 20 steps 36%, 50 steps 8%.',
  width: 820,
  height: 400,
  draw(k) {
    k.title('Small errors compound over many steps',
      'Each step is right 95% of the time; the whole task needs every step right: 0.95ⁿ.', { size: 22 });
    const steps = [1, 5, 10, 20, 50];
    k.bars(110, 120, 600, 200, steps.map(n => ({
      label: `${n} step${n > 1 ? 's' : ''}`,
      value: Math.round(Math.pow(0.95, n) * 100),
      tone: n === 20 ? 'red' : 'green',
      bold: n === 20,
    })), { max: 100, gap: 40, valueSize: 17, labelSize: 16, format: v => v + '%' });
    k.text(30, 220, 'task\nsucceeds', { size: 15, color: k.MUTED, weight: 600 });
    k.text(410, 380, '20 steps at 95% each: 0.95²⁰ ≈ 0.36, about one try in three.', { size: 16, anchor: 'middle', weight: 600, color: k.TONES.red.text });
  },
};
