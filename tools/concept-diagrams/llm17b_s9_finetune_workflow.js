// Ch 17b §9.1 — the fine-tuning workflow: data → train a LoRA adapter (SFT,
// then DPO) → evaluate against the base model on the same golden set → merge
// or serve the adapter; a regression sends you back to fix the data.
// Numbers match the IT-help example in §9.1 and §9.3.
module.exports = {
  name: 'llm17b_s9_finetune_workflow',
  title: 'Fine-tuning workflow: ship only if it beats the base model',
  desc: 'Four steps left to right. 1, Data: SFT needs prompt plus ideal-answer pairs, DPO needs a better and a worse answer for each prompt; hold out a split. 2, Train: a LoRA adapter on a frozen base model, SFT first and then DPO if you have preference pairs. 3, Evaluate: the tuned model and the base model on the same golden set, plus general skills and safety, including saying "I don\'t know". 4, Ship: merge the adapter into the weights for no extra latency, or serve it separately so many tasks share one base model. A red dashed arrow loops from Evaluate back to Data: regressed? fix the data and retrain. Under Ship: only if it wins with no regressions. Note at the bottom, the IT-help example: 1,500 good past answers, LoRA on a small model, a 150-case golden set; the house format rose from 84% to 98% but saying "I don\'t know" fell from 95% to 80%, so 150 abstain examples are added and the adapter is retrained.',
  width: 860,
  height: 440,
  draw(k) {
    k.title('Fine-tuning: ship only if it beats the base model',
      'Train a small adapter, then test it on the same golden set as the model you already have.', { size: 22 });

    const Y = 104, H = 172, W = 176, G = 40, X0 = 18;
    const steps = [
      { tone: 'blue', label: '1 · Data', sub: 'SFT: prompt +\nideal answer\nDPO: better vs\nworse answer\nhold out a split' },
      { tone: 'orange', label: '2 · Train', sub: 'LoRA adapter,\nbase frozen\nSFT first; DPO\nif you have\npreference pairs' },
      { tone: 'yellow', label: '3 · Evaluate', sub: 'same golden set\nas the base model\n+ general skills\n+ safety and\n“I don’t know”' },
      { tone: 'green', label: '4 · Ship', sub: 'merge: no extra\nlatency, or\nserve the adapter:\nmany tasks on\none base model' },
    ];
    const boxes = steps.map((s, i) => k.box(X0 + i * (W + G), Y, W, H, {
      tone: s.tone, label: s.label, sub: s.sub, size: 18, subSize: 15, subColor: k.TONES[s.tone].text,
    }));
    for (let i = 0; i < 3; i++) {
      k.arrow(boxes[i].right + 3, Y + H / 2, boxes[i + 1].x - 3, Y + H / 2,
        { color: i === 2 ? k.TONES.green.stroke : '#4b5563', width: 2.6 });
    }

    // Regression loop: Evaluate → back to Data.
    k.arrow(boxes[2].cx, boxes[2].bottom + 4, boxes[0].cx, boxes[0].bottom + 4,
      { color: k.TONES.red.stroke, dashed: true, bend: 72, label: 'regressed? fix the data, retrain', labelSize: 15 });
    k.text(boxes[3].cx, boxes[3].bottom + 24, 'only if it wins with', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.green.text });
    k.text(boxes[3].cx, boxes[3].bottom + 44, 'no regressions', { size: 15, weight: 650, anchor: 'middle', color: k.TONES.green.text });

    k.note(18, 352, 824, 66,
      'IT-help: 1,500 good past answers → LoRA on a small model → 150-case golden set.\nFormat 84% → 98%, but “I don’t know” 95% → 80%: add 150 abstain examples, retrain.',
      { tone: 'gray', size: 15 });
  },
};
