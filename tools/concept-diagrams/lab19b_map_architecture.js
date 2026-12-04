// Ch 19b front — the real IT-help assistant architecture, with the section that builds each box.
// Top: ingestion (articles → chunk + embed → search index). Middle: the request path
// (employee → input guard → context builder → agent harness ⇄ tools / model client → output guard
// → answer), with the thread store, human approval and optional cache/router/gateway (dashed).
// Bottom: traces → evals → CI gate, and the model provider.
const C = [30, 240, 450, 660];
const W = 170;

module.exports = {
  name: 'lab19b_map_architecture',
  title: 'The IT-help assistant: the whole system, and the section that builds each box',
  desc: 'Architecture of the IT-help assistant; a badge on each box names the section that builds it, and dashed means optional. Top lane, ingestion (section 2.2), run again when articles change: 1,200 help-desk articles go to chunk and embed (about 2,400 chunks), then into a search index of vectors and keywords. Middle lane, the request path: the employee asks in chat; the input guard (section 8) checks for injection and personal data; the context builder (sections 2 and 4.3) adds chat history and the top 5 articles from the index; the agent harness (section 4) runs the loop with budgets and stop reasons, or the same agent as a LangGraph graph (section 6). The harness calls tools through a registry and an allow, ask or deny policy (section 3), or the same tools over an MCP server (section 5); a password reset waits for human approval by a help-desk agent (section 4.2). The harness calls models through one model client (section 1.3) with retries, a cost log and a FakeModel in tests; an optional, dashed cache and router (sections 9.1 and 9.2) and LLM gateway (section 9.3) sit between the client and the OpenAI models, gpt-6-luna while building and gpt-6.2-sol for final runs. A thread store (sections 4.3 and 6) keeps chat history for the context builder and checkpoints from the harness. The output guard (section 8) checks citations and leaks, and the answer with citations streams back to the chat. Bottom lane, measure: every call is traced (section 4.3), traces feed evals with a golden set and a judge (section 7), and a CI gate blocks a merge when the score drops (section 7).',
  width: 860,
  height: 650,
  draw(k) {
    k.title('The IT-help assistant: the whole system',
      'Each badge names the section that builds the box. Dashed = optional.', { size: 22, subSize: 15 });

    const badge = (b, s, tone) => {
      const size = 13, h = 22, w = k.textWidth(s, size, 700) + 14;
      k.box(b.right - w - 8, b.y - h / 2, w, h, { tone, fill: '#ffffff', label: s, size, r: 11, weight: 700 });
    };
    const node = (col, y, h, tone, label, sub, o = {}) =>
      k.box(C[col], y, o.w || W, h, { tone, label, sub, size: o.size || 16, subSize: 14, dashed: o.dashed, fill: o.fill });

    // ── Ingestion ──
    k.group(20, 92, 620, 84, { label: 'INGESTION · §2.2 · runs when articles change', tone: 'violet' });
    const iy = 110, ih = 50;
    const art = node(0, iy, ih, 'blue', 'Help-desk articles', '1,200 docs', { size: 15 });
    const emb = node(1, iy, ih, 'violet', 'Chunk + embed', '≈2,400 chunks');
    const idx = node(2, iy, ih, 'teal', 'Search index', 'vectors + keywords');
    k.arrow(art.right, iy + ih / 2, emb.x, iy + ih / 2);
    k.arrow(emb.right, iy + ih / 2, idx.x, iy + ih / 2);

    // ── Request path ──
    k.group(20, 200, 820, 314, { label: 'REQUEST PATH · one question', tone: 'orange' });
    const r1 = 222, h1 = 62, r2 = 324, h2 = 72, r3 = 434, h3 = 62;
    const emp = node(0, r1, h1, 'blue', 'Employee', 'asks in chat');
    const ing = node(1, r1, h1, 'red', 'Input guard', 'injection · PII');
    const ctx = node(2, r1, h1, 'orange', 'Context builder', 'history + 5 articles');
    const store = node(3, r1, h1, 'teal', 'Thread store', 'history · checkpoints');
    badge(ing, '§8', 'red');
    badge(ctx, '§2 · §4.3', 'orange');
    badge(store, '§4.3 · §6', 'teal');

    const appr = node(0, r2, h2, 'yellow', 'Human approval', 'a reset waits for\na help-desk agent');
    const tools = node(1, r2, h2, 'green', 'Tools + policy', 'allow · ask · deny\nor over MCP §5');
    const harn = k.box(C[2], r2, W, h2, { tone: 'orange', label: 'Agent harness', sub: 'loop · budgets · stops\nor LangGraph §6', size: 16, subSize: 14, sw: 3 });
    const cli = node(3, r2, h2, 'violet', 'Model client', 'retries · cost log\nFakeModel in tests');
    badge(appr, '§4.2', 'yellow');
    badge(tools, '§3', 'green');
    badge(harn, '§4', 'orange');
    badge(cli, '§1.3', 'violet');

    const ans = k.box(C[0], r3, C[1] + W - C[0], h3, { tone: 'green', label: 'Answer with citations', sub: 'streamed back to the chat, e.g. “… [KB-0809]”', size: 16, subSize: 14 });
    const outg = node(2, r3, h3, 'red', 'Output guard', 'citations · leaks');
    const cache = node(3, r3, h3, 'white', 'Cache + router', '+ LLM gateway §9.3', { dashed: true });
    badge(outg, '§8', 'red');
    badge(cache, '§9.1–9.2', 'gray');

    const m1 = r1 + h1 / 2, m2 = r2 + h2 / 2, m3 = r3 + h3 / 2;
    k.arrow(idx.x + 50, idx.bottom, idx.x + 50, ctx.y, { color: k.TONES.teal.stroke, label: 'top 5', labelSize: 14 });
    k.arrow(emp.right, m1, ing.x, m1);
    k.arrow(ing.right, m1, ctx.x, m1);
    k.arrow(store.x, m1, ctx.right, m1, { color: k.TONES.teal.stroke });
    k.arrow(ctx.cx, ctx.bottom, harn.cx, harn.y);
    k.arrow(harn.x, m2 - 9, tools.right, m2 - 9);
    k.arrow(tools.right, m2 + 9, harn.x, m2 + 9);
    k.arrow(tools.x, m2, appr.right, m2, { color: k.TONES.yellow.stroke });
    k.arrow(harn.right, m2 - 9, cli.x, m2 - 9);
    k.arrow(cli.x, m2 + 9, harn.right, m2 + 9);
    k.arrow(harn.right, r2 + 6, store.x + 26, store.bottom, { color: k.TONES.teal.stroke });
    k.arrow(harn.cx, harn.bottom, outg.cx, outg.y);
    k.arrow(outg.x, m3, ans.right, m3, { color: k.TONES.green.stroke });
    k.arrow(cli.cx, cli.bottom, cache.cx, cache.y);

    // ── Measure + provider ──
    const by = 568, bh = 54;
    k.group(20, 544, 620, 92, { label: 'MEASURE', tone: 'green' });
    const tr = node(0, by, bh, 'teal', 'Traces', 'every call + cost');
    const ev = node(1, by, bh, 'green', 'Evals', 'golden set · judge');
    const ci = node(2, by, bh, 'red', 'CI gate', 'a drop blocks a merge');
    badge(tr, '§4.3', 'teal');
    badge(ev, '§7', 'green');
    badge(ci, '§7', 'red');
    k.arrow(tr.right, by + bh / 2, ev.x, by + bh / 2);
    k.arrow(ev.right, by + bh / 2, ci.x, by + bh / 2);
    k.arrow(tr.x + 90, 514, tr.x + 90, tr.y, { color: k.TONES.teal.stroke, dashed: true, label: 'every call', labelSize: 14, labelDx: 48 });

    k.group(650, 544, 190, 92, { label: 'MODELS', tone: 'violet' });
    const mod = node(3, by, bh, 'violet', 'OpenAI models', 'Luna dev · Sol final');
    k.arrow(cache.cx, cache.bottom, mod.cx, mod.y);
  },
};
