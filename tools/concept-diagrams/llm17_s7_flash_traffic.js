// Standard attention vs FlashAttention for one layer: 8,192 tokens, 32 heads, d_model 4,096,
// BF16. Standard writes and reads the score matrix S and the weights P (4 GiB each for all
// heads) through HBM: 4 × 4 GiB + 256 MiB (Q, K, V, O) = 16.25 GiB ≈ 11.6 ms at 1.5 TB/s, while
// the maths needs ≈ 3.5 ms. FlashAttention keeps one tile of scores in SRAM at a time; S and P
// never reach HBM, so the traffic falls towards the 256 MiB floor of reading Q, K, V and writing O.
module.exports = {
  name: 'llm17_s7_flash_traffic',
  title: 'Standard attention vs FlashAttention: memory traffic for one layer',
  desc: 'Two panels for one multi-head attention layer with 8,192 tokens, 32 heads of size 128 (d_model 4,096) and 2-byte numbers. Left, standard attention: the compute units write the score matrix S to HBM, read it back for the softmax, write the weights P, and read them again to multiply by V. S and P are 4 GiB each across all heads, so the traffic is 4 × 4 GiB plus 256 MiB for Q, K, V and the output O, 16.25 GiB in total, about 11.6 ms at 1.5 TB/s, while the arithmetic needs only about 3.5 ms. Right, FlashAttention: tiles of Q, K and V are loaded into the small on-chip SRAM; one tile of scores exists at a time, with a running max m, sum l and output; the output O is written once. S and P never reach HBM, so the traffic falls towards the 256 MiB floor. A footer defines HBM as the large off-chip GPU memory and SRAM as the small, roughly ten times faster on-chip memory.',
  width: 840,
  height: 596,
  draw(k) {
    k.title('Same maths, far less memory traffic',
      'One multi-head attention layer: 8,192 tokens · 32 heads of 128 · BF16.', { size: 22 });
    const grp = (x, label) => k.group(x, 104, 390, 404, { tone: 'gray', label, labelSize: 16 });
    grp(20, 'Standard attention');
    grp(430, 'FlashAttention');

    // Left: compute ↔ HBM, four trips of S and P.
    k.box(50, 130, 330, 62, { tone: 'orange', label: 'GPU compute units', sub: 'with small, fast SRAM', size: 17, subSize: 15 });
    k.box(50, 330, 330, 92, { tone: 'teal', label: 'HBM (GPU memory)', sub: 'Q, K, V, O · 256 MiB\nS and P · 4 GiB each', size: 17, subSize: 15 });
    const trips = [
      { x: 92, down: true, label: 'write S', ly: 236 },
      { x: 164, down: false, label: 'read S', ly: 288 },
      { x: 266, down: true, label: 'write P', ly: 236 },
      { x: 338, down: false, label: 'read P', ly: 288 },
    ];
    trips.forEach(t => {
      const red = '#dc2626';
      if (t.down) k.arrow(t.x, 196, t.x, 326, { color: red, width: 2.6, label: t.label, labelSize: 15, labelDy: t.ly - 261 });
      else k.arrow(t.x, 326, t.x, 196, { color: red, width: 2.6, label: t.label, labelSize: 15, labelDy: t.ly - 261 });
    });
    k.text(215, 450, '4 × 4 GiB + 256 MiB = 16.25 GiB', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.red.text });
    k.text(215, 478, '≈ 11.6 ms at 1.5 TB/s; the maths needs 3.5 ms', { size: 15, anchor: 'middle', color: k.MUTED });

    // Right: tiles live in SRAM, only Q, K, V in and O out.
    k.box(460, 124, 330, 128, { tone: 'orange' });
    k.text(625, 146, 'GPU compute units + SRAM', { size: 17, weight: 650, anchor: 'middle', color: k.TONES.orange.text });
    const gx = 484, gy = 172, c = 15;
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
      const cur = r === 1 && q === 2;
      k.rect(gx + q * c, gy + r * c, c - 2, c - 2, { fill: cur ? '#ea580c' : '#ffffff', stroke: '#ea580c', sw: 1, r: 2, opacity: cur ? 1 : 0.6 });
    }
    k.text(560, 180, 'one tile of scores at a time', { size: 15, color: k.TONES.orange.text, weight: 600 });
    k.text(560, 204, 'running max m and sum l', { size: 15, color: k.TONES.orange.text });
    k.text(560, 228, 'output kept on chip', { size: 15, color: k.TONES.orange.text });
    k.box(460, 330, 330, 92, { tone: 'teal', label: 'HBM (GPU memory)', sub: 'Q, K, V, O · 256 MiB\nno S, no P', size: 17, subSize: 15 });
    k.arrow(540, 326, 540, 254, { color: '#16a34a', width: 2.6, label: 'read Q, K, V tiles', labelSize: 15, labelDy: 2 });
    k.arrow(706, 254, 706, 326, { color: '#16a34a', width: 2.6, label: 'write O once', labelSize: 15, labelDy: 2 });
    k.text(625, 450, 'S and P never reach HBM', { size: 17, weight: 750, anchor: 'middle', color: k.TONES.green.text });
    k.text(625, 478, 'traffic falls towards the 256 MiB floor', { size: 15, anchor: 'middle', color: k.MUTED });

    k.note(20, 524, 800, 58,
      'HBM: the large, off-chip GPU memory (40–80 GB on an A100).\nSRAM: tiny on-chip memory next to the compute units, about 10× faster.',
      { tone: 'yellow', size: 16 });
  },
};
