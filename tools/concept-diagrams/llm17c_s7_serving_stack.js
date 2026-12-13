// §5.2 — the layers around the engine: apps → gateway → cache-aware router → replicas (each a serving
// engine, §5.1) → orchestrator and metrics. Kept simple: the engine's insides are in the §5.1 figure.
module.exports = {
  name: 'llm17c_s7_serving_stack',
  title: 'A production LLM serving stack, layer by layer',
  desc: 'A production stack, top to bottom. Apps call a gateway, which decides who may call and how much, with per-tenant limits and size caps. A cache-aware router picks the replica that already holds the prompt\'s prefix (§3.1) and balances load. Three replicas each run a serving engine (§5.1); replica 1 holds the warm prefix. Below, an orchestrator scales the replicas on queue length and KV-cache use and keeps warm spares, and metrics track TTFT, P99 inter-token latency, goodput, cache use and cost per tenant.',
  width: 860,
  height: 612,
  draw(k) {
    const T = k.TONES;
    k.title('A production serving stack, layer by layer',
      'The layers around the engine decide who is served, where, and how fast you notice trouble.', { size: 22, subSize: 15 });

    const L = 40, W = 780, CX = L + W / 2;
    const apps = k.chip(CX, 92, 'Apps and users', { tone: 'blue', anchor: 'middle', size: 16, h: 38 });
    const gw = k.box(L, 154, W, 66, { tone: 'gray', label: 'Gateway — who may call, and how much',
      sub: 'auth · per-tenant rate and token limits · caps on prompt and output size', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(CX, apps.bottom + 2, CX, gw.y - 2, { color: T.blue.stroke });
    const rt = k.box(L, 248, W, 66, { tone: 'violet', label: 'Cache-aware router — which replica',
      sub: 'to the replica that already holds the prompt\u2019s prefix (§3.1) · balances load', size: 18, subSize: 15, subColor: k.INK });
    k.arrow(CX, gw.bottom + 2, CX, rt.y - 2);

    const RW = 244, RG = 24, RY = 360;
    [0, 1, 2].forEach(i => {
      const x = L + i * (RW + RG), warm = i === 0;
      k.box(x, RY, RW, 86, { tone: warm ? 'green' : 'white', label: `Replica ${i + 1}${warm ? ': warm prefix' : ''}`,
        sub: 'engine on GPUs (§5.1)\nscheduler · KV cache · runner', size: 17, subSize: 15, subColor: k.INK });
      k.arrow(CX, rt.bottom + 2, x + RW / 2, RY - 2, { color: warm ? T.green.stroke : '#9ca3af', dashed: !warm, width: warm ? 2.6 : 2 });
    });

    const OY = 492, OW = 380;
    const orch = k.box(L, OY, OW, 100, { tone: 'yellow', label: 'Orchestrator — how many replicas',
      sub: 'scale on queue depth and KV use\nwarm spares: a cold start takes minutes', size: 17, subSize: 15, subColor: k.INK });
    const obs = k.box(L + W - OW, OY, OW, 100, { tone: 'teal', label: 'Metrics — are we meeting the SLO?',
      sub: 'TTFT · P99 inter-token latency · goodput\nKV use · cache hit rate · cost per tenant', size: 17, subSize: 15, subColor: k.INK });
    k.arrow(orch.cx, orch.y - 2, orch.cx, RY + 88, { color: T.yellow.stroke });
    k.arrow(obs.cx, RY + 88, obs.cx, obs.y - 2, { color: T.teal.stroke });
  },
};
