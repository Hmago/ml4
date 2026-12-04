// §4.3 — the KV cache for one layer during the decode step that processes ".":
// 6 rows already cached (5 from prefill, 1 from pass 2), the new token adds one
// key row and one value row. Size: Llama 3 8B = 2 × 32 × 8 × 128 × 2 B = 128 KiB/token.
module.exports = {
  name: 'llm17_s4_kv_cache',
  title: 'The KV cache: keep every token’s keys and values',
  desc: 'One layer\'s KV cache during the decode step for the token ".", after the prompt "The capital of France is" and the generated token "Paris". Rows for The, capital, of, France and is were stored by the prefill pass, the row for Paris by pass 2, and the new token "." adds one key row and one value row now. A side panel lists what one decode step does: make q, k and v for the new token only; append k and v to the cache; score q against all 7 cached keys; take the weighted mix of all 7 values. Old rows never change because the causal mask hides later tokens, so reusing them is exact. For Llama 3 8B the cache costs 2 × 32 layers × 8 KV heads × 128 numbers × 2 bytes = 128 KiB per token: 896 KiB for these 7 tokens, 1 GiB at 8K tokens and 16 GiB at 128K tokens, per request.',
  width: 840,
  height: 502,
  draw(k) {
    k.title('The KV cache: keep every token’s keys and values',
      'One layer, decode step for “.”. Every layer keeps its own cache (32 layers in Llama 3 8B).', { size: 22 });
    const words = ['The', 'capital', 'of', 'France', 'is', 'Paris', '“.”'];
    const top = 132, RH = 38, KX = 140, VX = 330, CELL = 24, CG = 4;
    k.text(KX + 81, 112, 'keys K', { size: 17, weight: 700, anchor: 'middle', color: k.TONES.teal.text });
    k.text(VX + 81, 112, 'values V', { size: 17, weight: 700, anchor: 'middle', color: k.TONES.teal.text });
    const vec = (x, y, tone) => {
      const t = k.TONES[tone];
      for (let c = 0; c < 6; c++) k.rect(x + c * (CELL + CG), y, CELL, RH - 12, { fill: t.fill, stroke: t.stroke, sw: 1.5, r: 4 });
    };
    words.forEach((w, i) => {
      const y = top + i * RH;
      const isNew = i === 6;
      k.text(124, y + (RH - 12) / 2, w, { size: 17, weight: isNew ? 750 : 500, anchor: 'end', color: isNew ? k.TONES.orange.text : k.INK });
      vec(KX, y, isNew ? 'orange' : 'teal');
      vec(VX, y, isNew ? 'orange' : 'teal');
    });
    // Where each row came from.
    const bx = 506;
    const bracket = (r0, r1, label, color) => {
      const y0 = top + r0 * RH + 2, y1 = top + r1 * RH + RH - 14;
      k.line(bx, y0, bx + 8, y0, { color, width: 2 });
      k.line(bx + 8, y0, bx + 8, y1, { color, width: 2 });
      k.line(bx, y1, bx + 8, y1, { color, width: 2 });
      k.text(bx + 18, (y0 + y1) / 2, label, { size: 15, weight: 650, color });
    };
    bracket(0, 4, 'prefill', k.TONES.teal.text);
    bracket(5, 5, 'pass 2', k.TONES.teal.text);
    bracket(6, 6, 'added now', k.TONES.orange.text);

    k.note(612, 104, 206, 280,
      '1. q, k, v for “.” only\n2. append its k and v\n3. q scores all 7 keys\n4. mix all 7 values\n\nOld rows never change:\nthe causal mask hides\nlater tokens, so the\nreuse is exact.',
      { tone: 'gray', size: 16, title: 'One decode step' });

    k.note(30, 410, 780, 66,
      'Llama 3 8B: 2 × 32 layers × 8 KV heads × 128 numbers × 2 bytes = 128 KiB per token\nThese 7 tokens: 896 KiB · 8K tokens: 1 GiB · 128K tokens: 16 GiB — for one request',
      { tone: 'yellow', size: 16 });
  },
};
