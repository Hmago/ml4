// §3.3 — one round of speculative decoding with k = 4 after "The capital of France is":
// drafter guesses " Paris" "." " It" " has"; the target checks all four in one pass,
// keeps the first three, rejects " has" and writes its own " is" → 4 tokens from one target pass.
module.exports = {
  name: 'llm17c_s3_spec_round',
  title: 'Speculative decoding: guess cheaply, check in one pass',
  desc: 'One round with k = 4 after "The capital of France is". A cheap drafter guesses " Paris", ".", " It" and " has". The big target model checks all four in one pass, keeps the first three, rejects " has" and writes its own " is": four tokens for one target pass. A note: a guess is kept with probability min(1, p ÷ q), and the first miss is redrawn from the target, so the output is exactly what the target alone would write.',
  width: 840,
  height: 440,
  draw(k) {
    const T = k.TONES;
    k.title('Speculative decoding: guess cheaply, check in one pass',
      'One round with k = 4 guesses, after "The capital of France is"', { size: 22, subSize: 15 });

    const X = [220, 338, 456, 574], W = 104, H = 44;
    k.text(24, 132, 'Drafter', { size: 17, weight: 750, color: T.violet.text });
    k.text(24, 154, 'small, cheap', { size: 15, color: k.MUTED });
    const draft = ['" Paris"', '"."', '" It"', '" has"'];
    draft.forEach((d, i) => {
      k.text(X[i] + W / 2, 104, 'guess ' + (i + 1), { size: 15, anchor: 'middle', color: k.MUTED });
      k.box(X[i], 120, W, H, { tone: 'violet', label: d, size: 16, dashed: true, mono: true });
    });

    k.arrow(456, 170, 456, 232, { width: 2.4, label: 'one target pass checks all 4', labelSize: 15 });

    k.text(24, 258, 'Target', { size: 17, weight: 750, color: T.green.text });
    k.text(24, 280, 'big model', { size: 15, color: k.MUTED });
    draft.forEach((d, i) => {
      const ok = i < 3;
      k.box(X[i], 246, W, H, { tone: ok ? 'green' : 'red', label: (ok ? '✓ ' : '✗ ') + d, size: 16, mono: true });
    });
    const rep = k.box(706, 246, 110, H, { tone: 'green', label: '" is"', size: 16, mono: true, sw: 3 });
    k.text(rep.cx, 312, 'the target\u2019s\nown token', { size: 15, anchor: 'middle', color: T.green.text, weight: 600 });
    k.brace(X[0], X[2] + W, 300, 'kept: 3 guesses + 1 own token = 4 tokens', { size: 15, textColor: T.green.text });

    k.note(24, 356, 792, 66,
      'Each guess is kept with probability min(1, p ÷ q): p = the target\u2019s probability, q = the drafter\u2019s.\nThe first miss is redrawn from the target, so the output is exactly what the target alone would write.',
      { tone: 'yellow', size: 15 });
  },
};
