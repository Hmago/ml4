// §3.2 — a semantic cache in front of the model: cheapest, safest checks first.
// 1 cacheable? → 2 exact match (hash) → 3 semantic match above a high threshold → 4 call the model.
module.exports = {
  name: 'llm17c_s3_semantic_cache',
  title: 'A semantic cache: cheapest checks first',
  desc: 'Four checks from left to right. 1, cacheable? Personal, high-temperature or action requests skip the cache. 2, an exact match on a hash of tenant, model, prompt version and question: a hit is never wrong. 3, the nearest stored question above a high similarity threshold: a hit can be wrong, since "VPN error 809" looks like "error 800" but needs a different fix. 4, a full miss calls the model and stores the answer with a TTL.',
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('A semantic cache: cheapest checks first',
      'A miss moves one step right; only a full miss calls the model. A similar-question hit can be wrong.', { size: 22, subSize: 15 });

    const Y = 150, W = 180, H = 112, G = 24, X = [24, 228, 432, 636];
    const b1 = k.box(X[0], Y, W, H, { tone: 'gray', label: '1 · Cacheable?', sub: 'skip personal,\nhigh-temperature\nor action requests', size: 17, subSize: 15, subColor: k.INK });
    const b2 = k.box(X[1], Y, W, H, { tone: 'blue', label: '2 · Exact match?', sub: 'hash of tenant,\nmodel, prompt\nversion, question', size: 17, subSize: 15, subColor: k.INK });
    const b3 = k.box(X[2], Y, W, H, { tone: 'violet', label: '3 · Similar?', sub: 'nearest stored\nquestion above a\nhigh threshold', size: 17, subSize: 15, subColor: k.INK });
    const b4 = k.box(X[3], Y, W, H, { tone: 'orange', label: '4 · Call the model', sub: 'store the answer\nwith a TTL', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(b1.right + 1, Y + 56, b2.x - 1, Y + 56, { width: 2.4 });
    k.arrow(b2.right + 1, Y + 56, b3.x - 1, Y + 56, { width: 2.4 });
    k.arrow(b3.right + 1, Y + 56, b4.x - 1, Y + 56, { width: 2.4 });
    k.arrow(b1.cx, Y - 4, b4.cx, Y - 4, { bend: 34, color: '#6b7280', dashed: true, label: 'not cacheable: skip the cache', labelSize: 15, labelDy: -2 });

    const RY = 330;
    const res = k.box(X[1], RY, 2 * W + G, 50, { tone: 'green', label: 'Return the stored answer', size: 17 });
    k.arrow(b2.cx, b2.bottom + 2, b2.cx, RY - 2, { color: T.green.stroke, label: 'hit: never wrong', labelSize: 15, labelColor: T.green.text });
    k.arrow(b3.cx, b3.bottom + 2, b3.cx, RY - 2, { color: T.red.stroke, label: 'hit: can be wrong', labelSize: 15, labelColor: T.red.text });
    k.note(X[3], RY - 14, W, 78, '"VPN error 809"\n≈ "error 800",\nbut a different fix', { tone: 'red', size: 15 });

    k.note(24, 408, 792, 46,
      'Scope keys by tenant, model and prompt version · TTL tied to how fast the data changes · track false hits.',
      { tone: 'yellow', size: 15 });
  },
};
