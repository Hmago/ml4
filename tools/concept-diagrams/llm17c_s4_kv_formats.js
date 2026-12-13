// §4.2 — KV-cache formats on one H100 with Llama 3 70B in INT4: 72 GiB usable − 32.6 GiB weights
// = 39.4 GiB for the cache. 8K-token chats: FP16 2.5 GiB → 15 · FP8 1.25 GiB → 31 · 4-bit 0.625 GiB → 63.
module.exports = {
  name: 'llm17c_s4_kv_formats',
  title: 'A smaller cache fits more conversations',
  desc: 'Llama 3 70B with INT4 weights on one H100 leaves 39.4 GiB for the cache. Each square is one 8K-token chat: a 16-bit cache, 2.5 GiB each, fits 15; an FP8 cache, 1.25 GiB, fits 31; a 4-bit cache, 0.625 GiB, fits 63. A note: a smaller cache buys memory, not speed, and 4-bit caches lose long-context recall first.',
  width: 840,
  height: 448,
  draw(k) {
    const T = k.TONES;
    k.title('A smaller cache fits more conversations',
      'Llama 3 70B, INT4 weights on one H100: 72 GiB usable − 32.6 GiB of weights = 39.4 GiB for the cache', { size: 22, subSize: 15 });

    const rows = [
      { head: '16-bit cache · 320 KiB per token · 2.5 GiB per 8K chat', n: 15, tone: 'gray' },
      { head: 'FP8 cache · 160 KiB per token · 1.25 GiB per 8K chat', n: 31, tone: 'teal' },
      { head: '4-bit cache · 80 KiB per token · 0.625 GiB per 8K chat', n: 63, tone: 'green' },
    ];
    const S = 18, P = 22, PER = 34;
    let y = 106;
    rows.forEach(r => {
      const t = T[r.tone];
      k.text(24, y + 10, r.head, { size: 16, weight: 650 });
      k.text(816, y + 10, `${r.n} chats`, { size: 18, weight: 800, anchor: 'end', color: t.text });
      y += 28;
      for (let i = 0; i < r.n; i++) {
        const cx = 24 + (i % PER) * P, cy = y + Math.floor(i / PER) * P;
        k.rect(cx, cy, S, S, { fill: t.stroke, opacity: 0.85, r: 3 });
      }
      y += Math.ceil(r.n / PER) * P + 24;
    });

    k.note(24, y + 4, 792, 64,
      'A smaller cache buys memory, not a faster step: each halving doubles the chats that fit.\n4-bit caches lose recall deep in long contexts first. Test at your real lengths; try FP8 first.',
      { tone: 'yellow', size: 15 });
  },
};
