// Bolt-on multimodal pattern (LLaVA-1.5 numbers): a 336 × 336 image cut into 14-pixel
// patches gives 24 × 24 = 576 patches; a vision encoder makes 576 vectors of 1,024; a projector
// maps them to the LLM's width of 4,096; the 576 visual tokens sit in the prompt between
// marker tokens, next to the text question, and the decoder-only LLM answers in text.
module.exports = {
  name: 'llm17_s7_image_tokens',
  title: 'How an image becomes tokens in the bolt-on pattern',
  desc: 'The bolt-on multimodal pipeline with LLaVA-1.5 numbers. A 336 × 336-pixel image is cut into 14 × 14-pixel patches, a grid of 24 × 24 = 576 patches of 588 numbers each. A vision encoder, a ViT such as CLIP, turns them into 576 vectors of 1,024 numbers. A projector, a small MLP, maps each one to 4,096 numbers, the width of the LLM word embeddings. The 576 visual tokens are placed in the prompt between image marker tokens, followed by the text question "What is in this photo?". The decoder-only LLM reads the whole sequence and answers in text: "A dog catching a frisbee in a park." A note says that cost is the token count: merging 2 × 2 neighbouring patches gives 144 tokens, and one minute of video at one frame per second is 60 × 576 = 34,560 tokens.',
  width: 840,
  height: 572,
  draw(k) {
    k.title('How an image becomes tokens (bolt-on pattern)',
      'LLaVA-1.5 numbers: a 336 × 336 image, 14-pixel patches → 24 × 24 = 576 tokens.', { size: 22 });
    // Image with a patch grid (drawn 8 × 8, not to scale).
    const IX = 40, IY = 106, IS = 136, n = 8, c = IS / n;
    k.rect(IX, IY, IS, IS, { fill: k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 2, r: 4 });
    for (let i = 1; i < n; i++) {
      k.line(IX + i * c, IY, IX + i * c, IY + IS, { color: '#93c5fd', width: 1.2 });
      k.line(IX, IY + i * c, IX + IS, IY + i * c, { color: '#93c5fd', width: 1.2 });
    }
    k.rect(IX + 2 * c, IY + 3 * c, c, c, { fill: '#2563eb', opacity: 0.8, r: 1 });
    k.text(IX + IS / 2, IY + IS + 20, '336 × 336 px', { size: 16, weight: 700, anchor: 'middle' });
    k.text(IX + IS / 2, IY + IS + 42, '576 patches of 14 × 14', { size: 15, anchor: 'middle', color: k.MUTED });

    const yM = IY + IS / 2;
    k.arrow(IX + IS + 4, yM, 236, yM, { color: '#4b5563', width: 2.2 });
    k.box(238, yM - 36, 200, 72, { tone: 'violet', label: 'Vision encoder', sub: 'ViT, e.g. CLIP\n576 × 1,024', size: 17, subSize: 15 });
    k.arrow(440, yM, 486, yM, { color: '#4b5563', width: 2.2 });
    k.box(488, yM - 36, 180, 72, { tone: 'violet', label: 'Projector', sub: 'small MLP\n576 × 4,096', size: 17, subSize: 15 });
    k.text(756, yM - 12, '4,096 = the LLM\'s', { size: 15, anchor: 'middle', color: k.MUTED });
    k.text(756, yM + 10, 'embedding width', { size: 15, anchor: 'middle', color: k.MUTED });

    // The prompt sequence.
    const seq = [
      { label: '<image>', tone: 'gray' }, { label: 'v1', tone: 'violet' }, { label: 'v2', tone: 'violet' },
      { label: '…', tone: 'white' }, { label: 'v576', tone: 'violet' }, { label: '</image>', tone: 'gray' },
      { label: 'What is in this photo?', tone: 'blue' },
    ];
    k.text(40, 320, 'one prompt', { size: 16, weight: 700 });
    const chips = k.tokens(40, 336, seq, { size: 16, h: 40, gap: 10 });
    k.arrow(578, yM + 38, (chips[1].x + chips[4].x + chips[4].w) / 2, 332, { color: '#7c3aed', width: 2.2, label: '576 visual tokens', labelSize: 15 });

    k.arrow(300, 380, 300, 412, { color: '#4b5563', width: 2.2 });
    k.box(150, 414, 300, 50, { tone: 'orange', label: 'LLM (decoder-only)', size: 18 });
    k.arrow(452, 439, 488, 439, { color: '#4b5563', width: 2.2 });
    k.box(490, 416, 320, 46, { tone: 'green', label: '"A dog catching a frisbee in a park."', size: 16 });

    k.note(30, 484, 780, 72,
      'Cost is the token count. Merging 2 × 2 neighbouring patches → 144 tokens.\nOne minute of video at 1 frame per second → 60 × 576 = 34,560 tokens.',
      { tone: 'yellow', size: 16 });
  },
};
