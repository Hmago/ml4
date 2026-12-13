# Chapter 17c — LLM Systems: Serving at Scale

Answering one person is easy. Answering thousands at once — fast, and on GPUs rented by the hour — is the hard part. This chapter shows how serving systems do it, with the numbers you would say aloud in an interview.

## How to use this chapter

| Sections | What they cover | Level | Time |
|---|---|---|---|
| 1–5 | why serving is hard, batching, caching, smaller models, running it in production | **Core** — read in order | ≈ 1.75 h |
| 6–7 | many GPUs per model, reasoning models, many fine-tunes | **Deeper** — interview depth | ≈ 40 min |
| 8 | numbers and takeaways | Revision | 10 min |

- **Every topic follows one pattern:** **In short** (one line) → a picture → how it works → key points → an example → one **Gotcha**.
- **Each section starts with a map** of its topics, what each one adds, and how they connect.
- **No jumping ahead.** A reference like §2.1 points back to a topic you have already read. A "see §x" pointer looks ahead; you can skip it on a first read.
- **You need:** prefill and decode ([Ch 17 §4.3](#content/17_llm)), the KV cache ([Ch 17 §4.4](#content/17_llm)), and the basic GPU words — memory, bandwidth and FLOPs ([Ch 29](#content/29_gpus_tpus_infrastructure)).
- **Next:** AI agents in [Ch 18](#content/18_ai_agents); GPUs and TPUs in depth in [Ch 29](#content/29_gpus_tpus_infrastructure) and [Ch 30](#content/30_google_ml_ecosystem). How to judge a model's quality — benchmarks, perplexity, Arena scores — is in [Ch 17b §8](#content/17b_llm_applications).

![The chapter on one map. A user's request passes a gateway and router (§5.2), which sets limits, can answer from a semantic cache (§3.2) and picks the replica that holds the prompt's prefix. Inside the serving engine (§5.1), the scheduler runs continuous batching (§2.1) and chunked prefill (§2.3); the KV cache is sized in §1.2, stored in paged blocks (§2.2), reused by the prefix cache (§3.1) and shrunk in §4.2; the model runner does prefill and decode (§1.1) with quantised weights (§4.1) and speculative decoding (§3.3). Tokens stream back to the user. Below: the four numbers (§1.3); cost, failures and choosing a configuration (§5.3 to §5.5); and the deeper sections, §6 scaling across GPUs and §7 special workloads.](diagrams/llm17c_map.svg)

*The whole chapter on one map. Follow one request from left to right; the tag on each box is the section that teaches it.*

---

## 1 · Why Serving Is Hard

**Serving** means answering many people at once, quickly and cheaply, on expensive GPUs. Three ideas explain most serving problems: the two phases of writing an answer, the memory the KV cache eats, and the numbers you measure. Most examples use one model, Llama 3.3 70B, on NVIDIA H100 GPUs (80 GB of memory each).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 1.1 | Prefill and decode on a real GPU | what limits each phase, and decode's speed limit | Core |
| 1.2 | How big the KV cache gets | why the cache, not the weights, fills the GPU | Core |
| 1.3 | The four serving numbers | TTFT, TPOT, throughput and goodput | Core |

**How they connect:** 1.1 is about speed: what limits each phase. 1.2 is about memory: how many requests fit at once. 1.3 is how you measure both. Every later section improves one of these.

### 1.1 Prefill and decode on a real GPU

**In short:** Prefill reads the whole prompt in one parallel pass, so the GPU's maths speed limits it. Decode writes one token per pass and re-reads every weight each time, so memory speed limits it. Most speed-ups help only one of the two.

![Bar chart of decode speed for one request on Llama 3.3 70B, where tokens per second ≈ memory bandwidth per GPU ÷ weight bytes per GPU. FP16 on 2 H100s, 3,350 GB/s ÷ 70 GB: about 48. INT4 on 1 H100, ÷ 35 GB: about 96. INT4 on an H200 at 4,800 GB/s: about 137. INT4 on a B200 at 8,000 GB/s: about 229. A note: decode re-reads every weight for each token, so it is memory-bound; prefill reuses each weight for every prompt token, so it is compute-bound.](diagrams/llm17c_s1_decode_ceiling.svg)

*A quarter of the bytes lets one GPU beat two. Decode speed follows bytes, not FLOPs.*

**How it works:** Recall the two phases from [Ch 17 §4.3](#content/17_llm). In prefill, each weight is read from memory once and then used for every prompt token — 2,000 times for a 2,000-token prompt. In decode, every weight is read to make just one token, for only about 2 FLOPs. An H100 can do about 295 FLOPs in the time it reads one byte, so during decode its maths units mostly wait.

- **Compute-bound:** limited by maths speed (FLOPs per second). Prefill is. It sets the wait for the first token.
- **Memory-bound:** limited by how fast bytes come out of memory. Decode is. It sets the typing speed.
- **Decode ceiling** for one request ≈ memory bandwidth per GPU ÷ weight bytes each GPU holds.
- **Four ways round it:** read fewer bytes (quantisation, see §4.1), serve many requests per read (batching, see §2.1), make several tokens per read (speculative decoding, see §3.3), or add GPUs whose bandwidth adds up (see §6.1).

**Example:** Llama 3.3 70B in 16-bit (FP16) is 140 GB, split over two H100s: 70 GB each. Each GPU streams its half at 3,350 GB/s, so the ceiling is 3,350 ÷ 70 ≈ 48 tokens/s. In 4-bit (INT4) it is 35 GB on one H100: ≈ 96 tokens/s. An H200 has the H100's compute but 1.43× its bandwidth, so the INT4 model decodes ≈ 1.4× faster (≈ 137 tokens/s); prefill gains little.

A long prompt with a short answer (summarise, classify) is **prefill-bound**. A short prompt with a long answer (chat, code) is **decode-bound**.

> **Gotcha:** Divide by the bytes **per GPU**. Two GPUs stream their halves at the same time. Dividing all 140 GB by one GPU's 3.35 TB/s gives 24 tokens/s — half the real ceiling.

### 1.2 How big the KV cache gets

**In short:** Every request keeps its own KV cache, and it grows with each token. Multiply by all the requests running at once, and the cache — not the weights — fills the GPU first. It decides how many users one GPU can serve.

![Bars of one request's KV cache for Llama 3.3 70B at 320 KiB per token: 4K tokens need 1.25 GiB, 8K need 2.5 GiB, 32K need 10 GiB and 128K need 40 GiB. A dashed line marks the whole model in INT4, 32.6 GiB, so at 128K tokens one request's cache outgrows the model. A note: requests that fit = (usable memory − weights) ÷ cache per request.](diagrams/llm17c_s1_kv_growth.svg)

*At 128K tokens, one request's cache is bigger than the whole 4-bit model.*

**How it works:** The cache stores the keys and values of every past token, in every layer ([Ch 17 §4.4](#content/17_llm)). Per token it costs 2 (K and V) × layers × KV heads × head size × bytes. For Llama 3 70B that is 2 × 80 × 8 × 128 × 2 bytes = 320 KiB. Then it multiplies twice: by the tokens in each request, and by the requests running at once.

- **Requests that fit** = (usable memory − weights) ÷ cache per request. Plan on about 90% of GPU memory being usable; the rest holds working buffers.
- **Requests in flight** (Little's law) = arrivals per second × seconds each request lasts.
- **Count KV heads, not query heads:** Llama 3 70B has 64 query heads but only 8 KV heads (GQA, [Ch 17 §6.2](#content/17_llm)). Using 64 makes the cache 8× too big.
- **MoE doesn't shrink it:** the cache depends on attention, not on experts ([Ch 17 §6.5](#content/17_llm)).

**Example:** Llama 3.3 70B on two H100s (144 GiB usable), 8K-token conversations at 2.5 GiB of 16-bit cache each. FP8 stores each number in 8 bits, half of FP16:

| Weights | Cache per request | Room left for caches | Requests that fit |
|---|---|---|---|
| FP16: 130 GiB | 2.5 GiB | ≈ 14 GiB | 5 |
| FP8: 65 GiB | 2.5 GiB | ≈ 79 GiB | 31 |
| FP8: 65 GiB | 1.25 GiB (FP8 cache) | ≈ 79 GiB | 63 |

Halving the weights frees about 65 GiB (weights are quoted in GB, caches in GiB: 140 GB is 130 GiB). By contrast, the IT-help assistant from [Ch 17b](#content/17b_llm_applications) — 2,000 questions a day, ≈ 7,000 input and 300 output tokens each — has only about 2 conversations in flight at its peak: 0.2 arrivals per second × 8 s each.

> **Gotcha:** Budget for real conversation lengths, not the maximum context. At 128K tokens one request needs 40 GiB, so even the FP8 setup holds just one.

### 1.3 The four serving numbers

**In short:** **TTFT** and **TPOT** measure what one user feels. **Throughput** measures what the GPUs produce. **Goodput** counts only the requests that met every latency target. Report each at P50 and P99, never just the mean.

![Top, one request: it waits in the queue, then prefill runs; together they make the time to first token, TTFT. Output tokens follow: one gap is the inter-token latency, the average gap is TPOT, and one long gap is a stall. Total = TTFT + TPOT × (N − 1), for example 0.3 s + 25 ms × 199 ≈ 5.3 s. Bottom, four requests against an SLO of TTFT ≤ 500 ms and TPOT ≤ 50 ms: A meets it; B meets it on paper despite a 0.93 s freeze; C misses TTFT at 1.2 s; D misses TPOT at 60 ms. Over 9.6 s, throughput is 0.42 requests per second but goodput only 0.21.](diagrams/llm17c_s1_four_metrics.svg)

*Top: where one request's time goes. Bottom: all four requests count for throughput; only two count for goodput.*

- **TTFT** (time to first token): queue wait + prefill. The "is it frozen?" number.
- **TPOT** (time per output token): a request's average gap between tokens. Each single gap is the **inter-token latency**; its worst values show freezes.
- **Throughput:** tokens or requests per second across all users. It sets the cost.
- **Goodput:** requests per second that meet every **SLO** (service-level objective), such as "TTFT ≤ 500 ms and TPOT ≤ 50 ms". It is what you can promise.
- **P50 and P99:** the typical request, and the worst in a hundred. A mean hides the slow tail that users complain about.

**How it works:** Total time = TTFT + TPOT × (N − 1) for N tokens. Bigger batches raise throughput, but every step gets longer and requests wait longer for a slot. So TPOT and TTFT rise, and past some point goodput falls. Pick the batch size from the SLO, not from a benchmark's peak. Rough chat targets: TTFT under 1 s and TPOT under 60 ms. People read only 4–7 tokens per second.

**Example:** A 200-token answer with TTFT 300 ms and TPOT 25 ms takes 0.3 + 0.025 × 199 ≈ 5.3 s, and 94% of that is decode. Halving TTFT saves under 3%; a 100-token answer saves almost half. In the figure, four requests finish within 9.6 s: throughput is 4 ÷ 9.6 = 0.42 requests/s, but goodput is only 2 ÷ 9.6 = 0.21. Sizing on throughput would promise twice what you can deliver.

> **Gotcha:** "P99 TTFT tripled, but the mean is flat" is almost always queueing: requests waiting for a slot behind long prompts or a full cache. Check the scheduler before buying GPUs.

---

## 2 · Keeping the GPU Busy

A GPU serving one request at a time wastes most of its bandwidth (§1.1). Three techniques let one GPU serve many requests at once without wasting memory or freezing anyone. Every modern serving engine has all three on by default.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 2.1 | Continuous batching | refill a slot the moment a request ends | Core |
| 2.2 | PagedAttention | store the KV cache in small blocks, with almost no waste | Core |
| 2.3 | Chunked prefill | stop one long prompt from freezing everyone | Core |

**How they connect:** 2.1 keeps the batch full. 2.2 makes room in memory for a bigger batch. 2.3 keeps the batch moving when a huge prompt arrives. Together they are the scheduler inside every engine (see §5.1).

### 2.1 Continuous batching

**In short:** The scheduler plans one decode step at a time. When a request finishes, a waiting request takes its slot on the very next step. No slot sits idle while a long answer runs.

![Two timelines of the same nine requests, 88 output tokens, on four slots. Static batching: each batch holds all four slots until its longest request ends, so freed slots sit idle; it takes 40 decode steps, with 55% of slot-steps busy. Continuous batching: each freed slot takes the next queued request on the very next step, and all nine finish at step 26, 85% busy. A note: every step, the scheduler evicts finished requests, admits queued ones while cache blocks are free, then runs one decode step for all.](diagrams/llm17c_s2_continuous_batching.svg)

*Same nine requests, same four slots: static batches need 40 steps; refilling each slot as it frees needs 26.*

**How it works:** Answer lengths vary from one word to thousands of tokens. A **static batch** holds all its slots until its longest member ends, so finished slots sit idle. Continuous batching runs a small loop every step:

1. **Evict** requests that wrote their stop token, and free their memory.
2. **Admit** waiting requests while there is free memory for their caches.
3. **Run one decode step** for every running request together.

- **Why it pays:** decode is memory-bound (§1.1), so one read of the weights serves the whole batch.
- **In numbers:** a 70B model in FP8 on two H100s makes 95 tokens/s at batch 1. At batch 96, each user gets 50 tokens/s, but the total is 4,785 — about 50× the output, while each user is only 2× slower.
- **The gain grows with the spread of answer lengths:** none if every answer is the same length; over 4× for real, long-tailed chat traffic.
- **Names:** Orca's **iteration-level scheduling** (2022) introduced it; TensorRT-LLM calls it **in-flight batching**.

**Example:** The nine requests in the figure need 88 tokens on 4 slots. Static batches take 20 + 14 + 6 = 40 steps, with 55% of slot-steps doing useful work. Continuous batching takes 26 steps at 85%.

> **Gotcha:** Each user's speed falls as the batch grows. Cap the batch at the largest size that still meets your P99 TPOT target (§1.3), not at what memory allows.

### 2.2 PagedAttention

**In short:** Store each request's KV cache in small fixed-size **blocks** (often 16 tokens), anywhere in GPU memory, instead of one big reserved slab. A **block table** lists each request's blocks. It is the virtual-memory idea from operating systems, applied to the KV cache.

![Top, without paging: each request reserves 4,096 token slots. R1 uses 1,000 and leaves 3,096 idle (76%); R2 uses 200 and leaves 3,896 idle (95%). Bottom, with paging: memory is cut into 16-token blocks B0 to B7. R1's block table lists B0, B3 and B7, where only the last is part-full; R2's lists B1 and B4; B2, B5 and B6 are on the free list. A note: a 1,000-token chat needs 63 blocks and wastes 8 slots; paging raises the share of KV memory holding real tokens from 20–38% to over 90%.](diagrams/llm17c_s2_paged_blocks.svg)

*A request grows one block at a time from a shared free list, so only its last block can be part-empty.*

**How it works:** An answer's length is unknown up front, so a naive server reserves the maximum for every request. With 4,096 tokens reserved and a 200-token answer, 95% of the slab sits idle — and nobody else can use it. Paging hands out one block at a time, as tokens arrive. Blocks need not sit side by side, so any free block fits anywhere.

- **Blocks needed** = ⌈tokens ÷ block size⌉. A request wastes at most part of its last block.
- **Sharing:** requests that start with the same tokens can point at the same blocks. Prefix caching builds on this (see §3.1).
- **Preemption:** when blocks run out, the scheduler pauses a request and recomputes its cache later. Many "preempted" warnings mean the batch is too big.
- **Result:** earlier systems used only 20.4–38.2% of KV memory for real tokens. Paging gets above 90%, for 2–4× the throughput (the vLLM paper, 2023).

**Example:** FP8 70B weights on two H100s leave 79 GiB for caches (§1.2). Reserving 4,096 tokens per request costs 1.25 GiB each, so 63 requests fit. Paged, a 1,000-token conversation needs 63 blocks — 1,008 slots, about 315 MiB, only 8 slots wasted — so about 256 fit. That is 4× more users on the same GPUs.

> **Gotcha:** PagedAttention decides *where* the cache lives. FlashAttention decides *how* attention reads memory, by working in tiles ([Ch 17 §6.3](#content/17_llm)). Engines use both.

### 2.3 Chunked prefill

**In short:** A huge prompt's prefill can hold the GPU for many seconds, and every user mid-answer freezes until it ends. **Chunked prefill** gives each step a token budget and cuts long prompts into slices that ride along with the decode tokens.

![A 100K-token prompt arrives while 64 users decode on a 70B model. Without chunking, its prefill runs in one go for about 27 s and every stream freezes. With a budget of 2,048 tokens per step, each step carries the 64 decode tokens first and a 1,984-token slice of the prompt, so the prompt takes ⌈100,000 ÷ 1,984⌉ = 51 steps and every stream keeps flowing.](diagrams/llm17c_s2_chunked_prefill.svg)

*Decode tokens go first in every step; the prompt fills the rest. The prompt takes 51 steps, and nobody freezes.*

**How it works:** A 100K-token prefill on a 70B model is about 2.7 × 10¹⁶ FLOPs — roughly 27 s on two H100s at half their peak speed. Without chunking, every decoding user waits all 27 s. The mean TPOT still looks fine, but the P99 explodes: "usually smooth, sometimes it hangs". With chunking, each step has a **token budget**. Decode tokens go in first, one per running request; the rest of the budget takes the next slice of the waiting prompt.

- **Steps to finish a prompt** ≈ ⌈prompt tokens ÷ (budget − decode tokens)⌉.
- **The trade-off:** the long prompt's own TTFT rises a little; everyone else's P99 inter-token latency stops spiking.
- **Budget size:** small (about 2,048) gives smoother streams; large (over 8,192) gives faster TTFT and more throughput.
- **Where it comes from:** Sarathi-Serve (2024) reported up to 2.6× more serving capacity. vLLM turns it on by default.

**Example:** Budget 2,048 tokens, 64 users decoding. Each step carries 64 decode tokens and 1,984 prompt tokens, so the 100K-token prompt finishes in ⌈100,000 ÷ 1,984⌉ = 51 steps.

> **Gotcha:** Chunking does not make prefill cheaper. The same work is only spread over more steps.

---

## 3 · Skipping Work

The fastest work is work you never do. Two caches skip it, and speculative decoding gets several tokens out of each expensive pass.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 3.1 | Prefix caching | reuse the KV cache of an identical prompt start | Core |
| 3.2 | Semantic caching | reuse a whole answer to a similar question | Core |
| 3.3 | Speculative decoding | guess cheaply, check in one pass | Core |

**How they connect:** 3.1 skips prefill work and never changes the answer. 3.2 skips the model entirely, but can be wrong. 3.3 speeds up decode and never changes the answer.

### 3.1 Prefix caching

**In short:** Keep the KV cache of a prompt's opening tokens. When a later request starts with exactly the same tokens, reuse it and prefill only the rest. Same answer, less work.

![An IT-help follow-up call has 7,000 input tokens, and the first 5,000 match the previous call. Stable part first: 312 blocks of 16 tokens, 4,992 tokens in all, are reused from the cache, and only 2,008 are prefilled. Timestamp first: every block's hash changes, nothing matches, and all 7,000 are prefilled. A note: a block is reused only if every token before it matches, so put stable parts first and changing parts last.](diagrams/llm17c_s3_prefix_order.svg)

*One changed token at the start breaks every block after it. Put stable parts first and changing parts last.*

**How it works:** The engine hashes each full block (16 tokens in these examples) together with everything before it. A block is reused only if the whole prefix up to it matches exactly. So one change near the start — a timestamp, a user name — breaks every later block. Cached tokens = ⌊shared tokens ÷ 16⌋ × 16; a part-full last block is recomputed.

- **Provider vs server:** hosted APIs sell this as **prompt caching**, at a discount ([Ch 17b §3.2](#content/17b_llm_applications)). On your own GPUs the engine does it: vLLM's automatic prefix caching, SGLang's RadixAttention.
- **Prompt order:** system prompt, tools and examples first; timestamps, user details and the question last.
- **Cache-aware routing:** with many copies of the model, a cache helps only if the request reaches the copy that holds it. A router sends it there (see §5.2).

**Example:** An agent prompt has 3,000 stable tokens and 500 new ones. With the stable part first and a 95% hit rate, each request prefills about 3,500 − 0.95 × 2,992 ≈ 658 tokens. With a timestamp first, it prefills all 3,500 every time. A RAG prompt gains little: its 6,000 retrieved tokens change on every call.

> **Gotcha:** A cache hit is measurably faster than a miss, which can leak whether another customer sent the same prompt. Give each customer (tenant) a separate cache namespace, a **cache salt**.

### 3.2 Semantic caching

**In short:** Store whole answers. When a new question means nearly the same as a stored one, return the stored answer without calling the model. It saves the most, but it can return a wrong answer.

![Four checks from left to right. 1, cacheable? Personal, high-temperature or action requests skip the cache. 2, an exact match on a hash of tenant, model, prompt version and question: a hit is never wrong. 3, the nearest stored question above a high similarity threshold: a hit can be wrong, since "VPN error 809" looks like "error 800" but needs a different fix. 4, a full miss calls the model and stores the answer with a TTL.](diagrams/llm17c_s3_semantic_cache.svg)

*Cheapest and safest checks first. Only a full miss calls the model.*

**How it works:** A small layer in front of the model turns each question into an embedding and finds the nearest stored question. Above a high similarity threshold — often 0.9 or more — it returns that answer. Check an **exact-match** cache first: it is cheaper and never wrong.

- **The risk:** it can't tell "VPN error 809" from "VPN error 800", or "can I cancel my order?" from "can I *not* cancel it?".
- **Scope every key:** tenant or user, model and prompt version. Never share personal answers between users.
- **TTL** (time to live): expire stored answers as fast as the data behind them changes.
- **Measure** the hit rate, the money saved and the **false-hit rate**: sample hits and check them.

**Example:** A chat feature spends USD 6,000 a day on an API (see §5.3). If a semantic cache answers 30% of its questions, the bill drops to USD 4,200 — at the risk of some wrong cached answers.

> **Gotcha:** Use it only for FAQ-style traffic where a wrong answer is cheap. Never cache answers people act on financially, and skip the cache when a user says an answer was wrong.

### 3.3 Speculative decoding

**In short:** A small, cheap **drafter** guesses the next k tokens. The big **target** model checks all k in one pass and keeps them up to the first wrong guess, which it replaces with its own token. One expensive pass then gives several tokens.

![One round with k = 4 after "The capital of France is". A cheap drafter guesses " Paris", ".", " It" and " has". The big target model checks all four in one pass, keeps the first three, rejects " has" and writes its own " is": four tokens for one target pass. A note: a guess is kept with probability min(1, p ÷ q), and the first miss is redrawn from the target, so the output is exactly what the target alone would write.](diagrams/llm17c_s3_spec_round.svg)

*Guesses 1–3 pass, guess 4 fails and is replaced: four tokens for one target pass.*

**How it works:** Decode is memory-bound (§1.1). The target reads all its weights whether it checks one token or five, so checking k guesses costs about as much as writing one token. Each guess is kept with probability min(1, p ÷ q), where p is the target's probability for that token and q is the drafter's. At the first rejection, the target draws a replacement from what is left over. This rule makes the output follow the target's exact distribution: speculative decoding is **lossless**.

- **Acceptance rate α:** the chance that a draft token is kept.
- **Tokens per target pass:** E = (1 − α^(k+1)) ÷ (1 − α). At α = 0.8 and k = 4, E ≈ 3.4.
- **Speed-up** ≈ E ÷ (1 + k × c), where c is the cost of one draft step as a share of one target step.
- **Drafters:** a small model of the same family, an **EAGLE** head that reads the target's hidden states, extra prediction heads trained with the model (**MTP**), or lookup that copies spans from the prompt.
- **Where it helps:** low load and predictable output such as code, JSON and summaries. At high load the GPU has little spare compute to check with, and creative text lowers α.

**Example:** With k = 4:

| Acceptance α | Tokens per target pass | Speed-up, cheap drafter (c = 0.05) | Speed-up, costly drafter (c = 0.2) |
|---|---|---|---|
| 0.9 | 4.10 | 3.41× | 2.28× |
| 0.8 | 3.36 | 2.80× | 1.87× |
| 0.5 | 1.94 | 1.61× | 1.08× |
| 0.3 | 1.43 | 1.19× | 0.79× (slower) |

> **Gotcha:** "It lowers quality" is the classic wrong answer. With the accept-or-resample rule, the output is exactly what the target alone would write.

---

## 4 · Smaller Models

Every byte you remove from the weights or the cache means faster decode or more users per GPU. **Quantisation** stores numbers in fewer bits; **distillation** trains a smaller model; **pruning** deletes weights. Each helps a different limit.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 4.1 | Quantising the weights | which phase each number format speeds up | Core |
| 4.2 | Shrinking the KV cache | fewer bits per cached number, or moving it out | Core |
| 4.3 | Quantise, distil or prune | three ways to shrink a model, and their order | Core |

**How they connect:** 4.1 shrinks the weights and 4.2 shrinks the cache — the two things that fill GPU memory (§1.2). 4.3 steps back and compares quantisation with the two other ways to shrink a model.

### 4.1 Quantising the weights

**In short:** Storing only the weights in fewer bits cuts the bytes that decode reads, so decode gets faster. Prefill speeds up only when the activations are low-precision too (**W8A8**: 8-bit weights and activations), because then the maths itself runs faster.

![Grouped bars of rough time per step for a 70B model on H100s, relative to 16-bit weights; lower is faster. BF16: decode 1×, prefill 1×. INT4 weight-only: decode about a quarter, but prefill 1×, because the maths still runs in BF16. FP8 W8A8: decode and prefill both about a half, because the multiply runs on 8-bit tensor cores at 1,979 instead of 989 TFLOPS. Notes: decode time follows the bytes read; prefill time follows maths ÷ FLOP/s.](diagrams/llm17c_s4_quant_phases.svg)

*Weight-only INT4 shrinks the bytes but keeps 16-bit maths, so only decode gets faster.*

**How it works:** Recall §1.1: a decode step takes about weight bytes ÷ bandwidth, and prefill takes about maths ÷ FLOP/s. **Weight-only** formats store 4-bit weights and unpack them to 16 bits inside the kernel, so the multiply still runs in BF16 (16-bit): fewer bytes, same maths. **FP8 W8A8** runs the multiply itself on the GPU's 8-bit maths units (tensor cores). An H100 does about 1,979 dense FP8 TFLOPS against 989 in BF16, so prefill gets up to 2× faster, and decode reads half the bytes.

| Format | Decode | Prefill | Use when |
|---|---|---|---|
| INT4 weight-only (GPTQ, AWQ) | much faster | no change | memory is short, decode-heavy work, small batches |
| FP8 W8A8 | faster | up to 2× faster | the default on H100, H200 and B200 |
| FP4 (NVFP4, MXFP4) | much faster | faster on Blackwell GPUs | B200-class GPUs, once your evals pass |

- **GPTQ** corrects rounding errors layer by layer; **AWQ** protects the ~1% of weights that matter most.
- **Outliers:** a few activation channels are far larger than the rest and break naive W8A8 (13% error in one layer). **SmoothQuant** moves that scale into the weights (2%).
- **Hardware:** FP8 maths needs Hopper (H100, H200), Ada or Blackwell GPUs, and FP4 needs Blackwell (B200). On an A100 these formats only save memory.

**Example:** Freed memory buys users. On one H100, a 70B model in INT4 (35 GB) leaves room for 15 conversations of 8K tokens; in FP8 (70 GB) it leaves room for only 2.

> **Gotcha:** Judge quality with task evals, not perplexity ([Ch 17 §5.2](#content/17_llm)). In one test a 4-bit model's perplexity rose only 3.3% (1.653 → 1.708), yet on all 20 tokens that carried the answers it now ranked a wrong token first. Long reasoning, instruction following and non-English text slip first.

### 4.2 Shrinking the KV cache

**In short:** At long context the KV cache, not the weights, fills the GPU (§1.2). Store it in fewer bits — FP8 halves it, 4-bit quarters it — or move cold blocks to CPU memory, so more tokens and more requests fit.

![Llama 3 70B with INT4 weights on one H100 leaves 39.4 GiB for the cache. Each square is one 8K-token chat: a 16-bit cache, 2.5 GiB each, fits 15; an FP8 cache, 1.25 GiB, fits 31; a 4-bit cache, 0.625 GiB, fits 63. A note: a smaller cache buys memory, not speed, and 4-bit caches lose long-context recall first.](diagrams/llm17c_s4_kv_formats.svg)

*Same GPU, same weights: each halving of the cache doubles the conversations that fit.*

**How it works:** The last factor in the cache formula — bytes per number — is yours to choose: 2 for FP16, 1 for FP8, 0.5 for 4-bit. FP8 halves the cache for a small quality loss on most models, so it is the usual first step. 4-bit and 2-bit go further, but recall deep inside a long context degrades first.

- **Memory, not speed:** unpacking the numbers adds work, so a step is not faster. The win is a bigger batch or a longer context.
- **Offload:** spill cold blocks to CPU memory or SSD and copy them back on reuse. The PCIe link moves about 64 GB/s, against 3.35 TB/s inside the GPU, so offload only what is cold.
- **Model design comes first:** GQA and MLA shrink the cache before any quantisation ([Ch 17 §6.2](#content/17_llm)).

**Example:** One 128K-token request on Llama 3 70B holds 40 GiB of cache in FP16, 20 GiB in FP8 and 10 GiB in 4-bit. With INT4 weights on one H100 (39.4 GiB free), that is 0, 1 or 3 such requests.

> **Gotcha:** 4-bit caches fail quietly. Short chats look fine while "find the clause on page 80" breaks. Test at your real context lengths, and try FP8 first.

### 4.3 Quantise, distil or prune

**In short:** Three ways to shrink a model, tried in this order: **quantise** (cheap and reversible), **distil** a smaller model when the task is narrow, and **prune** last, only in patterns your hardware speeds up.

![Three cards in order. 1, quantise: the same model with fewer bits; hours, no training; 2–4× smaller; reversible. 2, distil: a small student learns from a big teacher's answers; one training run; 5–10× smaller; best on narrow tasks. 3, prune: delete the least useful weights, then fine-tune; days; 1.5–2× when structured. Below, 2:4 sparsity: two zeros in every group of four weights, the one pattern GPU tensor cores skip.](diagrams/llm17c_s4_shrink_order.svg)

*Each step costs more effort than the one before. Stop when the model is cheap enough.*

- **Quantisation:** the same model with fewer bits (§4.1). Hours of work, no training data, 2–4× smaller, and reversible: just reload the 16-bit weights.
- **Distillation:** train a small **student** to copy a big **teacher**, today mostly on answers the teacher writes. It costs a training run, but the student can be 5–10× smaller. On a narrow task, a 7B student often matches a 70B teacher.
- **Pruning:** delete the weights that matter least, then fine-tune to recover. Deleting single weights anywhere rarely speeds up a GPU. Removing whole heads or layers does, and so does **2:4 sparsity** — two zeros in every four weights.
- **Cheaper levers first:** sending easy requests to a smaller model ([Ch 17b §1.3](#content/17b_llm_applications)), caching (§3.1) and shorter prompts often save more than touching the weights.

**Example:** A 70B model sorts help-desk tickets into 40 categories at 94% accuracy on two H100s (≈ 48 tokens/s). FP8 keeps 94% on one GPU. An 8B student, trained on 20,000 tickets labelled by the 70B teacher, runs at ≈ 420 tokens/s with 93% (illustrative numbers). Distillation wins here only because the task is narrow. The student would fail at open-ended troubleshooting, so keep the big model as a fallback.

> **Gotcha:** Distilling from a vendor's API can break its terms: several forbid using outputs to build competing models. Check before you generate training data.

---

## 5 · Running It in Production

Here the ideas of sections 1–4 become a running system: the engine, the layers around it, the bill, what breaks, and how to choose a setup.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 5.1 | Serving engines | which software to run, and why vLLM is the default | Core |
| 5.2 | The production stack | the layers around the engine | Core |
| 5.3 | Capacity and cost | GPUs, dollars, and when self-hosting pays | Core |
| 5.4 | What goes wrong | symptoms, causes and fixes | Core |
| 5.5 | Choosing a configuration | from traffic shape to settings | Core |

**How they connect:** 5.1 is the engine; 5.2 is the system around it; 5.3 is its price. 5.4 is how it fails. 5.5 puts every lever from this chapter in order.

### 5.1 Serving engines

**In short:** A **serving engine** loads the weights and answers requests, with batching, paging and caching built in. Start with **vLLM**. Choose **SGLang** for heavy prompt reuse, **TensorRT-LLM** for peak speed on NVIDIA GPUs, and **Ollama** or **llama.cpp** for one user on a laptop.

![One request through a serving engine such as vLLM. Client apps call an OpenAI-compatible API server, which turns text into tokens. The scheduler builds each step's batch: continuous batching (§2.1), chunked prefill (§2.3) and admission. The KV block manager holds paged blocks (§2.2), the prefix cache (§3.1) and FP8 or offloaded caches (§4.2). The model runner runs the GPU kernels: FP8 or FP4 weights (§4.1), speculative decoding (§3.3), parallelism (§6.1) and LoRA adapters (§7.2). Detokenise and stream turns token ids into text, splits out reasoning and tool calls (§7.1) and streams the reply back. A note: above many replicas, a router sends each request to the replica that holds its prefix (§5.2).](diagrams/llm17c_s5_engine_anatomy.svg)

*Every engine has the same parts. The ideas of sections 2–4 live in the scheduler, the KV block manager and the model runner.*

- **OpenAI-compatible API:** engines speak the same HTTP API as the big vendors, so an app can switch by changing one base URL.
- **Above the engine:** with many copies of the model, a router such as NVIDIA Dynamo or llm-d sends each request to the copy that already holds its prefix (§3.1).

| Engine | Strengths | Choose it when |
|---|---|---|
| **vLLM** | PagedAttention, continuous batching, prefix caching, the widest model and hardware support | the default for self-hosting |
| **SGLang** | **RadixAttention**, a tree of cached prefixes that reuses any shared start automatically; fast structured output | agents, multi-turn chat, heavy prompt reuse |
| **TensorRT-LLM** | NVIDIA's own FP8 and FP4 kernels | peak speed on NVIDIA GPUs, worth extra setup |
| **llama.cpp, Ollama** | small quantised files; runs on CPUs and laptops | local development, one user |
| **TGI** | archived in March 2026 | never for new work; move to vLLM or SGLang |

**Example:** The IT-help team tries an open-weight model: `ollama run gpt-oss:20b` on a laptop for testing, `vllm serve openai/gpt-oss-120b` on one 80 GB GPU as a shared endpoint. But check the bill first: one H100 at an illustrative USD 3 an hour is USD 72 a day — more than double the assistant's USD 34 daily API bill.

> **Gotcha:** Ollama is not a production server. In Red Hat's 2025 test (one A100, Llama 3.1 8B), vLLM peaked at 793 output tokens/s against Ollama's 41. Choose by goodput (§1.3) on your own traffic, and re-run your evals when you switch engines.

### 5.2 The production stack

**In short:** Five layers: a **gateway** (who may call, and how much), a **cache-aware router** (which copy of the model), the **engines** on GPUs, an **orchestrator** (how many copies) and **metrics** (are we meeting the SLO, at what cost).

![A production stack, top to bottom. Apps call a gateway, which decides who may call and how much, with per-tenant limits and size caps. A cache-aware router picks the replica that already holds the prompt's prefix (§3.1) and balances load. Three replicas each run a serving engine (§5.1); replica 1 holds the warm prefix. Below, an orchestrator scales the replicas on queue length and KV-cache use and keeps warm spares, and metrics track TTFT, P99 inter-token latency, goodput, cache use and cost per tenant.](diagrams/llm17c_s7_serving_stack.svg)

*The engine sits in the middle. Many outages start in the layers around it.*

- **Gateway:** sign-in, per-customer rate and token limits, caps on prompt and answer length, priorities. This is **tenant fairness**: one customer's 100K-token prompts can't starve everyone else.
- **Router:** sends each request to the copy (**replica**) that already holds its prefix, and balances load. Plain round-robin scatters prefixes and wrecks the cache hit rate.
- **Orchestrator:** adds and removes replicas. Scale on queue length, KV-cache use and SLO misses — not on "GPU utilisation", which only says a kernel was running. Memory-bound decode keeps it near 100% even when all is healthy, so an autoscaler watching it fires too late, or too often.
- **Cold start:** a new 70B replica must load 140 GB of weights — 70–140 s at 1–2 GB/s — before it serves anyone. Scale ahead of the peak and keep a warm spare.
- **Metrics:** TTFT, P99 inter-token latency, goodput, queue length, KV-cache use and cost per customer. Quality comes from evals ([Ch 17b §8](#content/17b_llm_applications)).

**Example:** The IT-help assistant sends 2,000 × 7,300 = 14.6M tokens a day, about 440M a month — far below where self-hosting pays (see §5.3). So its stack is just a gateway in front of a managed API. You own the limits, a daily spend cap, a stable prompt prefix and the metrics; the provider runs everything else.

> **Gotcha:** Cap the answer length. Without a cap, one runaway request holds its cache blocks for minutes.

### 5.3 Capacity and cost

**In short:** Five steps, out loud: tokens per day → API cost → GPUs at peak → GPU cost → break-even. Self-hosting a 70B open model starts to beat a frontier API at about 2 billion tokens a month.

![A line chart of monthly cost against monthly volume, from 0 to 5 billion tokens. The API line rises at a blended USD 8.57 per million tokens. One 8 × H100 node is flat at USD 17,520 a month and crosses the API at about 2.0 billion tokens; two B200s are flat at USD 8,760 and cross at about 1.0 billion. The IT-help assistant, at about 0.44 billion, stays on the API; a chat feature with 1M requests a day, at 21.3 billion, is far to the right.](diagrams/llm17c_s5_breakeven.svg)

*The API bill grows with every token; a GPU node costs the same whatever you send. They cross at about 2 billion tokens a month.*

**How it works:** Take a chat feature with 1M requests a day, 500 input and 200 output tokens each.

1. **Tokens:** 500M input + 200M output tokens a day.
2. **API cost:** at a frontier tier's USD 4 per million input and USD 20 per million output tokens: 500 × 4 + 200 × 20 = USD 6,000 a day ≈ USD 182,500 a month.
3. **GPUs at peak:** 700M ÷ 86,400 s ≈ 8,100 tokens/s, × 3 at peak = 24,300 tokens/s. At 2 × 70B = 140 GFLOPs per token, that is ≈ 3.4 PFLOP/s. A GPU really delivers about 40% of its peak — its **MFU** (model FLOPs utilisation) — so an H100 in FP8 gives 792 TFLOPS. That is 4.3 GPUs, rounded up to 6 (two per copy): one 8-GPU node.
4. **GPU cost:** 8 GPUs × USD 3 an hour × 730 hours = USD 17,520 a month.
5. **Break-even:** the blended API price is USD 6,000 ÷ 700M ≈ USD 8.57 per million tokens. 17,520 ÷ 8.57 ≈ 2,044 million — about 2 billion tokens a month. This feature uses 21.3 billion.

- **Then add** staff, redundancy, idle hours off-peak, and the quality gap of an open model.
- **FP8, not INT4, here:** the traffic is input-heavy, so prefill dominates the maths. INT4 weight-only still multiplies in BF16 and would need 9 H100s — two nodes (§4.1).
- **Cheaper levers first:** output is two-thirds of this bill. Sending 70% of requests to a mid-price model saves 35%; prompt caching saves only 18%.

**Example:** The IT-help assistant's ≈ 440M tokens a month is far below 2 billion, so it stays on the API.

> **Gotcha:** Spec sheets often headline *sparse* FLOPs — twice the dense rate that ordinary serving gets. And size for the peak, not the average: daily traffic swings 2–3×.

### 5.4 What goes wrong

**In short:** Most incidents show up as a slow tail, a throughput collapse, out-of-memory errors under load, or quality that drifts after an "invisible" change. Each has a usual cause and a known fix. Diagnose from the P99, not the mean.

![Four checks in order for a latency incident. 1, queueing: look at queue length and KV-cache use; fix with admission control and per-tenant limits. 2, long prompts: look for long prefills; fix with chunked prefill and a smaller step budget. 3, decode: look at batch size and P99 TPOT; cap the batch at the SLO and add a copy. 4, a recent change to the model, engine, flags or chat template: evals, a canary and a rollback.](diagrams/llm17c_s5_triage.svg)

*Four checks, in order. Most incidents are found by the first two.*

| Symptom | Likely cause | Fix |
|---|---|---|
| P99 TTFT spikes, mean flat | requests queue behind long prefills, or no free cache blocks | chunked prefill (§2.3), admission control, per-customer limits |
| P99 inter-token latency spikes | another user's long prefill shares the step | a smaller step budget (§2.3) |
| Throughput collapses as users grow | the KV cache is full, so the batch shrinks | FP8 weights or cache (§4.1, §4.2); cap the context length |
| Cost per request creeps up | prompt bloat: examples and tool lists keep growing | audit prompt length; stable prefix first (§3.1) |
| Quality drops after a "harmless" change | new quantisation, engine version or chat template | task evals before and after (§4.1) |
| Wrong answer for the wrong user | semantic-cache collision | per-user keys, a higher threshold (§3.2) |
| Timeouts for minutes after a spike | slow autoscaling and cold starts | scale on queue length; warm spares (§5.2) |

- **Treat every serving change as a model change:** evals, then a canary (a small share of traffic), then the full rollout. Pin the engine version, model revision and chat template together.
- **Load-test with real lengths:** uniform test prompts hide the long tail that breaks you.

**Example:** At 10:00, P99 TTFT triples while the mean stays flat. Queue length is up and KV-cache use is 98%: one customer has started sending 100K-token prompts. Now: a per-customer token limit. Next: a 2,048-token step budget. Later: a context cap per pricing tier.

> **Gotcha:** After an engine upgrade, latency improves but tickets about wrong answers rise. Check what the model now computes — chat template, tokenizer, default quantisation or sampling — by re-running the evals on the old and new versions.

### 5.5 Choosing a configuration

**In short:** Start from the shape of your traffic. Long prompts with short answers are **prefill-bound**. Short prompts with long answers are **decode-bound**. Long prompts with long answers are **KV-bound**. Pick that shape's levers, size one copy to the latency SLO, then add copies for traffic.

![A decision tree from the shape of your traffic. Prefill-bound, long prompts and short answers, such as RAG with 7,000 tokens in and 300 out: FP8 W8A8, prefix caching, chunked prefill, no speculation. Decode-bound, short prompts and long answers, such as code with 1,000 in and 2,000 out: INT4 or FP8 weights, a batch sized to the P99 TPOT, speculation at low load. KV-bound, both long, such as contract review with 100,000 in and 5,000 out: a GQA or MLA model, an FP8 KV cache, chunked prefill and split pools at scale.](diagrams/llm17c_s5_config_tree.svg)

*Classify first. Each shape has its own levers.*

1. **Measure the shape:** P50 and P99 of prompt and answer lengths, peak requests per second, and how much of each prompt is shared.
2. **Pick the precision:** FP8 by default; FP4 on Blackwell after evals; INT4 weight-only when memory is short and decode dominates.
3. **Size one copy to the latency SLO.** More GPUs per copy lower TPOT (see §6.1).
4. **Set the batch:** the largest that still meets the P99 TPOT target.
5. **Add copies for traffic,** behind a cache-aware router.
6. **Take the cheap wins and verify:** prefix caching and, at low load, speculative decoding; then check goodput under real load, plus task evals.

**Example:** A summarisation service takes 20,000-token documents and returns 200 tokens. It is prefill-bound, so the first levers are FP8 W8A8 (faster prefill maths), prefix caching for the shared instructions, and chunked prefill so long documents don't freeze other streams. Skip speculative decoding: with short answers there is little decode time to save.

> **Gotcha:** The classic mistake is optimising the phase you aren't bound by — such as INT4 weight-only quantisation for a prefill-heavy RAG service.

---

## 6 · Scaling Across GPUs

When a model and its cache don't fit on one GPU, you split the model; when one copy can't serve all the traffic, you copy it. Training splits work in similar ways ([Ch 17 §7.2](#content/17_llm)); here the goal is fast answers.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 6.1 | Tensor, pipeline and expert parallelism | four ways to spread a model, and what each buys | Deeper |
| 6.2 | How many GPUs, and which chips | memory first, then bandwidth | Deeper |
| 6.3 | Splitting prefill and decode | separate GPU pools for the two phases | Deeper |

**How they connect:** 6.1 is the menu of splits. 6.2 uses it to count GPUs per copy. 6.3 splits the work by phase instead of by weights.

### 6.1 Tensor, pipeline and expert parallelism

**In short:** **Tensor parallelism (TP)** splits every layer across GPUs: faster tokens, but the GPUs talk twice per layer. **Pipeline parallelism (PP)** gives each GPU a run of whole layers: it fits bigger models with little talk, but no request gets faster. **Expert parallelism (EP)** spreads an MoE model's experts. **Replicas** copy the whole model for more throughput.

![Four panels. Tensor parallel: two GPUs each hold half of every layer and all-reduce twice per layer, so tokens come faster but the GPUs must sit in one server. Pipeline parallel: GPU 0 holds layers 1–40 and GPU 1 layers 41–80, in different servers, passing activations once per step; it fits bigger models, but no request gets faster. Expert parallel: a router sends each token to the GPUs holding its experts, an all-to-all in every MoE layer. Replicas: full copies behind a load balancer add throughput, not speed. Links, one way: NVLink 450 or 900 GB/s, InfiniBand 50 GB/s.](diagrams/llm17c_s3_parallelism.svg)

*One model, four layouts. Tensor parallelism talks in every layer, so it needs NVLink; pipeline stages talk once per step, so they can sit in different servers.*

- **NVLink and InfiniBand:** NVLink joins the GPUs inside one server — 450 GB/s each way on an H100. InfiniBand joins servers — about 50 GB/s.
- **TP:** each GPU reads only its slice of every weight, so bandwidth adds up and decode speeds up (§1.1). The cost is an **all-reduce** — summing partial results across GPUs — twice per layer, for every token.
- **PP:** a request visits the stages in turn, so it is no faster. Stages sit idle unless many requests are in flight.
- **EP:** each GPU holds a few experts ([Ch 17 §6.5](#content/17_llm)). Every MoE layer sends tokens to their experts' GPUs and back (an **all-to-all**). One popular expert makes its GPU the one everyone waits for.
- **Replicas:** full copies behind a load balancer. More throughput, same latency.

**Example:** Llama 3.3 70B has 80 layers. At batch 64 on two GPUs, one all-reduce carries 64 × 8,192 × 2 bytes = 1 MiB. TP = 2 needs 160 of them per step: about 0.37 ms over NVLink but 3.4 ms over InfiniBand, against a 10–20 ms decode step. PP = 2 needs one 1 MiB hand-off: microseconds. So TP stays inside one server; PP and EP can cross servers. DeepSeek spreads its 671B MoE model's experts over 32-GPU units for prefill and 144-GPU units for decode.

The rule is **split to fit, replicate to scale.** If a 70B model at TP = 4 meets its latency target and traffic doubles, add a second replica. TP = 8 would add all-reduce rounds for a latency gain you don't need.

> **Gotcha:** NVLink's headline 900 GB/s on the H100 adds both directions together. One transfer gets 450 GB/s.

### 6.2 How many GPUs, and which chips

**In short:** Memory first: the weights plus the KV cache at peak must fit in about 90% of the chips' memory. Then check speed: bandwidth per chip sets decode's ceiling against your TPOT target. Newer chips mostly add memory and bandwidth; Google's TPU7x (Ironwood) is in the same class as the B200.

![Chips per copy for Llama 3.3 70B in FP8 plus a cache for 64 chats of 8K tokens, 225 GiB in all. H100, 80 GB at 3.35 TB/s: 4 chips, about 191 tokens/s, 89 chats fit. H200, 141 GB at 4.8 TB/s: 2 chips, about 137 tokens/s, 75 chats. B200, 180 GB at 8 TB/s: 2 chips, about 229 tokens/s, 103 chats. TPU7x, 192 GiB at 7.38 TB/s: 2 chips, about 211 tokens/s, 112 chats.](diagrams/llm17c_s6_chips_per_copy.svg)

*Fewer, bigger chips mean less traffic between GPUs and more room for the cache.*

**How it works:** Three steps:

1. **Memory:** chips per copy ≥ (weights + cache at peak) ÷ usable memory per chip. Round up to a TP size that divides the KV heads — 1, 2, 4 or 8 for Llama 3 70B.
2. **Speed:** decode ceiling = bandwidth ÷ bytes each chip reads per step. It must beat the TPOT target with room to spare.
3. **Copies** = peak requests per second ÷ one copy's goodput, plus a spare.

**Example:** Llama 3.3 70B in FP8 (65 GiB) plus a cache for 64 conversations of 8K tokens (160 GiB) needs 225 GiB. That is 4 H100s, or 2 H200s, B200s or TPU7x chips. Four H100s decode one request faster than two H200s — ≈ 191 against ≈ 137 tokens/s — because their bandwidth adds up and each reads only 17.5 GB. But they cost twice the chips, and two B200s beat them on both room and speed. Bigger models need a whole server: DeepSeek-V3 in FP8 is about 671 GB, more than eight H100s hold (640 GB), but it fits on eight H200s (1,128 GB).

> **Gotcha:** More GPUs per copy stop helping at some point. Beyond TP = 8, Llama 3 70B's 8 KV heads must be copied, so the cache per GPU stops shrinking. Use the smallest split that fits and meets the latency target.

### 6.3 Splitting prefill and decode

**In short:** Prefill is compute-bound and bursty; decode is memory-bound and long-lived. **Disaggregated serving** runs them on separate GPU pools and ships each request's KV cache from the prefill pool to the decode pool.

![A router sends each request to a prefill pool, which ships the KV cache to a decode pool that streams the answer. For a 10,000-token prompt on Llama 3 70B the cache is 3.3 GB, and the prefill takes about 1.5 s. Moving it takes about 7 ms over NVLink (free), 66 ms over InfiniBand (fine), 0.26 s over 100 Gb Ethernet (marginal) and 2.6 s over 10 Gb Ethernet, longer than the prefill itself (ruinous).](diagrams/llm17c_s2_disaggregation.svg)

*Moving a 10K-token prompt's cache is free over NVLink, fine over InfiniBand, and slower than the prefill itself over 10 Gb Ethernet.*

- **What it buys:** no prefill bursts inside decode streams, and each pool sized and tuned on its own: prefill to prompt volume, decode to the number of streams. The mix is written **xPyD** (x prefill workers, y decode workers).
- **The catch:** transfer time = prompt tokens × KV bytes per token ÷ link bandwidth. It adds to TTFT, and it must be small next to the prefill.
- **Evidence:** DistServe (2024) served up to 7.4× more requests within its latency targets.
- **Not the same as §6.1:** TP, PP and EP split one model's weights; disaggregation splits the phases.

**Example:** Llama 3 70B at 320 KiB per token: a 10K-token prompt has a 3.3 GB cache, and prefilling it takes about 1.5 s on two H100s. Moving it takes ≈ 7 ms over NVLink, but ≈ 2.6 s over 10 Gb Ethernet — longer than the prefill itself.

> **Gotcha:** Proposing disaggregation for a small service is a weak answer. Without large traffic and a fast link, chunked prefill on one pool (§2.3) gets most of the benefit.

---

## 7 · Special Workloads

Two kinds of traffic change the arithmetic of the earlier sections: reasoning models, which write thousands of hidden tokens, and many fine-tuned versions of one model.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 7.1 | Serving reasoning models | hidden thinking costs wait time, capacity and money | Deeper |
| 7.2 | Serving many LoRA adapters | fifty fine-tunes for about the price of one | Deeper |

**How they connect:** Both reuse the core ideas. 7.1 is decode (§1.1) at extreme length; 7.2 is batching (§2.1) with a small twist per request.

### 7.1 Serving reasoning models

**In short:** A reasoning model writes hundreds to thousands of hidden **thinking tokens** before its answer ([Ch 17 §5.6](#content/17_llm)). Each one costs a decode step, a batch slot and cache memory. So the **thinking budget** sets the wait, the capacity and the cost.

![Two bar charts for one replica at 25 ms per token and 3,000 output tokens per second, with 300-token answers. No thinking: first visible word after 0.3 s, 10 answers per second. Low, 200 thinking tokens: 5.3 s, 6 per second. Medium, 2,000: 50.3 s, 1.3 per second. High, 8,000: 3.3 minutes, 0.36 per second. High effort decodes 27.7 times the tokens, so it needs about 28 times the GPUs for the same traffic.](diagrams/llm17c_s5_thinking_budget.svg)

*More thinking means a longer wait for the first visible word, and fewer answers per GPU.*

- **Hidden tokens are real decode:** each takes as long as an answer token, and APIs bill it as output ([Ch 17b §2.3](#content/17b_llm_applications)).
- **The wait moves into decode:** at 25 ms a token, every 1,000 thinking tokens adds 25 s before the first visible word. Set SLOs on the **time to first visible token** and the time to the full answer.
- **Capacity falls:** answers per second ≈ a replica's output tokens per second ÷ tokens decoded per answer. Long requests also hold their cache longer.
- **The dial:** an effort level (low to high), or a hard cap such as vLLM's `thinking_token_budget`. Send easy requests to low effort or a non-reasoning model.

**Example:** One replica of two H100s (an illustrative USD 6 an hour) makes 3,000 output tokens/s; answers are 300 tokens.

| Thinking per answer | Tokens decoded | Answers/s | GPU cost per 1,000 answers |
|---|---|---|---|
| off | 300 | 10 | USD 0.17 |
| low: ≈ 200 | 500 | 6 | USD 0.28 |
| medium: ≈ 2,000 | 2,300 | 1.3 | USD 1.28 |
| high: ≈ 8,000 | 8,300 | 0.36 | USD 4.61 |
| routed: 80% low, 20% medium | 860 on average | 3.5 | USD 0.48 |

Medium effort decodes 2,300 tokens instead of 300: about 7.7× fewer answers per replica and 7.7× the GPU cost per answer. Routing keeps medium effort for the hard 20%, at 2.7× the capacity of medium everywhere.

> **Gotcha:** Thinking shares the answer-length cap. A small cap ends mid-thought — billed, with an empty answer and finish reason "length". A wrong reasoning parser in the engine can also leave the answer empty. Keep the thinking budget well below the cap.

### 7.2 Serving many LoRA adapters

**In short:** Keep **one** copy of the base model on the GPUs and apply a small **LoRA adapter** per request. Requests with different adapters share one batch, so 50 fine-tunes cost about one deployment, not 50.

![One 70B base model of 140 GB is loaded once. A batch mixes requests R1 to R5 that use adapters A, B, A, C and B. The base does one shared multiply, W·x, for the whole batch; each request adds its own small term, B·A·x, from an adapter of 33–131 MB. For 50 customers, 50 merged copies need 7 TB, about 100 H100s; one base plus 50 adapters needs 140 GB + about 6.6 GB, 2 H100s.](diagrams/llm17c_s7_multilora.svg)

*The base model is loaded once; each request brings its own small adapter, and one batch mixes customers freely.*

**How it works:** LoRA trains two thin matrices, B and A, beside some of the frozen base model's weight matrices ([Ch 17 §5.8](#content/17_llm); how to train them: [Ch 17b §10.2](#content/17b_llm_applications)). In a batch, the big multiply W·x is shared by every request. Each request then adds its own small term B·A·x. Batched kernels (Punica and S-LoRA, 2023) run many different adapters in one step, so continuous batching keeps its throughput.

- **Adapter size:** rank 8 on a 70B model's query and value matrices is about 16.4M parameters — 33 MB, 0.02% of the base. Rank 16 on four attention matrices is about 131 MB.
- **Paging adapters:** busy adapters sit in GPU memory, recent ones in CPU memory, the rest on disk. Loading a cold one adds latency to that request.
- **Merge instead** when one customer has enough traffic to fill its own replicas: fold the adapter into the weights, with no per-request overhead.

**Example:** 50 customers each want their own fine-tune of a 70B model. Fifty merged FP16 copies need 7 TB — about 100 H100s before any cache. One base plus 50 rank-16 adapters needs 140 GB + ≈ 6.6 GB, mostly parked in CPU memory: two H100s, plus replicas for traffic.

> **Gotcha:** vLLM's `--max-loras` defaults to one adapter per batch. Requests for a second adapter wait, which shows up as hidden queueing in P99 TTFT. Size it to your customer mix.

---

## 8 · Cheat Sheet

Everything worth quoting, on one page: the numbers (8.1), the takeaways to remember (8.2) and the whole chapter in one picture (8.3).

### 8.1 Numbers worth knowing

Say "roughly": these shift with every hardware generation.

| Thing | Rough number | Section |
|---|---|---|
| Decode ceiling, one request | bandwidth per GPU ÷ weight bytes per GPU: 70B FP16 on 2 × H100 ≈ 48 tokens/s | §1.1 |
| GPU memory and bandwidth | H100 80 GB at 3.35 TB/s · H200 141 GB at 4.8 TB/s · B200 180 GB at 8 TB/s | §6.2 |
| KV cache, Llama 3 70B | 320 KiB per token: 2.5 GiB at 8K tokens, 40 GiB at 128K | §1.2 |
| Total time per answer | TTFT + TPOT × (N − 1) | §1.3 |
| Chat targets | TTFT under 1 s, TPOT under 60 ms; people read 4–7 tokens/s | §1.3 |
| Batching | batch 1 → 96: ≈ 50× the total output, each user ≈ 2× slower | §2.1 |
| PagedAttention | KV memory used for real tokens: 20–38% → over 90% | §2.2 |
| Speculative decoding | α 0.8, k 4 → ≈ 3.4 tokens per target pass | §3.3 |
| FP8 vs BF16 on an H100 | 1,979 vs 989 dense TFLOPS | §4.1 |
| Cold start, 70B replica | 140 GB at 1–2 GB/s ≈ 70–140 s | §5.2 |
| Break-even | ≈ 2 billion tokens a month for one 8 × H100 node at USD 3 per GPU-hour | §5.3 |
| Moving a 3.3 GB KV cache | ≈ 7 ms over NVLink, ≈ 2.6 s over 10 Gb Ethernet | §6.3 |
| Thinking tokens | 1,000 × 25 ms = 25 s before the first visible word | §7.1 |

### 8.2 Key takeaways

1. **Prefill is compute-bound and sets TTFT; decode is memory-bound and sets TPOT.** One stream's speed ≈ bandwidth per GPU ÷ weight bytes per GPU (§1.1).
2. **The KV cache usually sets the batch,** so it sets the cost per token (§1.2).
3. **Sell goodput, alert on the P99.** Throughput is what GPUs make; goodput is what you can promise (§1.3).
4. **Keep the GPU full without stalls:** continuous batching on paged memory, plus chunked prefill (§2.1–§2.3).
5. **Skip work:** stable prompt parts first for the prefix cache; semantic caches only where a wrong answer is cheap (§3.1, §3.2).
6. **Speculative decoding is lossless** and helps most at low load (§3.3).
7. **Weight-only INT4 speeds decode; FP8 W8A8 speeds both.** Judge the damage with task evals, not perplexity (§4.1).
8. **Quantise first, distil for narrow tasks, prune last** (§4.3).
9. **Use a standard engine:** vLLM by default; scale on queue length and KV-cache use, not GPU utilisation (§5.1, §5.2).
10. **Do the cost arithmetic out loud:** break-even is about 2 billion tokens a month; start on the API (§5.3).
11. **Classify the traffic first, and treat every serving change as a model change** (§5.4, §5.5).
12. **Split to fit, replicate to scale** (§6.1).
13. **Reasoning models move the wait into decode.** Budget the thinking per route (§7.1).

### 8.3 One-page summary

The whole chapter in one picture: one request's path, three points per section, and the numbers to quote. Use it for a last look before an interview.

![A one-page summary of Chapter 17c. Top: a request passes the gateway, router, scheduler, KV cache and model runner, and tokens stream back; it is measured by TTFT, TPOT, throughput and goodput. Eight tiles. 1: prefill is compute-bound, decode memory-bound, and the KV cache sets the batch. 2: continuous batching, PagedAttention, chunked prefill. 3: an exact prefix cache, a semantic cache that can be wrong, lossless speculative decoding. 4: INT4 weight-only speeds decode only, FP8 speeds both; quantise before distilling or pruning. 5: vLLM behind a gateway and router; scale on queue and cache use; break-even near 2 billion tokens a month. 6, deeper: split to fit, replicate to scale. 7, deeper: budget the thinking; many LoRA adapters on one base. 8, rules of thumb: classify the traffic, read the P99, treat every serving change as a model change. Bottom: the numbers to quote.](diagrams/llm17c_summary.svg)

*Sections 1–5 are the core path; 6–7 go deeper. Each tile holds the three points to remember from its section.*

---

**Previous:** [Chapter 17b — Building with LLMs](#content/17b_llm_applications) | **Next:** [Chapter 18 — AI Agents and Tool Use](#content/18_ai_agents)
