// §4.4 — greedy vs beam search on a tiny made-up model (the tree from the
// chapter's beam example). Greedy: 0.5 × 0.4 × 0.35 × 0.5 = 0.035.
// Beam (width 2) keeps "a" alive and finds 0.4 × 0.9 × 0.5 = 0.18.
module.exports = {
  name: 'llm17_s4_beam',
  title: 'Greedy vs beam search on a toy model',
  desc: 'A tree of next-token probabilities for a tiny made-up model. From the start, "the" has 0.5, "a" 0.4 and "one" 0.1. After "the": cat 0.4, dog 0.3, bird 0.3. After "the cat": sat 0.35, ran 0.33, sleeps 0.32. After "the cat sat": end of sequence 0.5. After "a": cat 0.9, dog 0.1. After "a cat": end of sequence 0.5. Greedy always takes the most likely next token and follows the/cat/sat/end for 0.5 × 0.4 × 0.35 × 0.5 = 0.035. Beam search with width 2 keeps the two best partial sentences, so "a" stays alive and it finds "a cat" then end, 0.4 × 0.9 × 0.5 = 0.18, five times more likely.',
  width: 840,
  height: 544,
  draw(k) {
    k.title('Greedy vs beam search on a toy model',
      'Orange = greedy’s path. Green = what beam search (width 2) finds. Grey = dropped.', { size: 22 });
    const W = 112, H = 46;
    const node = (x, y, label, tone, h = H) => k.box(x, y, W, h, { tone, label, size: 17, r: 10, dashed: tone === 'gray', subColor: k.MUTED });
    const COL = [150, 300, 450, 600];
    const start = k.box(28, 212, 84, H, { tone: 'blue', label: 'start', size: 17 });

    const g1 = node(COL[0], 110, 'the  0.5', 'orange');
    const g2 = node(COL[1], 110, 'cat  0.4', 'orange');
    const g3 = node(COL[2], 110, 'sat  0.35', 'orange');
    const g4 = node(COL[3], 110, '</s>  0.5', 'orange');
    const x2 = node(COL[1], 178, 'dog  0.3\nbird  0.3', 'gray', 58);
    const x3 = node(COL[2], 178, 'ran  0.33\nsleeps  0.32', 'gray', 58);

    const b1 = node(COL[0], 300, 'a  0.4', 'green');
    const b2 = node(COL[1], 300, 'cat  0.9', 'green');
    const b3 = node(COL[2], 300, '</s>  0.5', 'green');
    const y2 = node(COL[1], 368, 'dog  0.1', 'gray');
    const o1 = node(COL[0], 400, 'one  0.1', 'gray');

    const OR = '#ea580c', GR = '#16a34a', GY = '#9ca3af';
    const edge = (a, b, color, dashed = false) => k.arrow(a.right + 2, a.cy, b.x - 3, b.cy, { color, width: color === GY ? 1.8 : 2.6, dashed });
    edge(start, g1, OR); edge(g1, g2, OR); edge(g2, g3, OR); edge(g3, g4, OR);
    edge(g1, x2, GY, true); edge(g2, x3, GY, true);
    edge(start, b1, GR); edge(b1, b2, GR); edge(b2, b3, GR);
    edge(b1, y2, GY, true); edge(start, o1, GY, true);

    k.text(g4.right + 12, g4.cy - 12, 'greedy', { size: 15, weight: 650, color: k.TONES.orange.text });
    k.text(g4.right + 12, g4.cy + 12, '= 0.035', { size: 18, weight: 750, color: k.TONES.orange.text });
    k.text(b3.right + 12, b3.cy - 12, 'beam, best', { size: 15, weight: 650, color: k.TONES.green.text });
    k.text(b3.right + 12, b3.cy + 12, '= 0.18', { size: 18, weight: 750, color: k.TONES.green.text });

    k.note(28, 466, 784, 62,
      'Greedy: 0.5 × 0.4 × 0.35 × 0.5 = 0.035 — “the” looked best at step 1, but everything after it is uncertain.\nBeam keeps the 2 best partial sentences, so “a” survives: 0.4 × 0.9 × 0.5 = 0.18, five times more likely.',
      { tone: 'yellow', size: 16 });
  },
};
