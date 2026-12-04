// The two halves of a block: attention moves information sideways between token
// positions; the FFN is one small network applied to each position on its own.
module.exports = {
  name: 'llm17_across_vs_per_token',
  title: 'Attention mixes across tokens; the FFN works on each token alone',
  desc: 'Two panels over the same four tokens "The cat sat on", each with its vector drawn as a bar. Left, attention: curved arrows carry information sideways from The, cat and sat into the vector for "on", so tokens share information (with the causal mask, only from earlier tokens). Right, feed-forward network: each token\'s vector goes straight up into its own copy of the same small network (FFN), with no arrows between tokens, so each token is processed alone. Every block does both: first share, then process.',
  width: 820,
  height: 476,
  draw(k) {
    k.title('Attention mixes across tokens; the FFN works on each token alone',
      'Every block does both: first share information, then process it.', { size: 22 });
    const words = ['The', 'cat', 'sat', 'on'];
    const vio = k.TONES.violet;
    const column = (x0) => {
      const toks = k.tokens(x0, 352, words, { w: 72, h: 42, gap: 18, size: 17 });
      toks.forEach(t => {
        k.rect(t.cx - 15, 232, 30, 96, { fill: vio.fill, stroke: vio.stroke, sw: 2, r: 6 });
        k.line(t.cx, 336, t.cx, 350, { color: '#9ca3af', width: 2 });
      });
      return toks;
    };

    // Left: attention.
    k.group(24, 104, 376, 302, { tone: 'orange', label: 'Attention: ACROSS tokens', labelSize: 16 });
    const a = column(52);
    const on = a[3];
    // Arcs from the earlier tokens meet in a weighted-sum node above "on".
    const N = { x: on.cx, y: 176, r: 19 };
    const endAt = deg => [N.x + (N.r + 1) * Math.cos(deg * Math.PI / 180), N.y - (N.r + 1) * Math.sin(deg * Math.PI / 180)];
    [[0, 150], [1, 180], [2, 215]].forEach(([i, deg]) => {
      const t = a[i];
      const [ex, ey] = endAt(deg);
      k.arrow(t.cx, 228, ex, ey, { color: '#ea580c', width: 2.4, bend: 18 + (on.cx - t.cx) * 0.22 });
    });
    k.circle(N.x, N.y, N.r, { fill: '#ea580c', stroke: '#c2410c', sw: 2 });
    k.text(N.x, N.y + 1, 'Σ', { size: 20, weight: 700, anchor: 'middle', color: '#ffffff' });
    k.text(N.x + N.r + 8, N.y - 30, 'weighted sum', { size: 15, weight: 600, anchor: 'end', color: k.TONES.orange.text });
    k.arrow(N.x, N.y + N.r + 2, N.x, 229, { color: '#ea580c', width: 2.6 });
    k.text(212, 428, '“on” gathers from earlier tokens', { size: 16, weight: 600, anchor: 'middle' });
    k.text(212, 452, '(all tokens do this at once)', { size: 15, anchor: 'middle', color: k.MUTED });

    // Right: FFN, per token.
    k.group(420, 104, 376, 302, { tone: 'violet', label: 'FFN: each token ALONE', labelSize: 16 });
    const b = column(448);
    b.forEach(t => {
      k.box(t.x, 142, t.w, 48, { tone: 'violet', label: 'FFN', size: 17 });
      k.arrow(t.cx, 228, t.cx, 194, { color: '#7c3aed', width: 2.2 });
    });
    k.text(608, 428, 'the same small network, run on', { size: 16, weight: 600, anchor: 'middle' });
    k.text(608, 452, 'each token separately — no sideways arrows', { size: 15, anchor: 'middle', color: k.MUTED });
  },
};
