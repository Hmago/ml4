// §6.1 — tensor, pipeline and expert parallelism and replicas, for serving Llama 3.3 70B (80 layers)
// or an MoE model. What each GPU holds, what crosses the link on every decode step, what it buys and costs.
// Link speeds per GPU, one way: NVLink 4 = 900 GB/s two-way → 450 each way; NVLink 5 = 1.8 TB/s two-way
// → 900 each way; InfiniBand NDR 400 Gb/s = 50 GB/s.
module.exports = {
  name: 'llm17c_s3_parallelism',
  title: 'Four ways to spread one model over GPUs',
  desc: 'Four panels. Tensor parallel: two GPUs each hold half of every layer and all-reduce twice per layer, so tokens come faster but the GPUs must sit in one server. Pipeline parallel: GPU 0 holds layers 1–40 and GPU 1 layers 41–80, in different servers, passing activations once per step; it fits bigger models, but no request gets faster. Expert parallel: a router sends each token to the GPUs holding its experts, an all-to-all in every MoE layer. Replicas: full copies behind a load balancer add throughput, not speed. Links, one way: NVLink 450 or 900 GB/s, InfiniBand 50 GB/s.',
  width: 860,
  height: 716,
  draw(k) {
    const T = k.TONES;
    k.title('Four ways to spread one model over GPUs', 'What each GPU holds, what crosses the link on every decode step, and what it buys', { size: 22, subSize: 15 });

    const PW = 402, PH = 244;
    const panel = (x, y, title, where, buys, costs) => {
      k.rect(x, y, PW, PH, { fill: '#ffffff', stroke: '#9ca3af', sw: 1.5, r: 14 });
      k.text(x + 16, y + 22, title, { size: 17, weight: 750 });
      k.text(x + PW - 16, y + 22, where, { size: 15, weight: 600, anchor: 'end', color: k.MUTED });
      k.text(x + 16, y + PH - 48, '✓ ' + buys, { size: 15, weight: 650, color: T.green.text });
      k.text(x + 16, y + PH - 22, '✗ ' + costs, { size: 15, weight: 650, color: T.red.text });
    };
    const gpu = (x, y, w, h, label) => {
      k.rect(x, y, w, h, { fill: T.gray.fill, stroke: T.gray.stroke, sw: 1.5, r: 10 });
      k.text(x + w / 2, y + 16, label, { size: 15, weight: 700, anchor: 'middle', color: k.INK });
    };
    const layer = (x, y, w, label) => k.box(x, y, w, 26, { tone: 'orange', label, size: 15, r: 6, weight: 600 });

    // ── Tensor parallel ──
    {
      const x = 20, y = 92;
      panel(x, y, 'Tensor parallel (TP = 2)', 'inside a server', 'faster tokens: bandwidth adds up', '2 all-reduces per layer, every token');
      const gy = y + 40, GW = 136;
      [[x + 14, 'GPU 0'], [x + PW - 14 - GW, 'GPU 1']].forEach(([gx, name]) => {
        gpu(gx, gy, GW, 142, name);
        layer(gx + 8, gy + 30, GW - 16, '½ of layer 1');
        layer(gx + 8, gy + 62, GW - 16, '½ of layer 2');
        k.text(gx + GW / 2, gy + 96, '…', { size: 16, anchor: 'middle', weight: 700, color: k.MUTED });
        layer(gx + 8, gy + 108, GW - 16, '½ of layer 80');
      });
      const ax0 = x + 14 + GW + 6, ax1 = x + PW - 14 - GW - 6;
      k.text((ax0 + ax1) / 2, gy + 36, 'all-reduce', { size: 15, anchor: 'middle', weight: 650, color: T.orange.text });
      k.arrow(ax0, gy + 58, ax1, gy + 58, { color: T.orange.stroke });
      k.arrow(ax1, gy + 84, ax0, gy + 84, { color: T.orange.stroke });
      k.text((ax0 + ax1) / 2, gy + 108, '×2 per', { size: 15, anchor: 'middle', weight: 650, color: T.orange.text });
      k.text((ax0 + ax1) / 2, gy + 126, 'layer', { size: 15, anchor: 'middle', weight: 650, color: T.orange.text });
    }

    // ── Pipeline parallel ──
    {
      const x = 438, y = 92;
      panel(x, y, 'Pipeline parallel (PP = 2)', 'across servers', 'fits models bigger than one server', 'one request is no faster');
      const gy = y + 52;
      k.group(x + 12, gy, 132, 124, { label: 'server 1', tone: 'gray', labelSize: 15 });
      k.group(x + PW - 144, gy, 132, 124, { label: 'server 2', tone: 'gray', labelSize: 15 });
      gpu(x + 22, gy + 20, 112, 90, 'GPU 0');
      layer(x + 28, gy + 54, 100, 'layers 1–40');
      gpu(x + PW - 134, gy + 20, 112, 90, 'GPU 1');
      layer(x + PW - 128, gy + 54, 100, 'layers 41–80');
      k.arrow(x + 148, gy + 66, x + PW - 148, gy + 66, { color: T.blue.stroke });
      k.text(x + PW / 2, gy + 44, 'activations', { size: 15, anchor: 'middle', weight: 650, color: T.blue.text });
      k.text(x + PW / 2, gy + 90, 'once per step', { size: 15, anchor: 'middle', weight: 650, color: T.blue.text });
    }

    // ── Expert parallel ──
    {
      const x = 20, y = 352;
      panel(x, y, 'Expert parallel (EP = 4)', 'MoE models', 'each GPU reads few experts', 'all-to-all traffic; a hot expert slows all');
      k.chip(x + PW / 2, y + 40, 'router: this token → E3, E7', { tone: 'blue', size: 15, anchor: 'middle', h: 32 });
      const gw = 86, gap = 10, gx0 = x + (PW - (4 * gw + 3 * gap)) / 2, gy = y + 108;
      for (let i = 0; i < 4; i++) {
        const gx = gx0 + i * (gw + gap);
        gpu(gx, gy, gw, 70, 'GPU ' + i);
        [2 * i + 1, 2 * i + 2].forEach((e, j) => {
          const hot = e === 3 || e === 7;
          k.box(gx + 6 + j * 38, gy + 32, 35, 30, { tone: hot ? 'violet' : 'orange', label: 'E' + e, size: 15, r: 6, weight: 650 });
        });
      }
      const ry = y + 74;
      k.arrow(x + PW / 2 - 24, ry, gx0 + 1 * (gw + gap) + gw / 2, gy - 2, { color: T.violet.stroke });
      k.arrow(x + PW / 2 + 24, ry, gx0 + 3 * (gw + gap) + gw / 2, gy - 2, { color: T.violet.stroke });
      k.text(gx0 + 2, y + 88, 'all-to-all', { size: 15, weight: 650, color: T.violet.text });
    }

    // ── Replicas ──
    {
      const x = 438, y = 352;
      panel(x, y, 'Replicas (data parallel)', 'anywhere', 'throughput × number of copies', 'no latency gain');
      k.chip(x + PW / 2, y + 40, 'load balancer', { tone: 'blue', size: 15, anchor: 'middle', h: 32 });
      const cw = 164, cy = y + 96;
      [[x + 20, 'copy 1', 'GPUs 0–1'], [x + PW - 20 - cw, 'copy 2', 'GPUs 2–3']].forEach(([cx, name, gpus]) => {
        k.box(cx, cy, cw, 60, { tone: 'orange', label: name + ': full model', sub: gpus, size: 15, subSize: 15 });
        k.arrow(x + PW / 2, y + 74, cx + cw / 2, cy - 2, { color: T.blue.stroke });
      });
      k.text(x + PW / 2, cy + 74, 'no traffic between copies', { size: 15, anchor: 'middle', weight: 600, color: k.MUTED });
    }

    // ── Link speeds ──
    const by = 614;
    k.text(20, by + 15, 'One way:', { size: 15, weight: 700 });
    let cx = 96;
    [['NVLink 4 (H100, H200): 450 GB/s', 'teal'], ['NVLink 5 (B200): 900 GB/s', 'teal'], ['InfiniBand: 50 GB/s', 'gray']].forEach(([s, t]) => {
      const g = k.chip(cx, by, s, { tone: t, size: 15, h: 30 });
      cx = g.right + 12;
    });
    k.note(20, by + 44, 820, 44, 'Split to fit, replicate to scale: TP inside one server, PP or EP across servers, then replicas for traffic.', { tone: 'yellow', size: 15 });
  },
};
