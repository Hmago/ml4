// Ch 19 one-page summary: two strips (the five kinds of tooling; how to choose), one tile per section
// (1–8) with three key points each and a Core/Deeper chip, and a band of facts worth quoting.
module.exports = {
  name: 'fw19_summary',
  title: 'AI frameworks and SDKs on one page',
  desc: "A one-page summary of Chapter 19. Strips: the five kinds, from raw SDK to managed platform, and how to choose, from golden set first to bake-off. Eight tiles, three points each. 1, the landscape: one kind per layer; agent = model + harness; climb only when evals demand it. 2, LangChain and LangGraph: middleware guardrails; a checkpoint per step; a paused node re-runs. 3, vendor SDKs: choose by cloud and model; value checks stay yours. 4, specialists: LlamaIndex retrieves, DSPy tunes prompts, Pydantic AI checks shape, not truth. 5, tracing and evals: one CI tool, one platform; a trace is not an eval. 6, choosing: shortlist, stay portable, bake off. 7 and 8, deeper: multi-agent frameworks and Hugging Face. Bottom: facts to quote.",
  width: 860,
  height: 980,
  draw(k) {
    k.title('AI frameworks and SDKs on one page', 'Sections 1–6: the core path.  Sections 7–8: deeper.', { size: 24 });

    const strip = (y, head, items, tone) => {
      k.text(24, y + 17, head, { size: 15, weight: 750, color: k.MUTED });
      let x = 122;
      items.forEach((label, i) => {
        const g = k.chip(x, y, label, { tone, size: 15, h: 34, padX: 10 });
        x = g.right + 24;
        if (i < items.length - 1) k.arrow(g.right + 3, y + 17, g.right + 21, y + 17, { width: 2 });
      });
    };
    strip(92, 'Five kinds', ['raw SDK', 'framework', 'runtime', 'harness', 'managed platform'], 'blue');
    strip(146, 'Choose', ['golden set first', 'climb a rung', 'shortlist', 'lock-in check', 'bake-off'], 'green');

    const tiles = [
      { n: 1, t: 'The Framework Landscape', tone: 'blue', lvl: 'Core', pts: ['Five kinds of tooling; one per layer', 'Agent = model + harness', 'Climb a rung only when evals demand it'] },
      { n: 2, t: 'LangChain and LangGraph', tone: 'orange', lvl: 'Core', pts: ['create_agent + middleware guardrails', 'A checkpoint per step, keyed by thread_id', 'Paused node re-runs: side effects after'] },
      { n: 3, t: 'Vendor Agent SDKs', tone: 'teal', lvl: 'Core', pts: ['One loop + MCP + an approval flag', 'Choose by cloud and model first', 'Value checks and budgets stay yours'] },
      { n: 4, t: 'Specialist Libraries', tone: 'violet', lvl: 'Core', pts: ['LlamaIndex: documents → retriever', 'DSPy: prompts tuned to a metric', 'Pydantic AI: checks shape, not truth'] },
      { n: 5, t: 'Tracing and Evaluation', tone: 'green', lvl: 'Core', pts: ['One CI test tool + one platform', 'Pick by where traces may live', 'A trace is not an eval'] },
      { n: 6, t: 'Choosing a Framework', tone: 'yellow', lvl: 'Core', pts: ['Shortlist by job and cloud', 'Keep state, tools, traces portable', 'Bake off on the same golden set'] },
      { n: 7, t: 'Multi-Agent Frameworks', tone: 'gray', lvl: 'Deeper', pts: ['Who decides: code, roles, manager, chat', 'Calls grow with agents × rounds', 'AutoGen archived; start with one agent'] },
      { n: 8, t: 'Hugging Face', tone: 'red', lvl: 'Deeper', pts: ['Hub → transformers → TRL + PEFT → vLLM', 'LoRA adapter: a few MB, needs its base', 'pipeline() is not a server'] },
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

    k.note(24, 860, 812, 100,
      'Facts to quote:\n' +
      'agent ≈ 4× a chat\u2019s tokens, multi-agent ≈ 15× · create_agent 9,999 steps · LangGraph 10,007 (Py), 25 (JS)\n' +
      'retry cost 1 ÷ (1 − f): 20% → 1.25 · LoRA r = 16 on Qwen3-0.6B ≈ 2.3M weights (0.4%)\n' +
      'AutoGen archived 20 Nov 2026 · OpenAI hosted Evals and Agent Builder shut 30 Nov 2026',
      { tone: 'yellow', size: 15 });
  },
};
