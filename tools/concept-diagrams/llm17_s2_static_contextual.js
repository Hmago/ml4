// Static vs contextual embeddings for §2.3: "bank" gets the same row of the
// table in both sentences (cosine 1), but after the Transformer blocks the two
// vectors point different ways. Two made-up meaning axes: money and nature.
module.exports = {
  name: 'llm17_s2_static_contextual',
  title: 'Static at the table, contextual after the blocks',
  desc: 'The word "bank" in two sentences: "The bank by the river was steep." and "The bank approved the loan." Each vector is drawn on two made-up meaning axes, money (to the right) and nature (upwards). Left panel, the embedding table: both sentences look up the same row, so "bank" starts as the same vector [0.5, 0.5] in both; cosine 1.00. Right panel, after the Transformer blocks: attention has mixed in the neighbours, so the river sentence\'s "bank" points towards nature [0.1, 0.9] and the loan sentence\'s "bank" towards money [0.9, 0.1]; cosine 0.22. Illustrative numbers.',
  width: 820,
  height: 500,
  draw(k) {
    k.title('Static at the table, contextual after the blocks',
      '“bank” on two made-up meaning axes: money → and nature ↑ (illustrative numbers).', { size: 22 });
    const s1 = k.chip(30, 92, 'The bank by the river was steep.', { tone: 'green', size: 16, h: 36, r: 8 });
    k.chip(s1.right + 16, 92, 'The bank approved the loan.', { tone: 'orange', size: 16, h: 36, r: 8 });

    const panel = (x, title, sub) => {
      k.group(x, 150, 360, 278, { tone: 'gray', label: title, labelSize: 15 });
      if (sub) k.text(x + 180, 412, sub, { size: 16, weight: 700, anchor: 'middle' });
      const ox = x + 60, oy = 376, L = 184;
      k.arrow(ox, oy, ox + L + 30, oy, { color: '#9ca3af', width: 1.6 });
      k.arrow(ox, oy, ox, oy - L - 22, { color: '#9ca3af', width: 1.6 });
      k.text(ox + L + 30, oy + 18, 'money', { size: 15, anchor: 'end', color: k.MUTED });
      k.text(ox + 12, oy - L - 10, 'nature', { size: 15, color: k.MUTED });
      return (vx, vy, tone, label, dx = 8, dy = -12) => {
        const ex = ox + vx * L, ey = oy - vy * L;
        k.arrow(ox, oy, ex, ey, { color: k.TONES[tone].stroke, width: 3.2 });
        k.text(ex + dx, ey + dy, label, { size: 16, weight: 700, color: k.TONES[tone].text });
      };
    };
    const left = panel(30, 'embedding table: static', 'cos = 1.00 (identical)');
    left(0.5, 0.5, 'violet', 'bank\n(same row in\nboth sentences)', 10, -26);
    const right = panel(430, 'after the blocks: contextual', 'cos = 0.22');
    right(0.1, 0.9, 'green', 'bank · river', 10, 2);
    right(0.9, 0.1, 'orange', 'bank · loan', -40, -24);

    k.arrow(394, 290, 426, 290, { width: 2.8, color: '#ea580c', label: '§3', labelSize: 15, labelDy: -22 });
    k.text(410, 470, 'Same row → same start. Attention mixes in the neighbours (§3.1), so by the last block the two “bank”s differ.', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });
  },
};
