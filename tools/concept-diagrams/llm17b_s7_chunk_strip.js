// §7.2 — chunking the 2,000-token VPN guide with size 512.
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
  desc: 'The 2,000-token VPN guide from the IT-help corpus, split into 512-token chunks. With 100 tokens of overlap, chunks start every 412 tokens, at 0, 412, 824, 1,236 and 1,648, giving 5 chunks; the last one runs from 1,648 to 1,999. Without overlap there are 4 chunks starting at 0, 512, 1,024 and 1,536. The fix for VPN error 809 sits at tokens 500 to 519. A zoom on tokens 400 to 660 shows that chunk 1 (0 to 511) cuts the fix at token 512, but chunk 2 (412 to 923) holds it whole; without overlap the fix is split into 12 tokens in chunk 1 and 8 tokens in chunk 2. Formula: chunks = ceiling of (N minus overlap) divided by (size minus overlap) = ceiling of 1,900 / 412 = 5. With overlap the chunks store 2,400 tokens, 20 percent more than the article; any fact of up to 100 tokens lands whole in at least one chunk.',
  width: 840,
  height: 700,
  draw(k) {
    const T = k.TONES;
    k.title('Overlap keeps a boundary fact whole',
      'The 2,000-token VPN guide, chunk size 512. With 100 overlap, a chunk starts every 512 − 100 = 412 tokens.', { size: 22, subSize: 16 });

    // ── Full strip: 0–2,000 tokens ──────────────────────────────────────────
    const X0 = 170, X1 = 800, sx = t => X0 + (t * (X1 - X0)) / N;
    const LH = 44;
    const laneA1 = 118, laneA2 = laneA1 + LH + 8, tickA = laneA2 + LH + 18;
    const laneB = tickA + 50, tickB = laneB + LH + 18;

    // Fact band (behind the bars' labels but drawn first so bars sit on top with transparency).
    const fx0 = sx(500), fx1 = sx(520);
    k.rect(fx0 - 1, laneA1 - 8, fx1 - fx0 + 2, laneB + LH + 12 - laneA1, { fill: T.yellow.stroke, opacity: 0.25, r: 2 });

    k.text(30, laneA1 + LH + 4, 'overlap 100\n5 chunks', { size: 16, weight: 700, color: k.INK });
    OVER.forEach((s, i) => {
      const e = Math.min(s + SIZE, N) - 1;
      const y = i % 2 === 0 ? laneA1 : laneA2;
      const tone = i % 2 === 0 ? 'blue' : 'violet';
      k.box(sx(s), y, sx(e + 1) - sx(s), LH, { tone, label: `chunk ${i + 1}`, sub: `${fmt(s)}–${fmt(e)}`, size: 15, subSize: 14, r: 6 });
    });
    [...OVER, N].forEach(t => {
      k.line(sx(t), tickA - 12, sx(t), tickA - 4, { color: k.MUTED, width: 1.5 });
      k.text(sx(t), tickA + 6, fmt(t), { size: 15, anchor: 'middle', color: k.MUTED });
    });

    k.text(30, laneB + LH / 2, 'no overlap\n4 chunks', { size: 16, weight: 700, color: k.INK });
    FLAT.forEach((s, i) => {
      const e = Math.min(s + SIZE, N) - 1;
      k.box(sx(s), laneB, sx(e + 1) - sx(s), LH, { tone: i % 2 === 0 ? 'blue' : 'gray', label: `chunk ${i + 1}`, sub: `${fmt(s)}–${fmt(e)}`, size: 15, subSize: 14, r: 6 });
    });
    [...FLAT, N].forEach(t => {
      k.line(sx(t), tickB - 12, sx(t), tickB - 4, { color: k.MUTED, width: 1.5 });
      k.text(sx(t), tickB + 6, fmt(t), { size: 15, anchor: 'middle', color: k.MUTED });
    });
    // Fact band outline on top so it stays visible over the bars.
    k.rect(fx0 - 1, laneA1 - 8, fx1 - fx0 + 2, laneB + LH + 12 - laneA1, { stroke: T.yellow.stroke, sw: 1.5, r: 2 });
    k.text((fx0 + fx1) / 2, laneA1 - 18, 'error-809 fix: tokens 500–519', { size: 15, weight: 700, anchor: 'middle', color: T.yellow.text });

    // ── Zoom panel: tokens 400–660 ─────────────────────────────────────────
    const PY = tickB + 40, PH = 196;
    k.group(24, PY, 792, PH, { tone: 'gray', label: 'Zoom: tokens 400–660', labelSize: 15 });
    const Z0 = 400, Z1 = 660, zx0 = 170, zx1 = 800, zx = t => zx0 + ((t - Z0) * (zx1 - zx0)) / (Z1 - Z0);
    const ZH = 32, zA1 = PY + 26, zA2 = zA1 + ZH + 8, zB = zA2 + ZH + 30;
    const zf0 = zx(500), zf1 = zx(520);
    k.rect(zf0, zA1 - 8, zf1 - zf0, zB + ZH + 8 - (zA1 - 8), { fill: T.yellow.fill, stroke: T.yellow.stroke, sw: 1.5, r: 3 });

    const bar = (t0, t1, y, tone, label) => {
      const t = T[tone];
      k.rect(zx(t0), y, zx(t1) - zx(t0), ZH, { fill: t.fill, stroke: t.stroke, sw: 1.8, r: 5, opacity: 0.92 });
      k.text(zx(t0) + 10, y + ZH / 2, label, { size: 15, weight: 650, color: t.text });
    };
    k.text(40, (zA1 + zA2 + ZH) / 2, 'overlap 100', { size: 16, weight: 700 });
    bar(400, 512, zA1, 'blue', 'chunk 1 · …–511');
    bar(412, 660, zA2, 'violet', 'chunk 2 · 412–923 …');
    k.text(zx(512) + 36, zA1 + ZH / 2, '✗ cut at 512', { size: 15, weight: 700, color: T.red.stroke });
    k.text(zx(560), zA2 + ZH / 2, '✓ fix whole in chunk 2', { size: 15, weight: 700, color: T.green.text });

    k.text(40, zB + ZH / 2, 'no overlap', { size: 16, weight: 700 });
    bar(400, 512, zB, 'blue', 'chunk 1 · …–511');
    bar(512, 660, zB, 'gray', '');
    k.text(zx(580), zB + ZH / 2, '✗ split: 12 + 8 tokens', { size: 15, weight: 700, color: T.red.stroke });
    k.text(zx(512), zB + ZH + 22, '512', { size: 15, anchor: 'middle', color: k.MUTED });
    k.text(zx(500) - 8, zB + ZH + 22, '500', { size: 15, anchor: 'end', color: k.MUTED });
    k.text(zx(520) + 8, zB + ZH + 22, '519', { size: 15, anchor: 'start', color: k.MUTED });

    // ── Formula note ───────────────────────────────────────────────────────
    k.note(24, PY + PH + 16, 792, 84,
      'chunks = ⌈(N − overlap) ÷ (size − overlap)⌉ = ⌈1,900 ÷ 412⌉ = 5, storing 4 × 512 + 352 = 2,400 tokens (+20%).\nWith 100 overlap, any fact of up to 100 tokens lands whole in at least one chunk.\nWithout overlap, any fact that crosses a boundary is cut.',
      { tone: 'yellow', size: 15 });
  },
};
