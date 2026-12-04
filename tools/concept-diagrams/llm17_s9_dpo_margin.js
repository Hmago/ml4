// §9.3 DPO loss by hand on one preference pair for "What is 12 × 15?", β = 0.1.
// Reference log-probs −12 (chosen) / −15 (rejected); policy −10 / −17.
// gains +2 / −2 → margin 0.1·(2 − (−2)) = 0.4 → loss −ln σ(0.4) = 0.513 (start: ln 2 = 0.693).
module.exports = {
  name: 'llm17_s9_dpo_margin',
  title: 'DPO by hand: beat the reference, not just the rival',
  desc: 'One preference pair for the prompt "What is 12 × 15?", with sequence log-probabilities and beta = 0.1. The chosen answer, 180 with working, has log-probability −12 under the frozen reference model and −10 under the policy being trained: a gain of +2. The rejected answer, 170, has −15 under the reference and −17 under the policy: a gain of −2. The margin is 0.1 × (2 − (−2)) = 0.4 and the loss is −log sigmoid(0.4) = 0.513, below the starting loss ln 2 = 0.693. Three other cases: policy equal to the reference gives margin 0 and loss 0.693; a policy that prefers the rejected answer gives margin −0.4 and loss 0.913; the same shifts with beta = 0.5 give margin 2.0 and loss 0.127.',
  width: 840,
  height: 470,
  draw(k) {
    k.title('DPO by hand: beat the reference, not just the rival',
      'Prompt “What is 12 × 15?”. Sequence log-probabilities (higher = more likely), β = 0.1.', { size: 22 });

    const C = { ref: [262, 150], pol: [440, 150], gain: [618, 190] };
    const head = (col, a) => k.text(C[col][0] + C[col][1] / 2, 112, a, { size: 16, weight: 700, anchor: 'middle' });
    head('ref', 'reference (frozen)');
    head('pol', 'policy (trained)');
    head('gain', 'gain = policy − ref');
    const row = (y, tag, sub, ref, pol, gain, tone) => {
      k.text(32, y + 14, tag, { size: 17, weight: 700, color: k.TONES[tone].text });
      k.text(32, y + 36, sub, { size: 15, color: k.MUTED });
      k.box(C.ref[0], y, C.ref[1], 48, { tone: 'gray', label: ref, size: 19 });
      k.box(C.pol[0], y, C.pol[1], 48, { tone: 'violet', label: pol, size: 19 });
      k.box(C.gain[0], y, C.gain[1], 48, { tone, label: gain, size: 20 });
      k.arrow(C.ref[0] + C.ref[1] + 4, y + 24, C.pol[0] - 4, y + 24, { color: '#9ca3af', width: 1.8 });
      k.arrow(C.pol[0] + C.pol[1] + 4, y + 24, C.gain[0] - 4, y + 24, { color: '#9ca3af', width: 1.8 });
    };
    row(130, 'chosen y_w', '“180”, with working', '−12', '−10', '+2', 'green');
    row(196, 'rejected y_l', '“170”', '−15', '−17', '−2', 'red');

    const m = k.box(32, 272, 380, 52, { tone: 'orange', label: 'margin = 0.1 × (2 − (−2)) = 0.4', size: 18 });
    const l = k.box(452, 272, 356, 52, { tone: 'green', label: 'loss = −log σ(0.4) = 0.513', size: 18 });
    k.arrow(m.right + 4, 298, l.x - 4, 298, { color: '#4b5563', width: 2.2 });
    k.text(452 + 178, 340, 'below ln 2 = 0.693, the loss at the start', { size: 15, anchor: 'middle', color: k.MUTED });

    k.text(32, 376, 'Other cases', { size: 16, weight: 700 });
    const cases = [
      ['policy = reference', 'margin 0 → loss 0.693'],
      ['prefers the rejected answer', 'margin −0.4 → loss 0.913'],
      ['same shifts, β = 0.5', 'margin 2.0 → loss 0.127'],
    ];
    cases.forEach(([a, b], i) => {
      const x = 32 + i * 262;
      k.box(x, 392, 248, 58, { tone: 'white', label: a, sub: b, size: 15, subSize: 15, weight: 650, subColor: k.INK });
    });
  },
};
