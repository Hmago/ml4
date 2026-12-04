// §10.4 The four RAG metrics as links between four texts: question, retrieved
// chunks, answer and reference answer. IT-help VPN example: chunks ranked
// relevant, not, relevant → context precision (1 + 2/3) / 2 = 0.83;
// 3 of 4 reference steps in the chunks → context recall 0.75;
// 4 of 5 answer claims backed by the chunks → faithfulness 0.80.
module.exports = {
  name: 'llm17b_s10_rag_metrics',
  title: 'Four RAG metrics: which two texts each one compares',
  desc: 'Four boxes: the question ("VPN error 809 after the update…") at top left, the answer (5 claims, 4 backed by the chunks) at top right, the retrieved chunks (the top 3 after reranking; chunks 1 and 3 are relevant) in the middle, and a dashed reference answer (4 fix steps written by IT staff) at the bottom. Each line between two boxes is a metric. Question to answer, green: answer relevance, does it answer the question? Question to chunks, orange: context precision, are the relevant chunks ranked first? 0.83. Chunks to answer, green: faithfulness, are the claims backed by the chunks? 0.80. Reference to chunks, orange and dashed: context recall, are the reference facts in the chunks? 0.75. A note explains: orange retrieval metrics mean fix search if low (section 7.3); green answer metrics mean fix the prompt or model if low; dashed means a reference answer is needed, so the golden set only, not live traffic.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('Four RAG metrics: which two texts each one compares',
      'Example values from the IT-help VPN question. Each line is one metric.', { size: 22 });
    const O = k.TONES.orange.stroke, G = k.TONES.green.stroke;

    const q = { x: 40, y: 100, w: 220, h: 92 };
    const a = { x: 600, y: 100, w: 220, h: 92 };
    const c = { x: 320, y: 340, w: 220, h: 92 };
    const r = { x: 320, y: 530, w: 220, h: 84 };

    // Lines first, so the metric cards sit on top of them.
    k.line(q.x + q.w, q.y + q.h / 2, a.x, a.y + a.h / 2, { color: G, width: 3 });
    k.line(q.x + 150, q.y + q.h, c.x + 40, c.y, { color: O, width: 3 });
    k.line(c.x + c.w - 40, c.y, a.x + 70, a.y + a.h, { color: G, width: 3 });
    k.line(c.x + c.w / 2, c.y + c.h, r.x + r.w / 2, r.y, { color: O, width: 3, dashed: true });

    k.box(q.x, q.y, q.w, q.h, { tone: 'blue', label: 'Question', sub: '“VPN error 809 after\nthe update…”', subSize: 15 });
    k.box(a.x, a.y, a.w, a.h, { tone: 'green', label: 'Answer', sub: '5 claims, 4 backed\nby the chunks', subSize: 15 });
    k.box(c.x, c.y, c.w, c.h, { tone: 'violet', label: 'Retrieved chunks', sub: 'top 3 after reranking;\nchunks 1 and 3 relevant', subSize: 15 });
    k.box(r.x, r.y, r.w, r.h, { tone: 'gray', dashed: true, label: 'Reference answer', sub: '4 fix steps written\nby IT staff', subSize: 15 });

    // Metric cards.
    k.box(305, 118, 250, 58, { tone: 'green', label: 'Answer relevance', sub: 'does it answer the question?', size: 16, subSize: 15 });
    k.box(150, 236, 236, 58, { tone: 'orange', label: 'Context precision', sub: 'relevant chunks first? 0.83', size: 16, subSize: 15 });
    k.box(476, 236, 236, 58, { tone: 'green', label: 'Faithfulness', sub: 'claims backed by chunks? 0.80', size: 16, subSize: 15 });
    k.box(452, 452, 250, 58, { tone: 'orange', label: 'Context recall', sub: 'reference facts in chunks? 0.75', size: 16, subSize: 15 });

    k.note(36, 456, 262, 158,
      'Orange = retrieval metrics:\nif low, fix search (§7.3).\nGreen = answer metrics:\nif low, fix prompt or model.\nDashed = needs a reference,\nso golden set only.',
      { tone: 'yellow', size: 15 });
  },
};
