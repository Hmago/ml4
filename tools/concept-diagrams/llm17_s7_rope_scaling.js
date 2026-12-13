// Q34 — RoPE position interpolation: trained on 2,048 positions, asked to read 32,768.
// Divide every position by 16 so the long input lands inside the range the model knows.
module.exports = {
  name: 'llm17_s7_rope_scaling',
  title: 'Long inputs: squeeze positions into the range the model knows',
  desc: 'A model trained on positions 0 to 2,048 is asked to read 32,768. Row 1, trained: a short green ruler, 0 to 2,048. Row 2, used as is: a long ruler where only the first 2,048 positions are green; everything after is red — positions the model never saw, so quality collapses. Row 3, interpolated: every position is divided by 16, so the long ruler is squeezed into the short green range; position 20,000 is read like position 1,250. This needs a short fine-tune on long text; YaRN and NTK-aware scaling refine the idea. Rulers are not to scale.',
  width: 840,
  height: 480,
  draw(k) {
    k.title('Long inputs: squeeze positions into the range the model knows', 'Trained on 2,048 positions, asked to read 32,768. (Rulers not to scale.)', { size: 22 });
    const RX = 210, SHORT = 170, LONG = 600, G = k.TONES.green, Rd = k.TONES.red;
    const label = (y, a, b) => { k.text(32, y, a, { size: 17, weight: 750 }); k.text(32, y + 22, b, { size: 15, color: k.MUTED }); };

    label(118, 'Trained', 'positions 0 – 2,048');
    k.rect(RX, 112, SHORT, 30, { fill: G.fill, stroke: G.stroke, sw: 2, r: 6 });
    k.text(RX + SHORT / 2, 127, 'every position seen', { size: 15, weight: 600, anchor: 'middle', color: G.text });

    label(198, 'Used as is', 'positions 0 – 32,768');
    k.rect(RX, 192, SHORT, 30, { fill: G.fill, stroke: G.stroke, sw: 2, r: 6 });
    k.rect(RX + SHORT, 192, LONG - SHORT, 30, { fill: Rd.fill, stroke: Rd.stroke, sw: 2, r: 6 });
    k.text(RX + SHORT + (LONG - SHORT) / 2, 207, 'never seen in training → quality collapses', { size: 15, weight: 700, anchor: 'middle', color: Rd.text });
    k.text(RX + SHORT, 236, '2,048', { size: 15, anchor: 'middle', color: k.MUTED });
    k.text(RX + LONG, 236, '32,768', { size: 15, anchor: 'end', color: k.MUTED });

    label(296, 'Interpolated', 'every position ÷ 16');
    k.rect(RX, 290, LONG, 28, { fill: '#ffffff', stroke: G.stroke, sw: 2, r: 6, dashed: true });
    k.rect(RX, 378, SHORT, 30, { fill: G.fill, stroke: G.stroke, sw: 2, r: 6 });
    k.line(RX, 320, RX, 376, { color: '#9ca3af', width: 1.5, dashed: true });
    k.line(RX + LONG, 320, RX + SHORT, 376, { color: '#9ca3af', width: 1.5, dashed: true });
    const p1 = RX + (LONG * 20000) / 32768, p2 = RX + (SHORT * 1250) / 2048;
    k.text(p1, 272, 'position 20,000', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.orange.text });
    k.circle(p1, 304, 5, { fill: k.TONES.orange.stroke, stroke: '#ffffff', sw: 1.5 });
    k.arrow(p1, 310, p2 + 2, 384, { color: k.TONES.orange.stroke, width: 2.4 });
    k.text(p2, 422, 'read like 1,250', { size: 15, weight: 700, anchor: 'middle', color: k.TONES.orange.text });

    k.text(32, 458, 'Needs a short fine-tune on long text. YaRN and NTK-aware scaling refine the idea.', { size: 15, color: k.MUTED, italic: true });
  },
};
