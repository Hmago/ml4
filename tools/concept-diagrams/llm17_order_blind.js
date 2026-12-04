// Why positions are needed: plain self-attention sees the tokens as an unordered
// bag, so "dog" gets the same vector in "dog bites man" and "man bites dog".
// Giving every token its position (added vector or RoPE rotation) separates them.
module.exports = {
  name: 'llm17_order_blind',
  title: 'Attention alone cannot see word order',
  desc: 'Top panel, without positions: the sentences "dog bites man" and "man bites dog" both reach attention as the same bag of tokens {bites, dog, man}, so the token "dog" ends up with exactly the same vector in both sentences, which is wrong. Bottom panel, with positions: each token carries its position (dog·0, bites·1, man·2 versus man·0, bites·1, dog·2), so "dog" at position 0 and "dog" at position 2 get different vectors. The position can be added as a vector or applied by rotating queries and keys (RoPE).',
  width: 820,
  height: 512,
  draw(k) {
    k.title('Attention alone cannot see word order',
      'Same tokens, different order → same result, until each token carries its position.', { size: 22 });

    const sentence = (x, y, words, w) => k.tokens(x, y, words.map(s => ({ label: s, tone: s.startsWith('dog') ? 'yellow' : 'blue' })), { w, h: 42, gap: 10, size: 17 });

    // Panel 1: no positions.
    k.group(24, 100, 772, 160, { tone: 'red', label: 'Without positions', labelSize: 16 });
    k.text(48, 145, 'A', { size: 16, weight: 700, color: k.MUTED });
    k.text(48, 217, 'B', { size: 16, weight: 700, color: k.MUTED });
    const a1 = sentence(68, 124, ['dog', 'bites', 'man'], 84);
    const b1 = sentence(68, 196, ['man', 'bites', 'dog'], 84);
    k.box(400, 126, 176, 104, { tone: 'gray', label: 'attention sees', sub: 'the same bag:\n{ bites, dog, man }', size: 16, subSize: 16, weight: 700, subColor: k.INK });
    k.arrow(a1[2].right + 8, a1[2].cy, 396, 160, { color: '#9ca3af', width: 2 });
    k.arrow(b1[2].right + 8, b1[2].cy, 396, 200, { color: '#9ca3af', width: 2 });
    k.arrow(580, 178, 610, 178, { color: '#4b5563', width: 2.2 });
    k.box(614, 126, 166, 104, { tone: 'red', label: '“dog” is the', sub: 'same vector in\nboth sentences ✗', size: 17, subSize: 16, subColor: k.TONES.red.text });

    // Panel 2: positions added.
    k.group(24, 290, 772, 200, { tone: 'green', label: 'With positions', labelSize: 16 });
    k.text(48, 335, 'A', { size: 16, weight: 700, color: k.MUTED });
    k.text(48, 401, 'B', { size: 16, weight: 700, color: k.MUTED });
    const a2 = sentence(68, 314, ['dog · 0', 'bites · 1', 'man · 2'], 100);
    const b2 = sentence(68, 380, ['man · 0', 'bites · 1', 'dog · 2'], 100);
    k.box(412, 318, 170, 96, { tone: 'gray', label: 'each token', sub: 'also carries\nits position', size: 16, subSize: 16, weight: 700, subColor: k.INK });
    k.arrow(a2[2].right + 8, a2[2].cy, 408, 350, { color: '#9ca3af', width: 2 });
    k.arrow(b2[2].right + 8, b2[2].cy, 408, 384, { color: '#9ca3af', width: 2 });
    k.arrow(586, 366, 610, 366, { color: '#4b5563', width: 2.2 });
    k.box(614, 318, 166, 96, { tone: 'green', label: '“dog · 0” ≠', sub: '“dog · 2”\ndifferent vectors ✓', size: 17, subSize: 16, subColor: k.TONES.green.text });
    k.text(410, 456, 'How: add a position vector to each token, or rotate q and k by position (RoPE).', { size: 16, anchor: 'middle', color: k.INK });
  },
};
