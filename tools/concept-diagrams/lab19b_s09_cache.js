// Ch 19b §9.1 — the response cache as a decorator: what goes into the exact key, then the
// checks in order (cacheable? exact hit? semantic hit?) before a miss calls the model and
// stores a final text answer with a TTL. Mirrors src/s09/cache.ts.
module.exports = {
  name: 'lab19b_s09_cache',
  title: 'A response cache in front of the model: what goes into the key, and the checks in order',
  desc: 'Top band: the exact cache key is a SHA-256 hash of five things: the scope (tenant:contoso for answers built only from shared articles, or user:emp-1042 for anything personal), the version (the prompt version plus the article-index version, such as prompt v3 and index 12-01), the model (gpt-6.2-sol), the normalised input (case and spaces folded), and the tools, output schema and limits. Below, the checks run top to bottom. Step 1, is the request cacheable, meaning it carries no tool results? If not, skip the cache: call the model and store nothing. Step 2, an exact hit: is the key in the store and not expired? If yes, return the stored answer for USD 0 in a few milliseconds. Step 3, a semantic hit, only for FAQ-like questions in the same scope with cosine similarity of at least 0.95? If yes, return the similar answer, and sample hits to count false hits. Step 4, on a full miss, call the model: about 3.5 seconds and USD 0.017 on gpt-6.2-sol. Step 5, store the answer with a TTL, but only a final text answer, never a tool call. A side note on invalidation: a new prompt or a re-indexed corpus bumps the version; an edited article changes the input and so the key; the TTL caps everything else.',
  width: 860,
  height: 746,
  draw(k) {
    k.title('Response cache: what goes into the key, then three checks',
      'Only a full miss calls the model; only a final text answer is stored.', { size: 22 });

    // Key band.
    k.group(32, 112, 796, 118, { tone: 'teal', label: 'Exact key = sha256 of all five', labelSize: 15 });
    const parts = [
      ['scope', 'tenant:contoso\nor user:emp-1042'],
      ['version', 'prompt v3 +\nindex 12-01'],
      ['model', 'gpt-6.2-sol'],
      ['input', 'normalised:\ncase, spaces'],
      ['tools · schema', 'and output\nlimits'],
    ];
    const CW = 144, GAP = 8, X0 = 32 + (796 - (5 * CW + 4 * GAP)) / 2;
    parts.forEach(([label, sub], i) => {
      k.box(X0 + i * (CW + GAP), 134, CW, 80, { tone: i === 0 ? 'red' : 'teal', label, sub, size: 16, subSize: 14, subColor: k.INK });
    });

    // Flow.
    const LX = 40, W = 420, H = 66;
    const ys = [262, 360, 458, 556, 654];
    const b1 = k.box(LX, ys[0], W, H, { tone: 'gray', label: '① Cacheable?', sub: 'no tool results in the input', subSize: 15 });
    const b2 = k.box(LX, ys[1], W, H, { tone: 'teal', label: '② Exact hit?', sub: 'key in the store and not expired', subSize: 15 });
    const b3 = k.box(LX, ys[2], W, H, { tone: 'violet', label: '③ Semantic hit?', sub: 'FAQ-like · same scope · cosine ≥ 0.95', subSize: 15 });
    const b4 = k.box(LX, ys[3], W, H, { tone: 'orange', label: '④ Miss: call the model', sub: '≈ 3.5 s · USD 0.017 on gpt-6.2-sol', subSize: 15 });
    const b5 = k.box(LX, ys[4], W, H, { tone: 'gray', label: '⑤ Store it with a TTL', sub: 'only a final text answer, never a tool call', subSize: 15 });
    const down = (a, b, label) => k.arrow(LX + W / 2, a.bottom + 2, LX + W / 2, b.y - 2, { label, labelDx: 30 });
    down(b1, b2, 'yes');
    down(b2, b3, 'no');
    down(b3, b4, 'no');
    down(b4, b5);

    // Exits.
    const XX = 530, XW = 298;
    const e1 = k.box(XX, ys[0], XW, H, { tone: 'white', label: 'Skip the cache', sub: 'call the model, store nothing', subSize: 15, size: 17 });
    const e2 = k.box(XX, ys[1], XW, H, { tone: 'green', label: 'Return the stored answer', sub: 'USD 0 · a few ms', subSize: 15, size: 17 });
    const e3 = k.box(XX, ys[2], XW, H, { tone: 'yellow', label: 'Return a similar answer', sub: 'sample hits; count false hits', subSize: 15, size: 17 });
    k.arrow(b1.right + 2, b1.cy, e1.x - 2, e1.cy, { label: 'no', color: '#6b7280' });
    k.arrow(b2.right + 2, b2.cy, e2.x - 2, e2.cy, { label: 'yes', color: k.TONES.green.stroke });
    k.arrow(b3.right + 2, b3.cy, e3.x - 2, e3.cy, { label: 'yes', color: k.TONES.yellow.stroke });

    const NH = 112;
    k.note(XX, (ys[3] + ys[4] + H - NH) / 2, XW, NH,
      'Invalidate without a purge:\n• new prompt or index → bump version\n• edited article → new input → new key\n• the TTL caps everything else',
      { tone: 'teal', size: 15 });
  },
};
