// §5.1 — the parts every serving engine (vLLM, SGLang, TensorRT-LLM) shares, and where each idea
// from §2–§4 (and the deeper §6–§7) lives inside it.
module.exports = {
  name: 'llm17c_s5_engine_anatomy',
  title: 'Inside a serving engine',
  desc: 'One request through a serving engine such as vLLM. Client apps call an OpenAI-compatible API server, which turns text into tokens. The scheduler builds each step\'s batch: continuous batching (§2.1), chunked prefill (§2.3) and admission. The KV block manager holds paged blocks (§2.2), the prefix cache (§3.1) and FP8 or offloaded caches (§4.2). The model runner runs the GPU kernels: FP8 or FP4 weights (§4.1), speculative decoding (§3.3), parallelism (§6.1) and LoRA adapters (§7.2). Detokenise and stream turns token ids into text, splits out reasoning and tool calls (§7.1) and streams the reply back. A note: above many replicas, a router sends each request to the replica that holds its prefix (§5.2).',
  width: 860,
  height: 590,
  draw(k) {
    k.title('Inside a serving engine', 'vLLM, SGLang and TensorRT-LLM share these parts. The ideas of §2–§4 live inside them.', { size: 22, subSize: 15 });

    const R1 = 104, H1 = 150;
    k.box(24, R1 + 20, 130, 110, { tone: 'blue', label: 'Client apps', sub: 'HTTP\nrequests', size: 17, subSize: 15 });
    k.box(186, R1, 200, H1, { tone: 'gray', label: 'API server', sub: 'OpenAI-compatible\nchat template\ntext → tokens', size: 18, subSize: 15, subColor: k.INK });
    k.box(418, R1, 214, H1, { tone: 'orange', label: 'Scheduler', sub: 'continuous batching §2.1\nchunked prefill §2.3\nadmission, priorities', size: 18, subSize: 15, subColor: k.INK });
    k.box(660, R1, 176, H1, { tone: 'teal', label: 'KV block manager', sub: 'paged blocks §2.2\nprefix cache §3.1\nFP8 KV, offload §4.2', size: 17, subSize: 15, subColor: k.INK });

    k.arrow(156, R1 + 75, 184, R1 + 75, { width: 2.4 });
    k.arrow(388, R1 + 75, 416, R1 + 75, { width: 2.4 });
    k.arrow(634, R1 + 60, 658, R1 + 60, { width: 2.2, color: k.TONES.teal.stroke });
    k.arrow(658, R1 + 92, 634, R1 + 92, { width: 2.2, color: k.TONES.teal.stroke });

    const R2 = 330, H2 = 160;
    k.box(520, R2, 316, H2, { tone: 'orange', label: 'Model runner (GPUs)', sub: 'FP8 / FP4 weights §4.1\nspeculative decoding §3.3\ntensor / expert parallel §6.1\nLoRA adapters §7.2', size: 18, subSize: 15, subColor: k.INK });
    k.box(186, R2, 268, H2, { tone: 'green', label: 'Detokenise + stream', sub: 'token ids → text\nsplit out reasoning and\ntool calls §7.1\nstream to the client', size: 18, subSize: 15, subColor: k.INK });

    k.arrow(560, R1 + H1 + 2, 560, R2 - 2, { width: 2.4, label: 'batch for this step', labelSize: 15 });
    k.arrow(748, R1 + H1 + 2, 748, R2 - 2, { width: 2.2, color: k.TONES.teal.stroke, label: 'read / write KV', labelSize: 15 });
    k.arrow(518, R2 + 80, 456, R2 + 80, { width: 2.4 });
    k.text(487, R2 + 116, 'new\ntokens', { size: 15, weight: 600, anchor: 'middle', color: '#4b5563' });
    k.arrow(184, R2 + 80, 89, R1 + 132, { width: 2.4, color: k.TONES.green.stroke, bend: -40 });

    k.note(24, 512, 812, 62,
      'Above many replicas, a router (NVIDIA Dynamo, llm-d) sends each request to the replica that\nalready holds its prefix (§5.2).',
      { tone: 'gray', size: 15 });
  },
};
