// Ch 19b §1.2 — the TypeScript lab repo: src/core is the shared contract; one folder per section
// (s01…s11) grouped by Part; sections import only core (and s03/tools.ts) and get everything
// else passed in; data, prompts, golden set, logs and tests sit beside src.
module.exports = {
  name: 'lab19b_s01_project',
  title: 'The TypeScript lab repo: a shared core, one folder per section',
  desc: 'Three bands. Top band, src/core, the shared contract that every section reads and no section edits: model.ts (Item, ModelClient), cost.ts (models, prices, costUsd), fake-model.ts (FakeModel for tests), tools.ts (Tool, ToolPolicy, ToolRegistry), agent.ts (Budget, AgentLoop), golden.ts (GoldenCase) and rag.ts (Retriever). Middle band, one folder per section in four Parts; an arrow runs from each Part up to core, the first labelled imports. Part A, build the assistant: s01 with openai-client.ts, call-log.ts, assistant.ts and run-golden.ts (section 1); s02, RAG: index, retrieve, cite, score (section 2). Part B, make it an agent: s03/tools.ts, the two tools and the policy (section 3); s04/agent.ts, makeAgent, the loop (section 4); s05, MCP server and bridge (section 5); s06, the LangGraph graph (section 6). Part C, production-ready: s07 evals, s08 guardrails, s09 cache and router (sections 7 to 9). Part D, design tutorials: s10, the PR-review agent; s11, four design tutorials (sections 10 and 11). The subtitle says sections import only src/core and s03/tools.ts, and everything else is passed in. Bottom band, beside src: prompts/system_v1.md, golden/golden.jsonl, data/articles with 12 KB files, logs/calls.jsonl (git-ignored), test/sNN with Vitest and fakes and no network, .env (git-ignored), package.json with the lockfile, and tsconfig.json.',
  width: 860,
  height: 660,
  draw(k) {
    k.title('The lab repo: a shared core, one folder per section',
      'Sections import only src/core (and s03/tools.ts). Everything else is passed in.', { size: 22, subSize: 15 });

    // Core band
    k.group(20, 102, 820, 92, { label: 'src/core/ · the contract: read it, never edit it', tone: 'teal' });
    const core = [
      ['model.ts', 'ModelClient'], ['cost.ts', 'prices'], ['fake-model.ts', 'FakeModel'],
      ['tools.ts', 'ToolRegistry'], ['agent.ts', 'AgentLoop'], ['golden.ts', 'GoldenCase'], ['rag.ts', 'Retriever'],
    ];
    const cw = 106, cg = 7.3;
    core.forEach(([file, what], i) =>
      k.box(32 + i * (cw + cg), 122, cw, 56, { tone: 'teal', label: file, sub: what, size: 15, subSize: 13, fill: '#ffffff' }));

    // Parts
    const py = 240, ph = 270, pw = 196, pg = 12;
    const parts = [
      { label: 'A · BUILD', tone: 'blue', boxes: [
        ['s01/ · §1', 'openai-client.ts\ncall-log.ts\nassistant.ts\nrun-golden.ts', 112],
        ['s02/ · §2', 'RAG: index, retrieve,\ncite, score', 72],
      ] },
      { label: 'B · AGENT', tone: 'orange', boxes: [
        ['s03/tools.ts · §3', '2 tools + policy', 52],
        ['s04/agent.ts · §4', 'makeAgent: the loop', 52],
        ['s05/ · §5', 'MCP server + bridge', 52],
        ['s06/ · §6', 'LangGraph graph', 52],
      ] },
      { label: 'C · PRODUCTION', tone: 'violet', boxes: [
        ['s07/ · §7', 'evals and CI gate', 64],
        ['s08/ · §8', 'guardrails', 64],
        ['s09/ · §9', 'cache + router', 64],
      ] },
      { label: 'D · DESIGN', tone: 'green', boxes: [
        ['s10/ · §10', 'PR-review agent', 100],
        ['s11/ · §11', 'four design\ntutorials', 100],
      ] },
    ];
    parts.forEach((p, i) => {
      const x = 20 + i * (pw + pg);
      k.group(x, py, pw, ph, { label: p.label, tone: p.tone });
      let y = py + 20;
      const total = p.boxes.reduce((s, b) => s + b[2], 0);
      const gap = (ph - 32 - total) / (p.boxes.length - 1 || 1);
      for (const [label, sub, h] of p.boxes) {
        k.box(x + 10, y, pw - 20, h, { tone: p.tone, label, sub, mono: true, size: 14, subSize: 13 });
        y += h + gap;
      }
      k.arrow(x + pw / 2, py - 4, x + pw / 2, 198, { color: k.TONES.teal.stroke, ...(i === 0 && { label: 'imports', labelSize: 13, labelDx: 36 }) });
    });

    // Beside src
    k.group(20, 548, 820, 92, { label: 'beside src/', tone: 'gray' });
    k.tokens(32, 566, [
      { label: 'prompts/system_v1.md', tone: 'yellow' },
      { label: 'golden/golden.jsonl', tone: 'yellow' },
      { label: 'data/articles/ (12 KB files)', tone: 'yellow' },
      { label: 'test/sNN/ (Vitest, fakes)', tone: 'green' },
    ], { size: 14, h: 28, gap: 10 });
    k.tokens(32, 602, [
      { label: 'package.json + lockfile', tone: 'gray' },
      { label: 'tsconfig.json', tone: 'gray' },
      { label: '.env (git-ignored)', tone: 'red', dashed: true },
      { label: 'logs/calls.jsonl (git-ignored)', tone: 'red', dashed: true },
    ], { size: 14, h: 28, gap: 10 });
  },
};
