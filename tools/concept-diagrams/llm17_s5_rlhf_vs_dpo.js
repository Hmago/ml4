// §5.5 RLHF vs DPO, both starting from the SFT model (fixes the misleading
// "3 stages vs 1" picture): after collecting preference pairs on the SFT
// model's answers, RLHF trains a reward model then runs PPO with a KL leash;
// DPO does one offline training run on the pairs against a frozen SFT copy.
module.exports = {
  name: 'llm17_s5_rlhf_vs_dpo',
  title: 'RLHF and DPO both start from the SFT model',
  desc: 'Top: both methods start from the SFT model. People compare pairs of its answers and pick the better one, A over B. Left column, RLHF: step 1 trains a reward model on the pairs, so it learns to score answers the way people did; step 2 runs PPO against the reward model, a loop of writing answers, scoring them and updating, with a KL leash that keeps the model close to a frozen SFT copy. Cost: two more training runs, up to 4 models in memory, online. Right column, DPO: one training run on the same pairs that raises the chosen answer and lowers the rejected one, measured against a frozen SFT copy, so the leash is built in. Cost: one training run, 2 models, offline. Both end in an aligned assistant. Footer: DPO is used by Llama 3, Tulu 3 and Zephyr; well-tuned PPO can still win because it learns from its own new answers.',
  width: 820,
  height: 668,
  draw(k) {
    k.title('RLHF vs DPO: same start, same data, different machinery',
      'Both begin after SFT and learn from the same preference pairs.', { size: 22 });
    const start = k.box(250, 92, 320, 46, { tone: 'violet', label: 'Start: the SFT model (both methods)', size: 17 });
    k.arrow(start.cx, start.bottom + 2, start.cx, 162, { color: '#4b5563' });
    const pairs = k.box(190, 164, 440, 60, { tone: 'yellow', label: 'Collect preference pairs on its answers',
      sub: 'people pick the better of two answers: A ≻ B', size: 17, subSize: 15, subColor: k.TONES.yellow.text });

    k.group(24, 266, 376, 250, { tone: 'orange', label: 'RLHF', labelSize: 16 });
    k.group(420, 266, 376, 250, { tone: 'blue', label: 'DPO', labelSize: 16 });
    k.arrow(pairs.x + 110, pairs.bottom + 2, 212, 262, { color: '#4b5563' });
    k.arrow(pairs.right - 110, pairs.bottom + 2, 608, 262, { color: '#4b5563' });

    const rm = k.box(46, 290, 332, 58, { tone: 'gray', label: '① Train a reward model',
      sub: 'it learns to score answers like people do', size: 17, subSize: 15 });
    k.arrow(rm.cx, rm.bottom + 2, rm.cx, 370, { color: '#4b5563' });
    k.box(46, 372, 332, 58, { tone: 'orange', label: '② PPO against the reward model',
      sub: 'write answers → score → update, repeat', size: 17, subSize: 15, subColor: k.TONES.orange.text });
    k.chip(212, 442, 'KL leash: stay close to the SFT copy', { tone: 'red', size: 15, anchor: 'middle', h: 32 });
    k.text(212, 496, '2 more training runs · up to 4 models · online', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.orange.text });

    k.box(442, 290, 332, 166, { tone: 'blue', label: 'One DPO training run',
      sub: 'raise the chosen answer,\nlower the rejected one,\nmeasured against a frozen\nSFT copy (leash built in)', size: 17, subSize: 16, subColor: k.TONES.blue.text });
    k.text(608, 496, '1 training run · 2 models · offline', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.blue.text });

    const end = k.box(250, 552, 320, 46, { tone: 'green', label: 'Aligned assistant', size: 18 });
    k.arrow(212, 518, end.x + 40, end.y - 2, { color: '#4b5563' });
    k.arrow(608, 518, end.right - 40, end.y - 2, { color: '#4b5563' });
    k.text(30, 624, 'DPO is used by Llama 3, Tulu 3 and Zephyr. Well-tuned PPO can still win:', { size: 15, color: k.MUTED });
    k.text(30, 646, 'it keeps learning from its own new answers.', { size: 15, color: k.MUTED });
  },
};
