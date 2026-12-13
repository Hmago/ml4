// §6.2 — chips per copy for Llama 3.3 70B in FP8 (65 GiB) + an FP16 cache for 64 chats of 8K (160 GiB)
// = 225 GiB, 90% of each chip usable. H100 72 GiB → 4 chips, 89 chats, 3,350 ÷ 17.5 ≈ 191 tokens/s ·
// H200 127 → 2, 75, 4,800 ÷ 35 ≈ 137 · B200 162 → 2, 103, 8,000 ÷ 35 ≈ 229 · TPU7x 173 → 2, 112, 7,380 ÷ 35 ≈ 211.
module.exports = {
  name: 'llm17c_s6_chips_per_copy',
  title: 'Fewer, bigger chips per copy',
  desc: 'Chips per copy for Llama 3.3 70B in FP8 plus a cache for 64 chats of 8K tokens, 225 GiB in all. H100, 80 GB at 3.35 TB/s: 4 chips, about 191 tokens/s, 89 chats fit. H200, 141 GB at 4.8 TB/s: 2 chips, about 137 tokens/s, 75 chats. B200, 180 GB at 8 TB/s: 2 chips, about 229 tokens/s, 103 chats. TPU7x, 192 GiB at 7.38 TB/s: 2 chips, about 211 tokens/s, 112 chats.',
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('Fewer, bigger chips per copy',
      'Llama 3.3 70B in FP8 + a cache for 64 chats of 8K tokens = 65 + 160 = 225 GiB · 90% of each chip usable', { size: 22, subSize: 15 });

    const rows = [
      { chip: 'H100', spec: '80 GB · 3.35 TB/s', n: 4, mem: '80 GB', speed: '≈ 191 tokens/s', fit: '89 chats fit', tone: 'gray' },
      { chip: 'H200', spec: '141 GB · 4.8 TB/s', n: 2, mem: '141 GB', speed: '≈ 137 tokens/s', fit: '75 chats fit', tone: 'blue' },
      { chip: 'B200', spec: '180 GB · 8 TB/s', n: 2, mem: '180 GB', speed: '≈ 229 tokens/s', fit: '103 chats fit', tone: 'green' },
      { chip: 'TPU7x', spec: '192 GiB · 7.38 TB/s', n: 2, mem: '192 GiB', speed: '≈ 211 tokens/s', fit: '112 chats fit', tone: 'teal' },
    ];
    const Y0 = 112, RH = 70, CX = 206, CW = 78, CG = 8;
    rows.forEach((r, i) => {
      const y = Y0 + i * RH, t = T[r.tone];
      k.text(24, y + 14, r.chip, { size: 18, weight: 750, color: t.text });
      k.text(24, y + 38, r.spec, { size: 15, color: k.MUTED });
      for (let j = 0; j < r.n; j++) k.box(CX + j * (CW + CG), y, CW, 52, { tone: r.tone, label: r.mem, size: 15 });
      k.text(CX + 4 * (CW + CG) + 14, y + 14, `${r.n} chips per copy`, { size: 17, weight: 750 });
      k.text(CX + 4 * (CW + CG) + 14, y + 38, `${r.speed} · ${r.fit}`, { size: 15, color: t.text, weight: 600 });
    });
    k.note(24, 400, 792, 56,
      'Decode speed = bandwidth ÷ bytes each chip reads. Four H100s each read only 17.5 GB, so they beat two H200s\non speed — but use twice the chips. Two B200s beat four H100s on both room and speed.',
      { tone: 'yellow', size: 15 });
  },
};
