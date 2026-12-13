// §2.2 — PagedAttention. Top: reserving 4,096 token slots per request wastes the unused tail
// (R1 uses 1,000: 3,096 idle = 76%; R2 uses 200: 3,896 idle = 95%). Bottom: 16-token blocks
// anywhere in memory, found through a per-request block table; a shared free list.
module.exports = {
  name: 'llm17c_s2_paged_blocks',
  title: 'PagedAttention: store the KV cache in small blocks',
  desc: 'Top, without paging: each request reserves 4,096 token slots. R1 uses 1,000 and leaves 3,096 idle (76%); R2 uses 200 and leaves 3,896 idle (95%). Bottom, with paging: memory is cut into 16-token blocks B0 to B7. R1\'s block table lists B0, B3 and B7, where only the last is part-full; R2\'s lists B1 and B4; B2, B5 and B6 are on the free list. A note: a 1,000-token chat needs 63 blocks and wastes 8 slots; paging raises the share of KV memory holding real tokens from 20–38% to over 90%.',
  width: 840,
  height: 580,
  draw(k) {
    const T = k.TONES;
    k.title('PagedAttention: store the KV cache in small blocks',
      'Blocks of 16 tokens are handed out as a request grows, from one shared free list.', { size: 22, subSize: 15 });

    // ── without paging ──
    k.group(24, 104, 792, 150, { tone: 'red', label: 'Without paging: reserve 4,096 token slots for every request', labelSize: 15 });
    const BX = 80, BW = 600;
    [
      { id: 'R1', used: 1000, idle: '3,096 slots idle (76%)', tone: 'blue' },
      { id: 'R2', used: 200, idle: '3,896 slots idle (95%)', tone: 'violet' },
    ].forEach((r, i) => {
      const y = 132 + i * 54, uw = (r.used / 4096) * BW, t = T[r.tone];
      k.text(44, y + 18, r.id, { size: 17, weight: 750 });
      k.rect(BX, y, uw, 36, { fill: t.fill, stroke: t.stroke, sw: 2, r: 6 });
      k.rect(BX + uw, y, BW - uw, 36, { fill: T.red.fill, stroke: T.red.stroke, sw: 1.5, r: 6, dashed: true });
      if (uw > 100) k.text(BX + uw / 2, y + 18, r.used.toLocaleString('en-US') + ' used', { size: 15, weight: 650, anchor: 'middle', color: t.text });
      else k.text(BX + uw + 8, y + 18, r.used + ' used', { size: 15, weight: 650, color: t.text });
      k.text(BX + BW - 12, y + 18, r.idle, { size: 15, weight: 650, anchor: 'end', color: T.red.text });
    });
    k.text(BX + BW + 12, 168, 'nobody\nelse can\nuse it', { size: 15, color: T.red.text, weight: 600 });

    // ── with paging ──
    k.group(24, 282, 792, 214, { tone: 'green', label: 'With paging: 16-token blocks anywhere, listed in a block table', labelSize: 15 });
    k.text(52, 318, 'GPU memory', { size: 15, weight: 700, color: k.MUTED });
    const owner = ['R1', 'R2', 'free', 'R1', 'R2', 'free', 'free', 'R1'];
    const CW = 84, CH = 60, GX = 52, GY = 334;
    owner.forEach((o, i) => {
      const x = GX + (i % 4) * (CW + 8), y = GY + Math.floor(i / 4) * (CH + 10);
      const tone = o === 'R1' ? 'blue' : o === 'R2' ? 'violet' : 'white';
      const sub = o === 'free' ? 'free' : (i === 7 ? 'R1, part-full' : o);
      k.box(x, y, CW, CH, { tone, label: 'B' + i, sub, size: 16, subSize: 15, dashed: o === 'free', subColor: o === 'free' ? '#9ca3af' : k.INK });
    });
    const TX = 452;
    k.text(TX, 318, 'Block tables', { size: 15, weight: 700, color: k.MUTED });
    k.box(TX, 334, 340, 40, { tone: 'blue', label: 'R1 → B0, B3, B7', size: 16 });
    k.box(TX, 384, 340, 40, { tone: 'violet', label: 'R2 → B1, B4', size: 16 });
    k.box(TX, 434, 340, 40, { tone: 'white', label: 'free list → B2, B5, B6', size: 16, dashed: true });

    k.note(24, 512, 792, 56,
      'A 1,000-token chat needs ⌈1,000 ÷ 16⌉ = 63 blocks and wastes only 8 slots (0.8%).\n' +
      'Earlier systems used 20–38% of KV memory for real tokens; paging uses over 90%.',
      { tone: 'yellow', size: 15 });
  },
};
