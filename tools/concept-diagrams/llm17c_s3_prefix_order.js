// §3.1 — prefix caching and prompt order. IT-help follow-up call: 7,000 input tokens, the first
// 5,000 identical to the previous call. 16-token blocks: ⌊5,000 ÷ 16⌋ = 312 blocks = 4,992 tokens reused,
// 2,008 prefilled. With a timestamp first, every block hash changes: all 7,000 prefilled.
module.exports = {
  name: 'llm17c_s3_prefix_order',
  title: 'Prefix caching: put the stable part first',
  desc: 'An IT-help follow-up call has 7,000 input tokens, and the first 5,000 match the previous call. Stable part first: 312 blocks of 16 tokens, 4,992 tokens in all, are reused from the cache, and only 2,008 are prefilled. Timestamp first: every block\'s hash changes, nothing matches, and all 7,000 are prefilled. A note: a block is reused only if every token before it matches, so put stable parts first and changing parts last.',
  width: 840,
  height: 488,
  draw(k) {
    const T = k.TONES;
    k.title('Prefix caching: put the stable part first',
      'IT-help follow-up call: 7,000 input tokens, the first 5,000 the same as last time. Blocks of 16 tokens.', { size: 22, subSize: 15 });

    const X0 = 24, PX = 560 / 7000, BH = 40;
    // ── good order ──
    k.text(X0, 106, '✓ Stable part first', { size: 17, weight: 750, color: T.green.text });
    const y1 = 178;
    const a = k.box(X0, y1, 5000 * PX, BH, { tone: 'teal', label: 'system prompt + tools + earlier chat: 5,000', size: 15 });
    k.box(a.right + 4, y1, 2000 * PX - 4, BH, { tone: 'orange', label: 'new: 2,000', size: 15 });
    k.brace(X0, a.right, y1 - 6, 'reused from the cache: 4,992 tokens (312 blocks)', { up: true, size: 15, textColor: T.teal.text });
    k.chip(X0 + 580, y1 + 4, 'prefill only 2,008', { tone: 'green', size: 16, h: 32 });

    // ── bad order ──
    k.text(X0, 266, '✗ Timestamp first', { size: 17, weight: 750, color: T.red.text });
    const y2 = 290;
    const ts = k.box(X0, y2, 92, BH, { tone: 'red', label: 'time 09:41', size: 15 });
    const b = k.box(ts.right + 4, y2, 5000 * PX - 96, BH, { tone: 'gray', label: 'the same 5,000 tokens, no match', size: 15 });
    k.box(b.right + 4, y2, 2000 * PX - 4, BH, { tone: 'orange', label: 'new: 2,000', size: 15 });
    k.chip(X0 + 580, y2 + 4, 'prefill all 7,000', { tone: 'red', size: 16, h: 32 });
    k.text(ts.x, y2 + BH + 20, 'changes every call, so every block hash after it changes too', { size: 15, color: T.red.text, weight: 600 });

    k.note(24, 382, 792, 88,
      'A block is reused only if every token before it matches exactly: its hash includes them all.\nSo one changed token near the start breaks every block after it.\nStable parts first (system prompt, tools, examples); changing parts last (time, user, question).',
      { tone: 'yellow', size: 15 });
  },
};
