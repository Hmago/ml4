// Ch 17c chapter map (flat kit style): one request's path through a serving system,
// with the section that teaches each part. Core path §1–§5, deeper §6–§7.
module.exports = {
  name: 'llm17c_map',
  title: 'Serving LLMs at scale: the chapter on one map',
  desc: 'The chapter on one map. A user\'s request passes a gateway and router (§5.2), which sets limits, can answer from a semantic cache (§3.2) and picks the replica that holds the prompt\'s prefix. Inside the serving engine (§5.1), the scheduler runs continuous batching (§2.1) and chunked prefill (§2.3); the KV cache is sized in §1.2, stored in paged blocks (§2.2), reused by the prefix cache (§3.1) and shrunk in §4.2; the model runner does prefill and decode (§1.1) with quantised weights (§4.1) and speculative decoding (§3.3). Tokens stream back to the user. Below: the four numbers (§1.3); cost, failures and choosing a configuration (§5.3 to §5.5); and the deeper sections, §6 scaling across GPUs and §7 special workloads.',
  width: 860,
  height: 640,
  draw(k) {
    const T = k.TONES;
    k.title('Serving LLMs at scale: the chapter on one map',
      'One request\u2019s path through a serving system. Each tag is the section that teaches it.', { size: 22, subSize: 15 });

    const tag = (x, y, s, tone) => {
      const w = k.textWidth(s, 15, 700) + 16;
      k.rect(x - w, y - 12, w, 24, { fill: T[tone].stroke, r: 12 });
      k.text(x - w / 2, y, s, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    };

    // users and gateway
    const users = k.box(24, 140, 110, 92, { tone: 'blue', label: 'Users', sub: 'prompts in,\ntokens out', size: 18, subSize: 15 });
    const gw = k.box(166, 112, 178, 150, { tone: 'gray', label: 'Gateway + router',
      sub: 'limits and quotas\nsemantic cache §3.2\nto the replica that\nholds the prefix', size: 17, subSize: 15, subColor: k.INK });
    tag(gw.right + 6, gw.y, '§5.2', 'gray');
    k.arrow(users.right + 2, 186, gw.x - 2, 186, { width: 2.4 });

    // the engine
    k.group(376, 100, 460, 304, { tone: 'orange', label: 'Serving engine on GPUs · §5.1', labelSize: 15 });
    const sch = k.box(394, 128, 200, 120, { tone: 'orange', label: 'Scheduler',
      sub: 'continuous\nbatching §2.1\nchunked prefill §2.3', size: 18, subSize: 15, subColor: k.INK });
    const kv = k.box(618, 128, 200, 120, { tone: 'teal', label: 'KV cache memory',
      sub: 'size §1.2 · paged §2.2\nprefix cache §3.1\nsmaller cache §4.2', size: 17, subSize: 15, subColor: k.INK });
    const run = k.box(394, 272, 424, 112, { tone: 'violet', label: 'Model runner',
      sub: 'prefill and decode §1.1 · quantised weights §4.1\nspeculative decoding §3.3', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(gw.right + 2, 186, sch.x - 2, 186, { width: 2.4 });
    k.arrow(sch.right + 2, 172, kv.x - 2, 172, { color: T.teal.stroke });
    k.arrow(kv.x - 2, 206, sch.right + 2, 206, { color: T.teal.stroke });
    k.arrow(494, sch.bottom + 2, 494, run.y - 2, { width: 2.4 });
    k.arrow(718, run.y - 2, 718, kv.bottom + 2, { color: T.teal.stroke });
    k.arrow(run.x - 2, 352, 79, users.bottom + 4, { color: T.green.stroke, width: 2.4, bend: -30,
      label: 'tokens stream back', labelSize: 15, labelColor: T.green.text, labelDx: 30, labelDy: 18 });

    // measure + run
    k.box(24, 424, 812, 46, { tone: 'blue', label: 'Measure every request: TTFT · TPOT · throughput · goodput   §1.3', size: 16, weight: 650 });
    k.box(24, 482, 812, 46, { tone: 'green', label: 'Run it: cost §5.3 · what goes wrong §5.4 · choosing a configuration §5.5', size: 16, weight: 650 });

    // deeper band
    k.group(24, 552, 812, 74, { tone: 'gray', label: 'Deeper', labelSize: 15 });
    k.text(44, 576, '§6 Scaling across GPUs: tensor, pipeline and expert parallelism · which chips · prefill/decode pools', { size: 15 });
    k.text(44, 604, '§7 Special workloads: reasoning models · many LoRA adapters on one base model', { size: 15 });
  },
};
