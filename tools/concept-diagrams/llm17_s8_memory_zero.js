// §8.3 Where the 16 bytes per parameter of mixed-precision AdamW go, and what
// each ZeRO stage shards. ZeRO numbers: the ZeRO paper's 7.5B model on 64 GPUs:
// 16 B → 120 GB · (4 + 12/64) B → 31.4 GB · (2 + 14/64) B → 16.6 GB · 16/64 B → 1.9 GB.
module.exports = {
  name: 'llm17_s8_memory_zero',
  title: 'Training memory: 16 bytes per parameter, and what ZeRO shards',
  desc: 'Left: one stacked bar of the 16 bytes that mixed-precision AdamW training keeps per parameter: 2 bytes of BF16 weights, 2 bytes of BF16 gradients, 4 bytes of FP32 master weights, 4 bytes of Adam m and 4 bytes of Adam v; the last 12 bytes are optimiser state. A 7B model therefore needs 112 GB and a 70B model 1,120 GB, before activations. Right: memory per GPU for a 7.5B model on 64 GPUs. Plain data parallel (DDP), nothing sharded, 16 bytes: 120 GB, more than one 80 GB GPU. ZeRO-1 shards the optimiser state, 4 + 12/N bytes: 31.4 GB. ZeRO-2 also shards the gradients, 2 + 14/N bytes: 16.6 GB. ZeRO-3, the same idea as FSDP, also shards the weights, 16/N bytes: 1.9 GB.',
  width: 840,
  height: 480,
  draw(k) {
    k.title('Training memory: 16 bytes per parameter, and what ZeRO shards',
      'Mixed-precision AdamW, model states only. Activations come on top.', { size: 22 });

    // Left: stacked 16-byte bar.
    const BX = 40, BW = 80, TOP = 112, PX = 18;
    const segs = [
      { b: 2, label: '2 · weights (BF16)', tone: 'blue' },
      { b: 2, label: '2 · gradients (BF16)', tone: 'orange' },
      { b: 4, label: '4 · master weights (FP32)', tone: 'violet' },
      { b: 4, label: '4 · Adam m (FP32)', tone: 'teal' },
      { b: 4, label: '4 · Adam v (FP32)', tone: 'teal' },
    ];
    let y = TOP;
    segs.forEach(s => {
      const h = s.b * PX;
      k.rect(BX, y, BW, h - 2, { fill: k.TONES[s.tone].fill, stroke: k.TONES[s.tone].stroke, sw: 2, r: 4 });
      k.text(BX + BW + 12, y + h / 2 - 1, s.label, { size: 16, weight: 600, color: k.TONES[s.tone].text });
      y += h;
    });
    // Bracket for the optimiser state (last 12 bytes).
    const oy1 = TOP + 4 * PX, oy2 = TOP + 16 * PX - 2, bxr = 348;
    k.line(bxr, oy1, bxr, oy2, { color: k.MUTED, width: 1.8 });
    k.line(bxr - 8, oy1, bxr, oy1, { color: k.MUTED, width: 1.8 });
    k.line(bxr - 8, oy2, bxr, oy2, { color: k.MUTED, width: 1.8 });
    k.text(bxr + 8, (oy1 + oy2) / 2, '12\noptimiser\nstate', { size: 15, weight: 600, color: k.MUTED });
    k.text(BX, TOP + 16 * PX + 24, '16 bytes per parameter', { size: 17, weight: 750 });
    k.text(BX, TOP + 16 * PX + 50, '7B → 112 GB · 70B → 1,120 GB', { size: 16, color: k.INK });

    // Right: ZeRO stages for 7.5B parameters on N = 64 GPUs.
    k.text(440, 104, 'Per GPU: 7.5B model on N = 64 GPUs', { size: 17, weight: 700 });
    const rows = [
      { name: 'DDP', sub: '16 B, nothing sharded', gb: 120, show: '120 GB', tone: 'red' },
      { name: 'ZeRO-1', sub: '4 + 12/N B', gb: 31.4, show: '31.4 GB', tone: 'blue' },
      { name: 'ZeRO-2', sub: '2 + 14/N B', gb: 16.6, show: '16.6 GB', tone: 'blue' },
      { name: 'ZeRO-3 / FSDP', sub: '16/N B', gb: 1.9, show: '1.9 GB', tone: 'green' },
    ];
    const LX = 586, SW = 170, RY = 152, RH = 58, BH = 28;
    rows.forEach((r, i) => {
      const yy = RY + i * RH;
      k.text(LX - 12, yy + 6, r.name, { size: 16, weight: 700, anchor: 'end' });
      k.text(LX - 12, yy + 26, r.sub, { size: 15, anchor: 'end', color: k.MUTED });
      const w = Math.max(3, (r.gb / 120) * SW);
      k.rect(LX, yy + 2, w, BH, { fill: k.TONES[r.tone].stroke, opacity: 0.85, r: 4 });
      k.text(LX + w + 8, yy + 16, r.show, { size: 16, weight: 700, color: k.TONES[r.tone].text });
    });
    const x80 = LX + (80 / 120) * SW;
    k.line(x80, RY - 6, x80, RY + BH + 10, { color: k.TONES.red.stroke, width: 2.2, dashed: true });
    k.text(x80, RY - 16, 'one 80 GB GPU', { size: 15, weight: 600, anchor: 'middle', color: k.TONES.red.text });
    k.note(440, 392, 376, 64, 'ZeRO-3 splits all 16 bytes over N GPUs.\nOur 7B on 8 GPUs: 112 ÷ 8 = 14 GB each.', { tone: 'yellow', size: 15 });
  },
};
