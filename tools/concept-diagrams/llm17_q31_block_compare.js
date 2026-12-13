// Q31 — the 2017 Transformer block next to a typical 2026 LLM block (Llama-style).
// Data flows top to bottom; yellow boxes are what changed.
module.exports = {
  name: 'llm17_q31_block_compare',
  title: 'The Transformer block: 2017 vs today',
  desc: 'Two blocks side by side, data flowing top to bottom. The 2017 Transformer: sine-wave positions are added once before the first block; then multi-head attention, add the input back, LayerNorm, a ReLU feed-forward network with 2 matrices, add the input back, LayerNorm. A typical LLM today: RMSNorm first; attention with grouped-query attention (GQA, shared keys and values) and RoPE, which rotates queries and keys; add the input back; RMSNorm; a SwiGLU feed-forward network, gated, with 3 matrices; add the input back. The changed parts are highlighted: the norm moved before each part and became RMSNorm, attention shares keys and values and rotates positions, and the feed-forward network has a gate. Attention, the feed-forward network and the residual adds are unchanged. Bias terms are also gone.',
  width: 840,
  height: 662,
  draw(k) {
    k.title('The Transformer block: 2017 vs today', 'Data flows down. Yellow = what changed. Attention + FFN + residual adds stay.', { size: 22 });

    const cols = [
      { x: 40, head: '2017 Transformer', items: [
        { label: 'positions: sine waves', sub: 'added once, before block 1', tone: 'gray', h: 50 },
        { label: 'Multi-head attention', tone: 'gray', h: 42 },
        { add: true },
        { label: 'LayerNorm', sub: 'after the add', tone: 'gray', h: 50 },
        { label: 'FFN · ReLU', sub: '2 matrices', tone: 'gray', h: 50 },
        { add: true },
        { label: 'LayerNorm', tone: 'gray', h: 42 },
      ] },
      { x: 460, head: 'Typical LLM today', items: [
        { label: 'RMSNorm', sub: 'moved first · cheaper', tone: 'yellow', h: 50 },
        { label: 'Attention · GQA + RoPE', sub: 'shared K/V · q and k rotated', tone: 'yellow', h: 50 },
        { add: true },
        { label: 'RMSNorm', sub: 'moved first', tone: 'yellow', h: 50 },
        { label: 'FFN · SwiGLU', sub: 'gated · 3 matrices', tone: 'yellow', h: 50 },
        { add: true },
      ] },
    ];
    const W = 340;
    cols.forEach(c => {
      k.text(c.x + W / 2, 106, c.head, { size: 18, weight: 750, anchor: 'middle' });
      let y = 128;
      k.chip(c.x + W / 2, y, 'input x', { tone: 'violet', size: 15, anchor: 'middle', h: 30 });
      y += 30;
      c.items.forEach(it => {
        k.arrow(c.x + W / 2, y + 1, c.x + W / 2, y + 19, { width: 2 });
        y += 20;
        if (it.add) {
          k.chip(c.x + W / 2, y, '+ add the input back', { tone: 'white', size: 15, anchor: 'middle', h: 28 });
          y += 28;
        } else {
          k.box(c.x, y, W, it.h, { tone: it.tone, label: it.label, sub: it.sub, size: 17, subSize: 15 });
          y += it.h;
        }
      });
    });

    k.note(40, 602, 760, 46, 'Also gone: bias terms. Norm-first keeps a clean path for gradients, so very deep stacks train stably.', { tone: 'gray', size: 15 });
  },
};
