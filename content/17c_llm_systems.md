# Chapter 17c — LLM Systems: Serving and Measuring at Scale

A model that answers one person well must also answer thousands at once — quickly, and on GPUs rented by the hour. Here is the machinery that makes that work: why generation is slow and memory-hungry, how batching, caching and parallelism keep GPUs busy, how smaller number formats and the right engine cut the bill, and how to measure a model honestly. There is no code: every idea comes with the numbers you would say aloud in an interview.

## How to read this chapter

| Part | Sections | What it gives you | Time |
|---|---|---|---|
| **A — Serving Basics** | 1–3 | prefill and decode, the KV cache in production, the four serving metrics; batching and caching; spreading a model across GPUs | ≈ 2 h |
| **B — Making It Cheaper and Faster** | 4–5 | quantisation, KV-cache compression, multi-LoRA, distillation; serving engines and reasoning models | ≈ 1.25 h |
| **C — Measuring and Putting It Together** | 6–7 | benchmarks, perplexity, BLEU and ROUGE, Arena scores; the serving stack, capacity and cost, failures, choosing a configuration | ≈ 1.5 h |
| **D — Reference** | 8 | glossary, review questions, key takeaways | as needed |

Read Part A in order: every later section reuses its numbers. Then read Part B, and Part C before you size or price a real system. Skip the **Go deeper** boxes on a first read; use Part D to revise.

### Where this chapter fits

| Chapter | Question it answers | Covers |
|---|---|---|
| [Ch 17 — How LLMs Work](#content/17_llm) | How does it work inside? | tokens, attention, the KV cache, generation, training, model families |
| [Ch 17b — Building with LLMs](#content/17b_llm_applications) | How do I build with it? | calling, prompting, context, RAG, tools, fine-tuning, app evaluation, guardrails |
| **Ch 17c — LLM Systems** (this one) | How do I run it at scale? | prefill and decode, the KV cache in production, batching, parallelism, quantisation, engines, model benchmarks |
| [Ch 18 — AI Agents and Tool Use](#content/18_ai_agents) | How do I let it act? | the agent loop, tools, MCP, A2A, multi-agent systems, memory |
| [Ch 18b — Agents in Production](#content/18b_agents_in_production) | How do I run agents safely? | failure modes, agent evaluation, human approval, sandboxing |
| [Ch 18c — Agentic Factories](#content/18c_agentic_factories) | How do I run many agents as a production line? | stations, fix loops, human control, test gaming, metrics, scale |
| [Ch 19 — AI Frameworks and SDKs](#content/19_ai_frameworks) | Which tools do I build with? | LangChain and LangGraph, LlamaIndex, DSPy, vendor agent SDKs, tracing |
| [Ch 19b — Hands-on Lab](#content/19b_hands_on_lab) | How do I design and build it, step by step? | the IT-help assistant in TypeScript, then a PR-review agent and four more agent designs |
| [Ch 20 — The 2026 AI Landscape](#content/20_2026_landscape) | What is current? | today's models, prices, benchmarks, regulation |

The hardware itself — GPUs, TPUs, interconnects — lives in [Ch 29](#content/29_gpus_tpus_infrastructure), Google's TPU and serving stack in [Ch 30](#content/30_google_ml_ecosystem), and full AI system-design cases in [Ch 41](#content/41_system_design_cases_ai).

### What you need first

- **[Ch 17](#content/17_llm) §4.2–4.3:** prefill and decode, and what the KV cache is and how big it is per token. Sections 1–3 start where those stop.
- **[Ch 17](#content/17_llm) §7.2 and §7.6:** GQA and MLA, and Mixture of Experts. They help with the cache sizes in §1.2 and the splits in §3.
- **[Ch 17b §1.2](#content/17b_llm_applications):** how tokens turn into cost and latency, seen from the API side.
- **Basic hardware words:** a GPU's memory (HBM), its bandwidth and its FLOPs ([Ch 29](#content/29_gpus_tpus_infrastructure) §24.1–24.3).

### What you'll be able to do

1. Say whether a workload is prefill-bound or decode-bound, and estimate decode's speed limit from memory bandwidth.
2. Size the KV cache for real traffic and work out how many requests fit on a GPU.
3. Define TTFT, TPOT, throughput and goodput, and set a latency target with P50 and P99.
4. Explain continuous batching, PagedAttention, chunked prefill, prefix caching, speculative decoding and disaggregation, and say which phase each one helps.
5. Choose tensor, pipeline or expert parallelism or more replicas, and size the accelerators a model needs, from H100 to B200 and TPU7x.
6. Pick a quantisation scheme and a serving engine, and plan for the long hidden decode of reasoning models.
7. Read a benchmark or Arena score critically, and know what perplexity, BLEU and ROUGE can and cannot tell you.
8. Work out capacity and cost for self-hosting against an API, out loud.

## Contents

| Section | Topics |
|---|---|
| **Part A — Serving Basics** | *≈ 2 h* |
| 1 · Why Serving Is Hard | 1.1 Why are prefill and decode so different? · 1.2 How big does the KV cache get in production? · 1.3 Which four numbers measure a serving system? |
| 2 · Batching and Caching | 2.1 How does continuous batching keep the GPU busy? · 2.2 How does PagedAttention stop KV-cache waste? · 2.3 What does chunked prefill fix? · 2.4 How do prefix and semantic caching work on the server? · 2.5 How does speculative decoding speed up decode without changing the output? · 2.6 Why split prefill and decode onto different GPUs? |
| 3 · Spreading a Model Across GPUs | 3.1 How do tensor, pipeline and expert parallelism differ? · 3.2 How many GPUs does a model need, and which ones? |
| **Part B — Making It Cheaper and Faster** | *≈ 1.25 h* |
| 4 · Making Models Smaller | 4.1 Weight-only or W8A8: which phase does quantisation help? · 4.2 How do you quantise or offload the KV cache? · 4.3 How do you serve many LoRA adapters at once? · 4.4 Distil, quantise or prune — which first? |
| 5 · Serving Engines and Reasoning Models | 5.1 Which serving engine should you use? · 5.2 What changes when you serve reasoning models? |
| **Part C — Measuring and Putting It Together** | *≈ 1.5 h* |
| 6 · Measuring Models | 6.1 Why are public benchmark scores inflated? · 6.2 What do perplexity and cross-entropy tell you? · 6.3 What are BLEU, ROUGE and human evaluation good for? · 6.4 How do you read a benchmark or Arena score? |
| 7 · Putting It Together | 7.1 What does a production serving stack look like? · 7.2 How many GPUs, and what does it cost? · 7.3 What goes wrong in production serving? · 7.4 How do you pick a serving configuration? |
| **Part D — Reference** | *look things up, revise* |
| 8 · Quick Reference | 8.1 Glossary: what does each term mean? · 8.2 Review questions: can you answer these? · 8.3 Key takeaways: what must you remember? |

---

# Part A — Serving Basics

Why serving an LLM is hard, the batching and caching tricks that keep GPUs busy, and how to spread one model over many GPUs.

## 1 · Why Serving Is Hard

Serving means answering many people at once, quickly and cheaply, on expensive GPUs. Three ideas explain most serving problems: the two phases of generation, the memory the KV cache eats, and the four numbers you measure.

### 1.1 Why are prefill and decode so different?

**In short:** **Prefill** reads the whole prompt in one parallel pass, so the GPU's arithmetic limits it, and it sets the time to the first token. **Decode** writes one token per pass and must read every weight from memory each time, so memory bandwidth limits it, and it sets the typing speed. Most optimisations help only one of the two.

![Infographic "Prefill vs Decode": prefill reads all prompt tokens in one parallel pass, fills the KV cache and emits the first token; it is compute-bound and sets TTFT. Decode writes one token at a time and re-reads all weights from HBM at every step; it is bandwidth-bound and sets TPOT. Maths in one line: decode tokens/s ≈ HBM bandwidth per GPU ÷ bytes each GPU reads per token. Decode ceiling for a 70B model on H100s at 3,350 GB/s: FP16 on 2 GPUs, 70 GB each, about 48 tokens/s; INT4 on 1 GPU, 35 GB, about 96; dividing all 140 GB by one GPU gives about 24, which is wrong. Batching FP8 weights on 2 H100s: batch 1 gives 95 tokens/s per user and in total, batch 32 gives 73 and 2,344, batch 96 gives 50 and 4,785, so about 50× more in total while each user is only 2× slower. A lever per workload; two mix-ups: dividing total bytes by one GPU's bandwidth, and expecting more FLOPs to help (the H200 wins by bandwidth, 4.8 TB/s, about 1.4×). Trap: you cannot compute your way out of decode — cut bytes, batch, speculate or shard.](diagrams/llm17c_info_prefill_vs_decode_ai.png)

*Prefill is one big matrix multiply. Every decode step re-reads all the weights, so bandwidth, not FLOPs, caps it.*

- **Recap:** the two phases and the generation loop are in [Ch 17 §4.2](#content/17_llm). Here: what limits each one on a real GPU.
- **Prefill is compute-bound:** each weight read from memory is reused for every prompt token — 2,000 times for a 2,000-token prompt — which keeps the maths units busy.
- **Decode is memory-bound:** to write one token, the GPU streams every weight out of its **HBM** (high-bandwidth memory) and does only about 2 FLOPs with each one.
- **Decode ceiling** for one request ≈ memory bandwidth per GPU ÷ bytes of weights each GPU holds.
- **Four levers beat it:** read fewer bytes (quantisation, §4.1), serve many requests per read (batching, §2.1), make several tokens per read (speculative decoding, §2.5), or add GPUs whose bandwidth adds up (tensor parallelism, §3.1).
- **Why it matters:** an optimisation that doubles prefill speed changes nothing if users are waiting on decode. Find the slow phase first.
- **Rule of thumb:** long prompt and short answer → prefill-bound; short prompt and long answer → decode-bound.

**Example —** Llama 3.3 70B serving one request at a time (bandwidth from NVIDIA's spec pages, checked 3 December 2026):

| Setup | Weights per GPU | Decode ceiling |
|---|---|---|
| FP16 (140 GB) on 2 × H100, 3.35 TB/s each | 70 GB | 3,350 ÷ 70 ≈ 48 tokens/s |
| INT4 (35 GB) on 1 × H100 | 35 GB | 3,350 ÷ 35 ≈ 96 tokens/s |
| INT4 on 1 × H200, 4.8 TB/s | 35 GB | 4,800 ÷ 35 ≈ 137 tokens/s |
| INT4 on 1 × B200, 8 TB/s | 35 GB | 8,000 ÷ 35 ≈ 229 tokens/s |

The H200 has the H100's compute but 1.43× its bandwidth, so it decodes about 1.4× faster. A quarter of the bytes (FP16 → INT4) lets one GPU beat two. Which phase a workload stresses decides the first levers:

| Workload | Bound by | First levers |
|---|---|---|
| Long document, short answer (summarise, classify, extract) | prefill | chunked prefill (§2.3), prefix caching (§2.4), FP8 W8A8 (§4.1) |
| Short prompt, long answer (chat, code) | decode | continuous batching, weight quantisation, speculative decoding |
| Reasoning model | decode: thousands of hidden "thinking" tokens | the same, plus a thinking budget (§5.2) |
| RAG: big retrieved context, medium answer | both, usually prefill first | prefix-cache the stable prompt start; measure before guessing |

> **Gotchas**
> - Divide by the bytes **per GPU**. Two tensor-parallel GPUs stream their halves at the same time; 140 GB ÷ one GPU's 3.35 TB/s gives 24 tokens/s, half the real ceiling.
> - More FLOPs don't speed up decode; more bandwidth does.
> - The ceiling ignores the KV cache, which every decode step also reads. At 128K tokens, one 70B request's cache (≈ 43 GB) outweighs the INT4 weights (§1.2).
> - Weight-only quantisation (INT4 weights, 16-bit maths) speeds up decode, not prefill (§4.1).

> **30-second answer:** "Prefill reads the prompt in one parallel pass: compute-bound, it sets time to first token. Decode writes one token per pass, re-reading every weight: bandwidth-bound, it sets tokens per second — about 48 for a 70B FP16 model on two H100s. Beat it with fewer bytes, bigger batches, speculation or more GPUs."

<details>
<summary><strong>Go deeper</strong> — why decode stays memory-bound · batching in numbers</summary>

**Why decode stays memory-bound.** A 16-bit weight is 2 bytes and takes part in about 2 FLOPs (a multiply and an add) per request in the batch, so each byte read feeds about 1 FLOP per request. An H100 does 989 dense BF16 TFLOPS against 3.35 TB/s of bandwidth: **about 295 FLOPs in the time it reads one byte**. Decode would turn compute-bound only near a batch of 300, and every extra request also brings its own KV-cache reads, so in practice decode stays memory-bound at any batch that fits in memory. Prefill reuses each weight once per prompt token, far beyond 295, so it is compute-bound. The roofline picture behind this: [Ch 29 §24.2](#content/29_gpus_tpus_infrastructure).

**Batching in numbers.** FP8 weights (70 GB) on 2 × H100, every request holding 2,048 tokens of FP16 cache (0.67 GB, split over the two GPUs). Each step reads 35 GB of weights per GPU plus every request's cache:

| Batch | Bytes read per GPU per step | Step time | Tokens/s per user | Tokens/s in total |
|---|---|---|---|---|
| 1 | 35.3 GB | 10.5 ms | 95 | 95 |
| 32 | 45.7 GB | 13.7 ms | 73 | 2,344 |
| 96 | 67.2 GB | 20.1 ms | 50 | 4,785 |

Total throughput grows about 50× while each user slows only from 95 to 50 tokens/s: one weight read now serves 96 requests. Even at batch 96, reading memory takes about 3× longer than the maths at 16-bit speed (149× at batch 1). This is the throughput–latency trade-off of §1.3.

</details>

### 1.2 How big does the KV cache get in production?

**In short:** Every request keeps its own KV cache, and it grows with each token of the conversation. Multiply by the requests running at once and the cache, not the weights, fills the GPU first: it decides how many users one GPU can serve.

![Infographic "The KV Cache Budget": the problem, Llama 3 70B with plain multi-head attention needs 20 GiB of cache for one 8K request and 200 GiB for ten users. The formula KV bytes = 2 × layers × KV heads × head_dim × tokens × bytes per value. One token of Llama 3 70B with GQA in FP16: 80 layers × (K + V) × 8 KV heads × 128 × 2 bytes = 327,680 B = 320 KiB. One request needs 1.25 GiB at 4K, 2.5 GiB at 8K, 10 GiB at 32K and 40 GiB at 128K, more than the 35 GB of INT4 weights. On 2 × H100 with 144 GiB usable, FP16 weights leave room for 5 requests, FP8 weights for 31, FP8 weights plus an FP8 cache for 63. Numbers cached per token per layer: MHA 16,384 (GPT-3), GQA 2,048 (Llama 3), MQA 256 (PaLM), MLA 576 (DeepSeek-V3). Reminders: count KV heads, not query heads; MoE does not shrink the cache (Qwen3-235B-A22B caches 188 KiB per token); max batch ≈ (usable HBM − weights) ÷ (KV per token × context). Watch out: 40 GiB ≈ 43 GB. Trap: using 64 query heads instead of 8 KV heads makes the cache 8× too big.](diagrams/llm17c_info_kv_cache_budget_ai.png)

*Llama 3 70B caches 320 KiB per token. Smaller weights and an FP8 cache multiply the number of requests that fit.*

- **Recap:** what the cache stores, and its size per token — 2 × layers × KV heads × head size × bytes — are in [Ch 17 §4.3](#content/17_llm). Llama 3 70B: 2 × 80 × 8 × 128 × 2 bytes = 320 KiB per token.
- **It multiplies twice:** bytes per token × tokens per request × requests in flight.
- **Requests that fit** = (usable memory − weights) ÷ cache per request. Plan on about 90% of GPU memory; the rest holds activations and buffers.
- **Requests in flight** (Little's law) = requests arriving per second × seconds each one lasts.
- **MoE doesn't shrink it:** the cache depends on attention, not on experts. Qwen3-235B-A22B (94 layers, 4 KV heads) caches 188 KiB per token, less than a dense 70B.
- **Shrinking it:** fewer KV heads (GQA, MLA: [Ch 17 §7.2](#content/17_llm)), an FP8 cache (§4.2), paged memory (§2.2), spilling cold caches to CPU memory (§4.2).
- **Why it matters:** the batch size sets the cost per token (§1.1), and the cache sets the batch size.
- **Rule of thumb:** size for real conversation lengths and peak concurrency, not the maximum context; paged memory (§2.2) makes that safe.

**Example —** Llama 3.3 70B on 2 × H100 (160 GiB, 144 GiB usable), 8K-token conversations (8,192 × 320 KiB = 2.5 GiB each in FP16):

| Weights | Cache per request | Room left for cache | Requests that fit |
|---|---|---|---|
| FP16: 140 GB = 130 GiB | 2.5 GiB (FP16) | ≈ 14 GiB | 5 |
| FP8: 70 GB = 65 GiB | 2.5 GiB (FP16) | ≈ 79 GiB | 31 |
| FP8: 65 GiB | 1.25 GiB (FP8) | ≈ 79 GiB | 63 |

At 128K tokens one request needs 40 GiB, so even the FP8 setup holds just one. The IT-help assistant, by contrast, has only about 2 conversations in flight at its busiest (Go deeper).

> **Gotchas**
> - Weights are quoted in GB, caches in GiB: 140 GB is only 130 GiB. Mixing them hides a 7% error.
> - Budgeting every request at the maximum context leaves room for almost nobody. Budget for the real lengths.
> - Tensor parallelism splits the cache too: each of two GPUs holds half the KV heads of every request (§3.1).
> - When the cache is full, new requests wait (TTFT jumps) or running ones are paused and recomputed later (§2.2). Track cache usage as a first-class metric.

> **30-second answer:** "The cache is 2 × layers × KV heads × head size × bytes per token — 320 KiB for Llama 3 70B — times tokens, times concurrent requests. Free memory after the weights, divided by cache per request, is your batch: five 8K requests on two H100s in FP16, 63 with FP8 weights and cache."

<details>
<summary><strong>Go deeper</strong> — cache size by attention type · sizing the IT-help assistant · how engines reserve memory</summary>

**Cache size by attention type.** Numbers cached per token per layer, using Llama 3 70B's shape (64 query heads of size 128) for the first three rows. The mechanisms are in [Ch 17 §7.2](#content/17_llm).

| Attention | What is cached | Numbers per token per layer | Quality cost | Used by |
|---|---|---|---|---|
| MHA (multi-head) | K and V for all 64 heads | 2 × 64 × 128 = 16,384 | none (baseline) | GPT-3, Llama 2 7B/13B |
| GQA (grouped-query) | K and V for 8 shared heads | 2 × 8 × 128 = 2,048 (÷ 8) | near zero | Llama 3, Qwen3, most open models |
| MQA (multi-query) | one shared K and V head | 2 × 1 × 128 = 256 (÷ 64) | noticeable | PaLM, Falcon-7B |
| MLA (multi-head latent) | one compressed vector, expanded into K and V when needed | 512 + 64 = 576 in DeepSeek-V3, against 32,768 for MHA of its shape (÷ 57) | on par with MHA in DeepSeek's reports | DeepSeek-V3, Kimi K2 |

With plain MHA, Llama 3 70B would need 2.5 MiB per token: 20 GiB for one 8K request, 200 GiB for ten users — more than two H100s hold before any weights. Cache per request by context length, GQA and FP16: 4K → 1.25 GiB, 8K → 2.5 GiB, 32K → 10 GiB, 128K → 40 GiB.

**Sizing the IT-help assistant** (2,000 questions a day, ≈ 7,000 input and 300 output tokens each), if it ran on a self-hosted 70B model:

| Step | Arithmetic | Result |
|---|---|---|
| Average arrival rate | 2,000 questions ÷ an 8-hour working day (28,800 s) | ≈ 0.07 per second |
| Peak arrival rate | 3 × the average | ≈ 0.2 per second |
| Time per request | 300 tokens × 25 ms, plus prefill | ≈ 8 s |
| In flight at peak (Little's law) | 0.2 × 8 | ≈ 2 conversations |
| Cache needed | 2 × 7,300 tokens × 320 KiB | ≈ 4.5 GiB |

One GPU's spare memory covers that many times over, so a single copy would sit mostly idle: at this volume an API is usually cheaper ([Ch 17b §1.3](#content/17b_llm_applications); the arithmetic for a busier service is in §7.2).

**How engines reserve memory.** An engine loads the weights, measures what is left, and turns that into a pool of cache blocks (§2.2). Older vLLM releases reserved a fixed share of GPU memory (`--gpu-memory-utilization`, long 0.9); as of vLLM 0.34 (November 2026) the default sizes the cache from memory measured at start-up, and the flag matters only when something else shares the GPU. Either way, the 90% planning rule leaves room for activations and buffers.

</details>

### 1.3 Which four numbers measure a serving system?

**In short:** **Time to first token (TTFT)** and **time per output token (TPOT)** measure what one user feels; **throughput** measures what the GPUs produce; **goodput** counts only the requests that met every latency target. Report each at P50 and P99, never just the mean.

![Top panel, one request, not to scale: the request arrives and waits in the queue, then prefill runs; time to first token (TTFT) is queue plus prefill. Output tokens t1, t2, t3 follow with short gaps, then a long stall before t4. Inter-token latency (ITL) is one gap; time per output token (TPOT) is the average gap, (total − TTFT) ÷ (N − 1); total = TTFT + TPOT × (N − 1), for example 0.3 s + 25 ms × 199 ≈ 5.3 s. Bottom panel, to scale: four requests against an SLO of TTFT ≤ 500 ms and TPOT ≤ 50 ms. A, 200 tokens, TTFT 0.3 s, TPOT 25 ms, done at 5.3 s, meets the SLO. B, 200 tokens, TTFT 0.4 s, TPOT 37 ms including one 0.93 s freeze, done at 7.8 s, meets it on paper. C, 200 tokens, queued, TTFT 1.2 s, done at 7.2 s, misses TTFT. D, 150 tokens, TPOT 60 ms, done at 9.3 s, misses TPOT. Over 9.6 s, throughput is 4 ÷ 9.6 = 0.42 requests/s; goodput is 2 ÷ 9.6 = 0.21.](diagrams/llm17c_s1_four_metrics.svg)

*Top: where one request's time goes. Bottom: all four requests count for throughput; only two count for goodput.*

- **TTFT:** from arrival to the first output token — time waiting in the queue plus prefill. The "is it frozen?" number.
- **TPOT:** a request's average gap between output tokens, (total − TTFT) ÷ (N − 1) for N tokens. **ITL** (inter-token latency) is each single gap; its worst values reveal stalls.
- **Total time** = TTFT + TPOT × (N − 1).
- **Throughput:** output tokens, or requests, per second across all users: what the GPU bill buys.
- **Goodput:** requests per second that meet every **SLO** (service-level objective), such as "TTFT ≤ 500 ms and TPOT ≤ 50 ms for 99% of requests": the load you can promise (DistServe, OSDI 2024).
- **Percentiles:** P50 is the typical request, P99 the worst in a hundred. A mean hides the tail users complain about.
- **Why it matters:** bigger batches raise throughput but also TPOT and queueing, so past a point goodput falls. Choose the batch size from the SLO, not from a benchmark.
- **Rule of thumb:** measure TTFT and TPOT separately before changing anything; their causes and fixes differ.

**Example —** a 200-token answer with TTFT 300 ms and TPOT 25 ms takes 0.3 + 0.025 × 199 ≈ 5.3 s, 94% of it decode: halving TTFT saves under 3%, while a 100-token answer saves almost half. Now four requests under the SLO "TTFT ≤ 500 ms and TPOT ≤ 50 ms":

| Request | Tokens | TTFT | TPOT | Finishes at | Meets the SLO? |
|---|---|---|---|---|---|
| A | 200 | 0.3 s | 25 ms | 5.3 s | ✓ |
| B | 200 | 0.4 s | 37 ms, including one 0.93 s freeze | 7.8 s | ✓ on paper; only the worst ITL shows the freeze |
| C | 200 | 1.2 s (queued) | 30 ms | 7.2 s | ✗ TTFT |
| D | 150 | 0.35 s | 60 ms | 9.3 s | ✗ TPOT |

All four finish within 9.6 s: throughput is 4 ÷ 9.6 = 0.42 requests per second, goodput 2 ÷ 9.6 = 0.21. Sizing on throughput would promise twice the capacity you can deliver.

> **Gotchas**
> - "P99 TTFT tripled but the mean is flat" is almost always queueing: long prefills blocking the scheduler (§2.3), a full KV cache (§2.2), or one tenant's huge prompts (admission control, §7.3).
> - For reasoning models, TPOT becomes the wait before the answer: 2,000 hidden thinking tokens × 25 ms = 50 s before the first visible word (§5.2).
> - A benchmark at batch 1 overstates each user's speed under load; throughput at the biggest batch overstates what you can sell.
> - The TTFT a user sees adds network time that server-side metrics miss. Measure at both ends.

> **30-second answer:** "I track TTFT and TPOT at P50 and P99, because their causes differ: queue plus prefill versus decode. Throughput sets the cost; goodput — requests per second meeting every SLO — is what I can promise. I raise the batch size until P99 TPOT hits the target, and alert on the worst token gaps."

<details>
<summary><strong>Go deeper</strong> — chat targets · the throughput–latency curve · reading a latency spike</summary>

**Common chat targets** (rules of thumb, not standards):

| Metric | Good | Acceptable | Bad |
|---|---|---|---|
| TTFT | under 300 ms | under 1 s | over 2 s |
| TPOT | under 30 ms (≈ 33 tokens/s) | under 60 ms | over 100 ms |

People read about 200–300 words a minute, roughly 4–7 tokens a second, so anything above about 20 tokens/s already streams faster than anyone reads. Pushing TPOT far below 30 ms buys little for prose; spend the GPU on throughput instead. Code and reasoning are the exceptions, because users wait for the *whole* output. The API-side view of the same latency: [Ch 17b §1.2](#content/17b_llm_applications).

**The throughput–latency curve.** With the batching numbers of §1.1: batch 32 gives 2,344 tokens/s at a 13.7 ms step, batch 96 gives 4,785 tokens/s at 20.1 ms. Under a TPOT target of 15 ms, batch 32 meets the SLO and batch 96 misses it for every request: throughput doubles while goodput falls to zero. So the operating point is the largest batch whose P99 TPOT still meets the target, and it comes from the product's SLO, not from the benchmark's peak.

**Reading a latency spike.**

| Symptom | Likely cause | First check |
|---|---|---|
| P99 TTFT up, mean flat | requests waiting for a batch slot | queue length; long prompts in the mix; chunked prefill on? (§2.3) |
| TTFT up for everyone | KV cache full, new requests not admitted | cache usage; maximum context; FP8 cache (§4.2) |
| Worst ITL spikes, TPOT fine | another request's long prefill stalls the batch | chunked prefill; separate prefill and decode (§2.6) |
| TPOT creeping up as traffic grows | batch too large for the SLO | cap the batch at the SLO point; add a replica (§3.1) |

</details>

### Check yourself

<details>
<summary><strong>Q1 · A 70B model in FP8 (70 GB) runs on one H200 (4.8 TB/s). What is its decode ceiling for one request, and what would doubling the GPU's FLOPs do?</strong></summary>

About 4,800 ÷ 70 ≈ 69 tokens per second. Doubling the FLOPs would change nothing, because decode is limited by reading the weights from memory, not by arithmetic. Doubling the bandwidth, quantising to 4 bits or batching more requests per weight read would help.

</details>

<details>
<summary><strong>Q2 · Llama 3.3 70B with FP8 weights runs on 2 × H100 (≈ 79 GiB left for the cache). How many 32K-token conversations fit with an FP16 cache, and with an FP8 cache?</strong></summary>

One 32K-token conversation needs 32,768 × 320 KiB = 10 GiB in FP16, so 79 ÷ 10 → 7 fit. An FP8 cache halves that to 5 GiB, so 15 fit. Paged memory (§2.2) lets you plan for the real average length instead of reserving 32K for everyone.

</details>

<details>
<summary><strong>Q3 · After a new customer starts sending 100,000-token documents, mean TTFT is flat but P99 TTFT has tripled. What do you check first?</strong></summary>

Queueing. The huge prompts either block the scheduler while they prefill or fill the KV cache, so other requests wait for a slot. Check that chunked prefill is on (§2.3), watch cache usage, and add per-tenant limits or admission control so one customer can't starve the rest.

</details>

<details>
<summary><strong>Q4 · Doubling the batch size raised throughput by 40%, yet the product team says the service feels worse. How can both be true?</strong></summary>

Bigger batches make every decode step longer and requests wait longer for a slot, so TPOT and the TTFT tail rise. If more requests now miss the SLO, goodput has fallen even though throughput rose. Compare P99 TPOT, P99 TTFT and goodput before and after, and pick the largest batch that still meets the SLO.

</details>

## 2 · Batching and Caching

A GPU running one request at a time wastes most of its memory bandwidth on decode, and it repeats prefill work it has already done. Six serving techniques fix that; together they are why one server can stream answers to hundreds of users at once.

### 2.1 How does continuous batching keep the GPU busy?

**In short:** The scheduler plans one decode step at a time instead of one batch at a time. The moment a request finishes, a queued request takes its slot on the very next step, so no slot sits idle while a long answer runs. It is the biggest single throughput win in LLM serving.

![Two timelines of the same nine requests (88 output tokens) on four slots. Static batching: batch 1 (R1–R4) holds all four slots until R3 ends at step 20, so R4's, R1's and R2's slots sit idle; batch 2 (R5–R8) runs from 20 to 34; R9 runs alone from 34 to 40. Total 40 steps, 55% of slot-steps busy. Continuous batching: R5 takes R4's slot at step 4, R6 takes R1's at 8, R7 takes R2's at 12, R8 and R9 start at 14; all done at step 26, 85% busy. Note: every step the scheduler evicts finished sequences, admits queued ones while KV blocks are free, then runs one decode step for all.](diagrams/llm17c_s2_continuous_batching.svg)

*Same nine requests, same four slots: static batches need 40 steps, refilling each slot the moment it frees needs 26.*

- **The problem:** answer lengths vary from one word to thousands of tokens. A **static batch** holds every slot until its longest member ends, so finished requests leave idle slots and new requests wait in the queue.
- **The loop, every decode step:** **evict** sequences that emitted their stop token or hit their length limit, freeing their KV memory → **admit** queued requests while enough free KV blocks remain → run **one decode step** for every running sequence together.
- **Why it pays:** decode is memory-bound (§1.1). One read of the weights serves the whole batch, so total tokens per second grow almost in step with batch size until memory or compute runs out.
- **Names:** Orca's **iteration-level scheduling** (OSDI 2022) introduced it; TensorRT-LLM calls it **in-flight batching**. It is on by default in vLLM, SGLang and TensorRT-LLM, so you rarely build it, but interviewers expect you to explain it.
- **It needs paging underneath:** admission checks for free KV blocks, not just a free slot, and requests joining and leaving every step would fragment a contiguous cache (§2.2).
- **Why it matters:** throughput and cost per token. **Rule of thumb:** the more output lengths vary, the bigger the gain; cap the batch at the largest size that still meets your P99 TPOT target (§1.3).

**Example —** the nine requests in the figure need 88 tokens on 4 slots.

| Scheduling | Decode steps | Slot-steps doing useful work |
|---|---|---|
| Static batches of 4 | 20 + 14 + 6 = 40 | 88 ÷ (40 × 4) = 55% |
| Continuous | 26 | 88 ÷ (26 × 4) = 85% |

Here that is 1.5× fewer steps; the gain grows with the spread of output lengths (Go deeper).

> **Gotchas**
> - Each user's speed falls as the batch grows: every added sequence raises TPOT. Size the maximum batch from the P99 TPOT target, not from memory alone.
> - It doesn't stop one huge prompt from freezing every stream; that needs chunked prefill (§2.3).
> - Without admission control, a burst of very long requests can starve short ones. Add per-tenant limits.
> - A single local user has no batch to form, so it buys nothing there.

> **30-second answer:** "Static batching holds every slot until the longest answer ends, and output lengths vary hugely. Continuous batching schedules per decode step: a finished sequence frees its slot and KV blocks, and a queued request joins on the next step. Because decode is memory-bound, one weight read then serves the whole batch."

<details>
<summary><strong>Go deeper</strong> — how the gain depends on output lengths · published results · when to skip it</summary>

**The gain depends on how different the output lengths are.** Each decode step costs about the same whatever the batch, because decode is memory-bound, so compare step counts:

| Output lengths | Gain over static batching |
|---|---|
| All identical | 1.0× (static batches are already full) |
| Uniform, 5–399 tokens | ≈ 1.6× |
| Long-tailed (mostly short, a few essays — real chat), 8 slots | ≈ 2.5× |
| Long-tailed, 32 slots | over 4× |

**Published results.** Orca reported 36.9× the throughput of NVIDIA FasterTransformer at the same latency on GPT-3 175B. Anyscale's 2023 benchmark measured about 8× over naive static batching from continuous batching alone, and up to 23× together with vLLM's paged KV memory (§2.2). In §1.1's numbers, going from 1 to 96 sequences multiplies total throughput about 50× while each user's speed falls by about half.

| Use it | Skip it |
|---|---|
| Any online serving with variable output lengths | Single-user local inference (no batch to form) |
| Chat, agents, code generation | Uniform offline batch jobs where static batches are already full |
| Anywhere cost per token matters | When P99 TPOT is so tight that the batch must stay at 1–2 |

**What a real scheduler adds.** A maximum batch size chosen from the P99 TPOT target, per-tenant limits, priorities, and chunked prefill so a huge prompt can't block the decode loop.

</details>

### 2.2 How does PagedAttention stop KV-cache waste?

**In short:** Instead of reserving one contiguous slab per request for the longest possible answer, the engine stores the KV cache in small fixed-size **blocks** (often 16 tokens) and gives each request a **block table** mapping its tokens to blocks anywhere in GPU memory. It is virtual-memory paging, applied to the KV cache.

![Infographic on PagedAttention: the KV cache is split into fixed 16-token blocks, each request keeps a block table and takes blocks from a shared free list, and identical prefixes share blocks. Contiguous reservation (used 6 of 30, used 3 of 30) is compared with paged physical blocks B0 to B7, where R1's table holds B0, B3, B7, R2's holds B1, B4 and the free list holds B2, B5, B6. Worked numbers: a 1,000-token conversation needs 63 blocks (1,008 slots, 8 wasted, 0.8%) versus 3,096 wasted (76%) in a 4,096-token reservation; earlier systems used only 20.4–38.2% of KV memory, paging over 90%.](diagrams/llm17c_info_paged_attention_ai.png)

*A request grows one block at a time from a shared free list, so only its last block can be part-empty.*

- **The waste it removes:** answer length is unknown up front, so a naive server reserves the maximum for every request. With a 4,096-token reservation and a 200-token answer, 95% of the reservation sits idle, and no other request can use it.
- **Blocks on demand:** blocks needed = ⌈tokens ÷ block size⌉, so a request wastes at most part of its last block. Blocks need not be next to each other, so a request can grow without finding a large free region.
- **Sharing:** requests that start with the same tokens can point at the same physical blocks, copying a block only when they diverge (**copy-on-write**). Prefix caching builds on this (§2.4).
- **Preemption:** when free blocks run out, the scheduler pauses a running request, frees its blocks and later recomputes them; vLLM's V1 engine recomputes by default rather than swapping to CPU memory.
- **Why it matters:** the KV cache usually sets the batch size (§1.2), so less waste means more requests per GPU. The vLLM paper (Kwon et al., SOSP 2023) found earlier systems used only 20.4–38.2% of KV memory for real tokens; paging pushed that above 90%, for 2–4× the throughput.
- **Rule of thumb:** with paging, budget KV memory for the average conversation length, not the maximum.

**Example —** Llama-3-70B stores 320 KiB of KV cache per token, and FP8 weights on two H100s leave about 79 GiB for the cache (§1.2).

| Allocation | Memory per request | Requests that fit in 79 GiB |
|---|---|---|
| Contiguous, 4,096 tokens reserved | 4,096 × 320 KiB = 1.25 GiB | 63 |
| Paged, a 1,000-token conversation | ⌈1,000 ÷ 16⌉ = 63 blocks = 1,008 slots ≈ 315 MiB (8 slots, 0.8%, wasted) | ≈ 256 |

About 4× the concurrent requests on the same GPUs, if conversations average 1,000 tokens.

> **Gotchas**
> - Paging decides where the cache lives; FlashAttention decides how attention reads memory ([Ch 17 §7.4](#content/17_llm)). Engines use both.
> - Attention must follow the block table, so it needs a paged attention kernel; you can't bolt paging onto a plain attention implementation.
> - Block size is a trade-off: small blocks waste less but add table look-ups; 16–32 tokens is the usual compromise (16 was vLLM's default for years; vLLM 0.34 moved to 64, §5.1).
> - Frequent "preempted" warnings in the logs mean the batch is too big for memory, and every preemption burns GPU time on recompute. Alert on them.

> **30-second answer:** "PagedAttention applies virtual memory to the KV cache: fixed-size blocks plus a per-request block table, allocated on demand instead of reserving the maximum length. Earlier systems used 20–38% of KV memory for real tokens; paging gets above 90%, so 2–4× more throughput, and identical prefixes can share blocks."

<details>
<summary><strong>Go deeper</strong> — internal vs external fragmentation · what sharing enables · when blocks run out</summary>

**Two kinds of waste.** *Internal* fragmentation is memory reserved inside a request but never used (the empty tail of a 4,096-token reservation). *External* fragmentation is free memory split into gaps too small for a new contiguous reservation. Paging limits the first to one part-full block per request and removes the second, because any free block fits anywhere.

**What sharing enables.** The block table adds one level of indirection, so several sequences can map to the same physical block:

- **Shared system prompts:** ten requests with the same 2,000-token start can point at the same 125 blocks (§2.4).
- **Parallel sampling and beam search:** several candidate answers to one prompt share the prompt's blocks and copy only the block where they diverge.

**When blocks run out.** If the batch grows faster than blocks free up, the scheduler preempts the newest or lowest-priority sequence. Recompute throws its blocks away and re-runs its prefill later; swapping copies them to CPU memory and back. Both cost latency, so a steady stream of preemptions means the maximum batch is set too high for the memory.

</details>

### 2.3 What does chunked prefill fix?

**In short:** A very long prompt's prefill can occupy the GPU for seconds, and every user mid-answer stops receiving tokens until it ends. **Chunked prefill** gives each step a token budget and slices long prompts into chunks that ride along with the decode tokens, so every stream keeps flowing.

![Infographic on chunked prefill: a 100K-token prefill on a 70B model takes about 27 s on two H100s and stalls every decoding user; chunked prefill fixes a per-step token budget, schedules decode tokens first and fills the rest with a slice of the prompt. Timelines compare one long prefill block with 51 steps of 64 decode plus 1,984 prompt tokens under a 2,048-token budget, using steps = ceil(prompt tokens / (budget − decode tokens)). Notes that vLLM V1 enables it by default with the max_num_batched_tokens knob, and Sarathi-Serve reported up to 2.6× serving capacity.](diagrams/llm17c_info_chunked_prefill_ai.png)

*Under a 2,048-token budget, 64 decode tokens go first and 1,984 prompt tokens fill the rest of each step: the 100K-token prompt takes 51 steps, and nobody freezes.*

- **The stall:** a 100K-token prefill on a 70B model is about 2.7 × 10¹⁶ FLOPs (weights plus attention), roughly 27 seconds on two H100s at half their peak. Every decoding user freezes for that long: mean TPOT looks fine while P99 explodes, the classic "usually smooth, sometimes it hangs".
- **The fix:** each step has a **token budget**. Decode tokens go first, one per running request; the rest of the budget takes the next slice of any waiting prompt.
- **Steps to finish a prompt** ≈ ⌈prompt tokens ÷ (budget − decode tokens in the batch)⌉.
- **The trade-off:** the long prompt's own TTFT gets slightly worse; everyone else's P99 inter-token latency stops collapsing. For interactive serving that is nearly always the right trade.
- **A bonus:** mixing compute-bound prefill with memory-bound decode in one step uses the GPU better than either alone (§1.1).
- **Where it comes from:** SARATHI (2023) and **Sarathi-Serve** (OSDI 2024), which reported up to 2.6× more serving capacity. As of December 2026, vLLM's V1 engine turns it on by default; the budget is `max_num_batched_tokens`.
- **Rule of thumb:** a smaller budget (around 2,048) gives smoother streams; a larger one (above 8,192) gives faster TTFT and higher throughput.

**Example —** budget 2,048 tokens per step, 64 users decoding. Each step carries 64 decode tokens and 1,984 prompt tokens, so the 100K-token prompt finishes in ⌈100,000 ÷ 1,984⌉ = 51 steps. Those steps are heavier than pure decode steps, so the 64 users' token gaps widen for a while, but nobody stops for 27 seconds.

> **Gotchas**
> - Chunking doesn't make prefill cheaper: the total work is the same, spread over more steps.
> - A P99 TTFT spike with a flat mean is usually queueing, not compute: requests are waiting for room. Check the scheduler before buying GPUs (§1.3).
> - One tenant sending many 100K-token prompts can still fill every budget; add per-tenant limits and admission control.
> - For an offline batch job with no live streams, use a large budget: smoothness doesn't matter there.

> **30-second answer:** "Chunked prefill splits a long prompt into slices and runs them alongside decode steps under a per-step token budget, decode first. One long-context request can no longer stall every stream: its own TTFT rises slightly, but everyone's P99 inter-token latency stops spiking. vLLM does it by default; the knob is the token budget."

<details>
<summary><strong>Go deeper</strong> — where the 27 seconds come from · choosing the budget · the next step up</summary>

**Where the 27 seconds come from.** The weights cost 2 × 70B × 100K = 1.4 × 10¹⁶ FLOPs; attention across 100K tokens adds nearly as much again, so about 2.7 × 10¹⁶ in total. Two H100s at half of their 989 TFLOPS peak deliver about 9.9 × 10¹⁴ FLOP/s, so the prefill takes about 27 seconds.

**Choosing the budget.**

| Budget per step | Effect |
|---|---|
| Small (≈ 2,048) | smoothest inter-token latency; prompts take more steps, so TTFT rises |
| Large (above 8,192) | faster TTFT and higher throughput; decode steps get heavier |
| Equal to the maximum context length | almost no chunking: the old "prefill first" behaviour |

**The next step up.** Chunking shares one GPU pool between both phases. At large scale you can give each phase its own pool instead (§2.6).

</details>

### 2.4 How do prefix and semantic caching work on the server?

**In short:** Two different caches. A **prefix cache** keeps the KV cache of a prompt's opening tokens and reuses it when a later request starts with exactly the same tokens: less prefill, same answer. A **semantic cache** stores whole answers and returns one when a new question is close enough in meaning: no model call, but sometimes the wrong answer.

![Infographic comparing a prefix cache, which reuses the KV state of an identical prompt start in whole 16-token blocks and never changes the output, with a semantic cache, which returns an old answer when a question is embedding-similar and risks a wrong answer. Shows cached tokens = floor(shared prefix / 16) × 16 (3,000 shared tokens reuse 2,992), good versus bad prompt order (stable system prompt, few-shot and tools first, timestamp never first), and a per-request table at 95% hits: agent prompt 658 tokens prefilled and 27% input bill, timestamp first 100%, RAG 88%, 50% hit rate 62%.](diagrams/llm17c_info_prefix_and_semantic_caching_ai.png)

*A prefix cache reuses whole blocks of an identical start and never changes the output; a semantic cache skips the model but can answer the wrong question.*

- **Provider vs server:** hosted APIs sell prefix caching as **prompt caching**, with discounts and expiry rules ([Ch 17b §3.2](#content/17b_llm_applications)). On your own GPUs the engine does it, on by default as of December 2026: vLLM's **automatic prefix caching**, SGLang's **RadixAttention**.
- **How a match works:** vLLM hashes each full block (16 tokens in these examples) with everything before it, so a block is reused only if the whole prefix up to it matches; a part-full last block is recomputed. SGLang uses a radix tree; both are exact.
- **Prompt order:** stable parts (system prompt, tools, few-shot examples) first; variable parts (timestamps, user IDs, the question) last. One changed first token misses everything.
- **At scale:** a cache helps only if the request reaches the replica that holds it, so routers pick replicas by prefix (**cache-aware routing**), and engines spill cold prefixes to CPU RAM or SSD rather than drop them (Go deeper).
- **Semantic cache:** an app layer in front of the model: embed the question, find the nearest stored one, and return its answer only above a high similarity threshold. Check an **exact-match** cache first: cheaper, never wrong.
- **Why it matters:** RAG and agent prompts resend long stable prefixes; reusing them cuts TTFT and GPU time. **Rule of thumb:** prefix-cache always; semantic-cache only FAQ-style traffic where a wrong answer is cheap.

**Example —** 95% hit rate, 16-token blocks, cached tokens billed at 10% (as in the figure):

| Prompt | Tokens prefilled per request | Input bill |
|---|---|---|
| Agent: 3,000 stable + 500 new, stable first | 3,500 − 0.95 × 2,992 ≈ 658 | 27% |
| Same prompt with a timestamp first | 3,500 | 100% |
| RAG: 1,000 stable + 6,000 retrieved | 7,000 − 0.95 × 992 ≈ 6,058 | 88% |

RAG gains little: its retrieved text changes every time.

> **Gotchas**
> - A semantic cache can't tell "VPN error 809" from "VPN error 800", or "can I cancel my order?" from "can I *not* cancel it?". Use a high threshold and measure the **false-hit rate**.
> - Put the tenant or user, the model and the prompt version in every semantic-cache key, and set a TTL tied to how fast the data changes. Never share personalised or high-temperature answers.
> - A cache hit is measurably faster than a miss, which can leak whether another tenant sent the same prompt. Isolate tenants with a per-tenant **cache salt** (vLLM's `cache_salt`).
> - Round-robin routing scatters each prefix across replicas, so the hit rate falls as you add replicas. Route by prefix.

> **30-second answer:** "Prefix caching reuses the KV cache of an identical prompt start, in whole blocks, so the system prompt and tools aren't prefilled again: lower TTFT and cost, same output. Stable parts go first. A semantic cache returns a stored answer to a similar question: it skips the model but can be wrong, so I use it only for FAQs, with a high threshold, scoped keys and TTLs."

<details>
<summary><strong>Go deeper</strong> — routing and cache tiers · the IT-help numbers · designing a semantic cache</summary>

![Left: a cache-aware router sends an IT-help request of 7,000 tokens, whose first 5,000 are shared, to replica A, where the prefix is warm, so 4,992 tokens are reused and only 2,008 prefilled; cold replicas B and C would prefill all 7,000. Right: replica A keeps cached blocks in GPU memory (hot, about 3.35 TB/s on an H100), spills least-recently-used blocks to CPU RAM (about 64 GB/s over PCIe 5) and then to a local SSD or shared pool (about 7–14 GB/s per NVMe drive), and reloads them on a hit. Notes: for Llama-3-70B a 5,000-token prefix is 1.6 GB of KV cache, about 26 ms to reload from CPU RAM or 0.1–0.2 s from one NVMe drive, against about 0.7 s to prefill it again on two H100s; a per-tenant cache salt stops one tenant from matching another's prefix.](diagrams/llm17c_s2_prefix_cache_tiers.svg)

*Route each request to the replica that already holds its prefix; when GPU memory fills, spill cold blocks down a tier rather than throwing them away.*

**Routing and tiers, as of December 2026.** NVIDIA Dynamo and llm-d route each request to the replica that already holds its prefix, weighing load as well. When GPU memory fills, vLLM's offloading connector, Mooncake or SGLang's HiCache move KV blocks to CPU memory and then to SSD or a shared store, because reloading is far faster than recomputing.

**The IT-help numbers.** A follow-up IT-help call has 7,000 input tokens, the first 5,000 identical to the previous call ([Ch 17b §3.2](#content/17b_llm_applications)). Self-hosted with 16-token blocks, a warm replica reuses ⌊5,000 ÷ 16⌋ × 16 = 4,992 tokens and prefills only 2,008, about 71% less prefill for that call.

**Designing a semantic cache.** Check in this order, and only a full miss calls the model:

| Step | Check | Why |
|---|---|---|
| 1 | Is this request cacheable? | skip high-temperature, personalised or action-taking requests |
| 2 | Exact match: a hash of tenant, model, prompt version and the normalised question | cheap, never wrong |
| 3 | Semantic match: nearest stored question above a high threshold (often 0.9 or more, tuned on real pairs) | catches rephrasings |
| 4 | Miss: call the model, store the answer with a TTL | TTL tied to how fast the source data changes |

Track the **hit rate**, the **money saved** and the **false-hit rate** (sample hits and have someone, or a judge, check them). Never cache anything a user acts on financially, and bypass the cache when a user says the answer was wrong.

</details>

### 2.5 How does speculative decoding speed up decode without changing the output?

**In short:** A cheap **drafter** guesses the next k tokens; the big **target** model checks all k in one forward pass and keeps them up to the first mistake, which it replaces with its own token. Decode is memory-bound, so checking k tokens costs about the same as writing one: each target pass can yield several tokens.

![Infographic on speculative decoding: a cheap drafter proposes k tokens, the target model scores them all in one forward pass, each is kept with probability min(1, p/q) and the first rejection is resampled from max(p − q, 0). Shows expected tokens per pass = (1 − α^(k+1)) / (1 − α) and speed-up = E / (1 + k × c), a flow with guesses 1 to 3 accepted and guess 4 replaced, a chart of tokens per pass versus acceptance rate for k = 4 (0.3 gives 1.43, 0.9 gives 4.10), and a table of speed-ups from 3.41× down to 0.79× depending on acceptance and draft cost. Stresses that the method is lossless.](diagrams/llm17c_info_speculative_decoding_ai.png)

*One round with k = 4: guesses 1–3 are accepted and guess 4 is replaced by the target's own token, so one target pass gives four tokens.*

- **One round:** (1) **draft** k tokens, noting the drafter's probability q for each; (2) **verify**: one target pass gives its own probability p at all k + 1 positions; (3) **accept** each draft token, left to right, with probability min(1, p ÷ q); (4) at the first rejection, draw a replacement from the leftover max(p − q, 0), renormalised, and stop. If all k pass, take one bonus token from the target.
- **Lossless:** this rule makes the output follow the target's exact distribution. It is a latency optimisation, not a quality trade.
- **Tokens per target pass:** if each draft token is accepted with probability α, the expected count is the geometric sum $E = 1 + \alpha + \dots + \alpha^k = \dfrac{1 - \alpha^{k+1}}{1 - \alpha}$. Drafting isn't free: if one draft step costs a fraction c of a target step, the speed-up ≈ $E \div (1 + kc)$.
- **Where drafts come from:** a small model with the same tokenizer, an **EAGLE** head that reads the target's hidden states, **multi-token-prediction (MTP) heads** trained with the model, or **n-gram / suffix** lookup that copies spans from the prompt (Go deeper).
- **Why it matters:** faster streams for each user, typically 2–3× at low batch size, with no quality cost. **Rule of thumb:** worth it when α stays above about 0.6 and drafting is cheap; choose k by measuring.

**Example —** k = 4:

| Acceptance α | Tokens per target pass | Speed-up, cheap draft (c = 0.05) | Speed-up, costly draft (c = 0.2) |
|---|---|---|---|
| 0.9 | 4.10 | 3.41× | 2.28× |
| 0.8 | 3.36 | 2.80× | 1.87× |
| 0.5 | 1.94 | 1.61× | 1.08× |
| 0.3 | 1.43 | 1.19× | 0.79× (slower than no drafting) |

> **Gotchas**
> - "It lowers quality" is the classic wrong answer: with the accept-or-resample rule the output distribution is the target's. Only opt-in "lossy" verification modes change it.
> - At high load the GPU has little spare compute to verify with, so the gain shrinks or turns negative. Model-free drafts (n-gram, suffix) add the least work at peak.
> - High-temperature, creative output makes acceptance collapse; code, JSON, summaries and RAG answers that copy their input accept well.
> - A longer draft isn't always better: E levels off while the draft cost keeps growing with k.

> **30-second answer:** "Decode is memory-bound, so verifying k guessed tokens costs about one target pass. A cheap drafter proposes, the target checks all k at once, and we keep the accepted prefix plus one target token. Expected tokens per pass is (1 − α^(k+1)) ÷ (1 − α), about 3.4 at α = 0.8 and k = 4, so roughly 2–3× in practice, and the output is unchanged."

<details>
<summary><strong>Go deeper</strong> — lossless by hand · where drafts come from · when to use it</summary>

**Lossless, even with a bad drafter.** The target gives four tokens p = 0.50 / 0.30 / 0.15 / 0.05; the drafter is uniform, q = 0.25 each.

![Grouped bar chart over four tokens A–D: target p (0.50, 0.30, 0.15, 0.05), uniform drafter q (0.25 each), and the output as a stack of the accepted part min(p, q) (0.25, 0.25, 0.15, 0.05; α = 0.70) and the part resampled after a rejection (0.25, 0.05, 0, 0). Each stack equals p exactly. Note: keep a draft with probability min(1, p ÷ q); on rejection (30%), redraw from max(p − q, 0) = 0.25 / 0.05 / 0 / 0, renormalised to 5/6 and 1/6.](diagrams/llm17c_s2_spec_lossless.svg)

*Accepted plus resampled equals the target for every token: a bad drafter costs speed, never correctness.*

- Acceptance α = Σ min(p, q) = 0.25 + 0.25 + 0.15 + 0.05 = 0.70, so 30% of drafts are rejected.
- Rejected drafts are redrawn from max(p − q, 0) = 0.25 / 0.05 / 0 / 0, renormalised to 5/6 and 1/6.
- Token A comes out 0.25 + 0.30 × 5/6 = 0.50 of the time, exactly its target probability; the others check out the same way.
- So α is one minus the distance between the two distributions: a drafter that imitates the target matters more than a fast one.

**Where drafts come from.**

| Draft source | How it drafts | Notes |
|---|---|---|
| Separate small model | a same-family, same-tokenizer model 10–20× smaller | simplest; needs its own memory and KV cache |
| EAGLE / EAGLE-3 | a light head that reads the target's hidden states | trained per target model; EAGLE-3 reports up to 6.5× in its paper and 1.38× throughput at batch 64 in SGLang |
| Medusa | extra heads guess positions +1, +2, … at once, checked as a tree | no separate model (Cai et al., ICML 2024) |
| MTP heads | heads trained with the model to predict further ahead | free if the model ships them; DeepSeek-V3 reports 85–90% acceptance for its second token and about 1.8× tokens per second |
| n-gram, prompt lookup, suffix decoding | copy spans that already appear in the prompt or earlier output | no model at all; strong for code edits, summaries and RAG, where output echoes input |

As of December 2026, vLLM's documentation lists EAGLE, MTP, draft models, PARD (a parallel draft model), n-gram and suffix decoding. The method was published almost at once by Leviathan, Kalman and Matias at Google (ICML 2023) and by Chen et al. at DeepMind (2023). Ch 29 gives the hardware-side summary ([Ch 29 §24.9](#content/29_gpus_tpus_infrastructure)).

| Use it | Skip it |
|---|---|
| Low-to-medium load, latency-critical (spare compute) | Very high load: the GPU is closer to compute-bound |
| Predictable output: code, structured data, summaries | Creative, high-temperature output |
| A matched drafter exists: same family, EAGLE head or built-in MTP | No well-matched drafter: acceptance too low to pay |

</details>

### 2.6 Why split prefill and decode onto different GPUs?

**In short:** Prefill is compute-bound and bursty; decode is memory-bound and long-lived (§1.1). On one pool of GPUs they interfere, and you size the hardware for the worse of two very different loads. **Disaggregated serving** runs them on separate pools and ships each request's KV cache from the prefill pool to the decode pool.

![Top: a router sends each request to a prefill pool (compute-bound, bursty, sized to prompt volume), which ships the KV cache — 3.3 GB for a 10,000-token Llama-3-70B prompt — to a decode pool (memory-bound, long-lived, sized to concurrent streams) that streams tokens to the user. Bottom: time to move 3.3 GB against about 1.5 s to prefill the prompt on two H100s at half peak: NVLink in one node, 450 GB/s each way, about 7 ms (free); InfiniBand NDR, 50 GB/s, about 66 ms (fine); 100 Gb Ethernet, 12.5 GB/s, about 0.26 s (marginal); 10 Gb Ethernet, 1.25 GB/s, about 2.6 s (ruinous, longer than the prefill). Rule: transfer time = prompt tokens × KV bytes per token ÷ link bandwidth, and it must be small next to the prefill.](diagrams/llm17c_s2_disaggregation.svg)

*Shipping a 10K-token prompt's 3.3 GB KV cache is free over NVLink, fine over InfiniBand, and slower than the prefill itself over 10 Gb Ethernet.*

- **What it buys:** no prefill bursts inside decode streams, and each pool sized, parallelised and even hardware-matched on its own: prefill to prompt volume, decode to concurrent streams. The mix is written **xPyD** (x prefill workers, y decode workers) and tuned to the traffic.
- **The catch:** KV transfer time = prompt tokens × KV bytes per token ÷ link bandwidth. It must be small next to the prefill time.
- **Evidence:** DistServe (OSDI 2024) served up to 7.4× more requests within its latency targets; Splitwise (ISCA 2024) ran each phase on a different GPU type; Mooncake, the platform behind Kimi (FAST 2025), centres on a shared KV-cache pool in CPU memory and SSD.
- **Products, as of December 2026:** **NVIDIA Dynamo** (1.0 since March 2026) and **llm-d** (Kubernetes-native, a CNCF Sandbox project, 1.0 since October 2026) route by where caches live; Dynamo runs vLLM, SGLang or TensorRT-LLM underneath, llm-d runs vLLM or SGLang. vLLM and SGLang can also disaggregate on their own.
- **Not the same as splitting the model:** tensor, pipeline and expert parallelism spread one model's weights over GPUs (§3.1).
- **Why it matters:** at large scale, several-fold more goodput (§1.3) from the same GPUs. **Rule of thumb:** without large traffic and a fast interconnect, chunked prefill on one pool (§2.3) gets most of the benefit.

**Example —** Llama-3-70B at 320 KiB per token (§1.2): a 10K-token prompt has a 3.3 GB KV cache, and prefilling it takes about 1.5 s on two H100s at half peak.

| Link between the pools | Bandwidth | Time to move 3.3 GB | Verdict |
|---|---|---|---|
| NVLink, same node (H100) | 450 GB/s each way | ≈ 7 ms | free |
| InfiniBand NDR (400 Gb/s) | 50 GB/s | ≈ 66 ms | fine; can be streamed layer by layer during prefill |
| 100 Gb/s Ethernet | 12.5 GB/s | ≈ 0.26 s | marginal |
| 10 Gb/s Ethernet | 1.25 GB/s | ≈ 2.6 s | ruinous: slower than the prefill |

> **Gotchas**
> - The H100's NVLink figure of 900 GB/s counts both directions; one transfer gets 450 GB/s. Using 900 halves the time, to about 4 ms.
> - The transfer adds to TTFT; count it in the TTFT budget.
> - Two pools mean two autoscalers and a ratio to tune: a wrong xPyD mix leaves one pool idle while the other queues.
> - Proposing disaggregation for a small service is a weak answer; saying why it is overkill at that scale is a strong one.

> **30-second answer:** "Prefill is compute-bound and decode bandwidth-bound, so at scale I'd run them on separate pools sized independently, with no prefill stalls in decode streams; DistServe showed several-fold goodput gains. The cost is shipping the KV cache: 3.3 GB for a 10K-token prompt on a 70B model, milliseconds over NVLink or InfiniBand, seconds over plain Ethernet."

<details>
<summary><strong>Go deeper</strong> — where the numbers come from · DistServe's framing · a production example</summary>

**Where the numbers come from.** The KV cache is 10,000 × 327,680 bytes ≈ 3.3 GB. The prefill needs 2 × 70B × 10,000 = 1.4 × 10¹⁵ FLOPs for the weights plus about 0.1 × 10¹⁵ for attention; two H100s at half of their 989 TFLOPS peak deliver about 9.9 × 10¹⁴ FLOP/s, so about 1.5 s. Transfer times are 3.3 GB divided by each link's one-way bandwidth.

**DistServe's framing.** It measured **goodput**, the requests per second that meet both the TTFT and the TPOT target (§1.3), and reported either 7.4× more requests or 12.6× tighter latency targets than co-located serving. Once the phases no longer interfere, each pool can be tuned to one target.

**A production example.** DeepSeek's serving system, described in early 2025, splits prefill and decode into separate pools and spreads the experts of its mixture-of-experts model differently in each (§3.1). Dynamo moves KV caches GPU-to-GPU with its NIXL transfer library; llm-d runs the pools as one Kubernetes unit.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Four slots. Requests need 2, 10, 4 and 4 tokens, then four more need 4 tokens each. How many decode steps do static and continuous batching take?</strong></summary>

Static: the first batch runs 10 steps (its longest member), the second 4, so 14 steps; 36 useful tokens fill 36 of 56 slot-steps (64%). Continuous: the 2-token request's slot takes a new request at step 2, the two 4-token slots at step 4, and the first refilled slot again at step 6; everything ends at step 10, with 36 of 40 slot-steps busy (90%).

</details>

<details>
<summary><strong>Q2 · Everyone's P99 inter-token latency spikes whenever someone pastes a 100K-token document; the mean looks fine. A teammate proposes disaggregation over the 10 Gb Ethernet between two existing nodes. What do you say?</strong></summary>

The long prefill is stalling every decode stream. Turn on chunked prefill first: with a 2,048-token budget the document is sliced over about 51 steps and nobody freezes (§2.3). Disaggregation over 10 Gb Ethernet would take about 2.6 s just to move a 10K-token prompt's 3.3 GB KV cache on a 70B model, about 26 s for the 100K one: it needs NVLink or InfiniBand and large traffic to pay (§2.6).

</details>

<details>
<summary><strong>Q3 · Your self-hosted assistant starts its 3,000-token system prompt with "Today is 3 December, 09:41". What is the prefix-cache hit rate, and what changes when you move that line to the end?</strong></summary>

Almost zero: the first block changes every minute, and every later block's hash includes it, so nothing matches. Moved to the end, each hit reuses about ⌊3,000 ÷ 16⌋ × 16 = 2,992 tokens; at a 95% hit rate, a request with 500 new tokens after that prompt prefills about 658 tokens instead of 3,500. The output is unchanged, because a prefix cache is exact.

</details>

<details>
<summary><strong>Q4 · Your drafter's acceptance rate is 0.5 and each draft step costs 20% of a target step. With k = 4, is speculative decoding worth it, and what would you try?</strong></summary>

Barely: E = (1 − 0.5⁵) ÷ 0.5 ≈ 1.94 tokens per pass, divided by 1 + 4 × 0.2 = 1.8, gives 1.08×. A shorter draft helps here: at k = 2, E = 1.75 and the cost factor is 1.4, so 1.25×. Better still, use a cheaper drafter (an EAGLE head, MTP heads or n-gram lookup): at c = 0.05 and k = 4 the speed-up is 1.61×. The output is the same in every case.

</details>

## 3 · Spreading a Model Across GPUs

When a model and its cache don't fit on one GPU, you split the model; when one copy can't serve all the traffic, you copy it. Each kind of split buys something different — faster tokens, room for a bigger model, or more throughput — and each sends a different kind of traffic between GPUs.

### 3.1 How do tensor, pipeline and expert parallelism differ?

**In short:** **Tensor parallelism (TP)** splits every layer across GPUs: faster tokens, but the GPUs talk twice per layer. **Pipeline parallelism (PP)** gives each GPU a run of whole layers: bigger models, little talk, no faster requests. **Expert parallelism (EP)** spreads an MoE model's experts; **replicas** copy the whole model for throughput.

![Four panels. Tensor parallel (TP = 2), inside NVLink: GPU 0 and GPU 1 each hold half of every layer, from layer 1 to layer 80, and all-reduce their partial results twice per layer; it buys faster tokens because bandwidth adds up, and costs 160 synchronised rounds per token. Pipeline parallel (PP = 2), across servers: GPU 0 in server 1 holds layers 1–40, GPU 1 in server 2 holds layers 41–80, and activations pass once per step; it fits models bigger than one server, but one request is no faster and many must be in flight. Expert parallel (EP = 4): a router sends a token to the GPUs holding its chosen experts, E3 and E7 among E1–E8 spread two per GPU, an all-to-all in every MoE layer; each GPU reads few experts per step, but a hot expert makes its GPU the straggler. Replicas: a load balancer spreads requests over two full copies that never talk to each other; throughput grows with copies, latency does not change. Bottom: link per GPU, one way: NVLink 4 (H100, H200) 450 GB/s, NVLink 5 (B200, GB200) 900 GB/s, InfiniBand 50 GB/s. Split to fit, replicate to scale.](diagrams/llm17c_s3_parallelism.svg)

*One model, four layouts. Tensor parallelism talks in every layer, so it needs NVLink; pipeline stages pass activations once per step, so they can sit in different servers.*

- **Recap:** the mechanics are in [Ch 17 §8.3](#content/17_llm) and [Ch 29 §24.6](#content/29_gpus_tpus_infrastructure), expert routing in [Ch 17 §7.6](#content/17_llm).
- **TP:** each GPU holds 1/N of every weight matrix and reads only its slice, so bandwidth adds up and decode speeds up (§1.1). Cost: an **all-reduce** (summing partial results across GPUs) twice per layer, for every token.
- **PP:** each GPU or server holds consecutive layers and passes activations on. A request visits the stages in turn, so it is no faster; stages idle unless many requests are in flight.
- **EP:** each GPU holds a few experts, and every MoE layer sends each token to its experts' GPUs and back (an **all-to-all**): little expert weight read per GPU, a bigger batch per expert.
- **Replicas** (data parallelism): full copies behind a load balancer; more throughput, same latency.
- **Why it matters:** the split sets latency, which models fit, and the network you need.
- **Rule of thumb:** **split to fit, replicate to scale**: TP inside the fast-link domain, PP or EP across servers only if still needed, then replicas for traffic.

**Example —** Llama 3.3 70B (80 layers, hidden size 8,192), batch 64, two GPUs: one all-reduce carries 64 × 8,192 × 2 bytes = 1 MiB. One way, NVLink 4 moves 450 GB/s, InfiniBand NDR 50 GB/s (vendor pages, checked 3 December 2026):

| Split | Sent per GPU per step | Rounds | Over NVLink 4 | Over InfiniBand |
|---|---|---|---|---|
| TP = 2 | 2 × 80 = 160 all-reduces of 1 MiB = 160 MiB | 160 | ≈ 0.37 ms | ≈ 3.4 ms |
| PP = 2 | one hand-off of 1 MiB | 1 | ≈ 2 µs | ≈ 21 µs |

Against a 10–20 ms decode step (§1.1), TP's traffic is cheap over NVLink and costly over InfiniBand. So TP stays inside one NVLink domain (8 GPUs; 72 in a GB200 NVL72 rack); PP and EP can cross servers.

> **Gotchas**
> - NVLink's headline 900 GB/s (H100, H200) adds both directions; one transfer gets 450 GB/s. Moving a 3.3 GB KV cache from one GPU to another (§2.6) takes 3.3 ÷ 450 ≈ 7 ms, not 4.
> - PP makes a single request slightly slower, not faster: every stage adds a hand-off, and with few requests in flight most stages sit idle.
> - The TP size must divide the heads: Llama 3 70B's 8 KV heads allow TP of 1, 2, 4 or 8. Beyond 8, KV heads are copied, and the cache per GPU stops shrinking.
> - In EP, one popular expert makes its GPU the straggler every token waits for. DeepSeek runs extra copies of hot experts to spread the load.
> - TP across servers spends a fifth or more of each decode step on transfers alone, and each of the 160 rounds waits for the slowest GPU. Stop at the smallest split that fits and meets the latency target.

> **30-second answer:** "Tensor parallelism splits every layer, so GPU bandwidth adds up and tokens come faster, but it all-reduces twice per layer, so it stays inside NVLink. Pipeline parallelism splits by layers: bigger models across servers, no speed-up. Expert parallelism spreads MoE experts. Replicas add throughput. Split to fit, replicate to scale."

<details>
<summary><strong>Go deeper</strong> — DeepSeek-V3 in production · wide EP on one rack · long prompts</summary>

**DeepSeek-V3 in production.** DeepSeek-V3 has 671B parameters, of which 37B are active per token: each MoE layer has 256 routed experts, picks 8 per token, and adds one shared expert. DeepSeek described its serving system during its open-source week in February 2025 (the `open-infra-index` repository on GitHub, checked 3 December 2026):

| Pool | Unit | Routed experts | Per GPU |
|---|---|---|---|
| Prefill | 4 servers, 32 GPUs: **EP32** | 256 + 32 extra copies of hot experts = 288 | 288 ÷ 32 = 9 routed + 1 shared |
| Decode | 18 servers, 144 GPUs: **EP144** | 288 | 288 ÷ 144 = 2 routed + 1 shared |

Three ideas to take from it. Prefill and decode run on separate pools (§2.6), each with its own split. Attention runs **data-parallel** — each GPU attends over its own requests — while the experts are expert-parallel, so the big all-to-all only touches the MoE layers. And each batch is cut into two micro-batches, so one's communication hides behind the other's computation. With only 2 experts per decode GPU, each GPU reads very little expert weight per step while every expert still sees a large batch.

**Wide EP on one rack.** A GB200 NVL72 rack joins 72 GPUs in one NVLink 5 domain, 1.8 TB/s per GPU and 130 TB/s in total (NVIDIA's GB200 NVL72 page, checked 3 December 2026). A large MoE model's all-to-all then stays on NVLink instead of crossing InfiniBand, which is why NVIDIA pitches the rack at trillion-parameter MoE inference.

**Long prompts.** Context parallelism splits the tokens of one very long prompt across GPUs during prefill, passing keys and values around a ring (ring attention, [Ch 29 §24.6b](#content/29_gpus_tpus_infrastructure)). It helps prefill of 100K+ tokens; decode still reads the whole cache.

</details>

### 3.2 How many GPUs does a model need, and which ones?

**In short:** Memory arithmetic first: weights plus the KV cache for peak traffic must fit in about 90% of the chips' memory. Then check speed: bandwidth per chip sets the decode ceiling against your TPOT target. Newer chips mostly add memory and bandwidth, so a copy needs fewer of them and decodes faster.

```mermaid
flowchart TD
  A["Weights + KV cache<br/>for peak traffic"] --> B["÷ 90% of memory<br/>per chip"]
  B --> C["Round up to a<br/>TP size: 1, 2, 4, 8"]
  C --> D{"Decode ceiling<br/>meets TPOT?"}
  D -- no --> E["More chips or<br/>a faster chip"]
  E --> C
  D -- yes --> F["Copies = peak load<br/>÷ goodput per copy"]
```

*Memory sets the chips per copy, bandwidth checks the speed, and goodput sets the number of copies.*

- **Step 1, memory:** chips per copy ≥ (weights + cache at peak) ÷ usable memory per chip, rounded up to a TP size that divides the KV heads (§3.1).
- **Step 2, speed:** decode ceiling = bandwidth ÷ bytes each chip reads per step (its weight slice plus caches); it must beat the TPOT target with room to spare.
- **Step 3, copies:** replicas = peak requests per second ÷ the goodput of one copy (§1.3), plus a spare.
- **H100 → H200:** the same compute, 76% more memory, 43% more bandwidth.
- **B200 (Blackwell):** about 2.3× the H100's compute, 8 TB/s and 4-bit (FP4) maths (§4.1); **GB200 NVL72** joins 72 in one NVLink domain.
- **TPU7x (Ironwood):** Google's seventh-generation TPU, for training and decode-heavy serving; vLLM and SGLang run on it ([Ch 30](#content/30_google_ml_ecosystem)).
- **Why it matters:** the chip count is the bill, and memory per chip, more than FLOPs, sets it.
- **Rule of thumb:** prefer fewer, bigger-memory chips per copy: less TP traffic and more room for cache.

**Example —** the line-up, per chip (vendor spec pages, checked 3 December 2026; NVIDIA headlines FLOPs "with sparsity", halved here to the dense rate):

| Accelerator | Memory | Bandwidth | Dense FP8 TFLOPS | Fast-link domain |
|---|---|---|---|---|
| H100 SXM | 80 GB HBM3 | 3.35 TB/s | 1,979 | 8 GPUs; NVLink 4, 900 GB/s both ways |
| H200 SXM | 141 GB HBM3e | 4.8 TB/s | 1,979 | 8 GPUs; NVLink 4, 900 GB/s both ways |
| B200 (HGX, DGX) | 180 GB HBM3e | 8 TB/s | 4,500 | 8 GPUs; NVLink 5, 1.8 TB/s both ways |
| GB200 NVL72 | 186 GB HBM3e | 8 TB/s | 5,000 | 72 GPUs; NVLink 5, 1.8 TB/s both ways |
| TPU7x (Ironwood) | 192 GiB HBM | 7.38 TB/s | 4,614 | pod of 9,216 chips; 1.2 TB/s both ways to six neighbours |

Now size Llama 3.3 70B: FP8 weights (65 GiB) plus an FP16 cache for 64 conversations of 8K tokens (64 × 2.5 = 160 GiB) is 225 GiB. Memory is counted as in §1.2, 90% usable:

| Chip | Usable per chip | Chips per copy | Conversations that fit | Decode ceiling, one request |
|---|---|---|---|---|
| H100 | 72 GiB | 225 ÷ 72 = 3.1 → 4 | (288 − 65) ÷ 2.5 = 89 | 3,350 ÷ 17.5 ≈ 191 tokens/s |
| H200 | 127 GiB | 225 ÷ 127 = 1.8 → 2 | (254 − 65) ÷ 2.5 = 75 | 4,800 ÷ 35 ≈ 137 tokens/s |
| B200 | 162 GiB | 225 ÷ 162 = 1.4 → 2 | (324 − 65) ÷ 2.5 = 103 | 8,000 ÷ 35 ≈ 229 tokens/s |
| TPU7x | 173 GiB | 225 ÷ 173 = 1.3 → 2 | (346 − 65) ÷ 2.5 = 112 | 7,380 ÷ 35 ≈ 211 tokens/s |

Four H100s decode faster than two H200s, because their bandwidth adds up, but cost twice the chips. Two B200s beat four H100s on room and speed.

> **Gotchas**
> - Spec sheets headline sparse FLOPs: NVIDIA's H100 page lists 3,958 FP8 TFLOPS "with sparsity"; ordinary serving gets half.
> - More memory doesn't speed up prefill: the H200 has the H100's compute, so prompt-heavy work gains little from it.
> - FP4 maths needs Blackwell or later. On H100 and H200, 4-bit weights are unpacked to 16 bits before the multiply (§4.1).
> - Not all memory is yours: runtimes reserve some of it, and JAX sees one Ironwood chip as two devices of 96 GiB each.
> - Size for peak concurrency, not the daily average, and keep a spare copy for failures and deploys.

> **30-second answer:** "Memory first: weights plus the KV cache at peak must fit in about 90% of the chips, rounded up to a valid tensor-parallel size. Then check bandwidth against the TPOT target, and add copies for load. A 70B in FP8 serving 64 8K conversations needs four H100s, or two H200s, B200s or TPU7x chips."

<details>
<summary><strong>Go deeper</strong> — a model that needs a whole server · beyond Blackwell · counting memory · TPUs for serving</summary>

**A model that needs a whole server.** DeepSeek-V3 in FP8 is about 671 GB of weights. Eight H100s hold 8 × 80 = 640 GB, so it doesn't fit even before a single cache. Eight H200s hold 8 × 141 = 1,128 GB: keep 90% (1,015 GB) and about 344 GB is left for the cache. MLA keeps that cache tiny — 576 numbers per token per layer × 61 layers × 2 bytes ≈ 69 KiB per token — so an 8K conversation needs about 0.58 GB, and about 600 of them fit. Eight B200s hold 1,440 GB; one GB200 NVL72 rack holds 13.4 TB, enough for a trillion-parameter MoE inside one NVLink domain (§3.1).

**Beyond Blackwell.** NVIDIA's HGX page lists Rubin at 288 GB of HBM4 and 22 TB/s per GPU, and says Vera Rubin systems are ramping into full production (checked 3 December 2026). Per-chip bandwidth almost triples again, so the decode ceiling of a given model rises with it. Prices per GPU-hour and the full line-up, including AMD and Google's next TPUs: [Ch 29 §24.1 and §24.7](#content/29_gpus_tpus_infrastructure).

**Counting memory.** NVIDIA quotes memory in GB, Google in GiB, and the KV cache comes out in GiB. Here, as in §1.2, each chip's listed memory is treated as GiB and 10% is held back; that margin also absorbs the 7% gap between the units. For a real deployment, start the engine, read the memory it reports as free for the cache, and size from that.

**TPUs for serving.** Google's Cloud TPU documentation (checked 3 December 2026) lists vLLM and SGLang serving recipes for TPU7x, using JAX or PyTorch back ends and tensor parallelism across chips. A TPU7x slice links chips in a 3D torus, each to six neighbours, rather than through one all-to-all switch: fast inside a slice, but the layout of the split matters more than on an NVLink switch. Google's own stack, including how Gemini is served: [Ch 30](#content/30_google_ml_ecosystem).

</details>

### Check yourself

<details>
<summary><strong>Q1 · Why is tensor parallelism across two servers linked by InfiniBand usually a bad idea, when pipeline parallelism across the same link is fine?</strong></summary>

Tensor parallelism all-reduces twice in every layer for every token — 160 rounds per decode step for an 80-layer model — and each round waits for the slowest GPU, so slow links stretch every token. Pipeline parallelism hands off activations once per step, about 1 MiB for a batch of 64, which InfiniBand moves in microseconds. So keep TP inside the NVLink domain and let PP cross servers.

</details>

<details>
<summary><strong>Q2 · A 70B model runs with TP = 4 on four H100s and meets its latency target. Traffic doubles. Do you move to TP = 8 or add a second copy?</strong></summary>

Add a second copy. A replica doubles throughput with no new traffic between GPUs, while TP = 8 adds all-reduce rounds for a small latency gain you don't need. Raise the TP size only when one copy can't meet the TPOT target or can't hold the cache.

</details>

<details>
<summary><strong>Q3 · DeepSeek-V3 in FP8 (≈ 671 GB) doesn't fit on one 8 × H100 server (640 GB). Name two ways to serve it.</strong></summary>

Use bigger-memory chips: one 8 × H200 server (1,128 GB) or 8 × B200 (1,440 GB) holds it with room for the cache, using TP or EP inside the server. Or span two H100 servers with pipeline or expert parallelism over InfiniBand, as DeepSeek does at much larger scale with EP32 for prefill and EP144 for decode.

</details>

<details>
<summary><strong>Q4 · NVIDIA lists 900 GB/s of NVLink bandwidth for the H100. How long does moving a 3.3 GB KV cache from one GPU to another take, and why not 900 GB/s?</strong></summary>

About 3.3 ÷ 450 ≈ 7 ms. The 900 GB/s adds both directions together; a one-way transfer gets 450 GB/s. On Blackwell's NVLink 5 (1.8 TB/s both ways) the same move takes about 3.7 ms.

</details>

---

# Part B — Making It Cheaper and Faster

Shrink the model and its cache, pick a serving engine, and keep reasoning models inside your latency and cost targets.

## 4 · Making Models Smaller

Every byte you remove from the weights or the KV cache means faster decode or more users per GPU. Quantisation, distillation and pruning get there in different ways, and each one helps a different bottleneck.

### 4.1 Weight-only or W8A8: which phase does quantisation help?

**In short:** **Quantisation** stores numbers in fewer bits. Quantising only the weights cuts the bytes that **decode** reads for every token, so decode gets faster. **Prefill** speeds up only when the activations are low-precision too (**W8A8**, FP8 or FP4), because then the matrix multiply itself runs on faster tensor cores.

![Infographic: which phase quantisation speeds up. Decode is bandwidth-bound (weight bytes ÷ 3.35 TB/s), so weight-only INT4 such as GPTQ, AWQ and NF4 helps it; prefill is compute-bound (H100 BF16 989 vs FP8 1,979 TFLOPS), so only W8A8, FP8 or FP4 on Blackwell help both phases. Error bars for one 2,048 × 2,048 layer: INT8 0.83%, INT4 with one scale per channel 15.00%, INT4 with one scale per 128 weights 11.74%, naive W8A8 13.15%, SmoothQuant 1.95%.](diagrams/llm17c_info_quantization_by_phase_ai.png)

*Decode is limited by bytes read, prefill by arithmetic. Weight-only formats help the first; W8A8, FP8 and FP4 help both.*

- **Decode reads, prefill computes** (§1.1): a decode step takes about weight bytes ÷ memory bandwidth; prefill takes about 2 × parameters × prompt tokens ÷ FLOP/s.
- **Weight-only (W4A16):** weights are stored in 4 bits and expanded to 16 bits inside the kernel, so the multiply still runs in BF16. Fewer bytes speed up decode; the same FLOPs leave prefill unchanged. **GPTQ** corrects rounding errors layer by layer on a small calibration set; **AWQ** protects the ~1% of weight channels that matter most.
- **W8A8 / FP8:** weights *and* activations in 8 bits, so the multiply runs on FP8 tensor cores. An H100 does about 1,979 dense TFLOPS in FP8 against 989 in BF16: up to 2× faster prefill, and decode reads half the bytes. Near-lossless for most models, it is the default on Hopper and Blackwell.
- **FP4 (NVFP4, MXFP4):** 4-bit floats that share one scale per small block. Blackwell GPUs (B200, B300) have FP4 tensor cores; a B200 runs FP4 at twice its FP8 rate. gpt-oss ships its expert weights in MXFP4.
- **Why it matters:** fewer weight bytes also free memory for the KV cache, and that memory becomes **concurrency**.
- **Rule of thumb:** FP8 first; FP4 on Blackwell once evals pass; INT4 weight-only when memory is short, batches are small and traffic is decode-heavy.

**Example —** a 70B model on H100s, with usable memory and KV sizes as in §1.2:

![Stacked bars of usable GPU memory for a 70B model on H100s, 72 GiB usable per GPU. FP16 on 2 H100s: 130 GiB of weights, 14 GiB left for the KV cache, 5 requests of 8K tokens. FP8 on 1 H100: 65 GiB of weights, 7 GiB left, 2 requests. FP8 on 2 H100s: 65 GiB of weights, 79 GiB left, 31 requests. INT4 or FP4 on 1 H100: 33 GiB of weights, 39 GiB left, 15 requests. Each 8K-token request needs 2.5 GiB of cache.](diagrams/llm17c_s4_kv_room.svg)

*On one GPU, 4-bit weights leave room for 15 conversations; FP8 weights leave room for 2.*

| Weights | GPUs (bandwidth) | Bytes read per token | Decode ceiling at batch 1 |
|---|---|---|---|
| FP16 | 2 × H100 (6.7 TB/s together) | 140 GB | ≈ 21 ms → ≈ 48 tokens/s |
| FP8 | 1 × H100 (3.35 TB/s) | 70 GB | ≈ 21 ms → ≈ 48 tokens/s |
| INT4 / FP4 | 1 × H100 (3.35 TB/s) | 35 GB | ≈ 10 ms → ≈ 96 tokens/s |
| FP4 | 1 × B200 (8 TB/s) | 35 GB | ≈ 4.4 ms → ≈ 229 tokens/s |

> **Gotchas**
> - INT4 weight-only leaves prefill in BF16, so it won't cut time to first token on long-prompt work such as RAG or summarising. Use FP8 there.
> - The weight-only gain shrinks as the batch grows: big batches do more maths per weight read, and expanding INT4 costs time. High-throughput fleets prefer FP8 or FP4.
> - Naive W8A8 breaks on outliers: one activation channel 60× larger than the rest forces a coarse scale on all of them (13% error). **SmoothQuant** moves that scale into the weights (2%).
> - FP8 tensor cores need Hopper, Ada or Blackwell, and FP4 needs Blackwell. On an A100 these formats only save memory.
> - Judge quality with task evals, not perplexity: 4-bit models often pass short answers and slip on long reasoning, instruction following, rare formats and non-English text ([Ch 17b §10.2](#content/17b_llm_applications)).

> **30-second answer:** "Weight-only INT4, like GPTQ or AWQ, cuts the bytes decode reads per token, so decode speeds up, but prefill still multiplies in BF16. FP8 W8A8 quantises activations too, so prefill runs on FP8 tensor cores, up to 2× faster on an H100. I default to FP8; INT4 when memory-bound."

<details>
<summary><strong>Go deeper</strong> — what rounding costs · the formats compared · where quantised checkpoints come from · the same trick for vectors</summary>

**What rounding costs.** The simplest scheme, symmetric round-to-nearest, stores q = round(x ÷ scale) with scale = max|x| ÷ 127 for INT8 and max|x| ÷ 7 for INT4, so the largest value that shares a scale sets the step size for all the others. On one 2,048 × 2,048 layer with one scale per output channel, INT8 loses under 1% (relative error). Plain INT4 loses 15%, and one scale per 128 weights brings that to 12%. That is why every 4-bit format keeps a scale per small block (GPTQ and AWQ use groups of 128, NVFP4 blocks of 16), and why GPTQ and AWQ then correct the rounding further.

**Outliers and SmoothQuant.** In W8A8 the problem is the activations: a few channels are far larger than the rest. SmoothQuant divides each such channel down and multiplies the matching weight row up by the same factor, so the product is unchanged but both sides now quantise well.

**The formats compared.**

| Scheme | Weights | The multiply runs in | Helps decode | Helps prefill | Notes |
|---|---|---|---|---|---|
| GPTQ 4-bit | INT4 | FP16 / BF16 | ✅ strongly | ❌ | post-training; a small calibration set corrects rounding layer by layer |
| AWQ 4-bit | INT4 | FP16 / BF16 | ✅ strongly | ❌ | finds the ~1% salient channels from activation sizes and scales them up before rounding |
| NF4 (QLoRA) | NF4 | BF16 | ✅ | ❌ | a storage format for fine-tuning a frozen base ([Ch 17b §9.2](#content/17b_llm_applications)) |
| SmoothQuant | INT8 | INT8 | ✅ | ✅ | moves activation outliers into the weights |
| INT8 W8A8 | INT8 | INT8 | ✅ | ✅ | needs activation calibration; breaks on outliers without SmoothQuant-style fixes |
| FP8 (W8A8) | FP8 | FP8 | ✅ | ✅ | Hopper (H100, H200), Ada and Blackwell; near-lossless for most models; the usual default |
| FP4 (NVFP4 / MXFP4) | FP4 | FP4 | ✅ strongly | ✅ on Blackwell | NVFP4 = an FP8 scale per 16 values; MXFP4 = a power-of-two scale per 32 |

**Where quantised checkpoints come from.** Many open models now ship FP8 or FP4 versions. Otherwise tools such as LLM Compressor (from the vLLM project) or NVIDIA Model Optimizer make them from a small calibration set, and the engine loads the result directly (§5.1). Hardware rates for each precision: [Ch 29](#content/29_gpus_tpus_infrastructure).

**The same trick for vectors.** A vector index for 1 billion 1,024-dimension embeddings needs 1B × 1,024 × 4 bytes ≈ 4 TB in float32, ≈ 1 TB as int8 and ≈ 128 GB as binary (1 bit per dimension), at some cost in recall ([Ch 28](#content/28_semantic_search)).

</details>

### 4.2 How do you quantise or offload the KV cache?

**In short:** At long context the **KV cache**, not the weights, fills the GPU. Store it in fewer bits (FP8 halves it, 4-bit quarters it) or move cold blocks to CPU memory, so more tokens and more requests fit.

![Infographic: KV-cache quantisation and multi-LoRA serving. One 128K-token Llama-3-70B request needs 40 GiB of KV cache in FP16, 20 GiB in FP8 and 10 GiB in INT4, against 35 GB of INT4 weights; KV bytes = 2 × layers × KV heads × head size × tokens × bytes per value. One 140 GB base model serves five requests with LoRA adapters of about 33 MB each in one shared batch; rank 8 on Q and V is 16.4M parameters, rank 16 on Q, K, V and O is 65.5M, under 0.1% of the base.](diagrams/llm17c_info_kv_quant_and_multilora_ai.png)

*Left: one 128K-token request's cache in three formats, against the INT4 weights. Right: multi-LoRA serving (§4.3).*

- **The size formula** ([Ch 17 §4.3](#content/17_llm), §1.2): KV bytes = 2 × layers × KV heads × head size × tokens × bytes per value. The last factor is yours to choose: 2 for FP16, 1 for FP8, 0.5 for 4-bit.
- **When the cache wins:** one 128K-token Llama-3-70B request holds 40 GiB of FP16 cache, more than its 35 GB of INT4 weights. Shrinking the weights further stops helping.
- **FP8 KV cache:** half the bytes, so twice the context or batch, for a small quality loss on most models. It is the usual first step (vLLM: `--kv-cache-dtype fp8`, ideally with calibrated scales).
- **4-bit and 2-bit KV:** 4–8× smaller, but long-context recall degrades first. Research methods such as KIVI and KVQuant (both 2024) quantise keys per channel and values per token, because a few key channels hold outliers.
- **Offload:** spill cold blocks to CPU memory or SSD and copy them back on reuse (vLLM `--kv-offloading-size`, SGLang HiCache). Each copy crosses PCIe, about 64 GB/s against the H100's 3.35 TB/s of on-chip memory.
- **Why it matters:** in long-context work (document chat, agents) cache bytes cap the batch size, so they cap throughput and cost per token.
- **Rule of thumb:** FP8 cache first; 4-bit only after long-context evals pass; offload only contexts that are long and rarely re-read.

**Example —** Llama-3-70B with INT4 weights on one H100: 72 GiB usable − 32.6 GiB of weights leaves 39.4 GiB for the cache.

| Cache format | Per token | One 8K request | 8K requests that fit | One 128K request | 128K requests that fit |
|---|---|---|---|---|---|
| FP16 | 320 KiB | 2.5 GiB | 15 | 40 GiB | 0 |
| FP8 | 160 KiB | 1.25 GiB | 31 | 20 GiB | 1 |
| 4-bit | 80 KiB | 0.625 GiB | 63 | 10 GiB | 3 |

> **Gotchas**
> - KV quantisation buys memory, not a faster step: dequantising adds work. The win is a bigger batch and a longer context.
> - 4-bit caches fail quietly: short chats look fine while "find the clause on page 80" questions break. Test at your real context lengths.
> - FP8 without calibrated scales can cost accuracy; use the scales shipped with the checkpoint, or calibrate.
> - Mixture-of-experts doesn't shrink the cache: its size depends on attention (layers × KV heads), not on experts. The model-side fixes are GQA and MLA ([Ch 17 §7.2](#content/17_llm)).
> - Offloading hot blocks turns a memory problem into a PCIe bottleneck. Offload what is cold, not what the next step reads.

> **30-second answer:** "At long context the KV cache outgrows the weights: 40 GiB for one 128K-token request on a 70B model. An FP8 cache halves it at little quality cost, doubling context or batch. 4-bit is aggressive, so I validate it on long-context retrieval first. Offload pays for long, rarely re-read contexts."

<details>
<summary><strong>Go deeper</strong> — why keys and values are quantised differently · engine options today · cache tiers</summary>

**Why keys and values are quantised differently.** In keys, a few channels are consistently large for every token, so one scale per channel fits them. Values vary from token to token, so one scale per token fits them. KIVI (2024) uses exactly this split to store the cache in 2 bits without retraining; KVQuant (2024) adds tricks such as quantising keys before the rotary position encoding is applied.

**Engine options, as of December 2026.** vLLM 0.34's `--kv-cache-dtype` accepts `fp8` (and its E4M3 and E5M2 variants), `nvfp4`, and per-token-head `int8` and `int4` options. TensorRT-LLM 1.3 added an NVFP4 KV cache and NVFP4 compression of cold pages. Formats differ in what they cost in quality, so treat each as a new model and re-run the long-context evals.

**Cache tiers.** GPU memory (fastest, smallest) → CPU memory over PCIe → local SSD or a shared store. Offload backends such as LMCache (one of vLLM's two offloading backends) and SGLang HiCache keep prefix caches warm in the lower tiers, so a returning conversation skips its prefill; cache-aware routing and tiering at fleet scale are in §2.4. Architecture choices that shrink the cache before any quantisation (GQA, MLA, sliding windows) live in [Ch 17 §7.2–7.3](#content/17_llm).

</details>

### 4.3 How do you serve many LoRA adapters at once?

**In short:** Keep **one** copy of the base model on the GPUs and apply a small **LoRA adapter** per request. Requests with different adapters share one batch, so 50 fine-tuned variants cost about one deployment, not 50.

![Multi-LoRA serving: one 70B base model of 140 GB is loaded once; five requests R1 to R5 in one batch use adapters LoRA-A, LoRA-B, LoRA-A, LoRA-C and LoRA-B, each about 30 MB.](diagrams/llm17c_multilora_ai.png)

*The base model is loaded once; each request brings its own small adapter, and one batch mixes tenants freely.*

- **LoRA recap:** a frozen base plus a thin low-rank update B·A beside chosen weight matrices ([Ch 17b §9.2](#content/17b_llm_applications)). Adapter parameters = Σ r × (d_in + d_out) over the adapted matrices, so an adapter is tens to hundreds of MB.
- **Mixed-adapter batches:** the expensive base multiply is shared by every request in the batch; only the small B·A term is per request. Batched kernels (Punica and S-LoRA, both 2023) run many different adapters in one step, so continuous batching (§2.1) keeps its throughput.
- **Adapter paging:** active adapters sit in GPU memory, recent ones in CPU memory, the rest on disk; a cold load adds latency to that request. In vLLM: `--enable-lora`, `--max-loras` (adapters per batch, default 1), `--max-lora-rank` (default 16) and `--max-cpu-loras`. SGLang and TensorRT-LLM serve LoRA too.
- **Why it matters:** per-customer or per-task models at the cost of one shared base.
- **Rule of thumb:** many tenants on one base → multi-LoRA. A few adapters with heavy traffic each → merge W + (α/r)·B·A into dedicated deployments, with no adapter overhead. Different base models → separate deployments.

**Example —** 50 enterprise customers, each with its own fine-tune of Llama-3-70B (80 layers, hidden size 8,192, key and value projections 1,024 wide because of GQA):

| Adapter | Parameters | Size in BF16 | Share of the base |
|---|---|---|---|
| rank 8 on Q and V | 8 × (8,192 + 8,192) + 8 × (8,192 + 1,024) = 204,800 per layer × 80 = 16.4M | ≈ 33 MB | 0.02% |
| rank 16 on Q, K, V and O | 819,200 per layer × 80 = 65.5M | ≈ 131 MB | 0.09% |

| Deployment | Memory for weights |
|---|---|
| 50 merged models in FP16 | 50 × 140 GB = 7 TB: 100 H100s before any KV cache |
| One base + 50 rank-16 adapters | 140 GB + 50 × 131 MB ≈ 6.6 GB of adapters, most parked in CPU memory: 2 H100s, plus replicas for traffic |

> **Gotchas**
> - vLLM's `--max-loras` defaults to 1 adapter per batch: requests for a second adapter wait, which shows up as hidden queueing in P99 time to first token. Size it to your tenant mix.
> - Cold adapter loads cause latency spikes. Preload the busiest tenants and keep the rest warm in CPU memory.
> - An adapter belongs to one exact base checkpoint. Serving it on a quantised base (FP8, INT4) can shift quality, so evaluate each tenant on the base you actually serve.
> - An adapter whose rank is above `--max-lora-rank` won't load. Agree a rank limit with the teams who train adapters.
> - Prefix-cache hits are per adapter: an adapter changes the keys and values of every later layer, so tenants on different adapters never share cached prefixes.

> **30-second answer:** "Multi-LoRA keeps one base model resident and applies a small adapter per request, so 50 fine-tunes cost about one deployment. The base multiply is shared across the batch and only the low-rank term is per request, so tenants batch together. The limits are adapters per batch, memory and cold-load latency."

<details>
<summary><strong>Go deeper</strong> — how the batched kernels work · when to merge instead · isolation between tenants</summary>

**How the batched kernels work.** For a batch where request i uses adapter a(i), each adapted layer computes W·x for the whole batch in one big multiply, then adds B_a(i)·A_a(i)·x_i for each request. Punica's kernel (2023) gathers the right A and B for each request and runs all of those small multiplies in one launch. S-LoRA (2023) also pages adapter weights and the KV cache from one shared memory pool, which let it serve thousands of adapters from a single GPU.

**When to merge instead.** Merging W' = W + (α/r)·B·A gives a normal model with zero adapter overhead, but one deployment per adapter. It wins when one tenant has enough traffic to fill its own replicas, or needs its own latency guarantee.

**Isolation between tenants.** Choose the adapter from the authenticated tenant on the server side, never from a field the client can set freely. Keep per-tenant usage and quotas, so one busy tenant can't starve the others' batch slots.

</details>

### 4.4 Distil, quantise or prune — which first?

**In short:** Three ways to shrink a model, in this order: **quantise** first (cheap, reversible, no training), **distil** when the task is narrow and you need a much smaller model, and **prune** last, only in patterns your hardware turns into real speed.

![Infographic comparing quantisation, distillation and pruning: what each does, cost to apply, typical gain (2–4×, 5–10×, 1.5–2× structured), quality risk and reversibility; a three-step decision ladder (no training budget: quantise, FP8 first; narrow task: distil, a 7B student can match a 70B teacher; fixed latency on fixed hardware: structured pruning plus fine-tuning); and a 2:4 sparsity example, two zeros in every four weights, the pattern GPUs accelerate.](diagrams/llm17c_info_distill_quantize_prune_ai.png)

*Quantise for memory and bandwidth, distil for a smaller model, prune for a fixed latency target.*

- **Quantisation:** the same model with fewer bits per weight (§4.1). Minutes to hours, no training data, 2–4× smaller, and reversible: reload the 16-bit weights.
- **Distillation:** train a smaller **student** to copy a larger **teacher**, either on the teacher's output probabilities or, more often now, on answers the teacher writes (**synthetic data**). It costs a training run, but the student can be 5–10× smaller; on a narrow task a 7B student often matches a 70B teacher.
- **Pruning:** delete the weights that matter least, then fine-tune to recover. **Unstructured** pruning (any single weight) gives impressive sparsity but rarely real speed on GPUs. **Structured** pruning (whole heads, layers or channels) and **2:4 sparsity** (two zeros in every four weights, on Ampere and later) do speed up: up to 2× faster multiplies on paper, less in practice.
- **Cheaper levers first:** routing easy requests to a smaller model ([Ch 17b §1.3](#content/17b_llm_applications)), caching (§2.4) and shorter prompts often save more than touching the weights.
- **Why it matters:** each fixes a different limit: bytes and memory (quantise), the size of model the task needs (distil), a fixed latency on fixed hardware (prune).
- **Rule of thumb:** no training budget → quantise. Still too costly, and the task is narrow → distil. A hard latency target on fixed hardware → structured pruning plus fine-tuning.

**Example —** a 70B model sorts help-desk tickets into 40 categories on H100s (accuracies are illustrative):

| Option | Model served | Weights | Effort | Decode ceiling at batch 1 | Accuracy |
|---|---|---|---|---|---|
| Baseline | 70B, BF16, 2 GPUs | 140 GB | — | ≈ 48 tokens/s | 94% |
| Quantise | 70B, FP8, 1 GPU | 70 GB | hours | ≈ 48 tokens/s on half the GPUs | 94% |
| Quantise harder | 70B, INT4, 1 GPU | 35 GB | hours | ≈ 96 tokens/s | 93% |
| Distil, then FP8 | 8B student, part of 1 GPU | 8 GB | 20,000 teacher-labelled tickets + a training run | ≈ 420 tokens/s | 93% |
| Prune 20 of 80 layers + fine-tune | ≈ 53B, FP8 | ≈ 53 GB | days | ≈ 63 tokens/s | 92% |

Distillation is the big win here only because the task is narrow: the 8B student would fail at open-ended troubleshooting, so keep the large model as the fallback route.

> **Gotchas**
> - Distilling from a vendor's API can break its terms: several forbid using outputs to build competing models. Check before you generate training data.
> - A student is only as broad as its training data. Route out-of-scope requests to the big model, and watch for drift.
> - "50% sparse" often means 0% faster. Check that your kernels accelerate the pattern before you prune.
> - Losses stack: after each step (distil, quantise, prune), re-run the golden set ([Ch 17b §10.2](#content/17b_llm_applications)).
> - Distilled and pruned models are new models: version them, re-run the safety evals and own their updates.

> **30-second answer:** "I quantise first: cheap and reversible, FP8 or INT4 when memory-bound. If that isn't enough for a narrow task, I distil: a small student trained on the teacher's outputs can match it there far more cheaply. Pruning comes last, and structured, because unstructured sparsity rarely speeds up GPUs."

<details>
<summary><strong>Go deeper</strong> — the three compared · two kinds of distillation · why 2:4 is special</summary>

| | Quantisation | Distillation | Pruning |
|---|---|---|---|
| What it does | same weights, fewer bits each | trains a smaller model to copy a bigger one | deletes weights that contribute little |
| Cost to apply | minutes to hours, no training data | a full training run for the student | hours, plus fine-tuning to recover |
| Typical gain | 2–4× smaller | 5–10× smaller | 1.5–2× (structured) |
| Quality risk | low at 8 bits, moderate at 4 bits | depends on the student's size and data | unstructured needs sparse hardware to go faster |
| Reversible? | yes: reload the 16-bit weights | no: it is a new model | no |

**Two kinds of distillation.** Classic distillation (Hinton et al., 2015) trains the student to match the teacher's softened output probabilities, which needs access to the teacher's logits. Today it more often means generating prompts and answers with a frontier model and fine-tuning a small open model on them: no logit access needed, which is what makes it possible when the teacher sits behind an API. DeepSeek's small R1 models were made this way from R1's reasoning traces ([Ch 17 §5.6](#content/17_llm)); how to run the fine-tune is [Ch 17b §9.1](#content/17b_llm_applications).

**Why 2:4 is special.** GPUs since Ampere have sparse tensor cores that skip exactly two zeros in every group of four weights, storing only the two kept values plus a tiny index. Any other pattern is stored and multiplied as if dense, so "70% sparse" unstructured weights run at the dense speed. Hardware detail: [Ch 29](#content/29_gpus_tpus_infrastructure).

</details>

### Check yourself

<details>
<summary><strong>Q1 · A RAG service sends 6,000-token prompts and gets 150-token answers. Switching to INT4 AWQ didn't cut time to first token. Why, and what do you try?</strong></summary>

The workload is prefill-bound, and weight-only INT4 still multiplies in BF16, so prefill is no faster. Use FP8 W8A8 (FP4 on Blackwell), which runs the multiply on low-precision tensor cores, up to 2× on an H100. Add prefix caching for the shared system prompt (§2.4) and chunked prefill to protect other users (§2.3).

</details>

<details>
<summary><strong>Q2 · Llama-3-70B with INT4 weights runs on one H100. How many 8K-token requests fit with an FP16 cache, and with an FP8 cache?</strong></summary>

72 GiB usable − 32.6 GiB of weights leaves 39.4 GiB. Each 8K request needs 320 KiB × 8,192 = 2.5 GiB in FP16, so 15 fit; FP8 halves that to 1.25 GiB, so 31 fit. Check long-context quality before going further to a 4-bit cache (63 requests).

</details>

<details>
<summary><strong>Q3 · Forty customers each want their own fine-tune of a 70B model. How do you serve them?</strong></summary>

One shared base with multi-LoRA: adapters of 33–131 MB each instead of forty 140 GB copies. Requests for different adapters share a batch, because only the small low-rank term is per request. Set adapters per batch (`--max-loras`) to the tenant mix, preload busy tenants, evaluate each adapter on the base you serve, and give a very busy tenant a merged deployment of its own.

</details>

<details>
<summary><strong>Q4 · A 70B model classifies tickets well but costs too much. In what order do you try quantisation, distillation and pruning?</strong></summary>

Quantise first (FP8, then INT4): hours of work, reversible, no training. If it still costs too much and the task is narrow, distil a small student on teacher-labelled examples, after checking the provider's terms, and keep the big model as a fallback. Prune last, and only structured or 2:4, because unstructured sparsity rarely runs faster on GPUs. Re-run the golden set after each step.

</details>

## 5 · Serving Engines and Reasoning Models

Batching, paging, caching and quantisation (§2–§4) reach you through a serving engine, so choosing one decides which of them you get by default. Reasoning models then change the arithmetic: most of what they generate is hidden thinking, which costs decode time, memory and money.

### 5.1 Which serving engine should you use?

**In short:** To self-host on GPUs, start with **vLLM**. Choose **SGLang** for heavy prefix reuse and structured output, **TensorRT-LLM** for peak NVIDIA performance, and **llama.cpp** or **Ollama** for one user on a laptop. Hugging Face's **TGI** is archived, so move off it.

![Flow of one request through a serving engine such as vLLM, SGLang or TensorRT-LLM. Client apps send HTTP requests to an API server (OpenAI-compatible, applies the chat template, tokenises). The scheduler builds each step's batch with continuous batching (§2.1), chunked prefill (§2.3), admission and priorities, working with the KV block manager, which hands out paged blocks (§2.2), keeps the prefix cache (§2.4) and can store the cache in FP8 or offload it (§4.2). The model runner runs the GPU kernels: FP8 or FP4 weights (§4.1), tensor or expert parallelism (§3.1), speculative decoding (§2.5) and LoRA adapters (§4.3), reading and writing KV blocks. New tokens go to detokenise and stream, which turns ids into text, separates reasoning and tool calls with parsers (§5.2) and streams the reply to the client. Above many replicas, a router such as NVIDIA Dynamo or llm-d sends each request to the replica that holds its prefix and can split prefill and decode onto different GPUs (§2.6).](diagrams/llm17c_s5_engine_anatomy.svg)

*Every engine has the same parts. The ideas from §2–§4 live in the scheduler, the KV block manager and the model runner.*

- **What an engine is:** a server that loads the weights and exposes an **OpenAI-compatible** HTTP API, so an app moves from a vendor API by changing its base URL. Inside, a scheduler, a KV block manager and a model runner do the work.
- **The main engines** differ in defaults, kernels and hardware, not in the core ideas (table below, from each project's GitHub releases, checked 3 December 2026).
- **Above the engines:** with many replicas, a router such as **NVIDIA Dynamo** (1.7.0) or **llm-d** (1.0.0) sends each request to the replica that already holds its prefix and can split prefill from decode (§2.6); vLLM, SGLang or TensorRT-LLM run underneath.
- **Why it matters:** the engine sets your defaults for batching, caching, quantisation formats and hardware, and so your cost per token. Switching later means re-testing outputs, not just speed.
- **Rule of thumb:** start with vLLM. Switch only when a benchmark on **your** traffic (prompt and answer lengths, concurrency, SLO) shows more goodput (§1.3), for example with `vllm bench serve` or GuideLLM.

| Engine | Latest release | Strengths | Choose it when |
|---|---|---|---|
| **vLLM** | 0.34.0 (16 Nov 2026) | PagedAttention, continuous batching, prefix caching, speculative decoding, multi-LoRA; the widest model and hardware support (NVIDIA, AMD, Intel, Google TPU) | the default for self-hosting |
| **SGLang** | 0.5.23 (2 Nov 2026) | **RadixAttention**, a prefix tree that reuses any shared prefix automatically; fast structured output; runs on TPU7x through SGLang-TorchTPU | agents, multi-turn chat, heavy prompt reuse, strict JSON |
| **TensorRT-LLM** | 1.3.0 (20 Nov 2026) | NVIDIA's own FP8 and FP4 kernels, now built on PyTorch, served with `trtllm-serve` | peak performance on NVIDIA GPUs, worth extra setup |
| **llama.cpp / Ollama** | llama.cpp builds daily (b12966, 3 Dec 2026); Ollama 0.40.19 (26 Nov 2026) | GGUF quantised files; CPUs, Apple silicon and laptop GPUs; one command | local development, on-device, one user |
| **TGI** | maintenance mode from 11 Dec 2025; archived 21 Mar 2026 | — | never for new work; Hugging Face points to vLLM and SGLang |

**Example —** the IT-help team tests self-hosting an open-weight model:

| Need | Pick |
|---|---|
| A developer tries prompts offline on a laptop | Ollama: `ollama run gpt-oss:20b` (21B MoE, 3.6B active, fits in 16 GB) |
| One OpenAI-compatible endpoint for the team | vLLM: `vllm serve openai/gpt-oss-120b` (117B MoE, 5.1B active, MXFP4 experts) on one 80 GB GPU, at port 8000 |
| An agent that resends the same system prompt and tool list at every step | SGLang, or vLLM with prefix caching on |
| Many replicas across nodes | Dynamo or llm-d in front of vLLM or SGLang |

Check the bill before the engine: at 2,000 questions a day, one H100 at an illustrative USD 3 an hour costs USD 72 a day, more than double the assistant's USD 34 API bill ([Ch 17b §1.2](#content/17b_llm_applications)). Self-hosting pays off at sustained volumes of billions of tokens a month (§7.2).

> **Gotchas**
> - Ollama is not a production server. In Red Hat's test (August 2025; one A100 40 GB, Llama 3.1 8B), vLLM peaked at 793 output tokens/s against Ollama's 41, with P99 latency of 80 ms against 673 ms.
> - Tuning guides age fast: vLLM 0.34 sizes the KV cache from the memory actually free after warm-up and now advises leaving `gpu_memory_utilization` unset; its default block size went from 16 to 64 tokens.
> - The same model can answer differently on another engine or version: kernels, chat templates and tool-call or reasoning parsers differ. Re-run your evals when you switch.
> - Pin the engine version, model revision and chat template together, and upgrade behind evals and a canary.
> - Don't choose by a vendor's headline benchmark: its prompt lengths and concurrency are not yours.

> **30-second answer:** "vLLM is my default for self-hosting: continuous batching, a paged KV cache, prefix caching and an OpenAI-compatible API on most hardware. SGLang wins with heavy prefix reuse and structured output, TensorRT-LLM for peak NVIDIA performance, Ollama on a laptop. TGI is archived. I decide by goodput on my own traffic."

<details>
<summary><strong>Go deeper</strong> — RadixAttention · what TGI users should do · local runtimes · above the engine</summary>

**RadixAttention.** SGLang keeps one prefix tree (a radix tree) of cached KV blocks across all requests. A new request walks the tree as far as its tokens match and reuses every block on the way, with no need to declare what is shared. That suits agent loops, which resend a growing history at every step, and few-shot prompts shared by many users. vLLM's automatic prefix caching reaches a similar result by hashing fixed-size blocks (§2.4).

**What TGI users should do.** Hugging Face put Text Generation Inference into maintenance mode on 11 December 2025 and archived its repository on 21 March 2026. vLLM and SGLang expose the same OpenAI-style endpoints, so clients barely change; the work is re-running evals and load tests on the new engine.

**Local runtimes.** Ollama wraps a GGUF runtime behind one command and serves an API on port 11434; llama.cpp is the lower-level C++ engine with the widest CPU and laptop support; MLX is Apple's framework for Apple silicon, and LM Studio is a desktop app over these runtimes. All are built for one user, not for concurrent traffic. On-device trends: [Ch 20 §5.2](#content/20_2026_landscape).

**Above the engine.** At fleet scale you add a router that knows which replica holds which prefix, autoscaling, and separate pools for prefill and decode. NVIDIA Dynamo, llm-d (Kubernetes-native) and Ray Serve fill this layer (§2.6 and §7.1). Serving on Google TPUs: [Ch 30](#content/30_google_ml_ecosystem).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic comparing inference server tiers as of November 2026: local development (Ollama, llama.cpp, MLX, LM Studio), production serving (vLLM as the default, SGLang for heavy prefix reuse, TensorRT-LLM for peak NVIDIA speed, TGI archived March 2026) and orchestration (NVIDIA Dynamo, llm-d, Ray Serve, Dynamo-Triton). Throughput ≈ concurrent requests × tokens/s per request, so 32 users × 25 tokens/s ≈ 800 tokens/s from one GPU. Red Hat's August 2025 benchmark on one A100 40 GB with Llama 3.1 8B: vLLM 793 vs Ollama 41 output tokens/s, and 80 ms vs 673 ms P99 latency. A need-to-tool table, and the trap: benchmarking Ollama as a production server.](diagrams/fw19_info_inference_servers_ai.png)

</details>

### 5.2 What changes when you serve reasoning models?

**In short:** A **reasoning model** decodes hundreds to thousands of hidden **thinking tokens** before its answer ([Ch 17 §5.6](#content/17_llm)). Each one costs a decode step, a batch slot and KV memory, so the **thinking budget** sets how long users wait, how many requests a GPU serves and what each answer costs.

![Two bar charts for four thinking budgets on one illustrative replica (time to first token 0.3 s, 25 ms per output token, 3,000 output tokens per second in total, 300 visible answer tokens). Off: 300 tokens decoded, first visible word after 0.3 s, 10 answers per second. Low: 200 thinking tokens, 500 decoded, 5.3 s, 6 answers per second. Medium: 2,000 thinking tokens, 2,300 decoded, 50.3 s, 1.3 answers per second. High: 8,000 thinking tokens, 8,300 decoded, 3.3 minutes, 0.36 answers per second. High effort decodes 27.7 times the tokens of no thinking, so it needs about 28 times the GPUs for the same traffic, before its bigger KV cache shrinks the batch.](diagrams/llm17c_s5_thinking_budget.svg)

*More thinking means a longer wait for the first visible word and fewer answers per GPU.*

- **Hidden tokens are real decode:** each thinking token takes as long as an answer token, and APIs bill it as output ([Ch 17b §2.3](#content/17b_llm_applications)).
- **The wait moves into decode:** at 25 ms a token, every 1,000 thinking tokens adds 25 s before the first visible word (§1.3). Set SLOs on **time to first visible token** and **time to answer**, per route.
- **Capacity falls with tokens per answer:** answers per second ≈ the output tokens/s a replica sustains within its per-token target ÷ tokens decoded per answer. Long requests also hold their KV cache longer, so fewer fit in a batch.
- **The thinking budget is the dial:** an effort level (low to high) or a hard cap such as vLLM's `thinking_token_budget`, which ends the thinking once reached. Route easy requests to low effort or a non-reasoning model.
- **Decode speed-ups pay more:** speculative decoding at low batch sizes (§2.5), FP8 or FP4 weights (§4.1) and separate decode GPUs (§2.6). Prefix caching helps less: every request's thinking is new.
- **Why it matters:** goodput and cost per answer scale with tokens decoded, not requests.
- **Rule of thumb:** measure thinking tokens per route (P50 and P99) first; pick the lowest effort whose eval accuracy meets the bar; cap the budget well below max output tokens.

**Example —** one replica of 2 H100s (an illustrative USD 6 an hour) sustains 3,000 output tokens/s; answers are 300 tokens, thinking counts as in [Ch 17b §2.3](#content/17b_llm_applications):

| Thinking per answer | Tokens decoded | First visible word | Answers/s per replica | GPU cost per 1,000 answers |
|---|---|---|---|---|
| off: 0 | 300 | 0.3 s | 10 | USD 0.17 |
| low: ≈ 200 | 500 | 5.3 s | 6 | USD 0.28 |
| medium: ≈ 2,000 | 2,300 | 50.3 s | 1.3 | USD 1.28 |
| high: ≈ 8,000 | 8,300 | 3.3 min | 0.36 | USD 4.61 |
| routed: 80% low, 20% medium | 860 on average | 5.3 s or 50.3 s | 3.5 | USD 0.48 |

Routing keeps medium effort for the hard 20% at 2.7× the capacity of medium everywhere.

> **Gotchas**
> - Thinking shares max output tokens: a small cap ends mid-thought, billed, with an empty answer and finish reason "length" ([Ch 17b §4.1](#content/17b_llm_applications)). Keep the thinking budget well below the cap.
> - A few runaway requests think 10× longer than the median and hold batch slots for minutes. Cap the budget and alert on P99 thinking tokens.
> - Proxies and load balancers with a 60-second idle timeout cut off long requests that send nothing. Stream progress, or run long jobs asynchronously: submit, then poll.
> - A self-hosted engine needs the model's reasoning parser (vLLM `--reasoning-parser`). With the wrong one, thinking leaks into the answer or the answer comes back empty.
> - Don't show raw thinking to users or log it unredacted: it can repeat private context, and it isn't a faithful record of how the answer was reached ([Ch 17 §9.6](#content/17_llm)).

> **30-second answer:** "Reasoning models generate thousands of hidden tokens, each a decode step, batch slot and KV memory. As the thinking budget grows, users wait longer, each GPU serves fewer answers and each answer costs more. I set SLOs on visible tokens, route easy requests to low effort and cap the budget."

<details>
<summary><strong>Go deeper</strong> — Little's law and the KV cache · the engine knobs · where the effort dial lives</summary>

**Little's law and the KV cache.** Requests in flight = arrival rate × time each request spends in the system. At 2 requests per second, a no-thinking answer (0.3 + 300 × 0.025 = 7.8 s) keeps about 16 requests in flight; at medium effort (0.3 + 2,300 × 0.025 = 57.8 s) about 116, 7.4× more. Each also holds more tokens: with a 7,000-token prompt on a Llama-3-70B-shaped model (320 KiB per token), the average request holds ≈ 7,150 tokens (2.2 GiB) without thinking and ≈ 8,150 tokens (2.5 GiB) at medium effort. In-flight cache: ≈ 34 GiB against ≈ 290 GiB, from part of one H100 to four H100s' worth of usable memory, for the same traffic.

**The engine knobs, as of vLLM 0.34.** `--reasoning-parser` splits each reply into a `reasoning` field (formerly `reasoning_content`) and the answer. A per-request `thinking_token_budget`, with the start and end markers set by `--reasoning-config`, caps the thinking. `--reasoning-effort-map` translates the effort names clients send into the levels a model's chat template understands. Open-weight reasoning models expose their own dial: gpt-oss, for example, takes low, medium or high.

**Where the effort dial lives.** Choosing effort per request is an application decision ([Ch 17b §2.3](#content/17b_llm_applications)); how test-time compute buys accuracy is [Ch 17 §10.1](#content/17_llm); each vendor's current dial is in [Ch 20 §2.1](#content/20_2026_landscape). Non-urgent reasoning work (nightly reports, eval runs) can run offline at large batch sizes, where long thinking costs GPU time but no one waits.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Your team still serves its model with TGI. What do you do?</strong></summary>

Plan a migration: TGI entered maintenance mode in December 2025 and its repository was archived in March 2026, so it gets no fixes or new models. Move to vLLM, or SGLang if you reuse long prefixes heavily. Both expose OpenAI-compatible endpoints, so clients barely change, but re-run your evals and load tests, because kernels, chat templates and parsers differ.

</details>

<details>
<summary><strong>Q2 · A laptop test with Ollama gives 41 tokens/s. Is that what production will see?</strong></summary>

No. Ollama is built for one user and by default runs only a few requests in parallel (four in Red Hat's 2025 test), while production engines batch many requests continuously: in Red Hat's test vLLM peaked at 793 output tokens/s on the same GPU and model. Benchmark the production engine at your target concurrency and prompt lengths, and judge it by goodput against your SLO.

</details>

<details>
<summary><strong>Q3 · You switch a self-hosted assistant to a reasoning model at medium effort, about 2,000 thinking tokens per answer. What happens to latency, capacity and cost?</strong></summary>

At 25 ms a token, the first visible word arrives about 50 s later instead of 0.3 s. Tokens decoded per answer go from 300 to 2,300, so each replica serves about 7.7× fewer answers and each answer costs about 7.7× more GPU time, before the larger KV cache shrinks the batch. Route easy questions to low effort, cap the budget, stream progress and set SLOs on visible tokens.

</details>

<details>
<summary><strong>Q4 · Some reasoning requests come back with an empty answer. What are the likely causes?</strong></summary>

The output cap was used up by thinking (finish reason "length"), a runaway request hit its limit, or the engine's reasoning parser doesn't match the model, so the answer was filed as reasoning. Raise max output tokens well above the thinking budget, cap thinking explicitly, set the right `--reasoning-parser`, and alert on "length" finishes.

</details>

---

# Part C — Measuring and Putting It Together

Read a model score for what it really says, then combine every serving idea into one system you can size, cost and debug.

## 6 · Measuring Models

Benchmark scores, perplexity and BLEU measure a *model* on someone else's test, not your app. Evaluating your own app — golden sets, LLM judges, RAG metrics and A/B tests — is [Ch 17b §10](#content/17b_llm_applications).

### 6.1 Why are public benchmark scores inflated?

**In short:** Two forces push them up. **Contamination**: test questions and their answers leak into training data, so a model can recall instead of reason. **Goodhart's law**: once a score becomes the target, labs tune for it until it stops measuring the skill.

![Infographic on benchmark contamination and Goodhart's law: a six-step cycle from benchmark published, copied across the web, scraped into pre-training, model memorises answers, score inflates, to benchmark retired. A 2026 case study, as of November 2026: OpenAI retired SWE-bench Verified in February 2026 (59% of 138 audited hard tasks flawed) and on 8 July 2026 retracted its SWE-bench Pro recommendation (about 30% of tasks broken). Defences: private held-out evals, live benchmarks, treat small gaps as noise.](diagrams/llm17c_info_contamination_goodhart_ai.png)

*Published, copied, scraped, memorised, inflated, retired: sooner or later, every public test runs this cycle.*

- **Contamination:** benchmark items are copied into papers, GitHub and forums, scraped into pre-training, and partly memorised. The score rises; the skill doesn't.
- **Goodhart's law:** "when a measure becomes a target, it ceases to be a good measure." Labs choose the prompts, harness and training data that lift the headline number.
- **Saturation:** when every top model scores above 90% (MMLU, GSM8K, HumanEval, GPQA Diamond), the test no longer separates them.
- **Broken tests:** a flawed test rejects right answers or passes wrong ones, so near the top a score measures the test's noise.
- **Defences:** at training time, labs remove test text by n-gram matching (**decontamination**, [Ch 17 §8.1](#content/17_llm)). At evaluation time you can only detect leaks and move on: **private held-out sets**, and **rolling ("live") sets** of questions written after the model's training cutoff.
- **Contamination smells:** a big gap between a public score and your own eval; a model reciting a test item word for word; a jump on an old test with no gain on a fresh one.
- **Why it matters:** model choices and launch claims rest on these numbers, and an inflated one buys you the wrong model.
- **Rule of thumb:** trust your private eval first, fresh or held-out public sets second, old public sets last.

**Example —** coding benchmarks in 2026, from OpenAI's own audits:

| Date | What happened |
|---|---|
| 23 Feb 2026 | OpenAI stopped reporting **SWE-bench Verified**. It audited 138 tasks that models often failed (27.6% of the 500): at least 59.4% had tests that reject correct fixes. Every frontier model it tested could reproduce some original fixes or problem details word for word |
| Same day | It recommended **SWE-bench Pro** (731 public tasks) instead |
| 8 Jul 2026 | Frontier pass rates on Pro had risen from 23.3% to 80.3% in eight months. OpenAI audited it, estimated that about 30% of its tasks are broken, and retracted the recommendation |

> **Gotchas**
> - "Decontaminated" usually means exact n-gram checks; paraphrased or translated test items slip through.
> - Sending a private test set to an API that may log or train on it can leak it: check the data-use terms.
> - Your own golden set can be overfitted too, if you tune prompts on it for months. Keep a hold-out ([Ch 17b §10.2](#content/17b_llm_applications)).
> - A 1–2 point lead on a leaderboard is usually noise (§6.4).

> **30-second answer:** "Public scores inflate for two reasons: contamination, where test items leak into training data, and Goodhart's law, where the score becomes the target. OpenAI dropped SWE-bench Verified in February 2026 and retracted SWE-bench Pro in July. So I trust my private eval first and treat small leaderboard gaps as noise."

<details>
<summary><strong>Go deeper</strong> — paraphrase leaks · fresh copies of old tests · how benchmarks fight back</summary>

**Paraphrase leaks.** N-gram decontamination looks for long exact overlaps, so a rewritten question passes. Yang et al. (2023) trained a 13B model on *rephrased* test questions: it passed n-gram checks and scored close to GPT-4 on MMLU, GSM8K and HumanEval. Detection methods that look at the model instead of the text (does it give a test item suspiciously high probability?) catch some of these, not all.

**Fresh copies of old tests.** Scale AI wrote GSM1k (2024), 1,250 new grade-school maths problems in the style of GSM8K. Some model families scored up to 13 points lower on the fresh set than on the original: the gap is the part of the old score that was memorised.

**How benchmarks fight back.**

| Defence | How it works | Example |
|---|---|---|
| Private held-out set | Part of the test is never published; a big gap between public and private scores signals overfitting | Humanity's Last Exam keeps a private set |
| Rolling or live set | New questions keep replacing old ones, or only questions published after a model's cutoff count | HLE-Rolling (September 2026) swaps in harder questions; LiveCodeBench uses recent contest problems |
| Canary string | A unique marker on every test file asks crawlers to keep it out of training data | Terminal-Bench prints a canary GUID on its site |
| Audits and versions | Bad tasks are fixed or removed, and the version number changes | Terminal-Bench 4.1 (November 2026) re-graded 4.0 with hardened verifiers |
| Retirement | When a test saturates or breaks, labs stop reporting it | SWE-bench Verified, February 2026 |

None of these is permanent: every public test leaks or saturates eventually, so audit the tasks behind any score you rely on. Current scores on the live benchmarks: [Ch 20 §6.3](#content/20_2026_landscape).

</details>

### 6.2 What do perplexity and cross-entropy tell you?

**In short:** **Cross-entropy loss** is the model's average surprise at the true next tokens of a text. **Perplexity** turns it into a count: how many equally likely tokens the model is, in effect, choosing between. Lower is better at *predicting text*, which is not the same as being right.

![Infographic of the classical LLM metrics. Perplexity = e^loss in nats (2^loss only for bits): loss 1.0, 3.0, 4.5 give 2.7, 20.1, 90.0 in nats vs 2.0, 8.0, 22.6 in bits; a 4-bit model's perplexity rises only 3.3% while all 20 answer tokens go wrong. BLEU = BP x (p1 x p2 x p3 x p4)^(1/4): against "The cat is on the mat", "The cat is sitting on the mat" matches 6/7, 4/6, 2/5, 0/4 n-grams (BLEU-3 0.61), while the reversed "The mat is on the cat" still scores BLEU-3 0.58 and ROUGE-1 recall 1.00. A pick-by-question table maps perplexity, BLEU, ROUGE and human evaluation to their uses.](diagrams/llm17c_info_classical_metrics_ai.png)

*Top: perplexity in nats and bits, and how a small rise hides broken answers. Bottom: BLEU and ROUGE on a reversed sentence (§6.3).*

- **The one formula:** perplexity = $e^{\text{loss}}$, with the loss in **nats** (natural log, what PyTorch reports). Only a loss measured in **bits** uses $2^{\text{loss}}$. The derivation and a worked example are in [Ch 17 §5.2](#content/17_llm).
- **Good for:** comparing checkpoints of one training run; checking whether a base model "knows" your domain's text; a smoke test after quantisation or a serving change, where a jump means a broken kernel or tokenizer.
- **Same text, same tokenizer:** perplexity is per token, so models with different tokenizers can't be compared on it. Use **bits-per-byte** instead.
- **It needs probabilities:** most closed APIs don't return the probability of text *you* supply, so perplexity is a tool for open models and your own runs.
- **It averages every token:** the few that carry the answer — a digit, a name, a "not" — drown among thousands of easy ones.
- **Why it matters:** it is cheap and needs no labels, but it is blind to correctness, so a release judged on perplexity alone can ship broken answers.
- **Rule of thumb:** perplexity catches *broken*; task evals decide *better* (§4.1).

**Example —** what a loss means, and a change that hides behind it:

| Loss | Perplexity if in nats | If in bits |
|---|---|---|
| 1.0 | 2.7 | 2.0 |
| 2.3 | 10.0 | 4.9 |
| 3.0 | 20.1 | 8.0 |

A 4-bit model is scored on 1,000 tokens: 980 ordinary ones (true-token probability 0.60 → 0.59) and 20 answer tokens (0.90 → 0.40, while a wrong token rises to 0.50). Perplexity moves from 1.653 to 1.708, up only 3.3%, yet the model now ranks a wrong token first on all 20 answer tokens.

> **Gotchas**
> - Ask the unit before converting: a loss of 3.0 is a perplexity of 20 in nats but 8 in bits.
> - Perplexity falls with longer context and changes with the text, so compare only on the same text at the same length.
> - A chat model often has *higher* perplexity on raw web text than its base model; post-training trades text prediction for helpfulness, which is not a regression.
> - "Perplexity barely moved" is not evidence that a quantised model is fine.

> **30-second answer:** "Cross-entropy is the average negative log-probability of the true next token; perplexity is e to that loss, the effective number of choices. I use it to compare checkpoints on the same text and tokenizer and to catch broken changes — never as proof a model got better, because a 3% rise can hide every answer token going wrong."

<details>
<summary><strong>Go deeper</strong> — the maths · one token · published numbers</summary>

**The maths.** For N tokens of text,

$$\text{loss} = -\frac{1}{N}\sum_{i=1}^{N} \ln P(\text{true token}_i) \qquad \text{perplexity} = e^{\text{loss}}$$

Training minimises exactly this loss, which is why it is the number in every training log.

**One token.** For "The cat sat on the ___", if a good model gives "mat" probability 0.4, that token's perplexity is 1 ÷ 0.4 = 2.5; a bad model at 0.001 gives 1,000. Perplexity 1 would mean every token predicted with certainty.

**Bits-per-byte.** Total loss in bits divided by the bytes of text. It doesn't depend on how the text was cut into tokens, so it compares models with different tokenizers.

**Published numbers.** Zero-shot on Penn Treebank, per word, with the same GPT-2 tokenizer: GPT-2 1.5B ≈ 35.8, GPT-3 175B ≈ 20.5. Lower is better, but neither number says which model answers questions correctly.

</details>

### 6.3 What are BLEU, ROUGE and human evaluation good for?

**In short:** **BLEU** and **ROUGE** count the words an output shares with a reference answer: BLEU as precision, built for translation; ROUGE as recall, built for summaries. They are cheap and repeatable but blind to meaning, so for open-ended answers you need people, or an LLM judge checked against people.

- **BLEU:** the share of the output's 1- to 4-word sequences (**n-grams**) that appear in the reference, each match counted at most as often as it occurs there. It takes the geometric mean of the four and multiplies by a **brevity penalty** for outputs shorter than the reference. It runs from 0 to 1 and is meant for a whole test corpus.
- **ROUGE:** how much of the reference the output covers: ROUGE-1 single words, ROUGE-2 word pairs, ROUGE-L the longest common word sequence.
- **Blind spots:** a correct paraphrase scores low; a reversed meaning scores high; settings such as tokenisation, case and stemming move the number.
- **Where they still earn their place:** translation and summarisation against fixed references; cheap regression alarms; comparing two systems on the same set with identical settings.
- **Human evaluation** is the gold standard: raters judge helpfulness, accuracy, fluency, safety and instruction following. Choosing between two answers is more consistent than scoring 1–10.
- **Rater agreement:** measure how often two raters agree, with **Cohen's κ** correcting for chance. Their agreement is the ceiling for any judge you calibrate against them ([Ch 17b §10.3](#content/17b_llm_applications)).
- **Why it matters:** the metric you pick is what your team will optimise.
- **Rule of thumb:** use word overlap only when a reference exists and the exact wording matters; otherwise use people and a calibrated judge.

**Example —** three outputs scored against the reference "The cat is on the mat":

| Output | BLEU-3 | ROUGE-1 recall | Meaning |
|---|---|---|---|
| "The cat is sitting on the mat" | 0.61 | 1.00 | same ✓ |
| "The mat is on the cat" | 0.58 | 1.00 | reversed ✗ |
| "A cat sits on the rug" | 0 (no shared 3-gram) | 0.50 | same ✓ |

The reversed sentence beats a correct paraphrase on both metrics: word overlap can't see who sat on whom.

> **Gotchas**
> - Report the settings: a stemmer alone can lift ROUGE-1 from 0.56 to 0.67 on the same summary.
> - Sentence-level BLEU-4 is often 0 because no 4-gram matches; use corpus-level BLEU or smoothing.
> - One reference undercounts the valid answers; more references help but cost money.
> - Embedding-similarity scores catch paraphrases but still miss negation and swapped roles.
> - Raters drift and disagree: give them a rubric with examples, and re-check agreement over time.

> **30-second answer:** "BLEU is n-gram precision against a reference, built for translation; ROUGE is recall, built for summaries. Both are cheap and repeatable but blind to meaning: 'The mat is on the cat' scores almost like a faithful paraphrase. For open-ended output I use human ratings with measured agreement, and a judge calibrated against them."

<details>
<summary><strong>Go deeper</strong> — BLEU by hand · ROUGE by hand · what to say about human evaluation</summary>

**BLEU by hand.** $\text{BLEU} = \text{BP} \times \left(p_1 p_2 p_3 p_4\right)^{1/4}$, where $p_n$ is the clipped n-gram precision and BP = 1 if the output is longer than the reference, otherwise $e^{1 - r/c}$ for reference length r and output length c. For "The cat is sitting on the mat": 6/7 single words, 4/6 pairs and 2/5 triples match, and none of the four 4-grams. BLEU-3 = (6/7 × 4/6 × 2/5)^(1/3) ≈ 0.61; BLEU-4 = 0 because one precision is 0. The reversed sentence matches 6/6, 4/5 and 1/4: (1 × 0.8 × 0.25)^(1/3) ≈ 0.58.

**ROUGE by hand.** Reference "The president met with foreign leaders to discuss trade." (9 words); output "The president discussed trade with world leaders." It contains the, president, with, leaders and trade: ROUGE-1 recall = 5/9 ≈ 0.56. With a stemmer, "discussed" matches "discuss": 6/9 ≈ 0.67, with no change in quality.

**Human evaluation in practice.**

| Choice | Use |
|---|---|
| Pairwise ("A or B?") | comparing two versions; raters agree more often |
| Rubric of pass/fail questions | tracking quality over time; feeds a judge |
| 1–5 or 1–10 scale | only with anchored examples for each point |
| Expert raters | medical, legal or code answers, where crowd raters can't tell right from plausible |

If two raters agree only 70% of the time, no judge calibrated on their labels can be trusted beyond that.

</details>

### 6.4 How do you read a benchmark or Arena score?

**In short:** A score means something only with its context: which test and version, which harness and effort, how many questions and how wide the error bar, and whether the test is saturated or leaked. **Arena** ranks models by human votes on an Elo-like scale, where a 20-point lead is only a 53% win rate.

![The top five models on the Arena text leaderboard, default style-controlled view, published 22 November 2026, with ratings and 95% intervals: Gemini 4 Carbon 1527 (1517–1536), Gemini 4 Argon 1520 (1515–1525), Gemini 4 Neon 1512 (1504–1521), Muse Wonder 1512 (1506–1518), Claude Opus 5.5 1507 (1501–1513); hollow rings mark raw ratings without style control (1539, 1528, 1523, 1504, 1514). Notes: a 20-point lead is a 53% win rate; Carbon and Argon, 7 points apart with overlapping intervals, are statistically tied.](diagrams/llm17c_s6_arena_intervals.svg)

*Read the bars, not the ranks: the top two overlap, and switching style control off moves Muse Wonder from 4th to 7th.*

- **Which test, which version:** Terminal-Bench 2.0 and 4.1, or SWE-bench Verified and Pro, are different tests; their scores don't compare.
- **Which harness, effort and tools:** the agent scaffold, reasoning effort, tool access and number of tries (first try, **pass@1**, or best of several) can move a score by tens of points ([Ch 17 §10.2](#content/17_llm)).
- **How sure:** a score on N questions has an error bar of about ± 2 × √(p(1 − p) ÷ N). At 70% on 500 questions, that is ± 4 points; overlapping intervals mean a tie.
- **Saturated or leaked?** Above about 90%, or with a known leak, a test no longer separates the frontier (§6.1).
- **Arena:** people ask a question and vote between two anonymous answers. A **Bradley–Terry** model fits all votes and reports ratings on the chess-Elo scale, with intervals. The default view applies **style control**, which discounts length and formatting.
- **The win-rate formula:** $P(\text{A beats B}) = 1 / (1 + 10^{(R_B - R_A)/400})$.
- **Why it matters:** a vendor's "number one" is often a statistical tie on a test unlike your task.
- **Rule of thumb:** public scores build the shortlist; re-run the shortlist on your own eval set to decide.

**Example —** five live tests, as of December 2026 (current scores: [Ch 20 §6.3](#content/20_2026_landscape)):

| Benchmark | What it tests | Status, December 2026 |
|---|---|---|
| Arena (arena.ai) | which answer people prefer, in chat and other arenas | live by design: new votes daily. Gemini 4 Carbon leads at 1527, 20 points ahead of Claude Opus 5.5 (22 Nov 2026) |
| Humanity's Last Exam | 2,500 expert-written questions across many fields | not saturated; a private held-out set checks for overfitting. November top scores ranged from about 55% to 74% across leaderboards, by question set and tool use |
| Terminal-Bench 4.1 | agent work in a real terminal | 4.1 (November 2026) re-graded 4.0's tasks with hardened verifiers; the agent harness matters as much as the model |
| ARC-AGI-3 | interactive puzzles with no instructions (launched March 2026) | best AI 0.51% at launch, 81.2% on ARC Prize's standard harness by 9 Nov 2026; GPT-6.2 Astra scores 70.3% there and 100% through its provider's adapter |
| OSWorld 2.0 | long, real computer-use tasks on desktop and web apps (June 2026) | the harder successor to OSWorld-Verified, whose best agents passed its 72% human baseline in 2026 |

> **Gotchas**
> - "Number one on Arena" is a tie when the intervals overlap.
> - A lab's self-reported score (its own harness, best effort, many tries) can't be compared with a leaderboard run.
> - Arena voters reward length and formatting; that is why the default view controls style, and ranks shift without it.
> - Labs can test many private variants on Arena and publish only the best, which inflates the winner ("The Leaderboard Illusion", 2025).
> - Scores age in months: quote every one with its model, harness and date.

> **30-second answer:** "I read a score with its context: test version, harness, effort and tools, error bar, and whether the test is saturated or leaked. Arena is a vote-based Elo scale — Carbon's 20-point lead over Opus 5.5 is a 53% win rate, and overlapping intervals mean a tie. Public scores build the shortlist; my own evals decide."

<details>
<summary><strong>Go deeper</strong> — Arena step by step · the numbers in the figure · names you will still hear</summary>

**Arena step by step.** Started in 2023 as Chatbot Arena by LMSYS at UC Berkeley, later LMArena, and since January 2026 simply Arena (arena.ai):

1. A user asks a question; two anonymous models answer side by side.
2. The user votes for the better answer, or a tie.
3. A Bradley–Terry model fits all votes at once and reports each model's rating with a 95% interval.
4. The default view adds style control; the raw ranking is still published.

**The numbers in the figure** (text leaderboard, published 22 November 2026 and still the latest on 3 December):

| Rank | Model | Rating, style control (95% interval) | Raw rating |
|---|---|---|---|
| 1 | Gemini 4 Carbon | 1527 (1517–1536) | 1539 |
| 2 | Gemini 4 Argon | 1520 (1515–1525) | 1528 |
| 3 | Gemini 4 Neon | 1512 (1504–1521) | 1523 |
| 4 | Muse Wonder (Meta) | 1512 (1506–1518) | 1504 |
| 5 | Claude Opus 5.5 | 1507 (1501–1513) | 1514 |

Carbon vs Opus 5.5: 1527 − 1507 = 20, so P = 1 ÷ (1 + 10^(−20/400)) ≈ 0.53. Carbon vs Argon: 7 points, P ≈ 0.51. Arena measures chat preference: a model can top it and trail on agentic coding, or the reverse.

**The harness effect, measured.** On ARC-AGI-3, GPT-6.2 Astra scored 70.3% with ARC Prize's standard harness and 100% through its provider's adapter, which keeps the model's hidden reasoning between moves (17 November 2026). Same model, a 30-point swing.

**Names you will still hear.** These are saturated or retired; citing one as a quality signal is a yellow flag.

| Benchmark | What it tested | Status |
|---|---|---|
| MMLU | multiple choice across 57 subjects | saturated; MMLU-Pro (10 options) is close behind |
| HellaSwag, WinoGrande, ARC | common-sense and grade-school science | saturated |
| GSM8K, MATH | grade-school and competition maths | saturated |
| HumanEval, MBPP | short Python functions checked by unit tests (pass@1) | saturated |
| GPQA Diamond | 198 graduate-level "Google-proof" science questions | saturated |
| SWE-bench Verified, SWE-bench Pro | fixing real GitHub issues | retired (§6.1) |

</details>

### Check yourself

<details>
<summary><strong>Q1 · A model scores 95% on an old maths benchmark but 82% on a fresh set of similar problems you wrote. What is going on, and which number do you use?</strong></summary>

The 13-point gap is a contamination smell: the old test's items, or close copies, were probably in its training data, so part of the 95% is recall. Use the fresh set, and your own task evals above both. Fresh copies of old tests, such as GSM1k against GSM8K, have shown gaps of this size.

</details>

<details>
<summary><strong>Q2 · A training log shows a loss of 2.3. What is the perplexity, and what must you ask first?</strong></summary>

The unit. In nats, PyTorch's default, e^2.3 ≈ 10: as unsure as choosing among ten tokens. In bits, 2^2.3 ≈ 4.9. And it compares only with runs on the same text and tokenizer.

</details>

<details>
<summary><strong>Q3 · Someone proposes ROUGE-1 as the quality metric for the IT-help assistant's answers. What do you say?</strong></summary>

ROUGE-1 rewards shared words, not correct steps: a right answer worded differently scores low, and a wrong one that reuses the article's words scores high. Use the golden set with code checks and a calibrated judge instead ([Ch 17b §10.2–10.3](#content/17b_llm_applications)); keep ROUGE, if at all, as a cheap regression alarm.

</details>

<details>
<summary><strong>Q4 · A press release says model X "beats" model Y: 1514 against 1507 on Arena, intervals ± 6. Is it better?</strong></summary>

A 7-point gap is a 51% win rate, and the intervals (1508–1520 and 1501–1513) overlap, so they are statistically tied on chat preference. Check which view (style control or raw) and date the numbers come from, then test both on your own task.

</details>

## 7 · Putting It Together

Every idea from §1–§6 meets in one running system. Here it is as a stack of components, a GPU and cost estimate, a list of failures, and a way to choose the configuration.

### 7.1 What does a production serving stack look like?

**In short:** Five layers: a **gateway** (who may call, how much), a **cache-aware router** (which replica), the **serving engine** on GPUs (scheduler, KV-cache manager, model runner), an **orchestrator** (how many replicas) and **metrics** (is it meeting the SLO, at what cost). Each layer holds an idea from §1–§5.

![A production LLM serving stack drawn top to bottom: apps and users → gateway (auth, rate and token limits, per-tenant quotas, caps on prompt and output size) → cache-aware router (to the replica that already holds the prompt's prefix or LoRA adapter; balances load) → a serving engine per replica such as vLLM, SGLang or TensorRT-LLM, with an API server (OpenAI-compatible, queues requests, streams tokens back), a scheduler (continuous batching, chunked prefill, admission control), a KV-cache manager (paged blocks, prefix cache, FP8 cache, CPU offload) and a model runner on the GPUs (FP8/FP4 kernels, tensor or expert parallelism, speculative decoding, LoRA adapters); GPU memory holds the weights plus every running request's KV cache. Below: an orchestrator (autoscale on queue depth and KV use, warm spares because a cold start takes minutes, prefill/decode pools at scale) and metrics and traces (TTFT, P99 inter-token latency, goodput, KV use, cache hit rate, cost per tenant) that tune limits and scaling while evals gate changes.](diagrams/llm17c_s7_serving_stack.svg)

*The engine is the middle of the stack; the layers around it decide who gets served, where, and how fast you notice trouble.*

- **Gateway:** authentication, per-tenant rate and token limits, caps on prompt and output length, and priority classes (live chat before batch jobs). This is **tenant fairness**: one customer's 100K-token prompts can't starve everyone else.
- **Router:** sends each request to the replica that already holds its prompt prefix (§2.4) or its LoRA adapter (§4.3), and balances load.
- **Serving engine** (§5.1): the scheduler picks who runs at every step (§2.1, §2.3); the KV-cache manager owns GPU memory (§2.2, §4.2); the model runner executes the kernels (§3.1, §4.1).
- **Orchestrator:** adds and removes replicas on queue depth and KV-cache use, keeps warm spares, and runs separate prefill and decode pools at large scale (§2.6).
- **Metrics:** TTFT, P99 inter-token latency, goodput, queue length, KV-cache use, prefix-cache hit rate, and tokens and cost per tenant; quality comes from the eval loop ([Ch 17b §10](#content/17b_llm_applications)).
- **Why it matters:** many outages start outside the engine — a missing quota, a cold start, a router that ignores the cache.
- **Rule of thumb:** begin with a managed API or a standard engine behind a gateway; build custom layers only when your metrics show the need.

**Example —** the IT-help assistant: 2,000 questions a day × (7,000 input + 300 output tokens) = 14.6M tokens a day, about 440M a month. That is a fifth of the ≈ 2 billion a month where self-hosting starts to pay (§7.2), so its stack is a gateway in front of a managed API:

| Layer | Who runs it for IT-help | What you still own |
|---|---|---|
| Gateway | you | per-employee limits, a daily spend cap, max output tokens |
| Router, engine, GPUs, orchestrator | the API provider | a stable prompt prefix, so the provider's cache hits ([Ch 17b §3.2](#content/17b_llm_applications)) |
| Metrics | you | latency, tokens and cost per question, the golden set on every change |

> **Gotchas**
> - Autoscaling on "GPU utilisation": a decode-bound GPU reports near 100% while its maths units idle. Scale on queue depth, KV-cache use and SLO misses.
> - Cold starts: a new 70B replica must load 140 GB of weights; at 1–2 GB/s that is 70–140 s before warm-up. Scale ahead of the peak and keep a warm spare.
> - A round-robin load balancer spreads one tenant's shared prefix over every replica and wrecks the cache hit rate.
> - No cap on output length: one runaway request holds its KV blocks for minutes.
> - Structured-output (grammar) decoding adds work at every step; load-test with your real schemas switched on.

> **30-second answer:** "A gateway enforces auth, quotas and size caps; a cache-aware router sends each request to the replica holding its prefix; the engine's scheduler, KV-cache manager and model runner do continuous batching, paging and fast kernels; an orchestrator scales on queue depth and KV use; and metrics track TTFT, P99 inter-token latency, goodput and cost per tenant."

<details>
<summary><strong>Go deeper</strong> — the slowest GPU sets the pace · fairness · the layer-to-metric map</summary>

**The slowest GPU sets the pace.** With tensor or expert parallelism, every step ends with all GPUs exchanging results, so the step takes as long as the slowest GPU. One hot expert (§3.1) or one thermally throttled card slows every request on that replica. It is the same rule as any fan-out system: the P99 is set by the slowest shard plus the merge, so watch per-GPU timings, not just the average.

**Fairness inside the engine.** Continuous batching admits whoever is next in the queue, so a burst from one tenant fills every slot. Engines and gateways add priority classes, per-tenant concurrency limits and a cap on prefill tokens per step. Give each tenant its own prefix-cache namespace, because a cache hit is measurably faster than a miss and that timing can reveal another tenant's prompt (§2.4).

**Which metric watches which layer.**

| Layer | Idea it holds | Watch |
|---|---|---|
| Gateway | quotas, size caps, priorities | rejected requests (429), tokens per tenant |
| Router | cache- and adapter-aware routing | prefix-cache hit rate per replica |
| Scheduler | continuous batching, chunked prefill | queue length, P99 TTFT, P99 inter-token latency |
| KV-cache manager | paging, prefix cache, offload | KV-cache use, preempted requests |
| Model runner | quantisation, TP/EP, speculative decoding | TPOT, acceptance rate α |
| Orchestrator | autoscaling, prefill/decode pools | goodput, time to add a replica |

</details>

### 7.2 How many GPUs, and what does it cost?

**In short:** Five steps, out loud: tokens per day → API cost → GPUs at peak → self-hosting cost → break-even. A chat feature with 1M requests a day costs ≈ USD 182,500 a month on a frontier API; self-hosting a 70B open model starts to win above ≈ 2 billion tokens a month.

![Infographic of the capacity and cost worked example, prices as of November 2026: 1M requests a day with 500 input and 200 output tokens is 500M input plus 200M output tokens a day. At 4 / 20 USD per 1M tokens the API costs 6,000 USD a day, about 182,500 a month (mid tier 91,250). Self-hosting a 70B model needs about 3.4 PFLOP/s at peak: INT4 weight-only needs 9 H100s (2 nodes, 35,040 a month) while FP8 needs 6 (1 node, 17,520 a month). One node beats the API above about 2.0B tokens a month at frontier prices or 4.1B at mid-tier prices; this workload is 21.3B.](diagrams/llm17c_info_capacity_and_cost_ai.png)

*The H100 half of the worked example. The B200 line below uses the same method.*

- **Two formulas:** API cost per day = requests × (input tokens × input price + output tokens × output price). GPUs ≈ peak tokens/s × 2 × parameters ÷ (GPU FLOP/s × **MFU**), where MFU (model FLOPs utilisation) is the share of peak you really get; plan on 40%.
- **Step 1 · tokens:** 500M input and 200M output tokens a day.
- **Step 2 · API:** at a frontier tier's USD 4 input and USD 20 output per million: 500 × 4 + 200 × 20 = USD 6,000 a day ≈ USD 182,500 a month. A mid tier at USD 2 and USD 10 halves it ([Ch 17b §12.1](#content/17b_llm_applications)).
- **Step 3 · GPUs:** 700M ÷ 86,400 s ≈ 8,100 tokens/s on average; at 3× for the peak, 24,300 tokens/s × 140 GFLOPs ≈ 3.4 PFLOP/s.
- **Step 4 · break-even:** monthly GPU cost ÷ the blended API price. Then add staff, redundancy, capacity idle off-peak, and the quality gap of a 70B open model.
- **Step 5 · cheapest wins first:** output is two-thirds of this bill, so routing and shorter answers beat caching (only 18% here).
- **Rule of thumb:** start on the API, track cost per session, and self-host when steady volume reaches several billion tokens a month.

**Example —** Step 3's GPUs, at an illustrative USD 3 per H100-hour and USD 6 per B200-hour, 730 hours a month:

| Option for a 70B model | Usable FLOP/s per GPU at 40% MFU | GPUs at peak | Monthly cost | Beats the API above |
|---|---|---|---|---|
| H100, INT4 weight-only: multiplies still run in BF16 (989 TFLOPS) | 396 TFLOPS | 8.6 → 9, so 2 nodes | 16 × 3 × 730 = USD 35,040 | 4.1 billion tokens a month |
| H100, FP8 W8A8 (1,979 TFLOPS) | 792 TFLOPS | 4.3 → 6 (2 GPUs per copy), 1 node | 8 × 3 × 730 = USD 17,520 | 2.0 billion |
| B200, FP8 (4,500 TFLOPS dense, 180 GB) | 1,800 TFLOPS | 1.9 → 2 (1 GPU per copy) | 2 × 6 × 730 = USD 8,760 | 1.0 billion |

Break-even = monthly cost ÷ the blended API price, USD 6,000 ÷ 700M tokens ≈ USD 8.57 per million. This workload is 21.3 billion tokens a month.

> **Gotchas**
> - Spec sheets often headline **sparse** FLOPs, twice the dense number you can use: the DGX B200's "72 PFLOPS FP8" is 36 dense, 4.5 per GPU.
> - Size for the peak, not the average: daily traffic swings 2–3×.
> - "It fits" must include the KV cache, not just the weights (§1.2).
> - Prices move: in late November 2026, on-demand medians were about USD 4 per H100-hour and USD 7–8 per B200-hour. At USD 4, the H100 node costs USD 23,360 and breaks even at 2.7 billion tokens.
> - Some clouds rent B200s only as 8-GPU nodes: 8 × 6 × 730 = USD 35,040, which changes the answer.

> **30-second answer:** "Tokens a day times prices gives the API bill: 1M requests at 500 in and 200 out is USD 6,000 a day at frontier prices. Peak tokens per second times two FLOPs per parameter, over usable FLOP/s, gives GPUs: one 8 × H100 node in FP8, or two B200s. Break-even is about 2 billion tokens a month — before staff, redundancy and the quality gap."

<details>
<summary><strong>Go deeper</strong> — the memory check · INT4 vs FP8 · FP4 on Blackwell · cheaper API levers in numbers</summary>

**The memory check.** FLOPs are one limit; bandwidth is the other. On H100 FP8, each copy spans 2 GPUs holding 35 GB each: 35 GB ÷ 3.35 TB/s ≈ 10 ms per decode step for the weights, plus the KV-cache reads, about 20 ms in all, inside a 30 ms per-token target. On one B200 (8 TB/s), 70 GB of FP8 weights take ≈ 9 ms per step, and 180 GB leaves about 90 GB for KV cache at 90% use.

**INT4 vs FP8.** This workload is input-heavy, so prefill dominates the FLOPs. INT4 weight-only quantisation shrinks the bytes but still multiplies in BF16, so it doesn't speed prefill; FP8 W8A8 doubles the usable FLOP/s and halves the hardware. That is §4.1's lesson in money.

**FP4 on Blackwell.** A B200 runs FP4 (NVFP4) at about 9,000 dense TFLOPS, so on paper one GPU covers the peak. Run your task evals before trusting 4-bit activations, and keep a second GPU for redundancy anyway. Other accelerators, including Google's TPUs: §3.2.

**Cheaper API levers in numbers** (frontier price, USD 6,000 a day):

| Lever | New daily cost | Saving |
|---|---|---|
| Prompt caching: 60% of input read at 10% of the price | 2,000 × (0.4 + 0.6 × 0.1) + 4,000 = USD 4,920 | 18% |
| Route 70% of requests to the mid tier | 0.3 × 6,000 + 0.7 × 3,000 = USD 3,900 | 35% |
| A semantic cache answers 30% outright | 0.7 × 6,000 = USD 4,200 | 30%, with the risk of wrong cached answers (§2.4) |
| Batch API (half price) for offline jobs | half of that traffic's cost | only for work that can wait up to 24 hours |

Other levers: shorter prompts and a tighter retrieval top-k, a cap on output tokens, parallel tool calls, streaming (it cuts the *felt* wait, not the bill), and for high-volume narrow tasks a distilled or fine-tuned small model (§4.4). Measure first (tokens per request, P95 latency), then pull the cheapest lever your evals allow.

</details>

### 7.3 What goes wrong in production serving?

**In short:** Most incidents show up as a slow tail, a throughput collapse, an out-of-memory error under load, or quality that drifts after an "invisible" change. Each has a usual cause in §1–§5 and a known fix. Diagnose from the P99, not the mean.

![Infographic mapping eight production symptoms to causes and fixes, such as P99 TTFT spikes from long prefills (chunked prefill, admission control), throughput collapse from an exhausted KV cache, OOM under load, prompt bloat, quality drops after quantisation, offline-online eval mismatch, slower speculative decoding and semantic-cache collisions. A decision tree from what dominates your traffic splits into prefill-bound (FP8 W8A8, prefix caching, chunked prefill, skip speculation), decode-bound (INT4 weight-only or FP8, continuous batching sized by P99 TPOT, speculation at low batch, GQA or MLA) and KV-bound (FP8 KV cache, chunked prefill mandatory, disaggregation at scale).](diagrams/llm17c_info_failures_and_decision_tree_ai.png)

*Eight symptoms with their causes and fixes; the decision tree at the bottom is §7.4.*

| Symptom | Likely cause | Fix |
|---|---|---|
| P99 TTFT spikes, mean flat | requests queue behind long prefills, or no free KV blocks | chunked prefill (§2.3), admission control, per-tenant token limits |
| P99 inter-token latency spikes | another user's long prefill shares the step | a smaller per-step token budget (§2.3) |
| Throughput collapses as users grow | KV cache full, so the batch shrinks | FP8 weights or KV cache (§4.1–4.2); cap the context length |
| Out of memory only under load | KV fragmentation, or max context set too high | paged KV (§2.2); lower max context; keep headroom |
| Cost per request creeps up | prompt bloat: examples and tool definitions keep growing | audit prompt length; stable prefix first (§2.4) |
| Quality drops after a "harmless" quantisation | long answers and instruction following degrade first | task evals before and after, not perplexity (§4.1, §6.2) |
| Offline eval improved, users unhappy | the eval set doesn't look like real traffic | rebuild the golden set from real traffic; A/B test ([Ch 17b §10.2, §10.5](#content/17b_llm_applications)) |
| Speculative decoding made it slower | low acceptance rate, or the batch is already large | measure α; switch it off above a batch size (§2.5) |
| Wrong answer for the wrong user | semantic-cache collision | per-user keys, a higher threshold, or no semantic cache (§2.4) |
| Reasoning traffic misses the SLO | hidden thinking holds slots for many seconds | thinking budgets per route; a separate pool or SLO (§5.2) |
| Timeouts for minutes after a spike | slow autoscaling and cold starts | scale on queue depth; warm spares (§7.1) |

- **Read the tail first:** P99 TTFT and P99 inter-token latency show scheduling problems long before the mean moves.
- **Triage in order:** is it queueing (queue length, KV-cache use)? Prefill interference (long prompts arriving)? Decode (batch size, TPOT)? Or a change to the model, engine or flags?
- **Quality incidents hide:** a new quantisation, engine version or chat template can change answers without an error. Pin versions and run task evals on every serving change.
- **Why it matters:** serving problems reach every user at once, and the mean hides them until users complain.
- **Rule of thumb:** treat every serving change as a model change: evals, then a canary, then the rollout.

**Example —** at 10:00, P99 TTFT triples while the mean stays flat. Queue length is up and KV-cache use is 98%: one tenant has started sending 100K-token prompts. Now: a per-tenant token limit. Next: a 2,048-token step budget, so with 64 users decoding each prompt runs in ⌈100,000 ÷ 1,984⌉ = 51 steps while everyone keeps streaming. Later: a context cap per pricing tier.

> **Gotchas**
> - Load tests with uniform synthetic prompts: real lengths are long-tailed, and the tail breaks you.
> - Changing two things at once, then not knowing which one fixed or broke it.
> - Engine upgrades change defaults such as the step budget or caching; read the release notes and pin versions.
> - Alerting on averages: P99 inter-token latency catches freezes that the mean TPOT hides.

> **30-second answer:** "I diagnose from the tail. P99 TTFT up with a flat mean is queueing — long prefills or a full KV cache — so chunked prefill, admission control and per-tenant limits. Throughput collapse is KV memory. Quality drops after quantisation or engine changes, so every serving change goes through task evals and a canary."

<details>
<summary><strong>Go deeper</strong> — four dashboards that catch most incidents</summary>

| Dashboard | Panels | Catches |
|---|---|---|
| Latency | P50 and P99 TTFT, P99 inter-token latency, end-to-end time per route | queueing, prefill stalls, slow decode |
| Capacity | queue length, running requests, KV-cache use, preemptions, goodput | KV exhaustion, autoscaling lag |
| Efficiency | prefix-cache hit rate, speculative acceptance rate α, tokens per GPU-second | broken prompt order, a mismatched drafter |
| Cost and quality | tokens and cost per tenant and route, output length, judge scores on a sample | prompt bloat, runaway outputs, silent quality drift |

Alert on the P99 and on goodput, with a link from every alert to the traces of the slowest requests.

</details>

### 7.4 How do you pick a serving configuration?

**In short:** Start from the shape of your traffic. Long prompts with short answers are **prefill-bound**, short prompts with long answers are **decode-bound**, and long prompts with long answers are bound by the **KV cache**. Pick that shape's levers, size one replica to the latency SLO, then add replicas for the traffic.

```mermaid
flowchart TD
  A["What dominates your traffic?"] --> B["Long prompts, short answers"]
  A --> C["Short prompts, long answers"]
  A --> D["Long prompts and long answers"]
  B --> B1["Prefill-bound: FP8 W8A8, prefix caching, chunked prefill, skip speculation"]
  C --> C1["Decode-bound: INT4 or FP8 weights, batch to the P99 TPOT, speculation at low batch, GQA or MLA model"]
  D --> D1["KV-bound: FP8 KV cache, chunked prefill, disaggregation at large scale"]
```

*Classify the traffic first; each shape has its own levers.*

- **1 · Measure the shape:** P50 and P99 of prompt and output lengths, requests per second at peak, and how much of each prompt is shared.
- **2 · Pick model and precision:** FP8 is the default on H100 and B200, FP4 on Blackwell after evals, INT4 weight-only when memory is short and decode dominates (§4.1).
- **3 · Size one replica to the latency SLO:** tensor parallelism inside a node lowers TPOT; add pipeline or expert parallelism only to fit a bigger model (§3.1).
- **4 · Set the batch:** the largest batch that still meets the P99 TPOT target; that maximises goodput (§1.3).
- **5 · Add replicas for the traffic,** behind a cache-aware router (§7.1).
- **6 · Then the cheap wins:** prefix caching with stable prompts first (§2.4); speculative decoding only at low batch (§2.5).
- **7 · Verify:** goodput under realistic, long-tailed load, plus task evals.
- **Reasoning models** are decode-bound with very long hidden outputs: set thinking budgets per route (§5.2).
- **Why it matters:** a lever for the wrong phase costs money and buys nothing.
- **Rule of thumb:** classify, fit the SLO, then scale; never the other way round.

**Example —** three workloads, three configurations:

| Workload | Tokens in / out | Bound by | Configuration |
|---|---|---|---|
| IT-help answers with RAG | 7,000 / 300 | prefill | prefix-cache the system prompt and tools; FP8; chunked prefill; no speculation |
| Code assistant | 1,000 / 2,000 | decode | FP8 or INT4 weights; batch set by P99 TPOT; speculative decoding at low load (code is predictable) |
| Contract-review agent | 100,000 / 5,000 | KV cache | a GQA or MLA model; FP8 KV cache; chunked prefill; disaggregation only at large scale |

> **Gotchas**
> - Optimising the phase you aren't bound by, such as INT4 weight-only quantisation for a prefill-heavy RAG service.
> - Choosing batch size from a throughput benchmark instead of the P99 TPOT target.
> - Disaggregation for a small service: chunked prefill on one pool gets most of the gain (§2.6).
> - One configuration for every route: chat, batch summaries and reasoning traffic want different limits.

> **30-second answer:** "I classify the traffic first. Prefill-bound gets FP8 W8A8, prefix caching and chunked prefill; decode-bound gets weight quantisation, a batch sized to the P99 TPOT and speculation at low load; KV-bound gets an FP8 cache and chunked prefill. I size one replica to the SLO, then add replicas for traffic, and verify goodput under real load."

<details>
<summary><strong>Go deeper</strong> — a latency budget per stage</summary>

Split the SLO into a budget for each stage and watch each stage's P99 on its own. In a chain, the tails roughly add up; in a fan-out (tensor or expert parallelism, a sharded search), the slowest branch sets the pace (§7.1). An illustrative budget for a 1-second TTFT target on a RAG answer:

| Stage | Budget | If it overruns |
|---|---|---|
| Gateway and input checks | 50 ms | run checks in parallel with retrieval |
| Retrieval and reranking | 200 ms | smaller top-k, a lighter reranker, cached query embeddings |
| Queue wait | 250 ms | more replicas, admission control, priority for live chat |
| Prefill of ≈ 7,000 tokens | 500 ms | prefix caching for the stable part (§2.4), FP8 W8A8 (§4.1) |

Then size the decode side against the TPOT target (§1.3), and re-measure after every change: a stage that was cheap can become the bottleneck once another is fixed.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Your autoscaler adds replicas when GPU utilisation passes 80%. Why does it fire too late, or too often?</strong></summary>

"Utilisation" only says a kernel was running, and memory-bound decode keeps it near 100% even when the service is healthy, so it says nothing about latency. Scale on queue depth, KV-cache use and SLO misses instead, and keep a warm spare: a new 70B replica needs minutes to load 140 GB of weights.

</details>

<details>
<summary><strong>Q2 · At USD 3 per H100-hour, one 8-GPU node costs how much a month, and above what volume does it beat an API at a blended USD 8.57 per million tokens?</strong></summary>

8 × 3 × 730 = USD 17,520 a month. 17,520 ÷ 8.57 ≈ 2,044, so about 2 billion tokens a month — before staff, redundancy and peak headroom. At the mid tier's blended USD 4.29, break-even doubles to about 4.1 billion.

</details>

<details>
<summary><strong>Q3 · After an engine upgrade, latency improves but support tickets about wrong answers rise. What do you check?</strong></summary>

Whether the upgrade changed what the model computes: the chat template, the tokenizer, default quantisation or sampling settings, or a speculative mode that isn't exact. Re-run the task evals on the old and new versions with the same inputs, roll back via the canary if they differ, and pin versions in future.

</details>

<details>
<summary><strong>Q4 · A summarisation service takes 20,000-token documents and returns 200 tokens. Which three levers come first, and which one do you skip?</strong></summary>

It is prefill-bound. First FP8 W8A8 (it speeds the matmuls of prefill), prefix caching for the shared instructions, and chunked prefill so long documents don't freeze other streams. Skip speculative decoding: the output is short, so there is little decode time to save.

</details>

---

# Part D — Reference

Everything to revise from, in one place.

## 8 · Quick Reference

Every key term in one line, 26 practice questions with worked answers, and the points to remember.

### 8.1 Glossary: what does each term mean?

One line per term, in chapter order. The last column says where each term is taught.

**Part A — Serving basics (§1–3)**

| Term | Meaning | Where |
|---|---|---|
| Prefill | Reading the whole prompt in one parallel pass and filling the KV cache; compute-bound; sets TTFT | §1.1 |
| Decode | Writing one token per step, re-reading every weight for it; memory-bandwidth-bound; sets TPOT | §1.1 |
| Compute-bound vs bandwidth-bound | Limited by arithmetic (FLOP/s) vs by bytes moved from memory per second | §1.1 |
| HBM | The GPU's high-bandwidth memory: 80 GB at 3.35 TB/s on an H100 | §1.1 |
| Decode ceiling | One stream's top speed ≈ per-GPU bandwidth ÷ weight bytes per GPU: ≈ 48 tokens/s for a 70B model in FP16 on two H100s | §1.1 |
| Arithmetic intensity | FLOPs done per byte read; an H100 needs about 295 in BF16 to keep its maths units busy | §1.1 |
| KV cache (serving view) | 2 × layers × KV heads × head size × tokens × bytes: 320 KiB per token for Llama 3 70B in FP16 | §1.2 |
| GQA, MLA (serving view) | Fewer, or compressed, key/value heads: the cache shrinks 8× (GQA in Llama 3 70B) to about 57× (MLA in DeepSeek-V3) vs full multi-head attention | §1.2 |
| TTFT | Time to first token: arrival to first output token, queue wait plus prefill | §1.3 |
| TPOT, ITL | Time per output token, a request's average gap; inter-token latency, each single gap, whose worst values show freezes | §1.3 |
| Throughput vs goodput | Tokens or requests per second across all users; requests per second that meet every SLO | §1.3 |
| SLO, P50, P99 | Service-level objective, the latency target you commit to; the median; the value 99% of requests beat | §1.3 |
| Static vs continuous batching | Hold every slot until the longest request ends; refill each slot the step after its request ends (Orca's iteration-level scheduling, TensorRT-LLM's in-flight batching) | §2.1 |
| PagedAttention, block table | KV cache stored in fixed blocks (16 tokens, or 64 from vLLM 0.34) anywhere in memory, found through a per-request table, like virtual-memory pages | §2.2 |
| Preemption | Evicting a running request's KV blocks when memory runs out, to recompute or swap them back later | §2.2 |
| Chunked prefill, token budget | Cutting a long prompt into slices that share each step with decoding users; the most tokens one step may carry (`max_num_batched_tokens` in vLLM) | §2.3 |
| Prefix caching, RadixAttention | Reusing the computed keys and values of an identical prompt start, block by block; SGLang's version, a tree of cached prefixes | §2.4 |
| Semantic cache | Returning a stored answer when a new question is similar enough; unlike prefix caching, it can give a wrong answer | §2.4 |
| Cache-aware routing, cache salt | Sending a request to the replica that holds its prefix; a per-tenant cache namespace that stops timing leaks | §2.4 |
| Speculative decoding | A cheap drafter proposes k tokens, the target model checks them in one pass, and every token up to the first miss is kept; lossless | §2.5 |
| Acceptance rate α | The chance the target keeps a draft token; tokens per pass = (1 − α^(k+1)) ÷ (1 − α) | §2.5 |
| EAGLE, Medusa, MTP heads, n-gram lookup | Draft sources: a small head on the target's hidden states; extra heads guessing several positions; heads trained with the model; copying spans from the prompt | §2.5 |
| Disaggregated prefill/decode | Separate GPU pools for the two phases, sized independently ("xPyD"), with the KV cache shipped between them | §2.6 |
| NVIDIA Dynamo, llm-d | Orchestration layers above the engines that split the phases and route on where caches live | §2.6 |
| Tensor parallelism (TP) | Each GPU holds a slice of every layer; bandwidth adds up, so TPOT falls; two all-reduces per layer | §3.1 |
| Pipeline parallelism (PP) | Each GPU or node holds a block of layers; fits a bigger model but doesn't speed up one stream | §3.1 |
| Expert parallelism (EP) | A mixture-of-experts model's experts spread over GPUs, with an all-to-all exchange every MoE layer | §3.1 |
| Replicas | Independent full copies of the model; add throughput, never lower latency | §3.1 |
| NVLink, InfiniBand | The fast link between GPUs inside a node (450 GB/s each way on H100); the network between nodes (50 GB/s at 400 Gb/s) | §3.1 |
| H100, H200, B200 | 80 GB at 3.35 TB/s; 141 GB at 4.8 TB/s; 180 GB at 8 TB/s, with FP4 support (Blackwell) | §3.2 |

**Part B — Making it cheaper and faster (§4–5)**

| Term | Meaning | Where |
|---|---|---|
| Weight-only quantisation (GPTQ, AWQ) | 4-bit weights expanded back to BF16 for each multiply: decode gets faster, prefill doesn't | §4.1 |
| W8A8, FP8 | Weights *and* activations in 8 bits, so the matmul runs on low-precision tensor cores: both phases get faster | §4.1 |
| FP4: NVFP4, MXFP4 | 4-bit floats sharing one scale per block of 16 or 32 values; fast on Blackwell GPUs | §4.1 |
| Per-group scale | One scale factor per small block of weights (such as 128), so one big value doesn't coarsen all the others | §4.1 |
| SmoothQuant | Moves outlier activation channels into the weights so 8-bit activations work | §4.1 |
| KV-cache quantisation, offload | Storing the cache in FP8 (half) or INT4 (a quarter); spilling cold blocks to CPU memory | §4.2 |
| Multi-LoRA serving | One resident base model with many small adapters chosen per request, mixed in one batch (Punica, S-LoRA) | §4.3 |
| Distillation | Training a small student on a big teacher's outputs, often synthetic data, for a narrow task | §4.4 |
| Pruning, 2:4 sparsity | Deleting low-value weights; the pattern GPUs accelerate, two zeros in every four weights | §4.4 |
| Serving engine | Software that loads the weights and serves requests with batching, paging and caching, behind an OpenAI-compatible API | §5.1 |
| vLLM, SGLang, TensorRT-LLM | The default self-hosting engine; strong prefix reuse and structured output; the deepest NVIDIA optimisation | §5.1 |
| llama.cpp, Ollama, GGUF | Local and on-device runtimes; the quantised model file format they load | §5.1 |
| TGI | Hugging Face's former server: maintenance mode from December 2025, archived 21 March 2026 | §5.1 |
| Thinking tokens (serving view) | A reasoning model's hidden output: decode tokens the user waits for and you pay for | §5.2 |
| Thinking budget | A cap on hidden reasoning per request or route, traded against quality and goodput | §5.2 |

**Part C — Measuring and putting it together (§6–7)**

| Term | Meaning | Where |
|---|---|---|
| Contamination | Test items or answers in the training data, so the model recalls instead of reasoning | §6.1 |
| Goodhart's law | When a measure becomes a target, it stops being a good measure | §6.1 |
| Saturation | Every top model scores near the ceiling, so the test no longer separates them | §6.1 |
| Decontamination | Removing text that overlaps test items from training data, usually by n-gram matching | §6.1 |
| Held-out set, live benchmark | Test items never published; a test that keeps adding questions newer than models' training data | §6.1 |
| Canary string | A unique marker on test files asking crawlers to keep them out of training | §6.1 |
| Cross-entropy loss | The average negative log-probability of each true next token | §6.2 |
| Perplexity | $e^{\text{loss}}$ in nats: how many equally likely tokens the model is choosing between | §6.2 |
| Nats vs bits | Loss with natural logs (PyTorch) vs base-2 logs; perplexity is $e^{\text{loss}}$ or $2^{\text{loss}}$ | §6.2 |
| Bits-per-byte | Total loss in bits ÷ bytes of text; compares models with different tokenizers | §6.2 |
| BLEU, brevity penalty | Clipped 1- to 4-gram precision against a reference, for translation; a discount for outputs shorter than the reference | §6.3 |
| ROUGE-1, -2, -L | Recall of reference words, word pairs and the longest common word sequence, for summaries | §6.3 |
| Cohen's κ | Agreement between two raters, corrected for chance | §6.3 |
| Harness | The code that runs a model on a benchmark (prompts, tools, retries); it can swing a score by tens of points | §6.4 |
| pass@1 | The share of tasks solved on the first try | §6.4 |
| Arena, Bradley–Terry model | A leaderboard built from people's votes between two anonymous answers; the model that turns votes into Elo-scale ratings | §6.4 |
| Style control | Arena's default adjustment that discounts answer length and formatting | §6.4 |
| Elo win probability | $P(\text{A beats B}) = 1 / (1 + 10^{(R_B - R_A)/400})$: 20 points ≈ 53% | §6.4 |
| Statistical tie | Two scores whose confidence intervals overlap | §6.4 |
| Gateway, tenant fairness | The front layer for auth, quotas and size caps; stopping one customer from starving others | §7.1 |
| Orchestrator, cold start | The layer that adds and removes replicas; the minutes a new replica needs to load its weights | §7.1 |
| MFU | Model FLOPs utilisation: the share of the GPU's peak FLOP/s you actually get, about 40% for planning | §7.2 |
| Blended price, break-even | Total API cost ÷ total tokens; the monthly volume where owned GPUs cost the same as the API | §7.2 |
| Sparse vs dense FLOPs | Spec-sheet peak assuming 2:4 sparsity vs the rate for normal dense matmuls, half as much | §7.2 |
| Prefill-, decode-, KV-bound | Traffic dominated by long prompts, by long answers, or by both | §7.4 |

### 8.2 Review questions: can you answer these?

Answer each one in your head before you open it. R1–R11 cover Part A, R12–R18 Part B and R19–R26 Part C. Questions on judges, golden sets and A/B tests moved with their topics to [Ch 17b §12.4](#content/17b_llm_applications).

**Part A — serving basics**

<details>
<summary><strong>R1 · Why doesn't a GPU with more FLOPs but the same memory bandwidth speed up single-stream decode?</strong></summary>

Decode makes one token per step and must stream every weight from memory to do it, so a single stream's speed ≈ bandwidth ÷ bytes per GPU. A 70B model in FP16 on two H100s (70 GB each at 3.35 TB/s) caps near 48 tokens/s, and the maths units mostly wait. Fewer bytes (quantisation), more tokens per read (batching, speculation) or more bandwidth (an H200 is ≈ 1.4× faster) help; extra FLOPs don't. Prefill is the opposite: compute-bound (§1.1).

</details>

<details>
<summary><strong>R2 · A model has 60 layers and 8 KV heads of size 128, in FP16. What does one 16K-token request cache — and how many 32K-token Llama 3 70B requests fit on two H100s?</strong></summary>

2 × 60 × 8 × 128 × 2 = 245,760 bytes = 240 KiB per token; × 16,384 tokens = 3.75 GiB. Llama 3 70B needs 320 KiB × 32,768 = 10 GiB per request. FP16 weights leave about 14 GiB, so one request fits; FP8 weights leave about 79 GiB, so 7; an FP8 cache doubles that to 15. The cache, not the weights, sets the batch (§1.2).

</details>

<details>
<summary><strong>R3 · Four requests finish in 9.6 s and two meet the SLO. You then double the batch: throughput rises, yet users complain. What did you forget to watch?</strong></summary>

Throughput is 4 ÷ 9.6 ≈ 0.42 requests/s but goodput only 2 ÷ 9.6 ≈ 0.21, because it counts only requests within every SLO. A bigger batch raises TPOT and queueing, so more requests miss their targets: watch goodput and P99 TPOT and inter-token latency, not throughput. End-to-end time = TTFT + TPOT × (N − 1) (§1.3).

</details>

<details>
<summary><strong>R4 · What is continuous batching, and why does it need paged KV memory?</strong></summary>

Static batching holds every slot until the longest request ends; continuous batching frees a slot the moment its request stops and admits a queued one on the next step. Admitting needs free KV blocks, and constant admitting and evicting would fragment one contiguous cache per request. PagedAttention's 16-token blocks waste at most 8 slots on a 1,000-token chat (0.8%), against 3,096 of a 4,096-token reservation (76%). Together: about 8× from batching alone, up to 23× with paging (§2.1–2.2).

</details>

<details>
<summary><strong>R5 · P99 inter-token latency spikes but the mean is unchanged. Diagnose it.</strong></summary>

Another user's long prefill is sharing the decode steps, freezing every stream for hundreds of milliseconds. Turn on chunked prefill with a per-step budget: at 2,048 tokens with 64 users decoding, a 100K-token prompt runs in ⌈100,000 ÷ 1,984⌉ = 51 steps while everyone keeps streaming. Add per-tenant prompt limits, and alert on P99 inter-token latency, which the mean TPOT hides (§2.3).

</details>

<details>
<summary><strong>R6 · How should prefix caching change the way you write prompts?</strong></summary>

Put everything stable first (system prompt, tools, examples) and everything variable last. With 3,000 stable plus 500 new tokens, 16-token blocks and a 95% hit rate, ⌊3,000 ÷ 16⌋ × 16 = 2,992 tokens are reused, so average prefill is 3,500 − 0.95 × 2,992 ≈ 658 tokens, 19% of the uncached cost. A timestamp in the first tokens makes every prefix unique: nothing is reused, and every call pays full prefill time and full input price (§2.4).

</details>

<details>
<summary><strong>R7 · When does a semantic cache bite you?</strong></summary>

On near-duplicates with opposite meanings ("can I cancel my order?" vs "can I *not* cancel it?"), on personal answers served to another user, and on answers that went stale when the data changed. Use a high similarity threshold, per-user keys, expiry tied to data freshness and narrow domains such as FAQs, and never cache answers people act on financially (§2.4).

</details>

<details>
<summary><strong>R8 · Speculative decoding shows an acceptance rate of 0.45 with a 4-token draft. Keep it on? And when does it never help?</strong></summary>

Tokens per target pass = (1 − 0.45⁵) ÷ 0.55 ≈ 1.78. With a cheap draft (c = 0.05) the speed-up is 1.78 ÷ 1.2 ≈ 1.49×; with a costly one (c = 0.2) it is 1.78 ÷ 1.8 ≈ 0.99×, a net loss. It doesn't help at high batch (little spare compute), with creative high-temperature output (acceptance collapses) or with no well-matched drafter. Either way the output is unchanged: it is lossless (§2.5).

</details>

<details>
<summary><strong>R9 · When is disaggregated prefill/decode serving justified, and when is it over-engineering?</strong></summary>

The KV cache must cross between pools: a 10K-token Llama 3 70B prompt is about 3.3 GB, ≈ 7 ms over NVLink, ≈ 66 ms over InfiniBand NDR but ≈ 2.6 s over 10 Gb Ethernet, longer than its ≈ 1.5 s prefill. It pays at large scale with a fast interconnect, where each pool can be sized and tuned separately. Below that, chunked prefill on one pool gets most of the benefit (§2.6).

</details>

<details>
<summary><strong>R10 · A model doesn't fit on one GPU. When do you use tensor, pipeline or expert parallelism, and when do you just add replicas?</strong></summary>

Tensor parallelism inside an NVLink node lowers TPOT, because bandwidth adds up. Pipeline stages across nodes fit a bigger model but don't speed up one stream. Expert parallelism spreads an MoE model's experts, at the cost of an all-to-all every MoE layer. Replicas only add throughput: size one replica to the latency SLO, then the number of replicas to the traffic (§3.1).

</details>

<details>
<summary><strong>R11 · DeepSeek-V3 has 671B parameters stored in FP8. Does it fit on one 8 × H100 node?</strong></summary>

Not in practice: the weights alone are about 671 GB against 8 × 80 = 640 GB, leaving nothing for the KV cache. It fits one 8 × H200 node (1,128 GB) or 8 × B200 (1,440 GB). At scale DeepSeek serves it disaggregated, with 32-GPU prefill and 144-GPU decode units using expert parallelism (§3.1–3.2).

</details>

**Part B — cheaper and faster**

<details>
<summary><strong>R12 · Does weight-only INT4 quantisation speed up prefill? What do FP8 and FP4 give that it doesn't?</strong></summary>

No. INT4 weights are expanded back to BF16 for each multiply, and prefill is limited by multiplies, not bytes. FP8 W8A8 runs the matmul itself in FP8 (1,979 vs 989 TFLOPS on an H100), so it speeds up both phases; FP4 (NVFP4, MXFP4) goes further on Blackwell. INT4 still wins when memory is short: a 70B model in INT4 on one H100 leaves about 39 GiB for fifteen 8K-token requests, against two in FP8 on the same GPU (§4.1).

</details>

<details>
<summary><strong>R13 · How would you know a quantised model got worse? Perplexity alone is not an answer.</strong></summary>

Run the same task evals before and after, and look at the tails: long answers, instruction following, non-English and rare formats degrade first. Perplexity is far too blunt: a 3.3% rise hid a model that now ranks a wrong token first on all 20 answer tokens. Ship behind a canary (§4.1, §6.2).

</details>

<details>
<summary><strong>R14 · Your team wants an INT4 KV cache to double the context length. What do you test before agreeing?</strong></summary>

A 128K-token Llama 3 70B request needs 40 GiB in FP16, 20 in FP8 and 10 in INT4, so the gain is real. Test long-context recall at the target length against an FP16 or FP8 cache: single and multiple "needles" at several depths, multi-hop tasks, and your own long-document evals, because recall deep in the context degrades first. Check latency and throughput too, and try FP8 first (§4.2).

</details>

<details>
<summary><strong>R15 · Why can requests using different LoRA adapters share one batch?</strong></summary>

The base weights are the same for every request, so x·W is one shared matmul; each request then adds its own small low-rank term x·A·B through batched kernels (Punica, S-LoRA). A rank-8 adapter on a 70B model's query and value projections is about 33 MB, so 50 tuned variants cost roughly one deployment (§4.3).

</details>

<details>
<summary><strong>R16 · Distil, quantise or prune: which first?</strong></summary>

Quantise first: minutes of work, no training, reversible, FP8 by default. If it is still too costly and the task is narrow, distil: a 7B student trained on a big teacher's outputs can match it on that task (check the provider's terms before training on its outputs). For a fixed latency on fixed hardware, structured pruning plus fine-tuning; unstructured sparsity rarely speeds anything up except the 2:4 pattern (§4.4).

</details>

<details>
<summary><strong>R17 · Which engine for a laptop prototype, default production serving, an agent with heavy prompt reuse, and peak NVIDIA performance? And TGI?</strong></summary>

llama.cpp or Ollama locally; vLLM by default; SGLang for heavy prefix reuse and strict structured output; TensorRT-LLM when you'll pay build complexity for peak NVIDIA speed. TGI was archived in March 2026: migrate to vLLM or SGLang, whose OpenAI-compatible APIs mean clients barely change. At very large scale, Dynamo or llm-d sit above the engine (§5.1).

</details>

<details>
<summary><strong>R18 · A reasoning model thinks for 2,000 hidden tokens at 25 ms each. What does the user feel, and what changes in capacity planning?</strong></summary>

2,000 × 0.025 = 50 s before the first visible word: TPOT becomes the effective time to first token. A request that generates 2,300 tokens instead of 300 holds its batch slot and KV cache about 7.7× longer, so goodput per GPU falls while output bills rise. Set thinking budgets or effort per route, show progress, and give reasoning traffic its own SLO or pool (§5.2; [Ch 17 §5.6](#content/17_llm)).

</details>

**Part C — measuring and putting it together**

<details>
<summary><strong>R19 · Why did OpenAI stop using SWE-bench Verified in February 2026 and retract SWE-bench Pro in July — and how would you judge a coding model today?</strong></summary>

Verified: at least 59.4% of 138 audited tasks had tests that reject correct fixes, and frontier models could reproduce original fixes word for word, a sign of contamination. Pro: an audit estimated about 30% of its tasks broken. Today: your own private eval on your own repositories first, then a current, versioned public test such as Terminal-Bench 4.1, quoted with its harness, effort and date (§6.1, §6.4).

</details>

<details>
<summary><strong>R20 · A training log shows a loss of 3.0. What is the perplexity, and what must you know first?</strong></summary>

The unit. In nats, PyTorch's default, e³ ≈ 20.1; in bits, 2³ = 8. And perplexity compares only on the same text and tokenizer; across tokenizers, use bits-per-byte (§6.2).

</details>

<details>
<summary><strong>R21 · Against "The cat is on the mat", why does "The mat is on the cat" score almost the same BLEU as "The cat is sitting on the mat"?</strong></summary>

BLEU counts shared n-grams. The reversed sentence matches 6/6 words, 4/5 pairs and 1/4 triples, so BLEU-3 = (1 × 0.8 × 0.25)^(1/3) ≈ 0.58, against 0.61 for the faithful paraphrase, and its ROUGE-1 recall is a perfect 1.00. Neither metric knows who sat on whom (§6.3).

</details>

<details>
<summary><strong>R22 · Model A scores 1528 ± 12 on Arena and model B 1509 ± 10. How often does A win a vote, and is A better?</strong></summary>

P = 1 ÷ (1 + 10^(−19/400)) ≈ 0.53: A wins about 53 of 100 votes. The intervals (1516–1540 and 1499–1519) overlap, so they are statistically tied on chat preference. Check the view (style control or raw) and the date, then decide with your own evals (§6.4).

</details>

<details>
<summary><strong>R23 · Why should an autoscaler watch queue depth and KV-cache use rather than GPU utilisation, and what is a cold start?</strong></summary>

"Utilisation" only says a kernel was running; memory-bound decode keeps it near 100% whether or not requests meet their SLO. Queue depth, KV-cache use and SLO misses track what users feel. A cold start is the time a new replica needs before serving: a 70B model must load 140 GB of weights, 70–140 s at 1–2 GB/s, so scale ahead of the peak and keep a warm spare (§7.1).

</details>

<details>
<summary><strong>R24 · Estimate the monthly cost of 1M chat requests a day (500 tokens in, 200 out) at USD 4 and USD 20 per million, then argue for or against self-hosting.</strong></summary>

500 × 4 + 200 × 20 = USD 6,000 a day ≈ USD 182,500 a month. One 8 × H100 node at USD 3 an hour costs 8 × 3 × 730 = USD 17,520 a month and, at a blended USD 8.57 per million tokens, beats the API above ≈ 2.0 billion tokens a month; two B200s at USD 6 an hour (USD 8,760) above ≈ 1.0 billion. This workload is 21.3 billion, so self-hosting pays on paper, once you add staff, redundancy, peak headroom and the quality gap. Pull the cheap levers first: routing 70% to a mid tier saves 35% (§7.2).

</details>

<details>
<summary><strong>R25 · P99 TTFT has tripled but the mean is flat. What happened, and what do you do?</strong></summary>

Almost always queueing, not compute: requests are waiting for a batch slot. Check whether long prefills block the scheduler (chunked prefill), whether the KV cache is full so new requests can't be admitted (paging, FP8 cache, a context cap), and whether one tenant is sending 100K-token prompts (per-tenant limits, admission control) (§7.3).

</details>

<details>
<summary><strong>R26 · Pick a serving configuration for a contract-review agent with 100K-token prompts and 5K-token answers.</strong></summary>

Long in and long out, so the KV cache binds: a GQA or MLA model, an FP8 KV cache, and chunked prefill so huge prompts don't freeze other streams. Size one replica with tensor parallelism to the P99 TPOT target, add replicas for traffic, and consider disaggregated pools only at large scale with a fast interconnect (§7.4).

</details>

### 8.3 Key takeaways: what must you remember?

- **Prefill vs decode is the master model.** Prefill is compute-bound and sets TTFT; decode is bandwidth-bound and sets TPOT. Almost every optimisation helps one of them (§1.1).
- **One stream is capped by memory bandwidth:** about 48 tokens/s for a 70B model in FP16 on two H100s. Fewer bytes, more tokens per read or more bandwidth are the only ways round it (§1.1, §3.2).
- **The KV cache usually sets the batch.** At 320 KiB per token, one 128K-token Llama 3 70B request needs 40 GiB; GQA, MLA, paging and FP8 caches exist because of it (§1.2, §2.2, §4.2).
- **Sell goodput, alert on the P99.** Goodput counts only requests that meet every SLO; end-to-end time = TTFT + TPOT × (N − 1) (§1.3).
- **Keep the GPU full without stalls:** continuous batching on paged memory, chunked prefill, stable prompt parts first for the prefix cache, and lossless speculative decoding at low batch (§2).
- **Split to fit, replicate to scale.** Tensor parallelism inside a node cuts latency; pipeline and expert parallelism fit bigger models; replicas add throughput only (§3).
- **Weight-only quantisation speeds decode; W8A8/FP8 speeds both,** and FP4 goes further on Blackwell. Freed memory buys concurrency; task evals, not perplexity, judge the damage (§4).
- **Use a standard engine and budget the thinking:** vLLM by default, SGLang for heavy prefix reuse, TensorRT-LLM for peak NVIDIA speed; reasoning models move the user's wait into decode (§5).
- **Public scores inflate and expire.** Read each with its version, harness and error bar; a 20-point Arena lead is a 53% win rate; perplexity and BLEU say nothing about correct answers (§6).
- **Do the cost arithmetic out loud:** tokens → USD → GPUs at peak → break-even, about 2 billion tokens a month for one H100 node. Start on the API (§7.2).
- **Diagnose from the tail, and treat every serving change as a model change:** evals, a canary, then the rollout (§7.3–7.4).

---

**Previous:** [Chapter 17b — Building with LLMs](#content/17b_llm_applications) | **Next:** [Chapter 18 — AI Agents and Tool Use](#content/18_ai_agents)
