// Ch 17b one-page summary: one question's path through the app as a strip, one tile per
// section (1–11) with three key points each, and the numbers worth quoting in the 12th slot.
module.exports = {
  name: 'llm17b_summary',
  title: 'Building with LLMs on one page',
  desc: "A one-page summary of Chapter 17b. Top strip, one question's path: question, prompt, retrieve, model call, tools, check, answer, with evals and guardrails around it all. One tile per section: 1, calling a model: usage is the bill; cascade cheap-first; retry, then fall back. 2, prompting: five parts; set effort; version every prompt. 3, context: stable first, question last; caching; pinned facts. 4, output: the cap covers thinking; schemas give shape, not truth. 5, embeddings: one model on both sides; recall at 5; HNSW for millions. 6, RAG: index, retrieve, cite; overlap; hybrid search and reranking. 7, tools: the model proposes, code decides. 8, evaluation: a stack; compare per slice; calibrate the judge. 9, safety: break the lethal trifecta; permissions in code. 10, fine-tuning: behaviour, not facts; LoRA. 11, measuring models: scores inflate; read the interval. Numbers to quote: USD 34 a day, USD 20.50 with caching, 0.95 to the power 10 is about 60%, 9,333 per arm, LoRA 0.78%.",
  width: 860,
  height: 990,
  draw(k) {
    k.title('Building with LLMs on one page', 'Sections 1–9: build, test and protect the app.  Sections 10–11: go deeper.', { size: 24 });
    const T = k.TONES;

    // ── the path strip ──
    k.text(24, 113, 'One question', { size: 15, weight: 750, color: k.MUTED });
    const items = [['question', 'gray'], ['prompt', 'violet'], ['retrieve', 'teal'], ['model call', 'orange'], ['tools', 'blue'], ['check', 'yellow'], ['answer', 'green']];
    let x = 140;
    items.forEach(([label, tone], i) => {
      const g = k.chip(x, 96, label, { tone, size: 15, h: 34, padX: 11 });
      x = g.right + 22;
      if (i < items.length - 1) k.arrow(g.right + 3, 113, g.right + 19, 113, { width: 2 });
    });
    k.text(24, 156, 'Around it all: evals score every change (§8) and guardrails sit at every step (§9).', { size: 15, color: k.MUTED, italic: true });

    // ── one tile per section ──
    const tiles = [
      { n: 1, t: 'Calling a Model', tone: 'orange', pts: ['Stateless call; usage = the bill', 'Output ≈ 5× input per token', 'Cascade cheap-first; retry,\nthen fall back'] },
      { n: 2, t: 'Prompting', tone: 'violet', pts: ['Five parts; zero-shot first', 'System prompt ≠ security', 'Reasoning: set effort;\nversion every prompt'] },
      { n: 3, t: 'Context + Caching', tone: 'teal', pts: ['Stable first, question last', 'Cache = identical start', 'Pin facts; summarise\nold turns in batches'] },
      { n: 4, t: 'Reliable Output', tone: 'yellow', pts: ['Cap = thinking + answer', 'Schema: shape, not truth', 'Maths, dates → code;\nground and cite'] },
      { n: 5, t: 'Embeddings', tone: 'violet', pts: ['One model, both sides', 'Test recall@5 on your data', 'Exact for thousands,\nHNSW for millions'] },
      { n: 6, t: 'RAG', tone: 'teal', pts: ['Index → retrieve → cite', '300–500 tokens + overlap', 'Hybrid + rerank;\nfilter inside the search'] },
      { n: 7, t: 'Tools + Agents', tone: 'blue', pts: ['Model proposes, code decides', 'Every call id: one result', 'Workflow if you can\nlist the steps'] },
      { n: 8, t: 'Evaluation', tone: 'orange', pts: ['A stack: code → A/B test', 'Compare per slice', 'Calibrate the judge;\ndon’t peek'] },
      { n: 9, t: 'Safety', tone: 'red', pts: ['Injection: no full fix', 'Break the lethal trifecta', 'Permissions, approvals\nlive in code'] },
      { n: 10, t: 'Fine-tuning', tone: 'gray', lvl: 'Deeper', pts: ['Behaviour, not facts', 'LoRA trains < 1%', 'Ship only if it beats\nthe base model'] },
      { n: 11, t: 'Measuring Models', tone: 'gray', lvl: 'Deeper', pts: ['Public scores inflate', 'Perplexity: broken, not better', 'Read the interval:\n20 Arena pts ≈ 53%'] },
    ];
    const TW = 262, TH = 186, X = [24, 299, 574], Y0 = 184, GAP = 14;
    tiles.forEach((tl, i) => {
      const tx = X[i % 3], ty = Y0 + Math.floor(i / 3) * (TH + GAP), t = T[tl.tone];
      k.rect(tx, ty, TW, TH, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(tx + 24, ty + 25, 15, { fill: t.stroke, stroke: t.stroke });
      k.text(tx + 24, ty + 25, String(tl.n), { size: 15, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(tx + 47, ty + 25, tl.t, { size: 17, weight: 750, color: t.text });
      if (tl.lvl) k.text(tx + 47, ty + 49, tl.lvl + ' · interview depth', { size: 15, italic: true, color: k.MUTED });
      let yy = ty + (tl.lvl ? 80 : 62);
      tl.pts.forEach(p => {
        k.text(tx + 18, yy, '•', { size: 16, weight: 800, color: t.stroke });
        k.text(tx + 32, yy - 9, p, { size: 15, baseline: 'top', lineHeight: 1.35 });
        yy += p.includes('\n') ? 48 : 30;
      });
    });

    // ── numbers to quote (12th slot) ──
    const nx = X[2], ny = Y0 + 3 * (TH + GAP);
    k.rect(nx, ny, TW, TH, { fill: T.yellow.fill, stroke: T.yellow.stroke, sw: 2, r: 12 });
    k.text(nx + 16, ny + 25, 'Numbers to quote', { size: 17, weight: 750, color: T.yellow.text });
    ['IT-help: USD 34 a day', 'with caching: USD 20.50', '0.95¹⁰ ≈ 60% (agent steps)', '2-pt lift: 9,333 per arm', 'LoRA r = 16: 0.78%'].forEach((s, i) =>
      k.text(nx + 16, ny + 60 + i * 27, s, { size: 15 }));
  },
};
