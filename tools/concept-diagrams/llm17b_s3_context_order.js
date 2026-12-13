// §3.1 — the order of one IT-help call's context: stable parts first, the question last.
module.exports = {
  name: 'llm17b_s3_context_order',
  title: 'Order the context from stable to changing',
  desc: "One IT-help call's context, top to bottom: tools and system prompt, pinned facts, a summary of older turns, earlier turns, this question's articles, and the question. The top four parts match the last call, so they can be cached. The middle of a long context is recalled worst; the question goes last, where models attend best.",
  width: 840,
  height: 514,
  draw(k) {
    k.title('Order the context from stable to changing', 'One IT-help call, about 7,000 input tokens, top to bottom.', { size: 22 });
    const parts = [
      { l: 'Tools + system prompt', s: 'the app’s rules', tone: 'teal' },
      { l: 'Pinned facts', s: 'laptop model, office', tone: 'teal' },
      { l: 'Summary of older turns', s: 'rewritten in batches', tone: 'teal' },
      { l: 'Earlier turns', s: 'the last few, word for word', tone: 'teal' },
      { l: 'This question’s articles', s: '<article id="KB-0809">…', tone: 'blue' },
      { l: 'The question', s: '“VPN error 809 after the update…”', tone: 'orange' },
    ];
    const X = 176, W = 330, Y0 = 92, H = 52, G = 8;
    parts.forEach((p, i) => k.box(X, Y0 + i * (H + G), W, H, { tone: p.tone, label: p.l, sub: p.s, size: 16, subSize: 15 }));
    const yEnd = Y0 + 6 * (H + G) - G;

    k.arrow(120, Y0 + 4, 120, yEnd - 4, { width: 3, color: k.MUTED });
    k.text(104, Y0 + 14, 'the same\nevery call', { size: 15, anchor: 'end', weight: 650, color: k.TONES.teal.text });
    k.text(104, yEnd - 20, 'changes\nevery call', { size: 15, anchor: 'end', weight: 650, color: k.TONES.orange.text });

    // brace over the stable prefix (vertical: draw with lines)
    const bx = X + W + 18, by0 = Y0 + 2, by1 = Y0 + 4 * (H + G) - G - 2;
    k.line(bx, by0, bx + 10, by0, { color: k.TONES.teal.stroke, width: 2 });
    k.line(bx + 10, by0, bx + 10, by1, { color: k.TONES.teal.stroke, width: 2 });
    k.line(bx, by1, bx + 10, by1, { color: k.TONES.teal.stroke, width: 2 });
    k.line(bx + 10, (by0 + by1) / 2, bx + 22, (by0 + by1) / 2, { color: k.TONES.teal.stroke, width: 2 });
    k.text(bx + 32, (by0 + by1) / 2 - 34, 'matches the last call,\nso it can be cached', { size: 15, weight: 650, color: k.TONES.teal.text });
    k.text(bx + 32, (by0 + by1) / 2 + 30, 'middle of a long context:\nrecalled worst', { size: 15, color: k.MUTED, italic: true });

    const qy = Y0 + 5 * (H + G) + H / 2;
    k.arrow(bx + 120, qy, X + W + 6, qy, { width: 2, color: k.TONES.orange.stroke });
    k.text(bx + 130, qy, 'last: where models\nattend best', { size: 15, weight: 650, color: k.TONES.orange.text });

    k.note(32, 466, 776, 34, 'Retrieve less but better: three well-ranked chunks usually beat twenty loose ones.', { tone: 'yellow', size: 15 });
  },
};
