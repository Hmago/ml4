// §2.4 — prefix caching at scale: cache-aware routing and KV-cache tiers (Ch 17c).
// IT-help call: 7,000 input tokens, the first 5,000 shared (Ch 17b §3.2). With 16-token blocks,
//   ⌊5,000 ÷ 16⌋ × 16 = 312 × 16 = 4,992 tokens reused; a cold replica prefills all 7,000.
// Llama-3-70B KV: 320 KiB/token → 5,000 × 327,680 B = 1.64 GB.
//   Reload from CPU RAM over PCIe 5 x16 (≈ 64 GB/s): 1.64 ÷ 64 ≈ 26 ms.
//   From one NVMe drive (≈ 7–14 GB/s): ≈ 0.1–0.2 s.
//   Recompute: 2 × 70e9 × 5,000 = 7.0e14 FLOPs + ≈ 0.03e15 attention ≈ 7.3e14 ÷ 989e12 FLOP/s (2 × H100, half peak) ≈ 0.7 s.
module.exports = {
  name: 'llm17c_s2_prefix_cache_tiers',
  title: 'Prefix caching at scale: route to the warm replica, spill instead of dropping',
  desc: 'Left, a cache-aware router receives an IT-help request of 7,000 input tokens whose first 5,000 tokens are shared with earlier calls. It asks which replica already holds this prefix and sends the request to replica A, where the prefix is warm, so 4,992 tokens (whole 16-token blocks) are reused; replicas B and C are cold and would have to prefill all 7,000 tokens. Right, the cache tiers inside replica A: GPU memory (HBM, about 3.35 TB/s on an H100) holds hot prefixes; when it fills, least-recently-used blocks spill to CPU RAM (about 64 GB/s over PCIe 5) and then to a local SSD or shared pool (about 7 to 14 GB/s per NVMe drive), and are reloaded on a hit. A note compares reload with recompute for Llama-3-70B: a 5,000-token prefix is 1.6 GB of KV cache, about 26 ms to reload from CPU RAM or 0.1 to 0.2 s from one NVMe drive, against about 0.7 s to prefill it again on two H100s; and a per-tenant cache salt stops one tenant\'s requests from matching another tenant\'s prefixes.',
  width: 860,
  height: 600,
  draw(k) {
    k.title('Prefix caching at scale: route to the warm replica, spill instead of dropping',
      'A self-hosted engine (vLLM or SGLang) behind a cache-aware router; 16-token blocks.', { size: 21, subSize: 15 });

    // ── Routing ──
    k.box(32, 100, 196, 56, { tone: 'blue', label: 'IT-help request', sub: '7,000 tokens, first 5,000 shared', size: 16, subSize: 13 });
    k.arrow(130, 156, 130, 186, { width: 2.2 });
    k.box(32, 188, 196, 84, { tone: 'gray', label: 'Cache-aware router', sub: 'who holds this prefix,\nand who has room?', size: 17, subSize: 14 });
    const RX = 290, RW = 206, RH = 70;
    k.box(RX, 128, RW, RH, { tone: 'green', label: 'Replica A: warm', sub: 'reuse 4,992 tokens,\nprefill only 2,008', size: 17, subSize: 14 });
    k.box(RX, 222, RW, RH, { tone: 'gray', label: 'Replica B: cold', sub: 'prefill all 7,000', size: 17, subSize: 14 });
    k.box(RX, 316, RW, RH, { tone: 'gray', label: 'Replica C: cold', sub: 'prefill all 7,000', size: 17, subSize: 14 });
    k.arrow(228, 214, RX - 2, 163, { color: k.TONES.green.stroke, width: 2.8 });
    k.arrow(228, 238, RX - 2, 257, { color: '#9ca3af', width: 1.8, dashed: true });
    k.arrow(228, 258, RX - 2, 351, { color: '#9ca3af', width: 1.8, dashed: true });

    // ── Tiers inside replica A ──
    const TX = 572, TW = 256, TH = 70;
    k.group(548, 112, 300, 300, { tone: 'teal', label: 'Where replica A keeps cached blocks' });
    k.box(TX, 132, TW, TH, { tone: 'teal', label: 'GPU memory (HBM)', sub: 'hot · ≈ 3.35 TB/s on an H100', size: 17, subSize: 14 });
    k.box(TX, 228, TW, TH, { tone: 'teal', label: 'CPU RAM', sub: 'warm · ≈ 64 GB/s over PCIe 5', size: 17, subSize: 14, fill: '#e6fffa' });
    k.box(TX, 324, TW, TH, { tone: 'teal', label: 'Local SSD or shared pool', sub: 'cold · ≈ 7–14 GB/s per NVMe drive', size: 17, subSize: 14, fill: '#f0fdfa' });
    [[202, 226], [298, 322]].forEach(([a, b]) => {
      k.arrow(TX + 48, a, TX + 48, b, { color: k.TONES.teal.stroke, width: 2 });
      k.arrow(TX + 226, b, TX + 226, a, { color: k.TONES.green.stroke, width: 2 });
    });
    k.text(TX + 58, 214, 'spill when full', { size: 13, color: k.TONES.teal.text, weight: 600 });
    k.text(TX + 216, 214, 'reload', { size: 13, anchor: 'end', color: k.TONES.green.text, weight: 600 });
    k.arrow(RX + RW + 2, 163, 546, 167, { color: k.TONES.teal.stroke, width: 1.8, dashed: true });

    // ── Notes ──
    k.note(32, 432, 796, 76, 'Reload beats recompute. For Llama-3-70B a 5,000-token prefix is 1.6 GB of KV cache: ≈ 26 ms\nfrom CPU RAM, ≈ 0.1–0.2 s from one NVMe drive, against ≈ 0.7 s to prefill it again on 2 × H100.', { tone: 'yellow', size: 15, title: 'Why spill instead of drop' });
    k.note(32, 522, 796, 62, 'A per-tenant cache salt mixes the tenant into the first block\'s hash, so one tenant never\nmatches (or times) another tenant\'s prefix.', { tone: 'red', size: 15 });
  },
};
