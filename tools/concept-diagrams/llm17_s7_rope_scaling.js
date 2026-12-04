// Position interpolation (Chen et al., 2023): a model trained on positions 0–2,048 is asked
// to read 32,768. Extrapolating uses angles it never saw; interpolating divides every
// position by 16 so all of them land inside the trained range (20,000 → 1,250).
module.exports = {
  name: 'llm17_s7_rope_scaling',
  title: 'Stretching RoPE with position interpolation',
  desc: 'Three rulers. Top, training: the model saw positions 0 to 2,048 only. Middle, extrapolation: using positions 0 to 32,768 as they are means everything past 2,048 gets rotation angles the model never saw, and quality collapses; drawn to scale, the trained part is a thin sliver at the left. Bottom, position interpolation: every position is divided by 16, so positions 0 to 32,768 are rotated like positions 0 to 2,048, all inside the trained range; for example position 20,000 is rotated like position 1,250. A note says this needs a short fine-tune (Chen et al., 2023, extended LLaMA from 2K to 32K positions in at most 1,000 steps), and that NTK-aware scaling and YaRN stretch the slowly turning pairs of numbers more than the fast ones.',
  width: 840,
  height: 538,
  draw(k) {
    k.title('Stretching RoPE: position interpolation',
      'Trained on 2,048 positions, asked to read 32,768. Squeeze them into the range it knows.', { size: 22 });
    const RX = 210, RW = 590, H = 34;
    const label = (y, a, b) => {
      k.text(30, y + 8, a, { size: 18, weight: 750 });
      k.text(30, y + 32, b, { size: 15, color: k.MUTED });
    };
    const tick = (x, y, s, o = {}) => {
      k.line(x, y, x, y + 8, { color: '#6b7280', width: 1.5 });
      k.text(x + (o.dx || 0), y + 20, s, { size: 15, anchor: o.anchor || 'middle', color: '#374151' });
    };
    const g = k.TONES.green, r = k.TONES.red;

    // 1. Training range.
    label(112, 'Training', 'positions 0 – 2,048');
    k.rect(RX, 108, RW, H, { fill: g.fill, stroke: g.stroke, sw: 2, r: 6 });
    k.text(RX + RW / 2, 108 + H / 2, 'every angle here was seen in training', { size: 16, weight: 650, anchor: 'middle', color: g.text });
    [0, 512, 1024, 1536, 2048].forEach((p, i) => tick(RX + (RW * p) / 2048, 108 + H, p.toLocaleString('en-US')));

    // 2. Extrapolate: to scale, 2,048 of 32,768 is 1/16 of the width.
    label(222, 'Extrapolate', 'use 0 – 32,768 as is');
    const sliver = RW / 16;
    k.rect(RX, 218, sliver, H, { fill: g.fill, stroke: g.stroke, sw: 2, r: 4 });
    k.rect(RX + sliver, 218, RW - sliver, H, { fill: r.fill, stroke: r.stroke, sw: 2, r: 4 });
    k.text(RX + sliver + (RW - sliver) / 2, 218 + H / 2, 'angles never seen → quality collapses', { size: 16, weight: 650, anchor: 'middle', color: r.text });
    tick(RX, 218 + H, '0');
    tick(RX + sliver, 218 + H, '2,048', { anchor: 'start', dx: 4 });
    tick(RX + RW, 218 + H, '32,768', { anchor: 'end' });

    // 3. Interpolate: divide by 16.
    label(346, 'Interpolate', 'position ÷ 16');
    [0, 8192, 16384, 24576, 32768].forEach(p => k.text(RX + (RW * p) / 32768, 326, p.toLocaleString('en-US'), { size: 15, anchor: 'middle', color: '#374151', weight: 600 }));
    k.text(RX - 10, 326, 'position', { size: 15, anchor: 'end', color: k.MUTED });
    k.rect(RX, 342, RW, H, { fill: g.fill, stroke: g.stroke, sw: 2, r: 6 });
    [0, 512, 1024, 1536, 2048].forEach(p => tick(RX + (RW * p) / 2048, 342 + H, p.toLocaleString('en-US')));
    k.text(RX - 10, 342 + H + 20, 'rotated like', { size: 15, anchor: 'end', color: k.MUTED });
    const mx = RX + (RW * 1250) / 2048;
    k.line(mx, 336, mx, 382, { color: '#ca8a04', width: 3 });
    k.chip(mx, 410, 'position 20,000 → rotated like 1,250', { tone: 'yellow', size: 15, h: 30, anchor: 'middle' });

    k.note(30, 458, 780, 64,
      'Needs a short fine-tune: Chen et al. (2023) took LLaMA from 2K to 32K positions in ≤ 1,000 steps.\nNTK-aware scaling and YaRN stretch the slowly turning pairs more than the fast ones.',
      { tone: 'yellow', size: 16 });
  },
};
