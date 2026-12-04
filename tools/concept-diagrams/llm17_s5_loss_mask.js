// §5.4 SFT loss masking on one ChatML example: the user turn and the
// assistant header are read but not scored (mask 0); only the reply and its
// end token are scored (mask 1): losses 0.105, 1.386, 0.223, 0.693 → 0.602.
module.exports = {
  name: 'llm17_s5_loss_mask',
  title: 'SFT scores only the assistant reply',
  desc: 'One chat example in the ChatML template. User turn: the tokens <|im_start|>user, "How do I cook pasta?" and <|im_end|> all have mask 0, so they add no loss. Assistant turn: the header <|im_start|>assistant has mask 0; the reply tokens Boil, salted, water and the end token <|im_end|> have mask 1. The model gave them probabilities 0.90, 0.25, 0.80 and 0.50, so their losses are 0.105, 1.386, 0.223 and 0.693. The SFT loss is their average, 0.602. Scoring three user tokens too, with probabilities 0.50, 0.40 and 0.30, would change it to 0.746 and grade the model on guessing the question.',
  width: 820,
  height: 580,
  draw(k) {
    k.title('SFT scores only the assistant’s reply',
      'Everything else is read as context but gets mask 0: no loss, no gradient.', { size: 22 });
    const row = (y, items) => {
      let x = 132;
      return items.map(it => {
        const w = it.mono ? it.label.length * 15 * 0.62 + 26 : undefined;
        const g = k.chip(x, y, it.label, { tone: it.on ? 'green' : 'gray', size: it.mono ? 15 : 17, mono: it.mono, h: 40, r: 8, dashed: !it.on, w });
        k.text(g.cx, y + 64, String(it.on ? 1 : 0), { size: 18, weight: 750, anchor: 'middle', color: it.on ? k.TONES.green.text : k.MUTED });
        k.text(g.cx, y + 94, it.loss || '—', { size: 17, weight: it.loss ? 700 : 400, anchor: 'middle', color: it.loss ? k.TONES.red.text : k.MUTED });
        x = g.right + 12;
        return g;
      });
    };
    const labels = (y) => {
      k.text(44, y + 64, 'mask', { size: 16, weight: 700, color: k.MUTED });
      k.text(44, y + 94, 'loss', { size: 16, weight: 700, color: k.MUTED });
    };
    k.group(24, 98, 772, 150, { tone: 'gray', label: 'User turn — read, not scored', labelSize: 15 });
    labels(120);
    row(120, [
      { label: '<|im_start|>user', mono: true },
      { label: 'How do I cook pasta?' },
      { label: '<|im_end|>', mono: true },
    ]);
    k.group(24, 278, 772, 150, { tone: 'green', label: 'Assistant turn — the reply and its end token are scored', labelSize: 15 });
    labels(300);
    row(300, [
      { label: '<|im_start|>assistant', mono: true },
      { label: 'Boil', on: true, loss: '0.105' },
      { label: 'salted', on: true, loss: '1.386' },
      { label: 'water', on: true, loss: '0.223' },
      { label: '<|im_end|>', mono: true, on: true, loss: '0.693' },
    ]);
    k.box(24, 452, 772, 60, { tone: 'yellow', label: 'SFT loss = (0.105 + 1.386 + 0.223 + 0.693) ÷ 4 = 0.602', size: 18, color: k.TONES.yellow.text });
    k.text(30, 542, 'Scoring three user tokens too (p = 0.50, 0.40, 0.30) would give 0.746 instead.', { size: 16, color: k.MUTED });
  },
};
