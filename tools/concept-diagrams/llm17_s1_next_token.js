// Next-token prediction for the §1 running example: the prompt "The capital of
// France is" goes in, the model gives every vocabulary token a probability,
// " Paris" (0.92) is picked, appended, and the loop repeats.
module.exports = {
  name: 'llm17_s1_next_token',
  title: 'Next-token prediction: score every token, pick one, repeat',
  desc: 'The prompt "The capital of France is" goes into the LLM in one forward pass. The LLM gives a probability to every token in its vocabulary (50,257 tokens in GPT-2): " Paris" 0.92, " Lyon" 0.03, " a" 0.02, " the" 0.01, and all other tokens together 0.02; the probabilities add up to 1. The top token " Paris" is picked and appended, giving "The capital of France is Paris", and the loop repeats to predict the token after that.',
  width: 820,
  height: 468,
  draw(k) {
    k.title('Next-token prediction: score every token, pick one, repeat',
      'One step for the prompt “The capital of France is”.', { size: 22 });

    const prompt = k.box(30, 128, 196, 84, { tone: 'blue', label: 'The capital of\nFrance is', size: 18 });
    k.text(prompt.cx, prompt.y - 16, 'prompt', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
    k.arrow(prompt.right + 4, prompt.cy, 270, prompt.cy, { width: 2.4 });
    const llm = k.box(274, 135, 112, 70, { tone: 'gray', label: 'LLM', sub: 'one pass', size: 20, subSize: 15 });
    k.arrow(llm.right + 4, llm.cy, 424, llm.cy, { width: 2.4 });

    k.group(428, 96, 364, 246, { tone: 'green', label: 'a probability for every token' });
    k.hbars(436, 118, 356, [
      { label: '“ Paris”', value: 0.92, tone: 'green', bold: true },
      { label: '“ Lyon”', value: 0.03, tone: 'green' },
      { label: '“ a”', value: 0.02, tone: 'green' },
      { label: '“ the”', value: 0.01, tone: 'green' },
      { label: 'all others', value: 0.02, tone: 'gray', dim: true },
    ], { max: 1, labelWidth: 104, barHeight: 28, gap: 10, labelSize: 16, valueSize: 16, format: v => v.toFixed(2) });
    k.text(610, 322, 'sum = 1.00  ·  GPT-2 scores all 50,257 tokens', { size: 15, anchor: 'middle', color: k.MUTED });

    const out = k.box(436, 392, 340, 50, { tone: 'green', label: 'The capital of France is Paris', size: 18 });
    k.arrow(606, 346, 606, out.y - 4, { width: 2.4, color: '#16a34a', label: 'pick “ Paris”', labelSize: 16 });
    k.arrow(out.x - 4, out.cy, prompt.cx, prompt.bottom + 6, { width: 2.4, bend: -70, color: '#2563eb', label: 'append, then predict again', labelSize: 16, labelDx: -10, labelDy: 16 });
    k.text(30, 450, 'Stops at an end-of-text token\nor a length limit.', { size: 15, color: k.MUTED, italic: true, baseline: 'bottom' });
  },
};
