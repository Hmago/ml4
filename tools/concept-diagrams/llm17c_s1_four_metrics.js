// §1.3 — the four serving metrics. Top: one request's timeline (schematic): queue + prefill = TTFT,
// then decode tokens; ITL = one gap, TPOT = the average gap; one long gap is a stall.
// Bottom (to scale, 58 px per second): four requests against the SLO TTFT ≤ 500 ms, TPOT ≤ 50 ms.
//   A: 200 tokens, TTFT 0.3 s, TPOT 25 ms → 0.3 + 0.025 × 199 = 5.27 s  ✓
//   B: 200 tokens, TTFT 0.4 s, TPOT 37 ms (incl. one 0.93 s freeze) → 0.4 + 0.037 × 199 = 7.76 s  ✓ on paper
//   C: 200 tokens, TTFT 1.2 s (queued), TPOT 30 ms → 1.2 + 0.03 × 199 = 7.17 s  ✗ TTFT
//   D: 150 tokens, TTFT 0.35 s, TPOT 60 ms → 0.35 + 0.06 × 149 = 9.29 s  ✗ TPOT
// Window 9.6 s: throughput 4 / 9.6 = 0.42 req/s; goodput 2 / 9.6 = 0.21 req/s.
module.exports = {
  name: 'llm17c_s1_four_metrics',
  title: 'Four numbers for a serving system: TTFT, TPOT, throughput and goodput',
  desc: 'Top panel, one request (not to scale): the request arrives, waits in the queue, then prefill runs; time to first token (TTFT) is queue plus prefill. Output tokens t1, t2, t3 follow with short gaps; one gap is a long stall. Inter-token latency (ITL) is one gap; time per output token (TPOT) is the average gap, (total minus TTFT) divided by (N minus 1). Total time = TTFT + TPOT × (N − 1), for example 0.3 s + 25 ms × 199 ≈ 5.3 s. Bottom panel, to scale: four requests against an SLO of TTFT at most 500 ms and TPOT at most 50 ms. A: 200 tokens, TTFT 0.3 s, TPOT 25 ms, done at 5.3 s, meets the SLO. B: 200 tokens, TTFT 0.4 s, TPOT 37 ms including one 0.93 s freeze, done at 7.8 s, meets the SLO on paper. C: 200 tokens, queued, TTFT 1.2 s, TPOT 30 ms, done at 7.2 s, misses TTFT. D: 150 tokens, TTFT 0.35 s, TPOT 60 ms, done at 9.3 s, misses TPOT. Over a 9.6 s window, throughput is 4 ÷ 9.6 = 0.42 requests per second but goodput, counting only requests that met the SLO, is 2 ÷ 9.6 = 0.21.',
  width: 860,
  height: 684,
  draw(k) {
    const T = k.TONES;
    k.title('Four numbers for a serving system', 'TTFT and TPOT per request · throughput and goodput across all of them', { size: 22 });

    // ── Top panel: one request (schematic) ─────────────────────────────
    k.group(20, 100, 820, 214, { label: 'One request (not to scale)', tone: 'gray' });
    const Y = 196, H = 36;
    k.circle(46, Y + H / 2, 7, { fill: T.blue.stroke, stroke: T.blue.stroke });
    k.text(46, Y + H + 20, 'arrives', { size: 14, anchor: 'middle', color: k.MUTED });
    k.box(60, Y, 92, H, { tone: 'gray', label: 'queue', size: 15 });
    k.box(156, Y, 112, H, { tone: 'orange', label: 'prefill', size: 15 });
    const tok = (x, label, w = 44) => k.box(x, Y, w, H, { tone: 'green', label, size: 14, mono: true, r: 8 });
    tok(280, 't1'); tok(342, 't2'); tok(404, 't3');
    k.rect(452, Y + 4, 78, H - 8, { fill: T.red.fill, stroke: T.red.stroke, sw: 1.5, r: 6, dashed: true });
    tok(538, 't4'); tok(600, 't5');
    k.text(676, Y + H / 2, '…', { size: 20, anchor: 'middle', weight: 700, color: k.MUTED });
    tok(702, 't200', 58);

    // braces above: TTFT and decode
    k.brace(46, 274, Y - 10, 'TTFT = queue + prefill', { up: true, size: 15 });
    k.brace(280, 760, Y - 10, 'decode: N tokens, one per step', { up: true, size: 15 });
    // below: ITL, stall, TPOT
    k.brace(302, 364, Y + H + 8, null);
    k.text(333, Y + H + 40, 'ITL = one gap', { size: 14, anchor: 'middle', weight: 600 });
    k.text(491, Y + H + 26, 'stall:', { size: 14, anchor: 'middle', weight: 700, color: T.red.text });
    k.text(491, Y + H + 44, 'one long ITL', { size: 14, anchor: 'middle', weight: 600, color: T.red.text });
    k.text(690, Y + H + 26, 'TPOT = average gap', { size: 14, anchor: 'middle', weight: 700, color: T.green.text });
    k.text(690, Y + H + 44, '= (total − TTFT) ÷ (N − 1)', { size: 14, anchor: 'middle', color: k.INK });
    k.text(430, 296, 'total = TTFT + TPOT × (N − 1)   ·   for example 0.3 s + 25 ms × 199 ≈ 5.3 s', { size: 15, anchor: 'middle', weight: 650 });

    // ── Bottom panel: four requests, to scale ─────────────────────────
    k.group(20, 342, 820, 328, { label: 'Four requests · SLO: TTFT ≤ 500 ms and TPOT ≤ 50 ms (to scale)', tone: 'gray' });
    const X0 = 150, PX = 58, BH = 28;
    const sx = s => X0 + s * PX;
    const rows = [
      { id: 'A', tokens: '200 tokens', ttft: 0.3, end: 5.27, ttftBad: false, decBad: false, status: '✓ meets SLO', good: true },
      { id: 'B', tokens: '200 tokens', ttft: 0.4, end: 7.76, ttftBad: false, decBad: false, freeze: [3.0, 3.93], status: '✓ on paper', note: '0.93 s freeze', good: true },
      { id: 'C', tokens: '200 tokens', ttft: 1.2, end: 7.17, ttftBad: true, decBad: false, status: '✗ TTFT 1.2 s', good: false },
      { id: 'D', tokens: '150 tokens', ttft: 0.35, end: 9.29, ttftBad: false, decBad: true, status: '✗ TPOT 60 ms', good: false },
    ];
    rows.forEach((r, i) => {
      const y = 378 + i * 48;
      k.text(40, y + BH / 2, r.id, { size: 18, weight: 750 });
      k.text(62, y + BH / 2, r.tokens, { size: 14, color: k.MUTED });
      const tt = r.ttftBad ? T.red : T.orange;
      k.rect(sx(0), y, r.ttft * PX, BH, { fill: tt.fill, stroke: tt.stroke, sw: 1.5, r: 4 });
      const dt = r.decBad ? T.red : T.green;
      k.rect(sx(r.ttft), y, (r.end - r.ttft) * PX, BH, { fill: dt.fill, stroke: dt.stroke, sw: 1.5, r: 4 });
      if (r.freeze) {
        k.rect(sx(r.freeze[0]), y, (r.freeze[1] - r.freeze[0]) * PX, BH, { fill: T.red.stroke, opacity: 0.75, r: 2 });
      }
      k.text(724, y + BH / 2 - (r.note ? 8 : 0), r.status, { size: 15, weight: 700, color: r.good ? T.green.text : T.red.text });
      if (r.note) k.text(724, y + BH / 2 + 10, r.note, { size: 13, color: T.red.text });
    });
    // time axis
    const AY = 572;
    k.line(sx(0), AY, sx(9.6), AY, { color: '#9ca3af', width: 1.5 });
    [0, 2, 4, 6, 8].forEach(s => {
      k.line(sx(s), AY - 4, sx(s), AY + 4, { color: '#9ca3af', width: 1.5 });
      k.text(sx(s), AY + 16, `${s} s`, { size: 13, anchor: 'middle', color: k.MUTED });
    });
    k.line(sx(9.6), 372, sx(9.6), AY + 4, { color: k.MUTED, width: 1.5, dashed: true });
    k.text(sx(9.6), AY + 16, '9.6 s', { size: 13, anchor: 'middle', weight: 700, color: k.INK });
    k.legend(150, 612, [
      { tone: 'orange', label: 'queue + prefill (TTFT)' },
      { tone: 'green', label: 'decode' },
      { tone: 'red', label: 'misses a target, or a stall' },
    ]);
    k.box(150, 636, 300, 26, { tone: 'blue', label: 'Throughput: 4 ÷ 9.6 s = 0.42 req/s', size: 14, r: 13 });
    k.box(466, 636, 360, 26, { tone: 'green', label: 'Goodput: 2 within SLO ÷ 9.6 s = 0.21 req/s', size: 14, r: 13 });
  },
};
