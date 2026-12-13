// §6.1 — RAG end to end for the IT-help assistant: an indexing lane and a query lane.
module.exports = {
  name: 'llm17b_s6_rag_lanes',
  title: 'RAG in two lanes',
  desc: "RAG in two lanes. Indexing, once and on every article change: 1,200 help articles are parsed and chunked into about 2,400 chunks, embedded, and stored with their text, title, date and access rights. Every question: embed it with the same model, search for the 3 nearest chunks, build a prompt of rules, sources 1 to 3 and the question, and answer with citations.",
  width: 860,
  height: 470,
  draw(k) {
    k.title('RAG in two lanes', 'Index your documents ahead of time; then, for every question, retrieve, answer and cite.', { size: 22 });
    const T = k.TONES;
    const W = 142, G = 25, X = i => 32 + i * (W + G);

    k.group(20, 104, 820, 118, { tone: 'teal', label: 'Indexing · once, and on every article change', labelSize: 15 });
    const idx = [
      ['Help articles', '1,200 × ≈ 900\ntokens', 'gray'],
      ['Parse + chunk', '≈ 2,400\nchunks', 'teal'],
      ['Embed', 'one vector\nper chunk', 'teal'],
      ['Store', 'vector + text +\ntitle, date, access', 'teal'],
    ];
    idx.forEach(([l, s, tone], i) => {
      k.box(X(i), 122, i === 3 ? W + 40 : W, 84, { tone, label: l, sub: s, size: 16, subSize: 15 });
      if (i < 3) k.arrow(X(i) + W + 2, 164, X(i + 1) - 2, 164, { width: 2 });
    });

    k.group(20, 262, 820, 118, { tone: 'blue', label: 'Every question', labelSize: 15 });
    const q = [
      ['Question', '“VPN error 809\nafter the update”', 'gray'],
      ['Embed', 'the same\nmodel', 'blue'],
      ['Search', 'the 3 nearest\nchunks, ≈ 1,500', 'blue'],
      ['Prompt', 'rules + sources\n1–3 + question', 'violet'],
      ['Answer', 'grounded,\ncites “[1]”', 'green'],
    ];
    q.forEach(([l, s, tone], i) => {
      k.box(X(i), 280, W, 84, { tone, label: l, sub: s, size: 16, subSize: 15 });
      if (i < 4) k.arrow(X(i) + W + 2, 322, X(i + 1) - 2, 322, { width: 2 });
    });
    k.arrow(X(3) + 40, 208, X(2) + W / 2 + 20, 278, { width: 2.2, color: T.teal.stroke, label: 'search the index', labelSize: 15 });

    k.note(32, 398, 796, 56, 'Retrieval sets the ceiling: if the right chunk isn’t in the top results, no model can answer well.\nAnd bad retrieval gives a confident wrong answer.', { tone: 'yellow', size: 15 });
  },
};
