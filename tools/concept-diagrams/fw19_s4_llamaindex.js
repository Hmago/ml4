// Ch 19 §4.1 — LlamaIndex on the IT-help articles: ingest once (reader → chunk → embed → vector store),
// then a two-step Workflow per question: `write` retrieves the top 5 chunks and answers with a citation,
// `check` sends an answer without a citation to a person. Numbers from the chapter's worked example.
module.exports = {
  name: 'fw19_s4_llamaindex',
  title: 'LlamaIndex: ingest once, retrieve for every question',
  desc: "Top, ingest once: the 1,200 articles pass a reader or LlamaParse, are cut into 512-token chunks with 100 overlap, embedded, and stored as about 2,400 chunks in pgvector. Bottom, a two-step Workflow per question: for Asha's VPN error 809, write retrieves the top 5 chunks, KB-0809 first, and answers with a citation; check sends any answer without a citation to a person. Note: set the embedding model, chunking and top-k yourself.",
  width: 860,
  height: 520,
  draw(k) {
    k.title('LlamaIndex: ingest once, retrieve for every question',
      'IT-help: the 1,200 help-desk articles, and Asha\u2019s VPN question.', { size: 22 });

    // Band A: ingest.
    k.group(14, 100, 832, 132, { tone: 'teal', label: 'Ingest once, ahead of time', labelSize: 15 });
    const ing = [
      { l: '1,200 articles', s: 'PDF · DOCX ·\nPPTX · MD', tone: 'gray' },
      { l: 'Reader', s: 'or LlamaParse\nfor scans', tone: 'teal' },
      { l: 'Chunk', s: '512 tokens,\n100 overlap', tone: 'teal' },
      { l: 'Embed', s: 'one vector\nper chunk', tone: 'violet' },
      { l: 'Vector store', s: '≈ 2,400 chunks\nin pgvector', tone: 'teal' },
    ];
    const IW = 146, IG = 20;
    const ib = ing.map((b, i) => k.box(28 + i * (IW + IG), 122, IW, 90, { tone: b.tone, label: b.l, sub: b.s, size: 16, subSize: 15, subColor: k.INK }));
    ib.forEach((b, i) => { if (i < ib.length - 1) k.arrow(b.right + 1, b.cy, ib[i + 1].x - 1, b.cy, { width: 2 }); });

    // Band B: per question, a Workflow.
    k.group(14, 270, 832, 168, { tone: 'orange', label: 'Every question: a Workflow with two steps', labelSize: 15 });
    const q = k.box(28, 316, 140, 90, { tone: 'blue', label: 'Asha', sub: 'VPN error 809:\nhow to fix?', size: 16, subSize: 15, subColor: k.INK });
    k.group(186, 294, 380, 128, { tone: 'orange', label: 'write', labelSize: 15 });
    const ret = k.box(200, 316, 160, 90, { tone: 'orange', label: 'Retrieve', sub: 'top 5, KB-0809\nfirst · ≈ 2,500 tok', size: 16, subSize: 15, subColor: k.INK });
    const ans = k.box(384, 316, 168, 90, { tone: 'green', label: 'Answer', sub: '\u201cSwitch to SSTP\n(port 443)\u201d [KB-0809]', size: 16, subSize: 15, subColor: k.INK });
    k.group(584, 294, 248, 128, { tone: 'orange', label: 'check', labelSize: 15 });
    const chk = k.box(598, 316, 104, 90, { tone: 'yellow', label: 'Citation?', size: 16 });
    const ok = k.box(722, 316, 96, 40, { tone: 'green', label: 'yes: ok', size: 15 });
    const no = k.box(722, 366, 96, 40, { tone: 'red', label: 'no: person', size: 15 });

    k.arrow(q.right + 2, q.cy, ret.x - 2, q.cy, { width: 2 });
    k.arrow(ret.right + 2, ret.cy, ans.x - 2, ret.cy, { width: 2 });
    k.arrow(ans.right + 2, ans.cy, chk.x - 2, ans.cy, { width: 2 });
    k.arrow(chk.right + 2, chk.cy - 12, ok.x - 2, ok.cy, { width: 1.8, color: k.TONES.green.stroke });
    k.arrow(chk.right + 2, chk.cy + 12, no.x - 2, no.cy, { width: 1.8, color: k.TONES.red.stroke });
    k.arrow(ib[4].cx, ib[4].bottom + 2, ret.cx + 40, ret.y - 2, { width: 2, dashed: true, color: k.TONES.teal.stroke, label: 'search', labelSize: 15, labelColor: k.TONES.teal.text });

    k.note(14, 454, 832, 48, 'Defaults are a demo: set the embedding model, chunking and top-k yourself, and keep the index in a vector store.', { tone: 'yellow', size: 15 });
  },
};
