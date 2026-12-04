// Ch 19b §2.1 — the IT-help RAG assistant designed at company scale (Ch 34 S5 method):
// a "keep it fresh" ingestion band that tags every chunk with its audience, and a numbered
// request path that filters by who is asking, rewrites follow-ups, searches hybrid, reranks,
// abstains when evidence is thin, answers with checked citations and logs for evals.
module.exports = {
  name: 'lab19b_s02_hld',
  title: 'IT-help assistant: the RAG design at company scale',
  desc: 'High-level design of the IT-help RAG assistant in two bands plus a store. Top band, keep it fresh, runs when content changes: sources (help-desk articles, outage notices, later resolved tickets) go to connectors (a webhook on publish plus a nightly sweep, with an audience tag per document), then parse, redact and chunk (split at headings, 300 to 600 tokens, title and section on every chunk), then embed (only changed chunks, with the same model used for questions), into the search store, which holds chunks, vectors, a keyword index and audience tags. Bottom band, answer a question, runs on every message, numbered in order: an employee asks in Teams or the IT portal; 1 the chat API signs them in with single sign-on, looks up their groups and keeps the conversation; 2 a small model rewrites a follow-up into a standalone question; 3 hybrid search takes the top 20 by vector and the top 20 by keyword, both filtered to the audiences the user may see, and fuses them by rank; 4 a reranker keeps the best 5, one per article; 5 if the evidence is too weak, the assistant says it is not in the articles and offers to open a ticket; otherwise 6 the model answers with cited article ids, streamed; 7 a guard checks every citation is one of the five sources, removes personal data and checks links; then the cited answer reaches the employee. Footer, 8: every question is logged with the rewritten query, chunk ids and scores, the answer and its cost; a golden set runs nightly; thumbs, the abstain rate and tickets opened after an answer are tracked.',
  width: 860,
  height: 730,
  draw(k) {
    k.title('IT-help assistant: the RAG design at company scale',
      'Ingestion tags every chunk with who may see it; every question is filtered by who is asking.', { size: 22, subSize: 15 });

    // ── Keep it fresh ──
    k.group(20, 96, 820, 132, { tone: 'teal', label: 'Keep it fresh · runs when content changes', labelSize: 15 });
    const AY = 130, AH = 78, AW = 178;
    const ax = [36, 240, 444, 648];
    const A1 = k.box(ax[0], AY, AW, AH, { tone: 'gray', label: 'Sources', sub: 'help-desk articles\noutage notices\nresolved tickets (later)', size: 16, subSize: 13, fill: '#ffffff' });
    const A2 = k.box(ax[1], AY, AW, AH, { tone: 'gray', label: 'Connectors', sub: 'webhook on publish\n+ nightly sweep\naudience tag per doc', size: 16, subSize: 13, fill: '#ffffff' });
    const A3 = k.box(ax[2], AY, AW, AH, { tone: 'gray', label: 'Parse · redact · chunk', sub: 'split at headings\n300–600 tokens\ntitle + section on each', size: 16, subSize: 13, fill: '#ffffff' });
    const A4 = k.box(ax[3], AY, AW, AH, { tone: 'gray', label: 'Embed', sub: 'changed chunks only\nsame model as questions', size: 16, subSize: 13, fill: '#ffffff' });
    k.arrow(A1.right + 2, A1.cy, A2.x - 2, A2.cy);
    k.arrow(A2.right + 2, A2.cy, A3.x - 2, A3.cy);
    k.arrow(A3.right + 2, A3.cy, A4.x - 2, A4.cy);

    // ── Store ──
    const ST = k.box(560, 250, 266, 62, { tone: 'blue', label: 'Search store', sub: 'chunks · vectors · keywords · audience', size: 17, subSize: 13 });
    k.arrow(A4.cx + 20, A4.bottom + 2, A4.cx + 20, ST.y - 2);

    // ── Answer a question ──
    k.group(20, 330, 820, 312, { tone: 'orange', label: 'Answer a question · every message', labelSize: 15 });
    const R1 = 366, R2 = 466, R3 = 566, H = 70;
    const E = k.box(36, R1, 150, H, { tone: 'blue', label: 'Employee', sub: 'Teams or IT portal', size: 16, subSize: 13 });
    const B1 = k.box(214, R1, 186, H, { tone: 'gray', label: '① Chat API', sub: 'sign-in → groups\nkeeps the conversation', size: 16, subSize: 13, fill: '#ffffff' });
    const B2 = k.box(428, R1, 186, H, { tone: 'gray', label: '② Rewrite', sub: 'follow-up → standalone\nquestion (small model)', size: 16, subSize: 13, fill: '#ffffff' });
    const B3 = k.box(642, R1, 184, H, { tone: 'gray', label: '③ Hybrid search', sub: 'vector 20 + keyword 20\nonly allowed audiences', size: 16, subSize: 13, fill: '#ffffff' });
    k.arrow(E.right + 2, E.cy, B1.x - 2, B1.cy);
    k.arrow(B1.right + 2, B1.cy, B2.x - 2, B2.cy);
    k.arrow(B2.right + 2, B2.cy, B3.x - 2, B3.cy);
    k.arrow(B3.cx, ST.bottom + 2, B3.cx, B3.y - 2, { color: '#2563eb' });

    const B4 = k.box(642, R2, 184, H, { tone: 'gray', label: '④ Rerank', sub: 'top 20 → best 5\none per article', size: 16, subSize: 13, fill: '#ffffff' });
    const B5 = k.box(428, R2, 186, H, { tone: 'yellow', label: '⑤ Enough evidence?', sub: 'scores above the bar', size: 16, subSize: 13 });
    const B6 = k.box(214, R2, 186, H, { tone: 'orange', label: '⑥ Model', sub: 'answer + cited article\nids, streamed', size: 16, subSize: 13 });
    k.arrow(B3.cx, B3.bottom + 2, B4.cx, B4.y - 2);
    k.arrow(B4.x - 2, B4.cy, B5.right + 2, B5.cy);
    k.arrow(B5.x - 2, B5.cy, B6.right + 2, B6.cy);

    const AB = k.box(428, R3, 186, 58, { tone: 'red', label: 'Not in the articles', sub: 'offer to open a ticket', size: 15, subSize: 13 });
    k.arrow(B5.cx, B5.bottom + 2, AB.cx, AB.y - 2, { label: 'no', labelSize: 13 });
    const B7 = k.box(214, R3, 186, H - 6, { tone: 'gray', label: '⑦ Guard', sub: 'citations ∈ the 5 · no PII\nlinks checked', size: 16, subSize: 13, fill: '#ffffff' });
    k.arrow(B6.cx, B6.bottom + 2, B7.cx, B7.y - 2);
    const OUT = k.box(36, R3, 150, H - 6, { tone: 'green', label: 'Cited answer', sub: '"… [KB-0809]"', size: 16, subSize: 13 });
    k.arrow(B7.x - 2, B7.cy, OUT.right + 2, OUT.cy);

    // ── Logs + evals ──
    k.note(20, 656, 820, 58,
      '⑧ Log every question: rewritten query, chunk ids + scores, answer, cost.\nRun the golden set nightly; track thumbs, the abstain rate and tickets opened after an answer.',
      { tone: 'gray', size: 14 });
  },
};
