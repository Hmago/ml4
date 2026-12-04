// §7.1 — anatomy of a production serving stack. Top to bottom: apps → gateway →
// cache-aware router → serving engine (API server, scheduler, KV-cache manager, model
// runner on GPUs) → orchestrator and metrics. Each box names the chapter section whose
// idea it holds, so the figure ties §1–§5 together.
module.exports = {
  name: 'llm17c_s7_serving_stack',
  title: 'A production LLM serving stack, layer by layer',
  desc: 'A production LLM serving stack drawn top to bottom. Apps and users send requests to a gateway, which handles authentication, rate and token limits, per-tenant quotas and caps on prompt and output size. A cache-aware router sends each request to the replica that already holds the prompt\'s prefix or LoRA adapter, and balances load. Each replica runs a serving engine such as vLLM, SGLang or TensorRT-LLM (section 5.1) with four parts: an API server that is OpenAI-compatible and streams tokens back; a scheduler that runs every step, with continuous batching (2.1), chunked prefill (2.3) and admission control; a KV-cache manager with paged blocks (2.2), the prefix cache (2.4), an FP8 cache and CPU offload (4.2); and a model runner on the GPUs with FP8 or FP4 kernels (4.1), tensor or expert parallelism (3.1), speculative decoding (2.5) and LoRA adapters (4.3). GPU memory holds the weights plus every running request\'s KV cache (1.2). Below the engine, an orchestrator autoscales on queue depth and KV-cache use, keeps warm spares because cold starts take minutes, and can split prefill and decode pools (2.6); metrics and traces track TTFT, P99 inter-token latency, goodput, KV use, cache hit rate and cost per tenant, and feed back into the gateway\'s limits and the scaling rules.',
  width: 860,
  height: 850,
  draw(k) {
    k.title('A production serving stack, layer by layer',
      'Every box holds one idea from §1–§5. Most incidents start in the layers around the engine.', { size: 22 });

    const L = 40, W = 780, CX = L + W / 2;

    const apps = k.chip(CX, 96, 'Apps and users', { tone: 'blue', anchor: 'middle', size: 16, h: 38 });
    const gw = k.box(L, 160, W, 62, { tone: 'gray', label: 'Gateway',
      sub: 'auth · rate and token limits · per-tenant quotas · caps on prompt and output size', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(CX, apps.bottom, CX, gw.y, { color: k.TONES.blue.stroke });
    const rt = k.box(L, 250, W, 62, { tone: 'violet', label: 'Cache-aware router',
      sub: 'to the replica that already holds the prompt’s prefix or LoRA adapter · balances load', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(CX, gw.bottom, CX, rt.y);

    // The engine.
    const EY = 352;
    k.group(L, EY, W, 320, { tone: 'orange', label: 'Serving engine — one per replica (vLLM, SGLang, TensorRT-LLM · §5.1)', labelSize: 15 });
    k.arrow(CX, rt.bottom, CX, EY - 1);
    const BW = 330, BH = 96, BX1 = L + 24, BX2 = L + W - 24 - BW, BY1 = EY + 28, BY2 = EY + 176;
    const api = k.box(BX1, BY1, BW, BH, { tone: 'blue', label: 'API server', sub: 'OpenAI-compatible\nqueues requests\nstreams tokens back', size: 17, subSize: 15, subColor: k.INK });
    const sch = k.box(BX2, BY1, BW, BH, { tone: 'orange', label: 'Scheduler — every step', sub: 'continuous batching §2.1\nchunked prefill §2.3\nadmission control', size: 17, subSize: 15, subColor: k.INK });
    const kv = k.box(BX1, BY2, BW, BH, { tone: 'teal', label: 'KV-cache manager', sub: 'paged blocks §2.2 · prefix cache §2.4\nFP8 cache, CPU offload §4.2', size: 17, subSize: 15, subColor: k.INK });
    const run = k.box(BX2, BY2, BW, BH, { tone: 'orange', label: 'Model runner on the GPUs', sub: 'FP8/FP4 kernels §4.1 · TP/EP §3.1\nspeculative decoding §2.5\nLoRA adapters §4.3', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(api.right, api.cy, sch.x, sch.cy);
    k.arrow(sch.cx, sch.bottom, run.cx, run.y, { label: 'one batch per step', labelSize: 14 });
    k.arrow(run.x, run.cy, kv.right, kv.cy);
    k.arrow(kv.right, kv.cy, run.x, run.cy);
    k.text(CX, EY + 298, 'GPU memory holds the weights + every running request’s KV cache (§1.2)', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });

    // Around the engine.
    const OY = 710, OW = 380;
    const orch = k.box(L, OY, OW, 92, { tone: 'yellow', label: 'Orchestrator',
      sub: 'autoscale on queue depth + KV use\nwarm spares: a cold start takes minutes\nprefill / decode pools at scale §2.6', size: 17, subSize: 15, subColor: k.INK });
    const obs = k.box(L + W - OW, OY, OW, 92, { tone: 'green', label: 'Metrics and traces',
      sub: 'TTFT · P99 inter-token latency · goodput\nKV use · cache hit rate · cost per tenant\n→ tune limits and scaling; evals gate changes', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(L + OW / 2, EY + 320, orch.cx, orch.y, { color: '#4b5563' });
    k.arrow(L + W - OW / 2, EY + 320, obs.cx, obs.y, { color: '#4b5563' });
  },
};
