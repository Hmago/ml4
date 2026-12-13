// Ch 17 one-page summary: the answering loop and the training pipeline as two strips,
// one tile per section (1–8) with three key points each, and the numbers worth quoting.
module.exports = {
  name: 'llm17_summary',
  title: 'LLMs on one page',
  desc: 'A one-page summary of Chapter 17. Top strip, how an LLM answers: text → tokens → vectors → Transformer × L → next-token odds → pick one → append, then repeat from the Transformer. Second strip, where the weights come from: pre-training → SFT → RLHF or DPO → reasoning RL. Eight tiles, one per section. 1, The Big Idea (core): predict the next token, add it, repeat; memory is about parameters × 2 bytes, so 70B needs 140 GB; likely is not true, so hallucination is built in. 2, From Text to Numbers (core): one token is about 4 characters or three quarters of a word; BPE merges the most common pair again and again; an embedding is a vector of meaning per token. 3, The Transformer (core): attention is softmax of Q times K transposed over root d, times V, and costs n squared; many heads, RoPE for word order and a causal mask; a block is attention plus FFN plus residual adds, about 12 d squared parameters. 4, Writing the Answer (core): logits, softmax, then sample with temperature, top-k or top-p; prefill waits on compute and decode on memory; the KV cache grows with every token and the model is stateless. 5, How It\'s Trained (core): pre-train, SFT, RLHF or DPO, reasoning RL; compute is about 6 N D, and about 20 tokens per parameter is compute-optimal; adapt a trained model with prompting, then RAG, tools, then fine-tuning. 6, Modern Upgrades (deeper): pre-norm RMSNorm, SwiGLU, RoPE and no biases; GQA or MLA shrink the KV cache, FlashAttention speeds attention; MoE stores a lot but computes a little. 7, Training at Scale (deeper): filter, deduplicate and decontaminate web text; training needs about 16 bytes per parameter; split the work with data, ZeRO or FSDP, tensor and pipeline parallelism. 8, Post-Training in Depth (deeper): a KL leash keeps the model near its start; PPO clips, DPO uses pairs, GRPO uses group averages; a rising reward is not progress, so test real quality separately. Bottom band, numbers to quote: 1 token ≈ ¾ word; 70B weights ≈ 140 GB; KV cache 128 KiB per token for Llama 3 8B; compute ≈ 6 × parameters × tokens; ≈ 20 tokens per parameter; training ≈ 16 bytes per parameter; 95% per step over 20 steps ≈ 36% success.',
  width: 860,
  height: 960,
  draw(k) {
    k.title('LLMs on one page', 'Sections 1–4: how the model answers.  Sections 5–8: where its weights come from.', { size: 24 });

    // ── two strips ──
    const strip = (y, head, items, tone, loop) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 150;
      const geo = [];
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        geo.push(g);
        x = g.right + 24;
        if (i < items.length - 1) k.arrow(g.right + 3, y + 17, g.right + 21, y + 17, { width: 2 });
      });
      if (loop) k.arrow(geo[geo.length - 1].cx, y + 37, geo[3].cx, y + 37, { width: 1.8, color: k.TONES.teal.stroke, dashed: true, bend: 18, label: 'repeat until stop', labelSize: 15 });
    };
    strip(96, 'How it answers', ['text', 'tokens', 'vectors', 'Transformer × L', 'odds', 'pick', 'append'], 'blue', true);
    strip(168, 'Weights from', ['pre-training', 'SFT', 'RLHF / DPO', 'reasoning RL'], 'violet', false);

    // ── one tile per section ──
    const tiles = [
      { n: 1, t: 'The Big Idea', tone: 'blue', lvl: 'Core', pts: ['Predict the next token, add it, repeat', 'Memory ≈ parameters × 2 bytes (70B → 140 GB)', 'Likely ≠ true, so hallucination is built in'] },
      { n: 2, t: 'From Text to Numbers', tone: 'violet', lvl: 'Core', pts: ['1 token ≈ 4 characters ≈ ¾ of a word', 'BPE: merge the most common pair, repeat', 'Embedding = a vector of meaning per token'] },
      { n: 3, t: 'The Transformer', tone: 'orange', lvl: 'Core', pts: ['Attention = softmax(QKᵀ/√d)·V, cost n²', 'Many heads · RoPE for order · causal mask', 'Block = attention + FFN + residual, ≈ 12d²'] },
      { n: 4, t: 'Writing the Answer', tone: 'green', lvl: 'Core', pts: ['Logits → softmax → sample (T, top-k, top-p)', 'Prefill waits on compute, decode on memory', 'KV cache grows per token; model is stateless'] },
      { n: 5, t: 'How It’s Trained', tone: 'yellow', lvl: 'Core', pts: ['Pre-train → SFT → RLHF/DPO → reasoning RL', 'Compute ≈ 6·N·D · ≈ 20 tokens per parameter', 'Adapt: prompt → RAG → tools → fine-tune'] },
      { n: 6, t: 'Modern Upgrades', tone: 'teal', lvl: 'Deeper', pts: ['Pre-norm RMSNorm · SwiGLU · RoPE · no biases', 'GQA/MLA shrink the KV cache · FlashAttention', 'MoE: store a lot, compute a little'] },
      { n: 7, t: 'Training at Scale', tone: 'gray', lvl: 'Deeper', pts: ['Filter, dedupe, decontaminate web text', '≈ 16 bytes per parameter to train', 'Split it: data, ZeRO/FSDP, tensor, pipeline'] },
      { n: 8, t: 'Post-Training in Depth', tone: 'red', lvl: 'Deeper', pts: ['A KL leash keeps the model near its start', 'PPO clips · DPO uses pairs · GRPO uses groups', 'Rising reward ≠ progress: test real quality'] },
    ];
    const TW = 400, TH = 148, X = [24, 436], Y0 = 236, GAP = 14;
    tiles.forEach((tl, i) => {
      const x = X[i % 2], y = Y0 + Math.floor(i / 2) * (TH + GAP), t = k.TONES[tl.tone];
      k.rect(x, y, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(tl.n), { size: 16, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 50, y + 26, tl.t, { size: 18, weight: 750, color: t.text });
      k.chip(x + TW - 14 - (k.textWidth(tl.lvl, 15, 600) + 20), y + 12, tl.lvl, { tone: 'white', size: 15, h: 28, padX: 10 });
      tl.pts.forEach((p, j) => {
        k.text(x + 22, y + 66 + j * 28, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(x + 36, y + 66 + j * 28, p, { size: 15 });
      });
    });

    // ── numbers to quote ──
    k.note(24, 892, 812, 56,
      'Numbers to quote: 1 token ≈ ¾ word · 70B weights ≈ 140 GB · KV cache 128 KiB/token (Llama 3 8B)\ncompute ≈ 6 × params × tokens · ≈ 20 tokens/param · training ≈ 16 bytes/param · 0.95²⁰ ≈ 36%',
      { tone: 'yellow', size: 15 });
  },
};
