// §5.1 The training pipeline at a glance: pre-train → SFT → preference tuning →
// RL for reasoning, with what each stage adds, the data it needs, the model it
// produces, and DeepSeek's reported GPU-hours to show where the compute goes.
module.exports = {
  name: 'llm17_s5_pipeline',
  title: 'Four training stages turn raw text into a reasoning assistant',
  desc: 'Four boxes in a row, each starting from the model the previous one produced. 1, pre-training: predict the next token; adds language and world knowledge; data: about 15 trillion tokens of raw text; produces a base model. 2, SFT: imitate ideal replies; adds answering questions in chat format; data: 1 thousand to 1 million written example chats; produces an instruct model. 3, preference tuning: RLHF or DPO; adds which answer people prefer; data: about 100 thousand ranked answer pairs; produces an aligned assistant. 4, reasoning RL: RLVR, for example with GRPO; adds correct multi-step answers; data: prompts plus an automatic checker; produces a reasoning model. Below, a bar chart of reported compute in H800 GPU-hours: DeepSeek-V3 pre-training 2,664 thousand, DeepSeek-V3 SFT plus RL 5 thousand, DeepSeek-R1 reasoning training about 147 thousand. Pre-training is most of the bill.',
  width: 820,
  height: 600,
  draw(k) {
    k.title('Four training stages, one model',
      'Each stage starts from the model the stage before it produced.', { size: 22 });
    const stages = [
      { tone: 'blue', head: '1 · Pre-training', how: 'predict the next token', adds: 'language and\nworld knowledge', data: '≈15T tokens of\nraw text', out: 'base model' },
      { tone: 'violet', head: '2 · SFT', how: 'imitate ideal replies', adds: 'answers questions\nin chat format', data: '1K–1M written\nexample chats', out: 'instruct model' },
      { tone: 'orange', head: '3 · Preferences', how: 'RLHF or DPO', adds: 'which answer\npeople prefer', data: '≈100K ranked\nanswer pairs', out: 'aligned assistant' },
      { tone: 'green', head: '4 · Reasoning RL', how: 'RLVR, e.g. GRPO', adds: 'correct multi-step\nanswers', data: 'prompts + an\nautomatic checker', out: 'reasoning model' },
    ];
    const X0 = 30, W = 172, GAP = 24, Y = 96, H = 232;
    stages.forEach((s, i) => {
      const t = k.TONES[s.tone];
      const x = X0 + i * (W + GAP);
      k.rect(x, Y, W, H, { fill: '#ffffff', stroke: t.stroke, sw: 2, r: 12 });
      k.rect(x, Y, W, 42, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + W / 2, Y + 21, s.head, { size: 17, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + W / 2, Y + 62, s.how, { size: 15, italic: true, anchor: 'middle', color: t.text });
      k.text(x + 14, Y + 92, 'ADDS', { size: 15, weight: 700, color: k.MUTED });
      k.text(x + 14, Y + 106, s.adds, { size: 16, baseline: 'top', weight: 600 });
      k.text(x + 14, Y + 164, 'DATA', { size: 15, weight: 700, color: k.MUTED });
      k.text(x + 14, Y + 178, s.data, { size: 16, baseline: 'top' });
      if (i < stages.length - 1) k.arrow(x + W + 2, Y + 21, x + W + GAP - 2, Y + 21, { color: '#4b5563', width: 2.4 });
      k.arrow(x + W / 2, Y + H + 2, x + W / 2, Y + H + 24, { color: t.stroke, width: 2.2 });
      k.chip(x + W / 2, Y + H + 26, s.out, { tone: s.tone, size: 16, anchor: 'middle', h: 34 });
    });

    k.text(30, 428, 'Where the compute goes — DeepSeek, reported H800 GPU-hours', { size: 17, weight: 700 });
    k.hbars(30, 450, 760, [
      { label: 'V3 pre-training', value: 2664, tone: 'blue' },
      { label: 'V3 SFT + RL', value: 5, tone: 'violet' },
      { label: 'R1 reasoning training', value: 147, tone: 'green' },
    ], { labelWidth: 200, barHeight: 28, gap: 12, labelSize: 16, valueSize: 16,
      format: v => (v === 147 ? '≈147K' : v.toLocaleString('en-US') + 'K') });
    k.text(30, 578, 'Pre-training dominates. V3’s own SFT + RL used about 0.2% of V3’s GPU-hours.', { size: 16, color: k.MUTED });
  },
};
