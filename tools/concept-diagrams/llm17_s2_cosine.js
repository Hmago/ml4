// Embeddings for §2.3: a token id picks one row of the table E (toy V = 6, d = 4),
// and cosine similarity compares directions: king–queen 0.807 (≈ 36°),
// king–dog 0.065 (≈ 86°). Angles are drawn to scale.
module.exports = {
  name: 'llm17_s2_cosine',
  title: 'An embedding is a row lookup; similarity is an angle',
  desc: 'Left: a toy embedding table E with 6 rows (king, queen, man, woman, dog, cat) and 4 columns of made-up numbers; the token id of "king" picks the row [0.9, 0.4, 0.9, 0.0]. Right: the directions of three vectors drawn to scale. King and queen are about 36 degrees apart, cosine 0.807; king and dog are about 86 degrees apart, cosine 0.065. Cosine is the dot product divided by both lengths: 1.37 / (1.334 × 1.273) = 0.807. Cosine 1 means the same direction, 0 unrelated, −1 opposite.',
  width: 820,
  height: 470,
  draw(k) {
    k.title('An embedding is a row lookup; similarity is an angle',
      'Toy table: V = 6 tokens, d = 4 numbers each (made-up values).', { size: 22 });
    const E = [
      ['king', [0.9, 0.4, 0.9, 0.0]],
      ['queen', [0.9, -0.4, 0.8, 0.1]],
      ['man', [0.1, 0.5, 0.9, 0.0]],
      ['woman', [0.1, -0.4, 0.9, 0.1]],
      ['dog', [0.0, 0.2, 0.0, 0.9]],
      ['cat', [0.0, -0.1, 0.1, 0.9]],
    ];
    const TX = 150, TY = 132, RH = 38, CW = 54;
    k.text(TX, 108, 'table E  (V rows × d columns)', { size: 16, weight: 700, color: k.TONES.violet.text });
    E.forEach(([w, v], r) => {
      const y = TY + r * RH;
      const hot = r === 0;
      k.rect(TX, y, CW * 4 + 70, RH - 4, { fill: hot ? k.TONES.yellow.fill : k.TONES.violet.fill, stroke: hot ? k.TONES.yellow.stroke : '#c4b5fd', sw: hot ? 2.2 : 1, r: 6 });
      k.text(TX + 10, y + (RH - 4) / 2, w, { size: 16, weight: 700, color: hot ? k.TONES.yellow.text : k.TONES.violet.text });
      v.forEach((n, c) => k.text(TX + 70 + c * CW + CW / 2, y + (RH - 4) / 2, n.toFixed(1), { size: 16, anchor: 'middle', color: k.INK, weight: hot ? 700 : 400 }));
    });
    k.text(30, TY + 6, 'id of', { size: 15, color: k.MUTED });
    k.text(30, TY + 26, '“king”', { size: 16, weight: 700, color: k.TONES.blue.text });
    k.arrow(86, TY + 17, TX - 6, TY + 17, { width: 2.4, color: '#2563eb' });
    k.text(TX, TY + 6 * RH + 16, 'a lookup: no arithmetic', { size: 15, italic: true, color: k.MUTED });

    // Right: directions to scale.
    const OX = 628, OY = 334, L = 150;
    const deg = Math.PI / 180;
    const ang = { king: 100, queen: 100 - 36.2, dog: 100 + 86.3 };
    const pt = (a, r = L) => [OX + r * Math.cos(a * deg), OY - r * Math.sin(a * deg)];
    const arc = (a1, a2, r, color) => {
      const [x1, y1] = pt(a1, r), [x2, y2] = pt(a2, r);
      k.raw(`<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 0 ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2"/>`);
    };
    arc(ang.queen, ang.king, 58, '#16a34a');
    arc(ang.king, ang.dog, 40, '#dc2626');
    const vec = (name, tone) => {
      const [x, y] = pt(ang[name]);
      k.arrow(OX, OY, x, y, { color: k.TONES[tone].stroke, width: 3 });
      const [lx, ly] = pt(ang[name], L + 22);
      k.text(lx, ly, name, { size: 17, weight: 700, anchor: 'middle', color: k.TONES[tone].text });
    };
    vec('king', 'violet'); vec('queen', 'violet'); vec('dog', 'gray');
    k.circle(OX, OY, 4, { fill: '#111827', stroke: '#111827' });
    k.text(722, 252, '36°\ncos 0.807', { size: 16, weight: 700, color: k.TONES.green.text });
    k.text(548, 262, '86°\ncos 0.065', { size: 16, weight: 700, color: k.TONES.red.text, anchor: 'end' });

    k.note(30, 396, 760, 56,
      'cos(king, queen) = king·queen ÷ (|king| |queen|) = 1.37 ÷ (1.334 × 1.273) = 0.807\n1 = same direction · 0 = unrelated · −1 = opposite',
      { tone: 'green', size: 15 });
  },
};
