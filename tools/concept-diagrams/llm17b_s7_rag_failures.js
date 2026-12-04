// §7.3 — a production RAG pipeline for the IT-help assistant, with the six failure points marked.
// Indexing: 1,200 articles (≈900 tokens each) → parse + chunk (≈2,400 chunks at 512/100) → embed + index.
// Query: question → rewrite → hybrid retrieve (keywords + vectors, RRF, top 20) → rerank, keep 3
//        → answer with citations → faithfulness check → reply (or "not in the articles" → human).
// Failures: 1 split fact, 2 stale index, 3 retrieval miss, 4 permission leak, 5 lost in the middle, 6 ignored context.
module.exports = {
  name: 'llm17b_s7_rag_failures',
  title: 'A production RAG pipeline, and where it breaks',
  desc: 'The IT-help assistant\'s RAG pipeline with six failure points marked in red. Indexing runs once and again on every article change: 1,200 help-desk articles of about 900 tokens each are parsed and chunked into about 2,400 chunks carrying title, date and access metadata, then embedded and indexed as vectors plus keywords. Every question then flows through query rewriting (for example adding the filter Windows), hybrid retrieval (keyword and vector search fused with reciprocal rank fusion, top 20, filtered by access), a reranker that keeps the best 3, an answer that cites sources 1 to 3, and a faithfulness check before the reply, which may instead say the articles do not cover it and hand off to a human. Failure 1, split fact, enters at chunking: fix with structure-aware chunks and overlap. Failure 2, stale index, enters at indexing: re-index on every change and date each chunk. Failure 3, retrieval miss, enters at retrieval: fix with hybrid search and query rewriting. Failure 4, permission leak, also at retrieval: filter by access inside the search. Failure 5, lost in the middle, at ranking: rerank and keep the best 3, best first. Failure 6, ignored context, at the answer: grounding rules and a faithfulness check.',
  width: 860,
  height: 736,
  draw(k) {
    const T = k.TONES;
    k.title('A production RAG pipeline, and where it breaks',
      'Red markers show where each failure enters. Its fix sits at the same step.', { size: 22, subSize: 16 });

    const W = 176, G = 34, X = [32, 32 + W + G, 32 + 2 * (W + G), 32 + 3 * (W + G)];
    const H = 80, R1 = 122, R2 = 300, R3 = 432;

    k.group(18, R1 - 24, 824, H + 44, { tone: 'teal', label: 'Indexing: once, then on every article change', labelSize: 15 });
    k.group(18, R2 - 24, 824, R3 + H + 20 - (R2 - 24), { tone: 'blue', label: 'Every question', labelSize: 15 });

    const b = (c, y, tone, label, sub) => k.box(X[c], y, W, H, { tone, label, sub, size: 17, subSize: 15 });
    const art = b(0, R1, 'blue', 'Help articles', '1,200 × ≈ 900\ntokens');
    const chk = b(1, R1, 'orange', 'Parse + chunk', '≈ 2,400 chunks with\ntitle, date, access');
    const idx = b(2, R1, 'teal', 'Embed + index', 'vectors +\nkeywords');
    k.note(X[3], R1, W, H, 'Article edited?\nRe-chunk and re-\nembed only its chunks.', { tone: 'yellow', size: 15 });

    const q = b(0, R2, 'blue', 'Question', '“VPN error 809\nafter the update…”');
    const rw = b(1, R2, 'orange', 'Rewrite query', 'search terms +\nfilter: Windows');
    const hy = b(2, R2, 'orange', 'Hybrid retrieve', 'keywords + vectors,\nRRF → top 20');
    const rr = b(3, R2, 'orange', 'Rerank', 'cross-encoder,\nkeep best 3');

    const an = b(3, R3, 'green', 'Answer + cite', 'only from\nsources [1]–[3]');
    const fc = b(2, R3, 'green', 'Faithfulness check', 'is every claim\nbacked by a source?');
    const rp = b(1, R3, 'green', 'Reply', 'or “not in the articles”\n→ hand off to a human');
    k.note(X[0], R3, W, H, 'Log every step for\nevals and tracing\n(§10.4).', { tone: 'gray', size: 15 });

    const AC = '#4b5563';
    k.arrow(art.right + 3, R1 + H / 2, chk.x - 3, R1 + H / 2, { color: AC });
    k.arrow(chk.right + 3, R1 + H / 2, idx.x - 3, R1 + H / 2, { color: AC });
    k.arrow(idx.cx, R1 + H + 3, hy.cx, R2 - 3, { color: T.teal.stroke, label: 'search', labelSize: 15, labelColor: T.teal.text });
    k.arrow(q.right + 3, R2 + H / 2, rw.x - 3, R2 + H / 2, { color: AC });
    k.arrow(rw.right + 3, R2 + H / 2, hy.x - 3, R2 + H / 2, { color: AC });
    k.arrow(hy.right + 3, R2 + H / 2, rr.x - 3, R2 + H / 2, { color: AC });
    k.arrow(rr.cx, R2 + H + 3, an.cx, R3 - 3, { color: AC });
    k.arrow(an.x - 3, R3 + H / 2, fc.right + 3, R3 + H / 2, { color: AC });
    k.arrow(fc.x - 3, R3 + H / 2, rp.right + 3, R3 + H / 2, { color: AC });

    // Red failure markers on the box corners.
    const mark = (x, y, n) => {
      k.circle(x, y, 15, { fill: T.red.stroke, stroke: '#ffffff', sw: 2.5 });
      k.text(x, y + 0.5, String(n), { size: 16, weight: 800, anchor: 'middle', color: '#ffffff' });
    };
    mark(chk.right - 6, R1 - 4, 1);
    mark(idx.right - 6, R1 - 4, 2);
    mark(hy.right - 40, R2 - 4, 3);
    mark(hy.right - 6, R2 - 4, 4);
    mark(rr.right - 6, R2 - 4, 5);
    mark(an.right - 6, R3 - 4, 6);

    // Legend: failure → fix.
    const LY = R3 + H + 44;
    k.text(32, LY, 'Failure → fix', { size: 17, weight: 750 });
    const items = [
      ['Split fact', 'chunk on structure; add overlap (§7.2)'],
      ['Stale index', 're-index on every change; date each chunk'],
      ['Retrieval miss', 'hybrid search; rewrite the query'],
      ['Permission leak', 'filter by access inside the search'],
      ['Lost in the middle', 'rerank; keep the best 3, best first'],
      ['Ignored context', 'grounding rules; faithfulness check'],
    ];
    items.forEach(([name, fix], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 32 + col * 414, y = LY + 34 + row * 54;
      mark(x + 15, y + 8, i + 1);
      k.text(x + 40, y, name, { size: 16, weight: 700, color: T.red.text });
      k.text(x + 40, y + 21, fix, { size: 15, color: k.INK });
    });
  },
};
