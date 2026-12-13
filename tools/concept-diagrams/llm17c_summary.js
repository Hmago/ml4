// Ch 17c one-page summary: one request's path as a strip, one tile per section (1–7) with three
// key points each, a rules-of-thumb tile, and a band of numbers worth quoting.
module.exports = {
  name: 'llm17c_summary',
  title: 'Serving LLMs on one page',
  desc: 'A one-page summary of Chapter 17c. Top: a request passes the gateway, router, scheduler, KV cache and model runner, and tokens stream back; it is measured by TTFT, TPOT, throughput and goodput. Eight tiles. 1: prefill is compute-bound, decode memory-bound, and the KV cache sets the batch. 2: continuous batching, PagedAttention, chunked prefill. 3: an exact prefix cache, a semantic cache that can be wrong, lossless speculative decoding. 4: INT4 weight-only speeds decode only, FP8 speeds both; quantise before distilling or pruning. 5: vLLM behind a gateway and router; scale on queue and cache use; break-even near 2 billion tokens a month. 6, deeper: split to fit, replicate to scale. 7, deeper: budget the thinking; many LoRA adapters on one base. 8, rules of thumb: classify the traffic, read the P99, treat every serving change as a model change. Bottom: the numbers to quote.',
  width: 860,
  height: 966,
  draw(k) {
    k.title('Serving LLMs on one page', 'Sections 1–5: the core path.  Sections 6–7: deeper.', { size: 24 });

    const strip = (y, head, items, tone, arrows = true) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 118;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + (arrows ? 22 : 12);
        if (arrows && i < items.length - 1) k.arrow(g.right + 2, y + 17, g.right + 20, y + 17, { width: 2 });
      });
    };
    strip(92, 'A request', ['gateway', 'router', 'scheduler', 'KV cache', 'model runner', 'stream back'], 'blue');
    strip(146, 'Measure', ['TTFT', 'TPOT', 'throughput', 'goodput'], 'green', false);

    const tiles = [
      { n: 1, t: 'Why Serving Is Hard', tone: 'blue', lvl: 'Core', pts: ['Prefill: compute-bound, sets TTFT', 'Decode: memory-bound, sets TPOT', 'The KV cache, not weights, sets the batch'] },
      { n: 2, t: 'Keeping the GPU Busy', tone: 'orange', lvl: 'Core', pts: ['Continuous batching: refill every step', 'PagedAttention: 16-token blocks, 90%+ used', 'Chunked prefill: no long-prompt freezes'] },
      { n: 3, t: 'Skipping Work', tone: 'teal', lvl: 'Core', pts: ['Prefix cache: exact, stable parts first', 'Semantic cache: skips the model, can be wrong', 'Speculative decoding: lossless, ≈ 2–3×'] },
      { n: 4, t: 'Smaller Models', tone: 'violet', lvl: 'Core', pts: ['INT4 weight-only: faster decode only', 'FP8 W8A8: both phases · FP8 cache: ½ size', 'Quantise → distil → prune'] },
      { n: 5, t: 'Running It in Production', tone: 'green', lvl: 'Core', pts: ['vLLM by default, behind gateway + router', 'Scale on queue depth and KV use', 'Self-hosting pays from ≈ 2B tokens/month'] },
      { n: 6, t: 'Scaling Across GPUs', tone: 'gray', lvl: 'Deeper', pts: ['TP inside a server; PP or EP across', 'Split to fit, replicate to scale', 'Separate prefill/decode pools at scale'] },
      { n: 7, t: 'Special Workloads', tone: 'red', lvl: 'Deeper', pts: ['Thinking tokens are real decode', 'Budget the thinking per route', 'Many LoRA adapters on one base model'] },
      { n: 8, t: 'Rules of Thumb', tone: 'yellow', lvl: 'All', pts: ['Classify: prefill-, decode- or KV-bound', 'Diagnose from the P99, not the mean', 'Every serving change is a model change'] },
    ];
    const TW = 400, TH = 148, X = [24, 436], Y0 = 206, GAP = 14;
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

    k.note(24, 862, 812, 84,
      'Numbers to quote:\n' +
      '70B FP16 on 2 × H100 ≈ 48 tokens/s · KV cache 320 KiB/token (Llama 3 70B) · total = TTFT + TPOT × (N − 1)\n' +
      'α 0.8, k 4 → ≈ 3.4 tokens per pass · FP8 1,979 vs BF16 989 TFLOPS (H100) · break-even ≈ 2B tokens/month',
      { tone: 'yellow', size: 15 });
  },
};
