// §5.1 — the parts every serving engine (vLLM, SGLang, TensorRT-LLM) shares, and where
// each idea from §2–§4 lives inside it. A router above many replicas (Dynamo, llm-d) is §2.6.
module.exports = {
  name: 'llm17c_s5_engine_anatomy',
  title: 'Inside a serving engine',
  desc: 'Flow of one request through a serving engine such as vLLM, SGLang or TensorRT-LLM. Client apps send requests to an API server (OpenAI-compatible HTTP, applies the chat template, tokenises). The scheduler builds each step\'s batch: continuous batching (§2.1), chunked prefill (§2.3), admission and priorities. It works with the KV block manager, which hands out paged blocks (§2.2), keeps the prefix cache (§2.4) and can store the cache in FP8 or offload it (§4.2). The model runner runs the GPU kernels: FP8 or FP4 weights (§4.1), tensor or expert parallelism across GPUs (§3.1), speculative decoding (§2.5) and LoRA adapters (§4.3); it reads and writes the KV blocks. Generated token ids go to detokenise and stream, which turns ids into text, separates reasoning and tool calls with parsers (§5.2) and streams the reply back to the client. A note says that above many replicas a router such as NVIDIA Dynamo or llm-d sends each request to the replica that already holds its prefix and can split prefill and decode onto different GPUs (§2.6).',
  width: 860,
  height: 574,
  draw(k) {
    k.title('Inside a serving engine', 'vLLM, SGLang and TensorRT-LLM share these parts; §2–§4 live inside them.', { size: 22 });

    const R1 = 104, H1 = 150;
    k.box(24, R1 + 20, 130, 110, { tone: 'blue', label: 'Client apps', sub: 'HTTP requests', size: 17, subSize: 14 });
    k.box(186, R1, 200, H1, { tone: 'gray', label: 'API server', sub: 'OpenAI-compatible HTTP\nchat template\ntokenise', size: 18, subSize: 14 });
    k.box(418, R1, 210, H1, { tone: 'orange', label: 'Scheduler', sub: 'continuous batching §2.1\nchunked prefill §2.3\nadmission, priorities', size: 18, subSize: 14 });
    k.box(660, R1, 176, H1, { tone: 'teal', label: 'KV block manager', sub: 'paged blocks §2.2\nprefix cache §2.4\nFP8 KV, offload §4.2', size: 17, subSize: 14 });

    k.arrow(156, R1 + 75, 184, R1 + 75, { width: 2.4 });
    k.arrow(388, R1 + 75, 416, R1 + 75, { width: 2.4 });
    k.arrow(630, R1 + 60, 658, R1 + 60, { width: 2.2, color: k.TONES.teal.stroke });
    k.arrow(658, R1 + 92, 630, R1 + 92, { width: 2.2, color: k.TONES.teal.stroke });

    const R2 = 330, H2 = 150;
    k.box(520, R2, 316, H2, { tone: 'orange', label: 'Model runner (GPUs)', sub: 'kernels · FP8 / FP4 weights §4.1\ntensor / expert parallel §3.1\nspeculative decoding §2.5\nLoRA adapters §4.3', size: 18, subSize: 14 });
    k.box(186, R2, 290, H2, { tone: 'green', label: 'Detokenise + stream', sub: 'token ids → text\nreasoning and tool-call\nparsers §5.2\nstream to the client', size: 18, subSize: 14 });

    k.arrow(560, R1 + H1 + 2, 560, R2 - 2, { width: 2.4, label: 'batch for this step', labelDx: -2 });
    k.arrow(748, R1 + H1 + 2, 748, R2 - 2, { width: 2.2, color: k.TONES.teal.stroke, label: 'read / write KV', labelDx: 0 });
    k.arrow(518, R2 + 75, 478, R2 + 75, { width: 2.4, label: 'new tokens', labelDy: -20 });
    k.arrow(184, R2 + 75, 89, R1 + 132, { width: 2.4, color: k.TONES.green.stroke, bend: -40 });

    k.note(24, 500, 812, 60,
      'Above many replicas, a router (NVIDIA Dynamo, llm-d) sends each request to the replica that holds its prefix\nand can split prefill and decode onto different GPUs (§2.6).',
      { tone: 'gray', size: 14 });
  },
};
