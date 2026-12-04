// One Transformer block (pre-norm layout used by today's LLMs): the residual
// stream runs straight down; each sub-layer reads a normalised copy, computes,
// and adds its result back. Attention 4d², FFN 8d² → ≈ 12d² parameters per block.
module.exports = {
  name: 'llm17_block',
  title: 'One Transformer block, stacked L times',
  desc: 'A Transformer block drawn as a straight vertical line, the residual stream, carrying x of shape n × d_model. First sub-layer: a copy of x goes through Norm, then causal multi-head attention, which mixes information across tokens (about 4d² parameters), and the result is added back to the stream. Second sub-layer: a copy goes through Norm, then the feed-forward network, which works on each token alone, expanding d to 4d and back to d (about 8d² parameters), and the result is added back. Total about 12d² parameters per block. The output has the same shape n × d_model and feeds the next block; models stack L blocks: 12 in GPT-2 small, 96 in GPT-3, 126 in Llama 3.1 405B. After the last block a final norm and the unembedding produce the next-token scores.',
  width: 820,
  height: 592,
  draw(k) {
    k.title('One Transformer block, stacked L times',
      'Each sub-layer reads the stream, computes, and adds its result back.', { size: 22 });
    const SX = 118;
    const vio = k.TONES.violet.stroke;
    k.line(SX, 138, SX, 470, { color: vio, width: 5 });
    k.box(38, 98, 160, 40, { tone: 'violet', label: 'x   (n × d_model)', size: 17 });
    k.group(24, 162, 690, 286, { tone: 'orange' });
    k.rect(586, 150, 108, 24, { fill: '#ffffff', r: 6 });
    k.text(640, 162, 'one block', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.text(130, 432, 'residual stream', { size: 15, italic: true, weight: 600, color: k.TONES.violet.text });

    const sub = (y, label, subLabel, params) => {
      k.arrow(SX + 3, y, 176, y, { color: vio, width: 2.4 });
      k.box(180, y - 20, 96, 40, { tone: 'gray', label: 'Norm', size: 17 });
      k.arrow(278, y, 302, y, { color: '#4b5563', width: 2.2 });
      const b = k.box(306, y - 30, 262, 60, { tone: 'orange', label, sub: subLabel, size: 17, subSize: 15, subColor: k.TONES.orange.text });
      k.chip(584, y - 17, params, { tone: 'yellow', size: 17, h: 34 });
      const ry = y + 66;
      k.line(b.cx, b.bottom, b.cx, ry, { color: '#4b5563', width: 2.2 });
      k.arrow(b.cx, ry, SX + 17, ry, { color: '#4b5563', width: 2.2, label: 'add', labelSize: 15 });
      k.circle(SX, ry, 15, { fill: '#ffffff', stroke: vio, sw: 2.5 });
      k.text(SX, ry + 1, '+', { size: 22, weight: 700, anchor: 'middle', color: k.TONES.violet.text });
    };
    sub(206, 'Multi-head attention', 'causal · mixes ACROSS tokens', '4d² params');
    sub(328, 'Feed-forward (FFN)', 'each token ALONE: d → 4d → d', '8d² params');
    k.text(626, 428, '≈ 12d² per block', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.yellow.text });

    k.text(764, 300, '× L', { size: 32, weight: 800, anchor: 'middle', color: k.TONES.orange.stroke });

    k.box(38, 472, 220, 42, { tone: 'violet', label: 'x′  (n × d_model)', sub: null, size: 17 });
    k.text(272, 493, '→ next block (same shape)', { size: 16, color: k.MUTED });
    k.text(30, 540, 'L = 12 (GPT-2 small) · 96 (GPT-3) · 126 (Llama 3.1 405B)', { size: 16, weight: 600 });
    k.text(30, 568, 'After the last block: final norm → unembedding → next-token scores.', { size: 16, color: k.MUTED });
  },
};
