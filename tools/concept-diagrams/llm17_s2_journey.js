// The §2 spine: one prompt's journey through an LLM, with the shape at each
// station (n = 7 tokens, d = vector size, V = vocabulary size), ending in one new
// token that is appended; earlier tokens' work is reused (KV cache, §4.3).
module.exports = {
  name: 'llm17_s2_journey',
  title: 'The journey of your text',
  desc: 'The prompt "What is the capital of France?" flows down through four stations. 1, Tokenize: it becomes 7 tokens with GPT-2 ids What 2061, " is" 318, " the" 262, " capital" 3139, " of" 286, " France" 4881, "?" 30; shape (7,). 2, Embed: each id picks one row of a V × d table, giving 7 vectors of d numbers; shape (7, d). 3, Transformer blocks, repeated L times: tokens exchange information and each vector is refined; the shape stays (7, d). 4, Score: the last token\'s vector becomes V logits, one per vocabulary token, and softmax turns them into probabilities; shape (V,). One token is picked, for example " Paris" (GPT-2 id 6342), and appended. To get the following token only the new token goes through the blocks; what earlier tokens computed is kept in the KV cache and reused, not recomputed.',
  width: 820,
  height: 640,
  draw(k) {
    k.title('The journey of your text',
      'n = 7 tokens · d = vector size · V = vocabulary size', { size: 22 });
    k.chip(30, 86, 'What is the capital of France?', { tone: 'white', size: 17, h: 40, r: 10 });

    const SX = 30, SW = 178, SH = 72, MX = 228;
    const rows = [
      { y: 150, tone: 'blue', label: '1 · Tokenize', sub: 'ids  (7,)' },
      { y: 254, tone: 'violet', label: '2 · Embed', sub: '(7, d)' },
      { y: 358, tone: 'orange', label: '3 · Blocks × L', sub: 'still (7, d)' },
      { y: 462, tone: 'green', label: '4 · Score', sub: 'logits → probs (V,)' },
    ];
    const st = rows.map(r => k.box(SX, r.y, SW, SH, { tone: r.tone, label: r.label, sub: r.sub, size: 18, subSize: 15, subColor: k.TONES[r.tone].text }));
    k.arrow(SX + SW / 2, 128, SX + SW / 2, st[0].y - 4, { width: 2.2 });
    for (let i = 0; i < 3; i++) k.arrow(SX + SW / 2, st[i].bottom + 4, SX + SW / 2, st[i + 1].y - 4, { width: 2.2 });

    // 1 · tokens with their GPT-2 ids (· = leading space).
    const toks = [['What', '2061'], ['·is', '318'], ['·the', '262'], ['·capital', '3139'], ['·of', '286'], ['·France', '4881'], ['?', '30']];
    let x = MX;
    toks.forEach(([t, id]) => {
      const w = Math.max(k.textWidth(t, 16, 600), k.textWidth(id, 15)) + 18;
      k.box(x, st[0].y + 6, w, 60, { tone: 'blue', label: t, sub: id, size: 16, subSize: 15 });
      x += w + 8;
    });
    k.text(x + 4, st[0].cy, 'GPT-2 ids', { size: 15, color: k.MUTED, italic: true });

    // 2 · each id picks a row: 7 vectors of d numbers.
    const gy = st[1].y + 8, cell = 16;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) {
      const v = 0.25 + 0.6 * Math.abs(Math.sin(r * 1.7 + c * 0.9));
      k.rect(MX + c * cell, gy + r * 8, cell - 2, 6, { fill: k.TONES.violet.stroke, opacity: Math.round(v * 100) / 100, r: 1 });
    }
    k.text(MX + 8 * cell + 18, st[1].cy - 12, 'each id picks one row of a V × d table', { size: 16, weight: 600, color: k.TONES.violet.text });
    k.text(MX + 8 * cell + 18, st[1].cy + 14, '→ 7 vectors, d numbers each (§2.3)', { size: 16, color: k.INK });

    // 3 · blocks.
    k.box(MX, st[2].y + 6, 480, 60, { tone: 'orange', label: 'tokens exchange information; each vector is refined', sub: 'same block repeated L times (§3)', size: 16, subSize: 15, subColor: k.TONES.orange.text });

    // 4 · score the last position only.
    k.box(MX, st[3].y + 6, 480, 60, { tone: 'green', label: 'last token’s vector → V logits → softmax', sub: 'one probability per vocabulary token (§4.1)', size: 16, subSize: 15, subColor: k.TONES.green.text });

    // Output and the loop.
    const out = k.box(SX, 566, SW, 54, { tone: 'green', label: 'pick “ Paris”', sub: 'GPT-2 id 6342', size: 18, subSize: 15, subColor: k.TONES.green.text });
    k.arrow(SX + SW / 2, st[3].bottom + 4, SX + SW / 2, out.y - 4, { width: 2.2 });
    k.note(MX, 566, 480, 54, 'Append it and go again: only the new token runs through the\nblocks; earlier tokens’ work is reused (KV cache, §4.3).', { tone: 'teal', size: 15 });
    k.line(out.right + 2, out.cy, MX - 4, out.cy, { color: '#0d9488', width: 2 });
    const LX = 750;
    k.line(MX + 482, 593, LX, 593, { color: '#0d9488', width: 2.4 });
    k.line(LX, 593, LX, st[2].cy, { color: '#0d9488', width: 2.4 });
    k.arrow(LX, st[2].cy, MX + 484, st[2].cy, { color: '#0d9488', width: 2.4 });
    k.text(LX + 8, (593 + st[2].cy) / 2 + 10, 'repeat', { size: 15, weight: 700, color: k.TONES.teal.text, anchor: 'start' });
  },
};
