// Causal mask on the section's 3-token example ("The cat sat", same Q = K as the
// Q·K·V figure). Panel 1: scaled scores with −∞ added above the diagonal.
// Panel 2: softmax → blocked cells are exactly 0, rows still sum to 1.
// Panel 3: the same tokens with no mask (encoder) for comparison.
// Numbers checked by hand: causal rows 1 | 0.378 0.622 | 0.307 0.186 0.507.
module.exports = {
  name: 'llm17_causal_mask',
  title: 'The causal mask: no peeking at future tokens',
  desc: 'Three 3 by 3 grids for the tokens "The cat sat"; each row is the token doing the looking, each column a token it may look at. Panel 1, scores plus mask: the scaled scores are 1 for The; 0.5 and 1 for cat; 0.5, 0 and 1 for sat; every cell above the diagonal (a future token) gets minus infinity. Panel 2, causal weights after softmax: The 1, 0, 0; cat 0.378, 0.622, 0; sat 0.307, 0.186, 0.507 — blocked cells are exactly 0 and every row still sums to 1. Panel 3, no mask as in an encoder such as BERT: The 0.452, 0.274, 0.274; cat 0.307, 0.507, 0.186; sat 0.307, 0.186, 0.507. The row for "The" changes from 0.452 / 0.274 / 0.274 to 1 / 0 / 0; the row for "sat", the last token, is the same in both because it has no future to hide.',
  width: 820,
  height: 492,
  draw(k) {
    k.title('The causal mask: no peeking at future tokens',
      'Row = the token doing the looking. Column = the token it looks at.', { size: 22 });
    const labels = ['The', 'cat', 'sat'];
    const cell = 60, gy = 162;
    const common = { cell, colLabels: labels, labelSize: 16, valueSize: 17 };
    const panelTitle = (g, s) => k.text(g.x + g.w / 2, 112, s, { size: 17, weight: 700, anchor: 'middle' });
    const caption = (g, a, b) => {
      k.text(g.x + g.w / 2, gy + 3 * cell + 26, a, { size: 16, anchor: 'middle', weight: 600 });
      k.text(g.x + g.w / 2, gy + 3 * cell + 49, b, { size: 15, anchor: 'middle', color: k.MUTED });
    };

    const g1 = k.grid(84, gy, [[1, null, null], [0.5, 1, null], [0.5, 0, 1]], {
      ...common, rowLabels: labels, tone: 'gray', max: 1, format: v => String(v),
      maskLabel: '−∞', maskFill: '#fee2e2', maskStroke: '#fca5a5', maskColor: '#b91c1c', maskWeight: 700,
    });
    panelTitle(g1, '1 · Scores + mask');
    caption(g1, '−∞ above the diagonal', '(future tokens)');

    k.text(310, gy + 1.5 * cell - 22, 'softmax', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.arrow(274, gy + 1.5 * cell, 346, gy + 1.5 * cell, { color: '#ea580c', width: 2.6 });

    const g2 = k.grid(356, gy, [[1, null, null], [0.378, 0.622, null], [0.307, 0.186, 0.507]], {
      ...common, tone: 'orange', max: 1, format: v => (v === 1 ? '1' : v.toFixed(3)),
      maskLabel: '0', maskColor: '#6b7280', highlight: [[0, 0], [0, 1], [0, 2]],
    });
    panelTitle(g2, '2 · Causal weights');
    caption(g2, 'blocked → exactly 0', 'each row still sums to 1');

    k.line(580, 100, 580, 400, { color: '#d1d5db', width: 1.5, dashed: true });

    const g3 = k.grid(612, gy, [[0.452, 0.274, 0.274], [0.307, 0.507, 0.186], [0.307, 0.186, 0.507]], {
      ...common, tone: 'violet', max: 1, format: v => v.toFixed(3), highlight: [[0, 0], [0, 1], [0, 2]],
    });
    panelTitle(g3, 'No mask (encoder)');
    caption(g3, 'everyone sees everyone', 'good for reading, not writing');

    k.note(30, 418, 760, 58,
      '“The” goes from 0.452 / 0.274 / 0.274 (no mask) to 1 / 0 / 0 (causal).\n“sat” is last, so it has no future to hide: its row is the same in both.',
      { tone: 'yellow', size: 16 });
  },
};
