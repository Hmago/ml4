// §3.1 — tensor, pipeline and expert parallelism and replicas, for serving Llama 3.3 70B (80 layers)
// or an MoE model. What each GPU holds, what crosses the link on every decode step, what it buys and costs.
// Link speeds per GPU, one way (vendor pages, checked 3 Dec 2026): NVLink 4 = 900 GB/s two-way → 450 each way;
// NVLink 5 = 1.8 TB/s two-way → 900 each way; InfiniBand NDR 400 Gb/s = 50 GB/s.
module.exports = {
  name: 'llm17c_s3_parallelism',
  title: 'Four ways to spread one model over GPUs',
  desc: 'Four panels. Tensor parallel (TP = 2), inside one NVLink domain: GPU 0 and GPU 1 each hold half of every layer, from layer 1 to layer 80, and all-reduce their partial results twice per layer; it buys faster tokens because bandwidth adds up, and costs 160 synchronised rounds per token, so it needs NVLink. Pipeline parallel (PP = 2), across servers: GPU 0 in server 1 holds layers 1 to 40 and GPU 1 in server 2 holds layers 41 to 80, handing over activations once per step; it fits models bigger than one server, but one request is no faster and many must be in flight. Expert parallel (EP = 4): a router sends each token to the GPUs that hold its chosen experts, E1 to E8 spread two per GPU, and back, an all-to-all in every MoE layer; each GPU reads few expert weights per step, but a hot expert makes its GPU the straggler. Replicas: a load balancer spreads requests over two full copies of the model that never talk to each other; throughput grows with the copies, latency does not change, and every copy holds all the weights. Bottom: link speed per GPU, one way: NVLink 4 (H100, H200) 450 GB/s, NVLink 5 (B200, GB200) 900 GB/s, InfiniBand NDR 50 GB/s. Rule: split to fit, replicate to scale.',
  width: 860,
  height: 700,
  draw(k) {
    const T = k.TONES;
    k.title('Four ways to spread one model over GPUs', 'What each GPU holds, what crosses the link on every decode step, and what it buys', { size: 22 });

    const PW = 402, PH = 238;
    const panel = (x, y, title, where, buys, costs) => {
      k.rect(x, y, PW, PH, { fill: '#ffffff', stroke: '#9ca3af', sw: 1.5, r: 14 });
      k.text(x + 16, y + 22, title, { size: 17, weight: 750 });
      k.text(x + PW - 16, y + 22, where, { size: 14, weight: 600, anchor: 'end', color: k.MUTED });
      k.text(x + 16, y + PH - 46, '✓ ' + buys, { size: 14.5, weight: 600, color: T.green.text });
      k.text(x + 16, y + PH - 22, '✗ ' + costs, { size: 14.5, weight: 600, color: T.red.text });
    };
    const gpu = (x, y, w, h, label) => {
      k.rect(x, y, w, h, { fill: T.gray.fill, stroke: T.gray.stroke, sw: 1.5, r: 10 });
      k.text(x + w / 2, y + 16, label, { size: 14, weight: 700, anchor: 'middle', color: k.INK });
    };
    const layer = (x, y, w, label) => k.box(x, y, w, 24, { tone: 'orange', label, size: 13.5, r: 6, weight: 600 });

    // ── Tensor parallel ───────────────────────────────────────────────
    {
      const x = 20, y = 92;
      panel(x, y, 'Tensor parallel (TP = 2)', 'inside NVLink', 'faster tokens: bandwidth adds up', '2 all-reduces per layer: 160 rounds a token');
      const gy = y + 40;
      [[x + 16, 'GPU 0'], [x + PW - 146, 'GPU 1']].forEach(([gx, name]) => {
        gpu(gx, gy, 130, 138, name);
        layer(gx + 10, gy + 28, 110, '½ of layer 1');
        layer(gx + 10, gy + 58, 110, '½ of layer 2');
        k.text(gx + 65, gy + 92, '…', { size: 16, anchor: 'middle', weight: 700, color: k.MUTED });
        layer(gx + 10, gy + 104, 110, '½ of layer 80');
      });
      k.arrow(x + 150, gy + 54, x + 252, gy + 54, { color: T.orange.stroke, label: 'all-reduce', labelSize: 13.5 });
      k.arrow(x + 252, gy + 84, x + 150, gy + 84, { color: T.orange.stroke });
      k.text(x + PW / 2, gy + 112, '×2 per layer', { size: 13.5, anchor: 'middle', weight: 600, color: T.orange.text });
    }

    // ── Pipeline parallel ─────────────────────────────────────────────
    {
      const x = 438, y = 92;
      panel(x, y, 'Pipeline parallel (PP = 2)', 'across servers', 'fits models bigger than one server', 'one request is no faster; needs many in flight');
      const gy = y + 48;
      k.group(x + 12, gy, 140, 120, { label: 'server 1', tone: 'gray', labelSize: 12 });
      k.group(x + PW - 152, gy, 140, 120, { label: 'server 2', tone: 'gray', labelSize: 12 });
      gpu(x + 24, gy + 18, 116, 88, 'GPU 0');
      layer(x + 32, gy + 50, 100, 'layers 1–40');
      gpu(x + PW - 140, gy + 18, 116, 88, 'GPU 1');
      layer(x + PW - 132, gy + 50, 100, 'layers 41–80');
      k.arrow(x + 156, gy + 62, x + PW - 156, gy + 62, { color: T.blue.stroke });
      k.text(x + PW / 2, gy + 42, 'activations', { size: 13.5, anchor: 'middle', weight: 600, color: T.blue.text });
      k.text(x + PW / 2, gy + 84, '1× per step', { size: 13.5, anchor: 'middle', weight: 600, color: T.blue.text });
    }

    // ── Expert parallel ───────────────────────────────────────────────
    {
      const x = 20, y = 344;
      panel(x, y, 'Expert parallel (EP = 4)', 'NVLink or across', 'each GPU reads few experts per step', 'all-to-all per MoE layer; hot expert = straggler');
      k.chip(x + PW / 2, y + 40, 'router: this token → E3, E7', { tone: 'blue', size: 14, anchor: 'middle', h: 30 });
      const gw = 84, gap = 10, gx0 = x + (PW - (4 * gw + 3 * gap)) / 2, gy = y + 104;
      for (let i = 0; i < 4; i++) {
        const gx = gx0 + i * (gw + gap);
        gpu(gx, gy, gw, 64, 'GPU ' + i);
        const hot = (e) => e === 3 || e === 7;
        [2 * i + 1, 2 * i + 2].forEach((e, j) => {
          k.box(gx + 6 + j * 37, gy + 30, 34, 26, { tone: hot(e) ? 'violet' : 'orange', label: 'E' + e, size: 13, r: 6, weight: 650 });
        });
      }
      const rx = x + PW / 2, ry = y + 70;
      k.arrow(rx - 20, ry, gx0 + 1 * (gw + gap) + gw / 2, gy - 2, { color: T.violet.stroke });
      k.arrow(rx + 20, ry, gx0 + 3 * (gw + gap) + gw / 2, gy - 2, { color: T.violet.stroke });
      k.text(gx0 + 2, y + 84, 'all-to-all', { size: 13.5, weight: 600, color: T.violet.text });
    }

    // ── Replicas ──────────────────────────────────────────────────────
    {
      const x = 438, y = 344;
      panel(x, y, 'Replicas (data parallel)', 'anywhere', 'throughput × number of copies', 'no latency gain; each copy holds all weights');
      k.chip(x + PW / 2, y + 40, 'load balancer', { tone: 'blue', size: 14, anchor: 'middle', h: 30 });
      const cw = 150, cy = y + 96;
      [[x + 20, 'copy 1', 'GPUs 0–1'], [x + PW - 20 - cw, 'copy 2', 'GPUs 2–3']].forEach(([cx, name, gpus]) => {
        k.box(cx, cy, cw, 58, { tone: 'orange', label: name + ': full model', sub: gpus, size: 14.5, subSize: 13.5 });
        k.arrow(x + PW / 2, y + 72, cx + cw / 2, cy - 2, { color: T.blue.stroke });
      });
      k.text(x + PW / 2, cy + 74, 'no traffic between copies', { size: 13.5, anchor: 'middle', weight: 600, color: k.MUTED });
    }

    // ── Link speeds ───────────────────────────────────────────────────
    const by = 598;
    k.text(20, by + 14, 'Link per GPU, one way:', { size: 14.5, weight: 700 });
    k.chip(186, by, 'NVLink 4 (H100, H200): 450 GB/s', { tone: 'teal', size: 14, h: 28 });
    k.chip(436, by, 'NVLink 5 (B200, GB200): 900 GB/s', { tone: 'teal', size: 14, h: 28 });
    k.chip(700, by, 'InfiniBand: 50 GB/s', { tone: 'gray', size: 14, h: 28, w: 136 });
    k.box(20, by + 44, 820, 40, { tone: 'yellow', label: 'Split to fit, replicate to scale: TP inside the fast-link domain, PP or EP across servers only if it still does not fit.', size: 14.5, weight: 650 });
  },
};
