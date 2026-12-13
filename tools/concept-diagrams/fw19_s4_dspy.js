// Ch 19 §4.2 — DSPy compiles the IT-help router: you supply a signature, a module, labelled examples
// and a metric; the optimizer (MIPROv2) tries candidate instructions and few-shot examples, scores each
// with the metric, keeps the best and saves it (router.json); only the held-out score is trusted.
module.exports = {
  name: 'fw19_s4_dspy',
  title: 'DSPy: you supply the task and the score, the optimizer writes the prompt',
  desc: "Left, what you supply for the IT-help router: a signature, question to one of four queues; a ChainOfThought module; 200 labelled questions; and a metric, queue equals label. Middle, MIPROv2 tries instructions and few-shot examples, scores each, and keeps the best. Right, router.json is checked on 50 held-out questions, with a warning that on tiny data the best may be the luckiest.",
  width: 860,
  height: 500,
  draw(k) {
    k.title('DSPy: you supply the task and the score, the optimizer writes the prompt',
      'The IT-help router: route each question to one of four queues.', { size: 21 });

    k.text(24, 104, 'You supply', { size: 16, weight: 700, color: k.MUTED });
    const ins = [
      { l: 'Signature', s: 'question → queue (4 queues)', tone: 'blue' },
      { l: 'Module', s: 'ChainOfThought(Route)', tone: 'blue', mono: true },
      { l: 'Training set', s: '200 labelled questions', tone: 'teal' },
      { l: 'Metric', s: 'queue == label', tone: 'yellow', mono: true },
    ];
    const IX = 24, IW = 250, IH = 62, IG = 12, IY = 120;
    const ib = ins.map((b, i) => k.box(IX, IY + i * (IH + IG), IW, IH, { tone: b.tone, label: b.l, sub: b.s, size: 16, subSize: 15, subMono: b.mono, subColor: k.INK }));

    // Optimizer.
    const OX = 324, OW = 270, OY = 150, OH = 236;
    k.rect(OX, OY, OW, OH, { fill: k.TONES.orange.fill, stroke: k.TONES.orange.stroke, sw: 2, r: 12 });
    k.text(OX + OW / 2, OY + 24, 'Optimizer: MIPROv2', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.orange.text });
    k.text(OX + OW / 2, OY + 44, 'tries instructions + few-shot\nexamples, scores each one', { size: 15, anchor: 'middle', baseline: 'top', color: k.INK });
    const bars = [0.45, 0.6, 0.52, 0.85, 0.66, 0.58];
    const bx0 = OX + 36, base = OY + OH - 34, bw = 26, bg = 10;
    k.line(bx0 - 6, base, bx0 + bars.length * (bw + bg), base, { color: '#9ca3af', width: 1.5 });
    bars.forEach((v, i) => {
      const best = i === 3;
      k.rect(bx0 + i * (bw + bg), base - v * 96, bw, v * 96, { fill: best ? k.TONES.green.stroke : k.TONES.orange.stroke, opacity: best ? 0.9 : 0.4, r: 3 });
    });
    k.text(OX + OW / 2, base + 18, 'candidate prompts · keep the best', { size: 15, anchor: 'middle', color: k.MUTED });

    ib.forEach(b => k.arrow(b.right + 2, b.cy, OX - 2, Math.min(Math.max(b.cy, OY + 30), OY + OH - 30), { width: 1.8 }));

    // Output and check.
    const out = k.box(640, 150, 196, 64, { tone: 'green', label: 'router.json', sub: 'the saved program', size: 17, subSize: 15, mono: true, subColor: k.INK });
    k.arrow(OX + OW + 2, out.cy, out.x - 2, out.cy, { width: 2.2 });
    const chk = k.box(640, 250, 196, 64, { tone: 'green', label: 'Held-out check', sub: '50 questions, never seen', size: 16, subSize: 15, subColor: k.INK });
    k.arrow(out.cx, out.bottom + 2, chk.cx, chk.y - 2, { width: 2.2 });
    k.note(640, 330, 196, 78, 'Tiny data: the best\nmay just be the\nluckiest.', { tone: 'red', size: 15 });

    k.note(24, 424, 812, 52, 'No eval set, no DSPy. The optimizer maximises your metric, not your goal. Recompile when the model changes.', { tone: 'yellow', size: 15 });
  },
};
