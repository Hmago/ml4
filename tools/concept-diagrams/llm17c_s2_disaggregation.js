// §2.6 — disaggregated prefill/decode serving and the KV-transfer catch (Ch 17c).
// Llama-3-70B KV cache 320 KiB/token (§1.2): 10,000 × 327,680 B = 3.28 GB ≈ 3.3 GB.
// Prefill of 10K tokens ≈ 2 × 70e9 × 1e4 = 1.4e15 FLOPs + ≈ 0.13e15 attention ≈ 1.5e15;
//   2 × H100 at half of 989 TFLOPS = 989e12 FLOP/s → ≈ 1.5 s.
// Transfer: NVLink 450 GB/s each way → 7.3 ms · InfiniBand NDR 50 GB/s → 66 ms ·
//   100 GbE 12.5 GB/s → 0.26 s · 10 GbE 1.25 GB/s → 2.6 s (longer than the prefill).
module.exports = {
  name: 'llm17c_s2_disaggregation',
  title: 'Disaggregated serving: prefill and decode on separate GPU pools',
  desc: 'A router sends each request to a prefill pool, which ships the KV cache to a decode pool that streams the answer. For a 10,000-token prompt on Llama 3 70B the cache is 3.3 GB, and the prefill takes about 1.5 s. Moving it takes about 7 ms over NVLink (free), 66 ms over InfiniBand (fine), 0.26 s over 100 Gb Ethernet (marginal) and 2.6 s over 10 Gb Ethernet, longer than the prefill itself (ruinous).',
  width: 860,
  height: 600,
  draw(k) {
    k.title('Disaggregated serving: prefill and decode on separate GPU pools',
      'Llama-3-70B, a 10,000-token prompt: its KV cache (10,000 × 320 KiB ≈ 3.3 GB) must move before decode starts.', { size: 22, subSize: 15 });

    // ── Flow ──
    const FY = 118;
    k.box(32, FY + 22, 118, 66, { tone: 'gray', label: 'Router', sub: 'per request', size: 18 });
    k.box(200, FY, 222, 110, { tone: 'orange', label: 'Prefill pool', sub: 'compute-bound, bursty\nsized to prompt volume', size: 19, subSize: 15 });
    k.box(590, FY, 238, 110, { tone: 'green', label: 'Decode pool', sub: 'memory-bound, long-lived\nsized to concurrent streams', size: 19, subSize: 15 });
    k.arrow(150, FY + 55, 198, FY + 55, { width: 2.4 });
    k.arrow(422, FY + 55, 588, FY + 55, { color: k.TONES.teal.stroke, width: 3, label: 'ship KV cache: 3.3 GB', labelSize: 15, labelColor: k.TONES.teal.text, labelDy: -22, labelDx: -2 });
    k.text(709, FY + 128, 'tokens stream to the user', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });

    // ── Transfer times ──
    const HY = 300;
    k.text(32, HY, 'Time to move 3.3 GB between the pools, against ≈ 1.5 s to prefill the prompt (2 × H100, half peak)', { size: 16, weight: 700 });
    const BX = 322, BW = 330, MAX = 2.62, PXS = BW / MAX;
    const rows = [
      { link: 'NVLink, same node', bw: '450 GB/s each way', t: 0.0073, val: '≈ 7 ms', verdict: 'free', tone: 'green' },
      { link: 'InfiniBand NDR', bw: '50 GB/s', t: 0.066, val: '≈ 66 ms', verdict: 'fine', tone: 'green' },
      { link: '100 Gb Ethernet', bw: '12.5 GB/s', t: 0.262, val: '≈ 0.26 s', verdict: 'marginal', tone: 'yellow' },
      { link: '10 Gb Ethernet', bw: '1.25 GB/s', t: 2.62, val: '≈ 2.6 s', verdict: 'ruinous', tone: 'red' },
    ];
    const RY = 334, RH = 54;
    const xPre = BX + 1.5 * PXS;
    k.line(xPre, RY - 8, xPre, RY + rows.length * RH - 10, { color: k.TONES.orange.stroke, width: 2, dashed: true });
    k.text(xPre + 8, RY + 14, 'prefill ≈ 1.5 s', { size: 15, weight: 700, color: k.TONES.orange.text });
    rows.forEach((r, i) => {
      const y = RY + i * RH, t = k.TONES[r.tone];
      k.text(32, y + 12, r.link, { size: 16, weight: 650 });
      k.text(32, y + 32, r.bw, { size: 15, color: k.MUTED });
      const w = Math.max(3, r.t * PXS);
      k.rect(BX, y + 6, w, 30, { fill: t.stroke, opacity: 0.85, r: 4 });
      k.text(BX + w + 8, y + 21, r.val, { size: 16, weight: 700, color: t.text });
      k.chip(742, y + 5, r.verdict, { tone: r.tone, size: 15, w: 86, h: 32 });
    });

    k.note(32, 548, 796, 40, 'Rule: transfer time = prompt tokens × KV bytes per token ÷ link bandwidth. It must be small next to the prefill.', { tone: 'yellow', size: 15 });
  },
};
