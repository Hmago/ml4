// RoPE in 2-D: q and k start as [1, 0] and are turned 30° per position. Their
// dot product is the cosine of the angle between them, so it depends only on the
// position gap: gap 1 → cos 30° = 0.866 (at positions 2/1 and at 5/4); gap 3 → cos 90° = 0.
module.exports = {
  name: 'llm17_rope',
  title: 'RoPE: turn q and k by position; the score depends only on the gap',
  desc: 'Three circles show a toy version of rotary position embedding (RoPE). A query q and a key k both start as [1, 0] and are turned 30 degrees per position. Left: query at position 2 (60 degrees) and key at position 1 (30 degrees) are 30 degrees apart, so the score is cos 30° = 0.866. Middle: query at position 5 (150 degrees) and key at position 4 (120 degrees) are also 30 degrees apart, so the score is again 0.866 — same gap, same score, wherever the pair sits. Right: query at position 4 (120 degrees) and key at position 1 (30 degrees) are 90 degrees apart, so the score is cos 90° = 0. Only queries and keys are turned; values are not.',
  width: 840,
  height: 520,
  draw(k) {
    k.title('RoPE: turn q and k by position — the score depends on the gap',
      'Toy version: 2-number vectors, q = k = [1, 0] before turning, 30° per position.', { size: 22 });
    const rad = d => (d * Math.PI) / 180;
    const panels = [
      { cx: 150, qPos: 2, kPos: 1, score: '0.866', good: true },
      { cx: 420, qPos: 5, kPos: 4, score: '0.866', good: true },
      { cx: 690, qPos: 4, kPos: 1, score: '0', good: false },
    ];
    const cy = 266, R = 96;
    const tip = (cx, deg, r) => [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))];
    panels.forEach(p => {
      const qa = p.qPos * 30, ka = p.kPos * 30, gap = p.qPos - p.kPos;
      k.text(p.cx, 112, `q at position ${p.qPos}, k at ${p.kPos}`, { size: 17, weight: 700, anchor: 'middle' });
      k.text(p.cx, 137, `gap = ${gap}`, { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
      k.line(p.cx - R - 14, cy, p.cx + R + 14, cy, { color: '#e5e7eb', width: 1.5 });
      k.line(p.cx, cy - R - 14, p.cx, cy + R + 14, { color: '#e5e7eb', width: 1.5 });
      k.circle(p.cx, cy, R, { stroke: '#d1d5db', sw: 1.5 });
      // Angle between the two vectors.
      const [ax1, ay1] = tip(p.cx, ka, 40), [ax2, ay2] = tip(p.cx, qa, 40);
      k.raw(`<path d="M${ax1.toFixed(1)},${ay1.toFixed(1)} A40,40 0 0 0 ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="none" stroke="#16a34a" stroke-width="2.5"/>`);
      const [lx, ly] = tip(p.cx, (qa + ka) / 2, 69);
      k.text(lx, ly, `${qa - ka}°`, { size: 15, weight: 700, anchor: 'middle', color: '#15803d' });
      const [kx, ky] = tip(p.cx, ka, R), [qx, qy] = tip(p.cx, qa, R);
      k.arrow(p.cx, cy, kx, ky, { color: '#7c3aed', width: 3.2 });
      k.arrow(p.cx, cy, qx, qy, { color: '#ea580c', width: 3.2 });
      const [klx, kly] = tip(p.cx, ka, R + 20), [qlx, qly] = tip(p.cx, qa, R + 20);
      k.text(klx, kly, 'k', { size: 19, weight: 750, anchor: 'middle', color: '#6d28d9' });
      k.text(qlx, qly, 'q', { size: 19, weight: 750, anchor: 'middle', color: '#c2410c' });
      k.text(p.cx, 394, `q turned ${qa}°, k turned ${ka}°`, { size: 16, anchor: 'middle', color: k.MUTED });
      k.text(p.cx, 422, `score = cos ${qa - ka}° = ${p.score}`, { size: 18, weight: 750, anchor: 'middle', color: p.good ? '#15803d' : '#b91c1c' });
    });
    k.note(30, 448, 780, 56,
      'Same gap → same score, wherever the pair sits. That is relative position.\nOnly q and k are turned; the values (what gets copied) are not.',
      { tone: 'yellow', size: 16 });
  },
};
