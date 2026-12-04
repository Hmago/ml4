// §4.2 — the generation loop on the running example: one prefill pass over the
// 5-token prompt, then one decode pass per new token; the stop token costs a pass.
module.exports = {
  name: 'llm17_s4_prefill_decode',
  title: 'Generating text: one prefill pass, then one pass per token',
  desc: 'Three forward passes for the prompt "The capital of France is". Pass 1, prefill: all five prompt tokens are computed in one parallel pass, which sets the time to the first token, and the model outputs "Paris". Pass 2, decode: only the new token "Paris" is computed; the work for the five earlier tokens is reused; the model outputs ".". Pass 3, decode: only "." is computed; the model outputs the end-of-sequence token, so generation stops. Three passes produce two visible tokens, because the stop token also costs a pass, and every decode pass reads all of the model\'s weights to make one token.',
  width: 840,
  height: 486,
  draw(k) {
    k.title('Generating text: one prefill pass, then one pass per token',
      'Prompt: “The capital of France is”.  Orange = computed in this pass.  Teal = reused.', { size: 22 });
    const words = ['The', 'capital', 'of', 'France', 'is', 'Paris', '.'];
    const rows = [
      { head: 'Pass 1 · prefill — all 5 prompt tokens at once; sets the time to the first token', n: 5, fresh: [0, 1, 2, 3, 4], out: 'Paris', outTone: 'green' },
      { head: 'Pass 2 · decode — only the new token; earlier work reused', n: 6, fresh: [5], out: '.', outTone: 'green' },
      { head: 'Pass 3 · decode — the stop token costs a pass too', n: 7, fresh: [6], out: '<eos>', outTone: 'red' },
    ];
    const CW = 84, GAP = 8, X0 = 30;
    rows.forEach((r, j) => {
      const hy = 112 + j * 104, cy = hy + 16;
      const [lead, rest] = r.head.split(' — ');
      const lw = k.text(X0, hy, lead, { size: 17, weight: 750, color: j === 0 ? k.TONES.orange.text : k.TONES.teal.text }).w;
      k.text(X0 + lw + 10, hy, '— ' + rest, { size: 16, color: k.MUTED });
      for (let i = 0; i < 7; i++) {
        const x = X0 + i * (CW + GAP);
        if (i < r.n) {
          const tone = r.fresh.includes(i) ? 'orange' : 'teal';
          k.box(x, cy, CW, 44, { tone, label: words[i], size: 17, r: 8 });
        } else {
          k.rect(x, cy, CW, 44, { stroke: '#d1d5db', sw: 1.5, dashed: true, r: 8 });
        }
      }
      const ax = X0 + 7 * (CW + GAP);
      k.arrow(ax - 2, cy + 22, ax + 30, cy + 22, { color: '#4b5563', width: 2.4 });
      k.box(ax + 34, cy, 90, 44, { tone: r.outTone, label: r.out, size: 17, r: 8 });
      if (j < rows.length - 1) {
        // the picked token is appended to the next row's input
        const tx = X0 + r.n * (CW + GAP) + CW / 2;
        k.arrow(ax + 79, cy + 46, tx + 18, cy + 98, { color: k.TONES.green.stroke, width: 2, dashed: true, bend: -40 });
      }
    });
    k.text(X0 + 7 * (CW + GAP) + 79, 112 + 2 * 104 + 78, 'stop', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.red.text });
    k.note(30, 418, 780, 56,
      '3 forward passes for 2 visible tokens (“ Paris.”). Each decode pass must read all of the\nmodel’s weights to make one token — that, not arithmetic, sets the speed.',
      { tone: 'yellow', size: 16 });
  },
};
