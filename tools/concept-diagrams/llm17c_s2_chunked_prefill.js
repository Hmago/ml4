// §2.3 — chunked prefill. A 100K-token prompt on a 70B model (≈ 27 s of prefill on 2 × H100)
// arrives while 64 users decode. Without chunking every stream freezes; with a 2,048-token
// budget each step carries 64 decode tokens first and 1,984 prompt tokens: ⌈100,000 ÷ 1,984⌉ = 51 steps.
module.exports = {
  name: 'llm17c_s2_chunked_prefill',
  title: 'Chunked prefill: slice the long prompt, keep everyone streaming',
  desc: 'A 100K-token prompt arrives while 64 users decode on a 70B model. Without chunking, its prefill runs in one go for about 27 s and every stream freezes. With a budget of 2,048 tokens per step, each step carries the 64 decode tokens first and a 1,984-token slice of the prompt, so the prompt takes ⌈100,000 ÷ 1,984⌉ = 51 steps and every stream keeps flowing.',
  width: 840,
  height: 532,
  draw(k) {
    const T = k.TONES;
    k.title('Chunked prefill: slice the long prompt, keep everyone streaming',
      'A 100K-token prompt arrives while 64 users are decoding (70B model, 2 × H100).', { size: 22, subSize: 15 });

    // ── without chunking ──
    k.group(24, 102, 792, 150, { tone: 'red', label: 'Without chunking', labelSize: 15 });
    const LX = 210;
    k.text(44, 146, '64 users decoding', { size: 15, weight: 650 });
    k.text(44, 204, 'the new prompt', { size: 15, weight: 650 });
    for (let i = 0; i < 6; i++) k.rect(LX + i * 16, 134, 10, 24, { fill: T.green.stroke, opacity: 0.85, r: 2 });
    k.rect(LX + 100, 134, 420, 24, { fill: T.red.fill, stroke: T.red.stroke, sw: 1.5, r: 4, dashed: true });
    k.text(LX + 310, 146, 'every stream frozen', { size: 15, weight: 700, anchor: 'middle', color: T.red.text });
    for (let i = 0; i < 5; i++) k.rect(LX + 530 + i * 16, 134, 10, 24, { fill: T.green.stroke, opacity: 0.85, r: 2 });
    k.box(LX + 100, 186, 420, 36, { tone: 'orange', label: 'prefill all 100K tokens in one go: ≈ 27 s', size: 16 });

    // ── with chunking ──
    k.group(24, 282, 792, 160, { tone: 'green', label: 'With chunked prefill: budget 2,048 tokens per step', labelSize: 15 });
    const SX = 52, SW = 46, SG = 10, TOP = 312, OH = 70, GH = 20;
    const col = (x, label) => {
      k.rect(x, TOP, SW, OH, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 1.5, r: 4 });
      k.rect(x, TOP + OH + 2, SW, GH, { fill: T.green.stroke, opacity: 0.85, r: 3 });
      if (label) k.text(x + SW / 2, TOP + OH + GH + 18, label, { size: 15, anchor: 'middle', color: k.MUTED });
    };
    for (let i = 0; i < 7; i++) col(SX + i * (SW + SG), i === 0 ? 'step 1' : (i === 6 ? '7' : ''));
    k.text(SX + 7 * (SW + SG) + 6, TOP + OH / 2 + 10, '…', { size: 22, weight: 700, color: k.MUTED });
    col(SX + 7 * (SW + SG) + 34, '51');
    const LGX = SX + 8 * (SW + SG) + 54;
    k.rect(LGX, TOP + 6, 18, 18, { fill: T.orange.fill, stroke: T.orange.stroke, sw: 1.5, r: 4 });
    k.text(LGX + 28, TOP + 15, '1,984 prompt tokens fill the rest', { size: 15 });
    k.rect(LGX, TOP + OH + 2, 18, 18, { fill: T.green.stroke, opacity: 0.85, r: 3 });
    k.text(LGX + 28, TOP + OH + 11, '64 decode tokens go first', { size: 15 });
    k.text(LGX, TOP + 44, 'every stream keeps flowing', { size: 15, weight: 700, color: T.green.text });

    k.note(24, 458, 792, 58,
      'Steps = ⌈prompt tokens ÷ (budget − decode tokens)⌉ = ⌈100,000 ÷ 1,984⌉ = 51.\nThe total work is the same, only spread out: the long prompt waits a little, nobody freezes.',
      { tone: 'yellow', size: 15 });
  },
};
