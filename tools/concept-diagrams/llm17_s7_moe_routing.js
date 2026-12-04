// MoE routing with 4 experts and top-2: router scores [2.0, 1.0, −1.0, 0.5]; experts 0 and 1
// are kept; gates = softmax(2.0, 1.0) = 0.73, 0.27; y = 0.73·E0(x) + 0.27·E1(x). Experts 2
// and 3 are stored but do no work for this token.
module.exports = {
  name: 'llm17_s7_moe_routing',
  title: 'Mixture of Experts: a router sends each token to its top-2 experts',
  desc: 'A token x enters a router, one small linear layer that gives one score per expert: 2.0 for expert 0, 1.0 for expert 1, −1.0 for expert 2 and 0.5 for expert 3. The top 2, experts 0 and 1, are switched on; their gates are the softmax of the two kept scores, 0.73 and 0.27. Experts 2 and 3 are drawn dashed and grey: they are stored in memory but do no work for this token. The output is y = 0.73 × E0(x) + 0.27 × E1(x). A note says all 4 experts are stored but only 2 compute; each expert is a full feed-forward network, while attention and embeddings are shared by every token.',
  width: 840,
  height: 540,
  draw(k) {
    k.title('Mixture of Experts: top-2 routing',
      'One MoE layer with 4 experts. Every expert is stored; only the chosen ones compute.', { size: 22 });
    k.box(60, 104, 100, 44, { tone: 'blue', label: 'token x', size: 17 });
    k.arrow(162, 126, 218, 126, { color: '#4b5563', width: 2.2 });
    k.box(220, 98, 200, 56, { tone: 'violet', label: 'Router', sub: 'one score per expert', size: 18, subSize: 15 });
    k.note(456, 96, 354, 62, 'Keep the top 2: experts 0 and 1.\nGates = softmax(2.0, 1.0) = 0.73, 0.27', { tone: 'yellow', size: 16 });

    const EW = 160, GAP = 40, EX = 60, EY = 250, EH = 66;
    const ex = i => EX + i * (EW + GAP);
    const experts = [
      { score: '2.0', on: true, gate: 'gate 0.73' },
      { score: '1.0', on: true, gate: 'gate 0.27' },
      { score: '−1.0', on: false, gate: 'off' },
      { score: '0.5', on: false, gate: 'off' },
    ];
    experts.forEach((e, i) => {
      const cx = ex(i) + EW / 2;
      k.arrow(320, 156, cx, EY - 4, {
        color: e.on ? '#16a34a' : '#9ca3af', width: e.on ? 2.8 : 1.8, dashed: !e.on,
        label: 'score ' + e.score, labelSize: 15, labelColor: e.on ? '#15803d' : '#6b7280',
      });
      k.box(ex(i), EY, EW, EH, {
        tone: e.on ? 'green' : 'gray', dashed: !e.on, label: 'Expert ' + i, sub: e.gate, size: 18, subSize: 16,
        subColor: e.on ? k.TONES.green.text : k.MUTED,
      });
    });
    // Blend the two chosen experts.
    const yB = 380;
    k.arrow(ex(0) + EW / 2, EY + EH + 2, 250, yB - 2, { color: '#16a34a', width: 2.6, label: '× 0.73', labelSize: 15 });
    k.arrow(ex(1) + EW / 2, EY + EH + 2, 370, yB - 2, { color: '#16a34a', width: 2.6, label: '× 0.27', labelSize: 15 });
    k.box(150, yB, 330, 52, { tone: 'green', label: 'y = 0.73 · E0(x) + 0.27 · E1(x)', size: 18 });
    k.text(ex(2) + EW + GAP / 2, EY + EH + 36, 'stored, but idle for this token', { size: 15, anchor: 'middle', italic: true, color: k.MUTED });

    k.note(30, 456, 780, 68,
      'Stored: all 4 experts. Computed: 2. Each expert is a full feed-forward network;\nattention, embeddings and norms are shared by every token.',
      { tone: 'yellow', size: 16 });
  },
};
