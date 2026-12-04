// Ch 19b §2.1 — the retrieval design as two paths plus two measurement points.
// Ingestion (when an article changes): articles → chunk (headings, ≤512 tokens, 80 overlap)
// → embed (text-embedding-3-large, 1,536 dims) → index/index.json (≈2,400 chunks in production).
// Request (every question): question → retrieve top 5 articles (dense + keyword) → prompt with
// numbered sources → model (structured JSON) → validate → cited answer, or a safe abstain.
// Measure (§2.4): recall@5 at retrieval, faithfulness on the cited answer.
module.exports = {
  name: 'lab19b_s02_paths',
  title: 'The retrieval design: an ingestion path, a request path, and two places to measure',
  desc: 'Three bands. Top band, ingestion, which runs when an article changes (section 2.2): Articles (data/articles, 1,200 Markdown files in production, 12 in the repo) go to Chunk (split at headings, at most 512 tokens, 80 tokens of overlap), then Embed (text-embedding-3-large, 1,536 dimensions, in batches), then Index (about 2,400 chunks, each with id, title, text and vector). A line under the band says a chunk with the same text keeps its vector, so only changed chunks are re-embedded. Middle band, the request path, which runs on every question (section 2.3): Question (for example "VPN error 809 after the update") goes to Retrieve (top 5 articles, dense plus keyword search, reading the index), then Prompt (rules, numbered sources, the question last), then Model (returns JSON with answer, citations and abstain), then Validate (zod schema, and every cited id must be one of the sources). Validate leads down to a green Cited answer box, or, if the reply fails twice, to a red Safe abstain box (after one re-ask). Bottom band, measure (section 2.4): recall@5 is measured at Retrieve (is an expected article in the top 5?), and faithfulness on the cited answer (does a judge find every claim in the cited sources?).',
  width: 860,
  height: 668,
  draw(k) {
    k.title('Two paths: index the articles once, answer every question',
      'Ingestion runs when an article changes. The request path runs on every question.', { size: 22 });

    // Band 1: ingestion.
    k.group(20, 100, 820, 156, { label: 'INGESTION · when an article changes · §2.2', tone: 'violet' });
    const W = 172, H = 88, y1 = 124, xs = [40, 242, 444, 646];
    const art = k.box(xs[0], y1, W, H, { tone: 'blue', label: 'Articles', sub: 'data/articles/*.md\n1,200 (12 in the repo)', subSize: 14 });
    const chk = k.box(xs[1], y1, W, H, { tone: 'violet', label: 'Chunk', sub: 'split at headings\n≤ 512 tokens, 80 overlap', subSize: 14 });
    const emb = k.box(xs[2], y1, W, H, { tone: 'violet', label: 'Embed', sub: 'text-embedding-3-large\n1,536 dims, batched', subSize: 14 });
    const idx = k.box(xs[3], y1, W, H, { tone: 'teal', label: 'Index', sub: '≈ 2,400 chunks: id,\ntitle, text, vector', subSize: 14 });
    const m1 = y1 + H / 2;
    k.arrow(art.right + 2, m1, chk.x - 2, m1);
    k.arrow(chk.right + 2, m1, emb.x - 2, m1);
    k.arrow(emb.right + 2, m1, idx.x - 2, m1);
    k.text(40, 236, 'Same chunk text → keep its vector. Only changed chunks are re-embedded.',
      { size: 14, color: k.MUTED });

    // Band 2: request path.
    k.group(20, 300, 820, 150, { label: 'REQUEST PATH · every question · §2.3', tone: 'orange' });
    const W2 = 140, H2 = 96, y2 = 326, xs2 = [40, 200, 360, 520, 680];
    const q = k.box(xs2[0], y2, W2, H2, { tone: 'blue', label: 'Question', sub: '“VPN error 809\nafter the update”', subSize: 14 });
    const ret = k.box(xs2[1], y2, W2, H2, { tone: 'orange', label: 'Retrieve', sub: 'top 5 articles\ndense + keyword', subSize: 14 });
    const pr = k.box(xs2[2], y2, W2, H2, { tone: 'orange', label: 'Prompt', sub: 'rules, numbered\nsources, question', subSize: 14 });
    const mod = k.box(xs2[3], y2, W2, H2, { tone: 'orange', label: 'Model', sub: 'JSON: answer,\ncitations, abstain', subSize: 14 });
    const val = k.box(xs2[4], y2, W2, H2, { tone: 'gray', label: 'Validate', sub: 'zod + cited ids\nall in sources', subSize: 14 });
    const m2 = y2 + H2 / 2;
    [[q, ret], [ret, pr], [pr, mod], [mod, val]].forEach(([a, b]) => k.arrow(a.right + 2, m2, b.x - 2, m2));
    k.arrow(idx.cx - 30, idx.bottom + 2, ret.cx + 30, ret.y - 2, { color: k.TONES.teal.stroke, label: 'search', labelSize: 14 });

    // Outcomes.
    const yo = 474, ho = 62;
    const ok = k.box(xs2[4], yo, W2, ho, { tone: 'green', label: 'Cited answer', sub: 'ids you can check', subSize: 14, size: 16 });
    const no = k.box(xs2[3], yo, W2, ho, { tone: 'red', label: 'Safe abstain', sub: 'after 1 re-ask', subSize: 14, size: 16 });
    k.arrow(val.cx, val.bottom + 2, ok.cx, ok.y - 2, { color: k.TONES.green.stroke, label: 'valid', labelSize: 14, labelDx: 26 });
    k.arrow(val.x + 16, val.bottom + 2, no.right - 30, no.y - 2, { color: k.TONES.red.stroke, label: 'fails twice', labelSize: 14, labelDx: -8 });

    // Band 3: measure.
    k.group(20, 566, 820, 86, { label: 'MEASURE · §2.4', tone: 'green' });
    const rec = k.note(40, 588, 370, 50, 'recall@5: is an expected article\nin the top 5 retrieved?', { tone: 'green', size: 15 });
    const fai = k.note(430, 588, 390, 50, 'faithfulness: does the judge find every\nclaim in the cited sources?', { tone: 'green', size: 15 });
    k.arrow(ret.cx, rec.y - 2, ret.cx, ret.bottom + 2, { color: k.TONES.green.stroke, dashed: true });
    k.arrow(ok.cx, fai.y - 2, ok.cx, ok.bottom + 2, { color: k.TONES.green.stroke, dashed: true });
  },
};
