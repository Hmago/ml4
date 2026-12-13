// Ch 17b §6.2 (was §7.2) — chunking the 2,000-token VPN guide with size 512.
// Overlap 100 → stride 412, chunks start 0 / 412 / 824 / 1,236 / 1,648 (last one 1,648–1,999 = 352 tokens),
// ⌈(2,000 − 100) ÷ 412⌉ = ⌈4.61⌉ = 5 chunks, stored 4 × 512 + 352 = 2,400 tokens (+20%).
// No overlap → 0 / 512 / 1,024 / 1,536, 4 chunks. The error-809 fix sits at tokens 500–519:
// chunk 1 (0–511) cuts it, chunk 2 (412–923) holds it whole; without overlap it splits 12 + 8 at 512.
const N = 2000, SIZE = 512;
const OVER = [0, 412, 824, 1236, 1648];
const FLAT = [0, 512, 1024, 1536];
const fmt = n => n.toLocaleString('en-US');

module.exports = {
  name: 'llm17b_s7_chunk_strip',
  title: 'Overlap keeps a boundary fact whole',
  desc: "The 2,000-token VPN guide split into 512-token chunks. With 100 tokens of overlap, 5 chunks start every 412 tokens; without overlap, 4 chunks start every 512. The error-809 fix at tokens 500 to 519 sits whole in chunk 2 with overlap, but is split 12 plus 8 tokens without it. Chunks = ceiling of 1,900 ÷ 412 = 5, storing 2,400 tokens, 20% more.",
  width: 840,
  height: 520,
  draw(k) {
    const T = k.TONES;
    k.title('Overlap keeps a boundary fact whole',
      'The 2,000-token VPN guide, chunk size 512. With 100 overlap, a chunk starts every 512 − 100 = 412 tokens.', { size: 22, subSize: 16 });

    const X0 = 170, X1 = 800, sx = t => X0 + (t * (X1 - X0)) / N;
    const LH = 40;
    const laneA1 = 122, laneA2 = laneA1 + LH + 8, tickA = laneA2 + LH + 18;
    const laneB = tickA + 52, tickB = laneB + LH + 18;

    const fx0 = sx(500), fx1 = sx(520);
    k.rect(fx0 - 1, laneA1 - 8, fx1 - fx0 + 2, laneB + LH + 12 - laneA1, { fill: T.yellow.stroke, opacity: 0.25, r: 2 });

    k.text(30, laneA1 + LH + 4, 'overlap 100\n5 chunks', { size: 16, weight: 700, color: k.INK });
    OVER.forEach((s, i) => {
      const e = Math.min(s + SIZE, N) - 1;
      const y = i % 2 === 0 ? laneA1 : laneA2;
      const tone = i % 2 === 0 ? 'blue' : 'violet';
      k.box(sx(s), y, sx(e + 1) - sx(s), LH, { tone, label: `chunk ${i + 1}`, size: 15, r: 6 });
    });
    [...OVER, N].forEach(t => {
      k.line(sx(t), tickA - 12, sx(t), tickA - 4, { color: k.MUTED, width: 1.5 });
      k.text(sx(t), tickA + 6, fmt(t), { size: 15, anchor: 'middle', color: k.MUTED });
    });

    k.text(30, laneB + LH / 2, 'no overlap\n4 chunks', { size: 16, weight: 700, color: k.INK });
    FLAT.forEach((s, i) => {
      const e = Math.min(s + SIZE, N) - 1;
      k.box(sx(s), laneB, sx(e + 1) - sx(s), LH, { tone: i % 2 === 0 ? 'blue' : 'gray', label: `chunk ${i + 1}`, size: 15, r: 6 });
    });
    [...FLAT, N].forEach(t => {
      k.line(sx(t), tickB - 12, sx(t), tickB - 4, { color: k.MUTED, width: 1.5 });
      k.text(sx(t), tickB + 6, fmt(t), { size: 15, anchor: 'middle', color: k.MUTED });
    });
    k.rect(fx0 - 1, laneA1 - 8, fx1 - fx0 + 2, laneB + LH + 12 - laneA1, { stroke: T.yellow.stroke, sw: 1.5, r: 2 });
    k.text((fx0 + fx1) / 2, laneA1 - 20, 'error-809 fix: tokens 500–519', { size: 15, weight: 700, anchor: 'middle', color: T.yellow.text });

    // verdicts
    const VY = tickB + 40;
    k.box(32, VY, 380, 46, { tone: 'green', label: '✓ overlap: the fix sits whole in chunk 2 (412–923)', size: 15, weight: 650 });
    k.box(428, VY, 380, 46, { tone: 'red', label: '✗ no overlap: split 12 + 8 tokens at 512', size: 15, weight: 650 });

    k.note(32, VY + 62, 776, 62,
      'chunks = ⌈(N − overlap) ÷ (size − overlap)⌉ = ⌈1,900 ÷ 412⌉ = 5, storing 2,400 tokens (+20%).\nWith 100 overlap, any fact of up to 100 tokens lands whole in at least one chunk.',
      { tone: 'yellow', size: 15 });
  },
};
