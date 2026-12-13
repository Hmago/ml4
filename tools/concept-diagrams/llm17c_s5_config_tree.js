// §5.5 — choose a configuration from the traffic shape: prefill-bound, decode-bound or KV-bound.
module.exports = {
  name: 'llm17c_s5_config_tree',
  title: 'Choose a configuration from the shape of your traffic',
  desc: 'A decision tree from the shape of your traffic. Prefill-bound, long prompts and short answers, such as RAG with 7,000 tokens in and 300 out: FP8 W8A8, prefix caching, chunked prefill, no speculation. Decode-bound, short prompts and long answers, such as code with 1,000 in and 2,000 out: INT4 or FP8 weights, a batch sized to the P99 TPOT, speculation at low load. KV-bound, both long, such as contract review with 100,000 in and 5,000 out: a GQA or MLA model, an FP8 KV cache, chunked prefill and split pools at scale.',
  width: 840,
  height: 492,
  draw(k) {
    const T = k.TONES;
    k.title('Choose a configuration from the shape of your traffic',
      'Classify first. A lever for the wrong phase costs money and buys nothing.', { size: 22, subSize: 15 });

    const root = k.chip(420, 96, 'What dominates your traffic?', { tone: 'gray', anchor: 'middle', size: 17, h: 40 });
    const cols = [
      { head: 'Prefill-bound', shape: 'long prompts,\nshort answers', tone: 'orange', levers: 'FP8 W8A8\nprefix caching\nchunked prefill\nskip speculation', ex: 'RAG: 7,000 in / 300 out' },
      { head: 'Decode-bound', shape: 'short prompts,\nlong answers', tone: 'teal', levers: 'INT4 or FP8 weights\nbatch to the P99 TPOT\nspeculation at low load', ex: 'code: 1,000 in / 2,000 out' },
      { head: 'KV-bound', shape: 'long prompts and\nlong answers', tone: 'violet', levers: 'GQA or MLA model\nFP8 KV cache\nchunked prefill\nsplit pools at scale', ex: 'contracts: 100,000 / 5,000' },
    ];
    const W = 252, G = 18, HY = 172;
    cols.forEach((c, i) => {
      const x = 24 + i * (W + G), t = T[c.tone];
      const h = k.box(x, HY, W, 84, { tone: c.tone, label: c.head, sub: c.shape, size: 18, subSize: 15, subColor: k.INK });
      k.arrow(root.cx + (i - 1) * 90, root.bottom + 2, h.cx, HY - 2, { width: 2.2 });
      k.rect(x, HY + 100, W, 108, { fill: '#ffffff', stroke: t.stroke, sw: 1.5, r: 10 });
      k.text(x + 18, HY + 118, c.levers, { size: 15, weight: 600, baseline: 'top' });
      k.text(x + W / 2, HY + 228, c.ex, { size: 15, anchor: 'middle', color: t.text, weight: 650 });
    });
    k.note(24, 432, 792, 44, 'Then: size one copy to the latency SLO → add copies for traffic → check goodput under real, long-tailed load.', { tone: 'yellow', size: 15 });
  },
};
