// §10.2 — LoRA on one 4,096 × 4,096 matrix at rank 16: h = W·x + (α/r)·B·A·x.
// A: 16 × 4,096 = 65,536 (random start); B: 4,096 × 16 = 65,536 (starts at 0); 131,072 = 0.78% of W.
module.exports = {
  name: 'llm17b_s10_lora',
  title: 'LoRA: a thin trainable side path beside a frozen matrix',
  desc: "LoRA on one 4,096 × 4,096 matrix at rank 16. The input x goes through the frozen W and, in parallel, through two thin trainable matrices: A, 16 × 4,096, starting random, and B, 4,096 × 16, starting at zero, scaled by alpha over r. The two paths add up: h = W·x + (α/r)·B·A·x. Only 131,072 numbers train, 0.78% of W.",
  width: 840,
  height: 476,
  draw(k) {
    k.title('LoRA: a thin trainable side path beside a frozen matrix', 'One 4,096 × 4,096 attention matrix, rank r = 16.', { size: 22 });
    const T = k.TONES;
    k.box(32, 196, 80, 60, { tone: 'blue', label: 'x', size: 20 });
    k.box(200, 96, 300, 116, { tone: 'gray', label: 'W · frozen', sub: '4,096 × 4,096\n16,777,216 numbers', size: 18, subSize: 15 });
    k.box(170, 262, 150, 92, { tone: 'orange', label: 'A · trains', sub: '16 × 4,096\nrandom start', size: 17, subSize: 15 });
    k.box(380, 262, 150, 92, { tone: 'orange', label: 'B · trains', sub: '4,096 × 16\nstarts at 0', size: 17, subSize: 15 });
    k.chip(560, 290, '× α / r', { tone: 'white', size: 16, h: 36 });
    k.circle(700, 226, 26, { fill: T.green.fill, stroke: T.green.stroke, sw: 2 });
    k.text(700, 226, '+', { size: 26, weight: 800, anchor: 'middle', color: T.green.text });
    k.box(760, 196, 56, 60, { tone: 'green', label: 'h', size: 20 });

    k.arrow(114, 216, 198, 160, { width: 2.2 });
    k.arrow(114, 236, 168, 300, { width: 2.2 });
    k.arrow(322, 308, 378, 308, { width: 2.2 });
    k.arrow(532, 308, 558, 308, { width: 2 });
    k.arrow(502, 154, 676, 214, { width: 2.2 });
    k.arrow(648, 300, 682, 246, { width: 2 });
    k.arrow(728, 226, 758, 226, { width: 2 });

    k.text(424, 378, 'h = W·x + (α/r)·B·A·x', { size: 18, weight: 700, anchor: 'middle', mono: true });
    k.note(32, 404, 776, 56, 'Trainable: 65,536 + 65,536 = 131,072 numbers = 0.78% of W.\nB starts at 0, so B·A = 0 at step 0: training starts exactly at the base model.', { tone: 'yellow', size: 15 });
  },
};
