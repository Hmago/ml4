# Deep Learning & LLMs — The Playbook

> A decision-oriented quick reference for Ch 14–20. Skim during interview prep; grep during a real on-call. Recipes, defaults, decision trees, diagnostic flowcharts, and the numbers worth memorising.

This is **not** a textbook chapter. The why-and-how is in Ch 14 (Neural Networks), Ch 16 (Deep Learning Reference), Ch 17 (LLMs — how they work), **Ch 17b (LLMs — how you use them)**, **Ch 17c (LLM Systems — serving, scaling, evaluation)**, Ch 18 (AI Agents), **Ch 18b (Agents in Production)**, Ch 19 (Frameworks), **Ch 19b (Hands-on Lab)**, Ch 20 (2026 Landscape). This is the index of decisions you make most often, in the order you make them.

Need a study order instead? The learning tracks, the L1–L4 depth ladder and the 18-rung coding ladder are in the **Section map** at the top of [Ch 16](#content/16_deep_learning); **P13** below is the one-page checklist with links to every must-know topic. Model names, prices and benchmark tables date within months, so this playbook is a **December 2026** snapshot (checked 3 December 2026); the *shapes* (decoder-only, MoE, RAG, the serving levers, the agent loop) age much more slowly.

---

## Contents

- [P1. The 90-Second Field Map](#p1-the-90-second-field-map)
- [P2. Frontier Models Cheat Card (December 2026)](#p2-frontier-models-cheat-card-december-2026)
- [P3. "Which Model?" Decision Tree](#p3-which-model-decision-tree)
- [P4. Training a Neural Network — Defaults & Recipes](#p4-training-a-neural-network--defaults--recipes)
- [P5. Fine-Tuning Recipes](#p5-fine-tuning-recipes)
- [P6. LLM Serving — Cost / Latency / Quality](#p6-llm-serving--cost--latency--quality)
- [P7. RAG Playbook](#p7-rag-playbook)
- [P8. Agent Playbook](#p8-agent-playbook)
- [P9. Framework Picker](#p9-framework-picker)
- [P10. Diagnostics — When Things Break](#p10-diagnostics--when-things-break)
- [P11. Numbers Worth Memorising](#p11-numbers-worth-memorising)
- [P12. Interview Soundbites](#p12-interview-soundbites)
- [P13. Must-Know Checklist and Code Ladder](#p13-must-know-checklist-and-code-ladder)

---

## P1. The 90-Second Field Map

```
   TRAINING TIME                                      INFERENCE TIME
   ─────────────                                      ──────────────
   Data ──► Tokenise ──► Pretrain ──► Post-train ──►  [LLM] ──► Reason / generate
            (BPE)        (next-token)  ( SFT  →                   ▲   │
                                         RLHF/                     │   │
                                         DPO  →                    │   ▼
                                         RLAIF )                   │  Tools / RAG /
                                                                   │  Computer-use
                                                                   │
   Compute:                                                       Compute:
   • TPU7x / H100 / B200                                          • vLLM / SGLang
   • Megatron / FSDP / DeepSpeed                                  • PagedAttention
   • Mixed precision (BF16)                                       • KV-cache reuse
                                                                  • Speculative decoding
```

If you can sketch this on a whiteboard, you can answer 80% of "how does an LLM work end-to-end" interview questions.
![The 90-second training vs inference field map](diagrams/play00_fieldmap_ai.png)

What the map compresses — say these out loud when you draw it:

- **"Data" is a pipeline, not a box.** Crawl → extract text → language ID → quality filters → deduplicate → PII/safety → mix domains → decontaminate → order and anneal. Most of a model's quality comes from here, not from the architecture ([Ch 17 §8.1](#content/17_llm)).
- **Post-training has a second branch.** SFT, then preference tuning (DPO / RLHF / RLAIF) *or* reinforcement learning on answers a program can check (RLVR, optimised with GRPO) — that is how reasoning models are made. You pick by the feedback you have ([Ch 17 §5.6 and §9.5](#content/17_llm)).
- **Inside "[LLM]" is one repeated block:** RMSNorm → attention (RoPE, grouped-query, FlashAttention) → RMSNorm → SwiGLU feed-forward, each with a residual. A mixture-of-experts model swaps the feed-forward for many experts plus a router ([Ch 17 §7.6](#content/17_llm)); pictures and audio enter as extra tokens ([Ch 17 §7.7](#content/17_llm)).

---

## P2. Frontier Models Cheat Card (December 2026)

Memorise the *shape*, not the names or digits — they drift monthly. Facts below are from vendor pages as summarised in [Ch 20 §1.1](#content/20_2026_landscape) and [Ch 17b §12.1](#content/17b_llm_applications), checked 3 December 2026; where a vendor page and this card disagree, trust the vendor page.

```
   CLOSED-WEIGHT FRONTIER (three labs × three tiers; USD per 1M tokens, in / out)
   ──────────────────────────────────────────────────────────────────────────────
   OpenAI      GPT-6.2 Astra 8/40 (flagship) · GPT-6.2 Sol 2/10 (everyday) ·
               GPT-6.1 Terra 1/5 · GPT-6 Luna 0.10/0.50 (small)      1.05M ctx
   Anthropic   Claude Fable 5.2 8/40 (most capable) · Opus 5.5 4/20 ·
               Sonnet 5.5 2/10 · Haiku 5.5 0.10/0.50 (small)            1M ctx
   Google      Gemini 4 Carbon 4/20 · Neon 3/15 · Hydrogen 1.50/7.50 ·
               3.5 Flash-Lite 0.30/2.50 (small); Argon routes to Carbon
               from 15 Dec 2026                                         1M ctx
   SpaceXSI    Grok 4.7 2/6                                           500K ctx

   OPEN-WEIGHT (sparse-MoE era — total / active parameters)
   ────────────────────────────────────────────────────────
   Kimi K3.1 Pro      2.8T / 104B         1M ctx, ships in 4-bit          custom licence
   Qwen3.8            2.4T / 95B; 27B     262K, up to ≈ 1M (Alibaba)      custom; 27B is Apache 2.0
   DeepSeek V4-Pro    1.6T / 49B          1M ctx (V4-Flash 284B / 13B)    MIT
   Muse Spark Open    816B / 42B          1M ctx, multimodal (Meta)       Muse licence, limited commercial
   Mistral Large 4    1T / 49B            1M ctx                          modified MIT (hosting needs a licence)
   Llama 4 Scout      109B / 17B          10M ctx *advertised*            Llama community licence
   gpt-oss-120b       117B / 5.1B         fits one 80 GB GPU (4-bit)      Apache 2.0
   Gemma 4            E2B–31B, 26B MoE    small multimodal, 128K–256K     Apache 2.0

   ON-DEVICE
   ─────────
   Gemini Nano        Android (Nano 4 is built on Gemma 4)
   Apple AFM 3        iOS / macOS: Core 3B; Core Advanced 20B in flash, 1–4B active
   Phi Silica         Copilot+ PC NPUs
   Gemma 4 E2B / E4B  phones and laptops, open weights
   Llama 3.2 1B/3B    open-weight reference
```

**How to read it.** Pick the tier first: within a lab the top tier costs 80× the small one; the labs' mid tiers sit within 2×. No model leads every leaderboard, and each lab's launch table uses its own harness, so compare two scores only when they come from the *same* table. Context is ~1M tokens at the frontier; the 10M Scout figure is advertised, and *effective* length is shorter ([Ch 17 §7.5](#content/17_llm)). The open models trail the closed frontier by ~4 months and are mostly large MoE: **memory follows the total parameters, compute follows the active ones** ([Ch 17 §7.6](#content/17_llm)). Chat models read text and images; images, video and voice come from separate generators ([Ch 17 §7.7](#content/17_llm)).

---

## P3. "Which Model?" Decision Tree

```
   What's the job?
      │
      ├── Data must stay in-house / on a phone   → self-host open weights (Qwen3.8, DeepSeek V4,
      │                                            gpt-oss) or on-device (Gemini Nano, AFM 3, Gemma 4)
      ├── Chat, RAG answers, everyday tool use   → mid tier, low effort: GPT-6.2 Sol /
      │                                            Claude Sonnet 5.5 / Gemini 4 Hydrogen
      ├── Classify, extract, route at volume     → small tier: GPT-6 Luna / Haiku 5.5 /
      │                                            Gemini 3.5 Flash-Lite
      ├── Multi-file code, long agentic tasks    → Opus 5.5 / GPT-6.2 Sol or Astra / Gemini 4 Carbon,
      │                                            inside a harness (Claude Code / Codex / Copilot)
      ├── App with no API (browser / desktop)    → computer-use tool in a sandbox — API first
      ├── Hardest reasoning and research         → top tier, effort raised: GPT-6.2 Astra /
      │                                            Claude Fable 5.2 / Gemini 4 Carbon
      ├── A whole set of long documents          → retrieve first; a ~1M window only if all must be read
      ├── Real-time voice                        → full-duplex: GPT-Live-1 / Gemini 4 Live / ElevenLabs
      ├── Image gen (production)                 → GPT-Image-2.6 / Nano Banana 2.1 / FLUX.2
      ├── Video gen with audio                   → Gemini Omni 1.2 Flash / Veo 3.1 (Sora is shut)
      └── Bulk inference, cost dominates         → small tier + batch API, or self-host open weights
```

**Default for prototyping**: a mid tier at low effort (GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen); move work down a tier where evals pass, up where they fail ([Ch 20 §1.2](#content/20_2026_landscape)). Reasoning depth is a dial (`reasoning.effort` / `output_config.effort` / `thinking_level`) billed as output: start low, raise it only on the hard cases. Keep a second vendor (Argon → Carbon on 15 December, at 14 days' notice).
![Which model? An eleven-branch decision tree](diagrams/play00_modeltree_ai.png)

*Older snapshot: the logic holds; take today's model names from the tree above.*

---

## P4. Training a Neural Network — Defaults & Recipes

### Sane defaults for "I'm starting a deep learning project"

| Choice | Default | When to deviate |
|---|---|---|
| **Optimizer** | AdamW | SGD+momentum (well tuned) for ImageNet-style CNNs; Muon / Adafactor / Lion are the 2024–26 alternatives |
| **Learning rate** | 3e-4 (Karpathy's constant) for small models | Smaller as models grow (≈1.5e-4 at 70B, ≈8e-5 at 405B in Llama 3); 1e-5 to 5e-5 to fine-tune a Transformer |
| **LR schedule** | Linear warmup + cosine decay to ~10% of peak ([Ch 16 §1.3](#content/16_deep_learning)) | Warmup 3–10% of steps for fine-tuning and small runs, but only ~0.1–2% for LLM pre-training; warmup–stable–decay for long runs |
| **Batch size** | Largest that fits, then re-tune LR: SGD ∝ batch, Adam ∝ √batch (both only starting points) | Does not fit? Gradient accumulation: effective batch = micro-batch × steps × GPUs, divide each loss by k ([Ch 16 §1.9](#content/16_deep_learning)) |
| **Precision** | BF16 mixed precision with FP32 master weights | FP16 needs loss scaling, BF16 does not; FP8 is used in some of the largest recent training runs; INT8/INT4 are mainly for inference |
| **Weight decay** | 0.1 for LLM pre-training (0.01–0.1 with AdamW), 1e-4 for CNNs with SGD | Skip biases and norm gains; 0 if the model is underfitting |
| **Gradient clipping** | Global norm 1.0 | Lower (0.5) if loss spikes |
| **Dropout** | 0 for LLM pre-training; 0.1 for small Transformers and fine-tuning | 0.3–0.5 on large fully-connected layers in older nets |
| **Init** | He / Kaiming (2/fan_in) for ReLU, Xavier (2/(fan_in+fan_out)) for tanh; Transformers: normal std 0.02, zero biases, residual out-projections scaled by 1/√(2L) ([Ch 16 §1.8](#content/16_deep_learning)) | PyTorch's `nn.Linear` default is neither — fine only because norm layers repair the scale; call `kaiming_normal_` for deep plain ReLU stacks |
| **Activation** | ReLU (CNNs), GELU (BERT, GPT-2, ViT) | SwiGLU is the default in open LLMs (Llama, Qwen, DeepSeek), with hidden width ≈ 8d/3 to match a 4d FFN's parameters |
| **Normalisation** | BatchNorm (CNNs), LayerNorm (classic Transformers) | RMSNorm, pre-norm, in most modern LLMs |
| **Loss** | Cross-entropy (label smoothing 0.1 for classification) | MSE for regression; focal loss for heavy imbalance |
| **Evaluate** | The final weights | EMA of the weights (decay 0.999–0.9999) for diffusion, GANs and many vision recipes; LLM pre-training usually skips it ([Ch 16 §1.9](#content/16_deep_learning)) |

### Diagnostic flow when training won't converge

```
   Loss is NaN / Inf
      │
      ├── Check input data — any NaN in features / labels?
      ├── Reduce learning rate 10×
      ├── Add gradient clipping (1.0)
      ├── Switch FP16 → BF16
      └── Check loss function — log(0)? divide-by-zero?

   Loss decreases on train but plateaus on val (overfitting)
      │
      ├── More data first (always cheapest fix)
      ├── Add weight decay / dropout
      ├── Augmentation (image: flip/crop; text: paraphrase)
      ├── Reduce model size
      └── Early stopping on val loss

   Loss flat from step 0 (not learning)
      │
      ├── LR too low? Try 10× higher
      ├── LR too high? Try 10× lower (most common)
      ├── Bug in label — predict the labels themselves; should overfit
      ├── Bug in dataloader — print one batch
      ├── Init too small / too large in a deep net — print activation std per layer
      └── Architecture broken — overfit a single batch first

   Train loss spikes intermittently
      │
      ├── Lower learning rate
      ├── Tighten gradient clipping
      ├── Check for outlier batches (extreme labels)
      ├── BF16 instead of FP16
      └── LLM-scale runs: AdamW β₂ = 0.95, QK-norm, rewind to an earlier
          checkpoint and skip the batches around the spike (Ch 17 §8.3)

   CUDA out of memory while training
      │
      ├── Count first: mixed-precision AdamW = 16 bytes/param (2+2+12),
      │     so a 7B model needs 112 GB before activations
      ├── States alone do not fit → shard (FSDP / ZeRO-3) or use LoRA
      ├── Activations too big → smaller micro-batch + gradient accumulation
      ├── Still too big → activation checkpointing (≈ +33% compute)
      └── Attention scores huge at long sequences → FlashAttention

   Accurate, but a tiny invisible change flips the answer
      │
      ├── Adversarial example (FGSM: x + ε·sign(∇ₓL)) — random noise will NOT reveal it
      ├── Test with PGD, not just one FGSM step
      └── Adversarial training (≈ K+1× cost, some clean accuracy lost);
          randomized smoothing for a certified radius; beware gradient masking
```

Where each lives: weight init and activations [Ch 16 §1.8](#content/16_deep_learning); accumulation, checkpointing, EMA and the 16-byte budget [Ch 16 §1.9](#content/16_deep_learning); adversarial examples [Ch 16 §2.7](#content/16_deep_learning); depthwise-separable convolutions for phones and cameras [Ch 16 §2.6](#content/16_deep_learning) (about 8–9× fewer multiply-adds for 3×3 filters, ~1 point of ImageNet accuracy in MobileNet v1).

### The "always do these first" sanity checks

1. **Overfit a single batch.** If your model can't drive loss to ~0 on 4 examples, the model is broken. Don't tune hyperparameters yet.
2. **Predict the labels.** Feed labels as features. Model should reach ~0 loss instantly. If not, there's a data bug.
3. **Print one batch.** Look at shapes, dtype, value ranges. A large share of "model is broken" issues are dataloader bugs.
4. **Run with 1 worker, no shuffling.** Reproducible failures debug faster.
5. **Disable augmentation, regularisation, schedulers.** Get to a stupid model that learns. Add complexity back one at a time.

---

## P5. Fine-Tuning Recipes

### When to fine-tune at all

```
   Question:  "Can I get the behaviour I want with prompting + RAG + tools?"
              │
              ├── Yes  → don't fine-tune. Cheaper, faster, easier to update.
              │
              └── No   → consider fine-tuning — behaviour, not facts (facts go in RAG):
                          • A style / format / narrow skill the prompt can't capture
                          • You need offline / on-device inference
                          • A small tuned model must replace a big one (hot-path cost, latency)
```

No golden set, no fine-tune. OpenAI's self-serve fine-tuning closes to new jobs on 15 December 2026: plan on open weights + TRL/PEFT ([Ch 17b §9.1](#content/17b_llm_applications)).

### LoRA / QLoRA defaults (Hugging Face TRL + PEFT)

| Hyperparameter | Default | Notes |
|---|---|---|
| Rank `r` | 16 | 8 is often enough; 64+ adds capacity (closer to full fine-tuning) with diminishing returns ([Ch 17b §9.2](#content/17b_llm_applications)) |
| `lora_alpha` | 32 (= 2× r) | Most public recipes use this ratio |
| `lora_dropout` | 0.05 | Only matters on very small datasets |
| `target_modules` | `["q_proj", "v_proj"]` | Adding `k_proj`, `o_proj`, FFN layers (`gate_proj`, `up_proj`, `down_proj`) helps quality at ~2× cost |
| Learning rate | 1e-4 to 2e-4 | ~10× higher than full fine-tune |
| Epochs | 1–3 | Stop when the held-out loss stops falling |
| Batch size | as large as fits | Use gradient accumulation if OOM ([Ch 16 §1.9](#content/16_deep_learning)) |
| Quant for QLoRA | NF4 (4-bit) | Base *stored* ~4× smaller (70B: 140 → ~35 GB); the adapters still *train* in 16-bit |

### SFT → DPO → RLHF — when each pays off
![SFT to DPO to RLHF, cost versus payoff ladder](diagrams/play00_sftdpo_ai.png)

| Stage | What it does | Cost | Pay off |
|---|---|---|---|
| **SFT** (Supervised) | Teach format, basic capability | Cheap | Always. Skip and you have no foundation. |
| **Rejection sampling** | Sample N answers, keep the best, SFT on the winners | Cheap | Easy gain over plain SFT; stacks with DPO (Llama 3 did both). |
| **DPO** | Align with preferences, no reward model | Medium | Often enough; what most teams ship. |
| **KTO / SimPO / ORPO** | DPO cousins: thumbs-up/down labels only / no reference model / SFT and alignment in one stage | Low–Medium | When your feedback is unpaired, or you want fewer moving parts. |
| **RLHF** (PPO + reward model) | Strongest alignment but complex | High | Worth it for top-of-leaderboard chasing. |
| **RLAIF** | AI feedback replaces humans | Medium | Scales when human labels are scarce. |
| **Constitutional AI** | Self-critique against principles | Low–Medium | Anthropic-style; less labelling. |
| **RLVR + GRPO** | RL on answers a program can check (tests, exact match); GRPO uses the group's mean score as the baseline, so no critic | High | Maths, code and reasoning models (DeepSeek-R1 recipe). |

Pick by **the feedback you actually have** ([Ch 17 §9.5](#content/17_llm)): demonstrations → SFT; chosen/rejected pairs → DPO; thumbs up/down → KTO; an automatic checker → RLVR with GRPO; only a written rulebook → RLAIF. The follow-up interviewers ask is *reward hacking* — the model scores well without doing the thing (verbosity is the commonest hack); a KL penalty and a held-out gold metric are the defences. Both DPO and GRPO are covered in depth in Ch 17 ([§9.3](#content/17_llm), [§9.4](#content/17_llm)).

### Hello world — LoRA SFT

```python
# TRL 1.x + PEFT; it_tickets.jsonl holds chat-format examples
from datasets import load_dataset
from trl import SFTTrainer, SFTConfig
from peft import LoraConfig

dataset = load_dataset("json", data_files="it_tickets.jsonl", split="train")
lora = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                  target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM")
trainer = SFTTrainer(
    model="meta-llama/Llama-3.1-8B-Instruct",
    train_dataset=dataset,
    peft_config=lora,
    args=SFTConfig(output_dir="./lora-out", num_train_epochs=1, learning_rate=2e-4),
)
trainer.train()
trainer.save_model()   # saves only the adapter (~10–20 MB here), not the 16 GB base
```

---

## P6. LLM Serving — Cost / Latency / Quality

### Levers in priority order
![Nine LLM serving cost and latency levers, ranked](diagrams/play00_levers_ai.png)

| Lever | Typical impact | Where it lives |
|---|---|---|
| **Prompt caching** | About 90–97.5% cheaper on cached prefix tokens (reads billed at 2.5–10% of the input price); writes can cost more | Provider feature — automatic at OpenAI and Gemini, `cache_control` at Anthropic; only an exact *prefix* hits, so put everything variable (timestamps, user IDs) last ([Ch 17b §3.2](#content/17b_llm_applications), [Ch 17c §2.4](#content/17c_llm_systems)) |
| **Model routing / cascade** | 50–85% cost cut | App layer — easy queries to a small tier (Luna / Haiku / Flash-Lite), hard ones to Sol / Sonnet / Astra / Fable ([Ch 17b §1.3](#content/17b_llm_applications)) |
| **Batching** | 50% via batch APIs | OpenAI, Anthropic and Google (Grok: 20%) |
| **Lower reasoning effort** | Large — thinking bills as output | Per-request dial; keep the lowest level your evals accept |
| **Streaming** | Better TTFT, no cost change | Default for any user-facing chat |
| **Continuous batching + PagedAttention (vLLM)** | Continuous batching is the biggest throughput win (Orca: 36.9× over FasterTransformer; Anyscale: ~8× over static batching alone, up to 23× with vLLM); paging lifts KV-cache use from ~20–38% to over 90% (vLLM paper: ~2–4× throughput over earlier servers) | Inference server ([Ch 17c §2.1–2.2](#content/17c_llm_systems)) |
| **Speculative decoding** | ~2–3× faster per stream at low batch size; lossless — same output distribution | Built into vLLM, SGLang; skip it at high batch or high temperature ([Ch 17c §2.5](#content/17c_llm_systems)) |
| **KV-cache reuse** | Multi-turn and agent-loop cost cut | On by default: vLLM automatic prefix caching, SGLang RadixAttention |
| **Quantization** | Weights 2× (INT8/FP8) to 4× (INT4/FP4) smaller than FP16 | Weight-only INT4/FP8 speeds up *decode*; W8A8/FP8 speeds up prefill too (FP4 on Blackwell); FP8 KV cache cuts the long-context bill ([Ch 17c §4.1–4.2](#content/17c_llm_systems)) |
| **Smaller embedder** | Several × cheaper retrieval | Usually a small quality loss — measure on your own eval |

### Inference server defaults

```
   Local dev / one-user                     → Ollama (one command; not a production server)
   Production default                       → vLLM (0.34)
   Heavy prefix reuse, agents, strict JSON  → SGLang (RadixAttention)
   Peak NVIDIA throughput, willing to fight → TensorRT-LLM
   Edge / CPU / GGUF                        → llama.cpp
   Apple silicon                            → MLX
   Many replicas, prefix-aware routing      → NVIDIA Dynamo / llm-d

   Avoid: TGI — maintenance mode Dec 2025, archived 21 Mar 2026 (Ch 17c §5.1).
```

### Quick math: how big a GPU do I need?

| Precision | Bytes / param | 7B model | 70B model |
|---|---|---|---|
| FP32 | 4 | 28 GB | 280 GB |
| FP16 / BF16 | 2 | 14 GB | 140 GB |
| INT8 | 1 | 7 GB | 70 GB |
| INT4 | 0.5 | 3.5 GB | 35 GB |

Those are **weights only**. The **KV cache** comes on top and grows with context × concurrent requests: `2 × layers × KV-heads × head-dim × bytes × tokens` — Llama-3-70B with grouped-query attention is about **320 KiB per token**, so 10 GiB at 32K and 40 GiB (≈ 43 GB) at 128K *per request* ([Ch 17c §1.2](#content/17c_llm_systems), [Ch 17 §4.3](#content/17_llm)). In practice a single H100 (80 GB) serves a 70B model only at INT4 (FP8 weights alone are 70 GB, leaving ~10 GB for KV); a B200 / B300 holds it at INT8.

Two multipliers people forget:

- **Mixture-of-experts: memory follows *total* parameters, compute follows *active* ones.** DeepSeek-V3 (671B total, 37B active) costs the FLOPs of a 37B model but needs 671 GB of weights even at FP8 — an 8×H100 node (640 GB) cannot hold it, an 8×H200 node can ([Ch 17 §7.6](#content/17_llm)).
- **Training is a different bill: ~16 bytes per parameter** for mixed-precision AdamW (2 weights + 2 gradients + 12 optimizer state) — a 7B model needs 112 GB before activations. FSDP / ZeRO-3 divides that by the number of GPUs; LoRA avoids it by freezing the base ([Ch 17 §8.3](#content/17_llm), [Ch 16 §1.9](#content/16_deep_learning)).

---

## P7. RAG Playbook

### The default modern RAG pipeline

```
   INDEX once, then on every change: chunk on structure (300–500 tokens,
   10–20% overlap) → embed → store with metadata (id, date, access)
   ──────────────────────────────────────────────────────────────────────────────
   user query
      │
      ▼
   ┌──────────────┐
   │ Query rewrite│  search terms + filters; "thanks!" skips retrieval
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ Hybrid search│  BM25 + vectors, fused with RRF; permission filter *inside*
   │   top k = 20 │
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │   Reranker   │  cross-encoder (Cohere Rerank 5, BGE) — keep the best 3–5
   └──────┬───────┘
          ▼
   ┌──────────────┐
   │ Build prompt │  rules first, numbered dated sources, question last
   └──────┬───────┘
          ▼
       LLM call ──► answer citing [n] ──► faithfulness check ──► reply or hand-off
```

**Knobs worth knowing** ([Ch 17b §7](#content/17b_llm_applications)): chunk **300–500 tokens** on structure with **10–20% overlap**; retrieve 20–50, keep 3–5; add contextual retrieval, agentic RAG or GraphRAG only when evals show the failure. Long context replaces RAG only when the material fits *and* the task needs all of it ([Ch 17 §7.5](#content/17_llm)); Ch 28 retrieves 50–100 and keeps ~10.

**Lab:** [Ch 19b §2](#content/19b_hands_on_lab) builds this pipeline end to end.

### Vector DB picker

```
   Thousands of vectors                →  exact search, no index
   <10M vectors, already on Postgres   →  pgvector (HNSW)
   Self-host, heavy filtering          →  Qdrant
   Built-in hybrid search              →  Weaviate
   Billions of vectors                 →  Milvus / Zilliz Cloud
   Fully managed                       →  Pinecone / Google Vector Search
   Local dev / notebooks               →  FAISS / Chroma
```

### RAG failure modes → fixes
![RAG failure modes mapped to their fixes](diagrams/play00_ragfix_ai.png)

| Symptom | Likely cause | Fix |
|---|---|---|
| Half a fix comes back | Fact split across chunks | Structure-aware chunks with overlap |
| Cites an outdated fix | Stale index | Re-index on every change; date each chunk |
| Misses exact-match (IDs, error codes) | Pure vector search | **Hybrid search** (BM25 + vectors, RRF); query rewriting |
| Shows a doc the user may not see | Filtering after the search | Filter by access *inside* the search |
| Right chunk retrieved, answer ignores it | Lost in the middle | **Cross-encoder rerank** 20 → 3–5, best first |
| LLM hallucinates citations | No grounding instructions | "Answer only from the sources; cite [n]; if unknown, say so" + a faithfulness check |
| Query and corpus use different words | Vocabulary gap | **HyDE** — embed an invented answer (a search key, never evidence) |

**Diagnose first:** right chunk in the top 20? No → fix retrieval; yes → ranking or prompt ([Ch 17b §10.4](#content/17b_llm_applications)).

### Embedder defaults (December 2026)

Shortlist from MTEB's *retrieval* score, then choose on **recall@5** over your own labelled questions ([Ch 17b §6.1](#content/17b_llm_applications)).

| Family | When |
|---|---|
| **OpenAI `text-embedding-3-large`** | Hosted, text only, 3,072 dims, USD 0.13 per 1M tokens |
| **Google `gemini-embedding-2`** | Hosted; text, images, video, audio and PDF in one space |
| **Voyage `voyage-4-large`** | Strong paid option; the Voyage 4 series shares one space |
| **Qwen3-Embedding (up to 8B)** | Apache 2.0, near the top of MTEB |
| **BGE-M3 / EmbeddingGemma 2** | Open: multilingual dense + sparse + ColBERT / 270M, runs on a laptop |
| **Cohere Rerank 5 (`rerank-v5.0-pro` / `-fast`), Voyage `rerank-3`** | Managed rerankers |
| **BGE-Reranker v2 / Qwen3-Reranker** | Open-weight rerankers you can self-host |

---

## P8. Agent Playbook

### When to actually build an agent

```
   Who decides the next step?
      │
      ├── Nobody: one call + a few tools          → not an agent. Stop.
      ├── Your code: steps known in advance       → a workflow (chain, router, parallel,
      │                                             orchestrator–workers, evaluator–optimizer)
      └── The model: next step depends on results → an agent — only if actions are reversible
                                                    or approved, and pⁿ holds up (95% per
                                                    step × 10 steps = 60%). Framework? → P9
```

### Guards — the production minimum ([Ch 18b](#content/18b_agents_in_production))

- **The model proposes; your code decides:** validate every call, cap steps, tokens, USD and time per task, stop repeats, hand off when a budget trips.
- **Contain injection:** no session holds untrusted input + sensitive data + the power to act (the Rule of Two). Threat-model with the OWASP 2026 Top 10s for LLM and Agentic Applications.
- **Report pass^k:** 90% per try is 43% over 8 tries.

### Anti-patterns — when agent design hurts

- **Multi-agent for everything.** One agent burns ~4× a chat's tokens, a team ~15×. Keep writes single-threaded.
- **Agent for a deterministic workflow.** If steps are fixed, write a script that calls the LLM where needed.
- **Agent without tracing.** You will not debug an opaque loop. LangSmith / Langfuse / Phoenix / MLflow trace from day 1.
- **Agent without evals.** No way to know whether your prompt change made it better.
- **Tools without docstrings.** The model picks tools by their descriptions: tool design is prompt design.

### The single-agent hello world (LangChain 1.x)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware

def get_weather(city: str) -> str:
    """Look up current weather for a city."""
    return f"It's 22°C in {city}."

agent = create_agent(
    model="openai:gpt-6.2-sol",
    tools=[get_weather],
    system_prompt="You are a concise travel assistant.",
    middleware=[ModelCallLimitMiddleware(run_limit=8)],  # default step limit is 9,999
)
result = agent.invoke({"messages": [{"role": "user", "content": "Weather in Tokyo?"}]})
print(result["messages"][-1].content)
```

### MCP — when to expose a tool as MCP

- You want it usable by **any MCP host** (VS Code, Claude, ChatGPT, Gemini, ADK) — N + M pieces, not N × M connectors. Spec **2026-07-28**: stateless; sampling and roots deprecated ([Ch 18 §3](#content/18_ai_agents)).
- Servers are third-party code: allow-list them, pin tool definitions by hash (tool poisoning, rug pulls).
- Skip MCP if your tool is one-off for your own app — direct tool definitions are simpler.

**Lab:** [Ch 19b §3–4](#content/19b_hands_on_lab) builds the loop with its guards, [§5](#content/19b_hands_on_lab) an MCP server, [§10](#content/19b_hands_on_lab) the PR-review capstone.

---

## P9. Framework Picker

```
   Building an LLM app today — climb one rung only when evals demand it
      │
      ├── One call or a fixed pipeline         → raw SDK (openai / anthropic / google-genai)
      ├── RAG over PDFs / wiki / data          → LlamaIndex, or LangChain retrieval as a tool
      ├── Agent with tools, standard loop      → LangChain 1.5 create_agent + middleware
      ├── Fixed steps, branches, long waits    → LangGraph (checkpointer + interrupt())
      ├── Long open-ended research / coding    → a harness: Deep Agents / Claude Agent SDK
      ├── Type-safe agent w/ validation        → Pydantic AI (one call: Instructor)
      ├── Optimise prompts via evals           → DSPy
      ├── Multi-agent role pipeline            → CrewAI (start with a Flow)
      ├── OpenAI / Google / AWS / Azure        → Agents SDK / ADK + Agent Runtime / Strands
      │                                          or Bedrock AgentCore / MS Agent Framework
      ├── Fine-tune / LoRA                     → HuggingFace TRL + PEFT
      └── Serve a model at scale               → vLLM (SGLang for heavy prefix reuse)
```

Five kinds stack: raw SDK → framework → runtime → harness → managed platform ([Ch 19 §1](#content/19_ai_frameworks)); choose a vendor SDK by cloud and model ([§4.5](#content/19_ai_frameworks)). AutoGen was archived in November 2026.

### Eval / observability stack

```
   CI gating (block bad PRs) — pick one
      ├── DeepEval  — Pytest-style LLM unit tests
      ├── Ragas     — RAG metrics (faithfulness, context recall)
      └── promptfoo — CLI prompt regression + red-team (now part of OpenAI)

   Platform: traces, live judges, prompt registry — pick one
      ├── Traces must stay in-house → Langfuse / Arize Phoenix / MLflow 3, self-hosted
      ├── SaaS allowed              → LangSmith / Braintrust
      └── Already on W&B            → Weave
```

Most teams converge on **one CI tool + one platform**, chosen by where traces may live ([Ch 19 §7.1](#content/19_ai_frameworks)).

**Lab:** [Ch 19b §6](#content/19b_hands_on_lab) LangGraph with approval, [§7](#content/19b_hands_on_lab) evals, [§8](#content/19b_hands_on_lab) guardrails.

---

## P10. Diagnostics — When Things Break
![Five things breaking, and the fastest fixes](diagrams/play00_diagnose_ai.png)

### "My LLM hallucinates"

```
   Hallucination
      │
      ├── No retrieval? Add RAG.
      ├── Retrieval works but answer ignores it?
      │     → Put the key evidence and the question at the start or end of the prompt, not the
      │       middle (lost-in-the-middle); add a "cite source" instruction
      │     → Use stricter system prompt: "If unsure, say 'I don't know.'"
      ├── Citing wrong docs?
      │     → Add reranker
      │     → Switch to hybrid search
      ├── Wrong even with right docs?
      │     → Check chunk size; chunk may lack context
      │     → Try contextual chunking (prepend doc summary)
      └── Still wrong on a hard task?
            → Reasoning model at a higher effort setting — but still verify the answer
              (run the tests, check the citation): the visible chain of thought is a
              useful trace, not a guaranteed honest explanation (Ch 17 §9.6)
```

### "My agent loops forever"

```
   Agent loop
      │
      ├── Budgets per task: steps, tokens, USD, time (from the p99 of good runs)
      ├── Repeat detector: warn on the 2nd identical call, stop on the 3rd
      ├── Timeout per tool call; trace every tool call — what's the model trying?
      ├── Tool error message unclear? Return it as a result saying what is allowed.
      ├── Tool description ambiguous? Rewrite it.
      └── Budget hit → stop, summarise, hand off. Hard problem? Split into a graph (LangGraph).
```

### "My model is slow"

```
   Slow LLM
      │
      ├── First-token latency high
      │     → Stream; turn on prompt caching; smaller model for simple queries
      │     → Long prompts make prefill slow: shorten the prompt, cache the stable prefix
      ├── Total output latency high
      │     → Reasoning model? Lower the effort (1,000 thinking tokens ≈ 25 s of decode)
      │     → Speculative decoding (vLLM has it; lossless, best at low batch size)
      │     → Smaller model
      │     → Reduce max_tokens (thinking shares the cap — check the stop reason)
      ├── Tail latency (p99) bad
      │     → Continuous batching; PagedAttention; chunked prefill so long prompts
      │       do not block everyone; bigger KV cache (FP8 KV, GQA/MLA model)
      └── Multi-step agent slow
            → Parallel tool calls
            → Cheaper model for retrieval / planning, expensive only for final
```

### "My fine-tune got worse"

```
   Quality regressed after fine-tuning
      │
      ├── Catastrophic forgetting on general tasks
      │     → Mix general data into your tuning set (10–30%)
      │     → Lower learning rate (5e-5 instead of 2e-4)
      ├── Overfitting to format
      │     → Reduce epochs; add held-out eval; early stop
      ├── Stopped saying "I don't know"
      │     → Add abstain examples; re-run safety evals (Ch 17b §9.3)
      ├── Eval went up but vibes went down
      │     → Eval doesn't cover real distribution
      │     → Run side-by-side comparisons; collect human prefs; DPO
      └── LoRA didn't move the needle
            → Increase rank (16 → 32 or 64)
            → Add more target_modules (k_proj, o_proj, FFN)
            → More data (most common cause)
```

### "My RAG is mediocre"

```
   RAG quality
      │
      ├── Diagnose first: is the right chunk in the top 20?
      │     No  → hybrid search (BM25 + vectors, RRF), query rewriting, a better embedder
      │     Yes → add a reranker — typically the biggest single gain
      ├── Then: smarter chunking (on structure; contextual chunks).
      └── If still bad: eval the LLM with the *correct* docs. If it's still wrong,
            the failure is generation, not retrieval.
```

---

## P11. Numbers Worth Memorising

| Quantity | Value | Why it matters |
|---|---|---|
| Tokens per English word | ~1.3 (≈ 4 characters or 0.75 words per token) | Estimate tokens from word or character count; code, numbers and other languages cost more ([Ch 17 §2.2](#content/17_llm)) |
| Output vs input price | ≈ 5× per token (3–8× across vendors) | Trim answers first ([Ch 17 §4.5](#content/17_llm)) |
| BF16 bytes per parameter | 2 | Memory math |
| INT4 bytes per parameter | 0.5 | On-device math |
| Training memory, mixed-precision AdamW | 16 bytes / param (2 + 2 + 12) | 7B → 112 GB, 70B → 1.12 TB before activations ([Ch 17 §8.3](#content/17_llm)) |
| Training compute | ≈ 6 · N · D FLOPs | 405B params × 15T tokens ≈ 3.8 × 10²⁵ ([Ch 17 §8.2](#content/17_llm)) |
| Chinchilla ratio | ≈ 20 tokens per parameter | Labs over-train small models: Llama 3 8B saw ≈ 1,900 ([Ch 17 §8.2](#content/17_llm)) |
| Activation checkpointing | ≈ +33% compute (30–40% measured) | Buys most of the activation memory back ([Ch 16 §1.9](#content/16_deep_learning)) |
| KV cache (GQA, FP16) | ~320 KiB per token for Llama-3-70B → 40 GiB (≈ 43 GB) at 128K, per request (Llama 3 8B: 16 GiB) | Often the binding serving constraint |
| MoE active share | DeepSeek-V3: 37B of 671B (5.5%) | Memory follows total, compute follows active |
| Image token cost | ⌈H/p⌉ · ⌈W/p⌉ — 336 × 336 at p = 14 → 576 tokens | Why video is compressed hard ([Ch 17 §7.7](#content/17_llm)) |
| H100 HBM | 80 GB | Standard production GPU memory |
| B200 HBM | 180 GB (B300: 288 GB) | Blackwell, 2025 |
| TPU7x Ironwood HBM | 192 GiB; 4,614 FP8 TFLOPS per chip | Google flagship (TPU 8t / 8i announced) |
| Ironwood pod | 9,216 chips → ~42.5 exaFLOPS (FP8) | Google's 2026 compute story |
| Default learning rate | 3e-4 for small models, falling with size (≈ 8e-5 at 405B) | "Karpathy's constant" |
| Fine-tune LR | 1e-5 to 5e-5 | 10× lower than from-scratch |
| LoRA LR | 1e-4 to 2e-4 | 10× higher than full FT |
| LoRA rank `r` | 16 | Sane default |
| Price of a fixed capability | ~13× cheaper per year for the same benchmark score (Epoch AI, Sep 2026: ~47% per quarter) | Architecture decisions follow this ([Ch 20 §6.1](#content/20_2026_landscape)) |
| GPT-3-level quality cost | 60 → 0.06 USD per 1M tokens, Nov 2021 → Nov 2024 (a16z "LLMflation": ~1,000× in 3 years) | The *best* model's price stays roughly flat |
| List prices, Dec 2026 (USD per 1M) | Top 4–8 in / 20–40 out; mid ≈ 2 / 10; small 0.10 / 0.50 | The tier sets the bill ([Ch 20 §1.1](#content/20_2026_landscape)) |
| SWE-bench Verified | ~81% top score when OpenAI retired it (Feb 2026: flawed tests, contamination) | Pro: ~30% of tasks broken (8 Jul 2026). Quote Terminal-Bench 4.1 with its harness |
| Reasoning thinking | Hundreds to thousands of tokens per answer, billed as output | Effort dial, low → max; sweep it ([Ch 17c §5.2](#content/17c_llm_systems)) |
| Default chunk size for RAG | ~300–500 tokens, 10–20% overlap | Balance precision vs context |
| Top-k for retrieval | 20–50 → rerank to 3–5 (50–100 → 10 in Ch 28) | Standard pipeline; widen with a big window |
| Prompt cache discount | about 90–97.5% off the input price (reads billed at 2.5–10% of input) | Biggest single cost lever |
| Agent task success | pⁿ: 95% per step × 10 steps ≈ 60% | Cut steps first ([Ch 18 §1.3](#content/18_ai_agents)) |
| EU AI Act | General application, transparency and GPAI fines from 2 Aug 2026. High-risk rules delayed to 2 Dec 2027 and 2 Aug 2028 (AI Omnibus, Regulation (EU) 2026/1744, in force 27 Jul 2026) | Check the current text before quoting dates ([Ch 20 §7.1](#content/20_2026_landscape)) |
| Frontier context window | ~1M tokens (GPT-6.2, Claude, Gemini 4) | OpenAI doubles input above 272K; Llama 4 Scout advertises 10M (trained at 256K) |

---

## P12. Interview Soundbites

Short answers to the questions you'll actually be asked — two to four sentences each. Memorise the *shape*; rephrase to fit the conversation.

**"Walk me through training an LLM."**
Curate the data (crawl → filter → deduplicate → mix → decontaminate) → tokenise with BPE → pretrain on next-token prediction on TPU/GPU clusters with BF16 mixed precision and FSDP/ZeRO sharding (compute ≈ 6·N·D) → SFT on instruction data → align with DPO or RLHF, and RLVR/GRPO for reasoning → deploy on vLLM with KV-cache reuse and quantization.

**"Why are reasoning models a big deal?"**
They scale a separate axis — *test-time compute*. On hard math, code and planning, extra thinking tokens can beat a much bigger model (the gains flatten and the bill grows). They are trained with RL on answers a program can check (RLVR/GRPO). Pay only on hard problems; skip them for trivial tasks — and remember the visible reasoning is a useful trace, not a guaranteed honest explanation.

**"How would you fix a hallucinating LLM?"**
RAG with hybrid search and a reranker; grounding rules ("answer only from the sources, cite, else say 'I don't know'") with citations checked in code; a strict JSON schema (shape, not truth); reasoning model on hard cases; measure faithfulness on every release.

**"How do you reduce LLM cost?"**
In order: prompt caching (reads at 2.5–10% of the input price), routing or a cascade (small tier first: 50–85% off), batch APIs (50% off), lower reasoning effort, smaller embedder, quantization for self-hosted. Compare cost per correct answer, not price per token.

**"Why is my fine-tune worse than the base model?"**
Likely catastrophic forgetting or overfitting to format. Mix general data into the tune set, lower LR, fewer epochs, and run held-out evals — don't trust train loss.

**"What's the RAG pipeline you'd build today?"**
Structure-aware chunks (300–500 tokens, 10–20% overlap) → query rewriting → hybrid search (BM25 + vectors, RRF, permission filter inside) → cross-encoder rerank (top 20 → 3–5) → prompt with numbered sources → cited answer → faithfulness check.

**"When would you fine-tune vs prompt + RAG?"**
Default: prompt + RAG. Fine-tune only when you need a specific style/format prompts can't capture, when you must run on-device, or when token cost on the hot path dominates.

**"Why is TGI no longer the default in 2026?"**
Hugging Face put it in maintenance mode in December 2025 and archived it on 21 March 2026, pointing users to vLLM or SGLang. vLLM is the production default — continuous batching, PagedAttention, prefix caching, an OpenAI-compatible API, broad hardware support; migrating is mostly re-running evals and load tests.

**"How does PagedAttention work in 30 seconds?"**
The KV cache is split into fixed-size blocks, like OS virtual-memory pages, with a per-request block table. Memory is allocated on demand and prefixes can be shared copy-on-write. KV-cache utilisation rises from roughly 20–38% to over 90%, so you fit bigger batches — the vLLM paper reports ~2–4× throughput over earlier servers.

**"Why did SWE-bench scores climb so fast — and why did OpenAI stop reporting SWE-bench Verified?"**
Better base models, more thinking per step, better harnesses and RL on agent runs — plus contamination and broken tests. In February 2026 OpenAI found flawed tests and memorised fixes and retired Verified (top scores ~81%), pointing to SWE-bench Pro; on 8 Jul 2026 it found ~30% of Pro's tasks broken and retracted that advice. Vendors now quote Terminal-Bench 4.1. A score belongs to model + harness + effort + task set — quote all four ([Ch 20 §4.1](#content/20_2026_landscape)).

**"When does long context replace RAG?"**
When the material fits in the window and the task needs *all* of it — one contract, one paper, one repo slice. For Q&A across thousands of changing, access-controlled docs, retrieval still wins on cost, freshness and citations. Advertised is not effective: accuracy is U-shaped (best at the start and end), needle-in-a-haystack is a smoke test, and RULER-style multi-hop tests show models degrading well before their limit. In practice they combine — retrieve 20–50 chunks and let a big window hold them.

**"What's context engineering?"**
Designing the entire context window — system prompt, retrieved docs, tool outputs, history, memory, layout — not just the user-facing prompt. The wording of the prompt is one slice; the rest decides most of an AI app's quality.

**"What's your default model for a new prototype?"**
A mid-tier model at low effort — GPT-6.2 Sol, Claude Sonnet 5.5 or Gemini 4 Hydrogen — cheap, fast, good enough for most features. Move bulk work down to the small tier where evals pass, hard cases up to the top tier, and go open-weight when cost or sovereignty pressure shows up.

**"How would you decide on-device vs cloud?"**
On-device when privacy, latency, billions-of-queries scale, or offline matters (2–4B-class models at 4 bits on the NPU). Cloud for frontier reasoning, long context, live data or media generation. Usually both: local first, the hard tail to the cloud.

**"What would you cite as quality benchmarks in 2026?"**
Terminal-Bench 4.1 (CLI agents, hardened verifiers), OSWorld 2.0 (long computer-use workflows), Humanity's Last Exam and ARC-AGI-3 — saturated ones (GPQA Diamond 96.8%, ARC-AGI-2 95.8%, FrontierMath Tiers 1–3 95%) only as history, and SWE-bench Pro only with a caveat. **Not** MMLU or HumanEval. Always say which version, harness and source a score came from ([Ch 20 §6.3](#content/20_2026_landscape)).

**"Workflow or agent?"**
Who decides the next step? If I can list the steps, a workflow — cheaper and testable. An agent only when the path depends on what it finds; steps compound (95% per step over 10 steps is 60%), so I cut steps, set budgets and report pass^k.

**"How do you protect an agent from prompt injection?"**
Contain it: no filter prevents it. No session combines untrusted input, sensitive data and the power to act (the Rule of Two); permissions live in code, risky actions need a person ([Ch 18b §1.2](#content/18b_agents_in_production)).

**"What does FlashAttention change?"**
Not the maths — it is *exact* attention. It streams K and V through the GPU's fast on-chip memory in tiles with an online softmax, so the n × n score matrix is never written to slow HBM: memory falls from O(n²) to O(n) and it runs faster (the paper measured ~3× faster GPT-2 training at 1K tokens) because attention is memory-bound. FLOPs stay O(n²) ([Ch 17 §7.4](#content/17_llm)).

**"What makes long context hard?"**
Four things: attention compute grows as n², the KV cache grows with n (≈ 320 KiB per token for a 70B GQA model, so 40 GiB ≈ 43 GB at 128K), the model may never have trained at that length (RoPE scaling plus staged long-context training), and lost-in-the-middle. Attention sinks — keep the first ~4 tokens plus a rolling window — give a stable stream with a fixed cache, but not a longer memory ([Ch 17 §4.3](#content/17_llm)).

**"Explain mixture of experts — and what goes wrong when you train one."**
Replace each feed-forward block with N experts and a router that sends every token to its top-k, blending their outputs by softmax gates. It stores a lot (total parameters) but computes a little (active ones — DeepSeek-V3 uses 37B of 671B). Left alone the router collapses onto a few experts, so you add an auxiliary load-balancing loss (or DeepSeek's aux-loss-free bias) and cap each expert with a capacity factor, dropping overflow tokens. It saves compute, not memory, and pays off at large serving batches ([Ch 17 §7.6](#content/17_llm)).

**"How does an LLM 'see' an image?"**
Cut the image into patches and embed them as tokens. Either a pretrained vision encoder plus a small projector feeds them into the LLM's embedding space (bolt-on), or one Transformer is trained on interleaved text, image and audio from the start (native / early fusion). The cost is token count: a 336 × 336 image with 14-pixel patches is 576 tokens, and video is frames × tokens per frame ([Ch 17 §7.7](#content/17_llm)).

**"Is in-context learning real learning? Are emergent abilities real?"**
ICL changes behaviour with frozen weights — partly pattern-copying (induction heads), partly recognising which task this is, and in bigger models partly learning a new mapping; it is sensitive to example order and format. "Emergence" is partly a measurement artefact: if per-token accuracy p improves smoothly, an exact-match score p^k looks like a sudden jump, and a smooth metric shows steady progress ([Ch 17 §5.8](#content/17_llm)).

**"Can you trust a reasoning model's chain of thought?"**
As a monitoring signal, yes; as an explanation, no. In Anthropic's hint experiments Claude 3.7 Sonnet and DeepSeek-R1 admitted a hint they had demonstrably used only about 25% and 39% of the time, and training against "bad thoughts" taught models to hide their intent. Verify answers independently ([Ch 17 §9.6](#content/17_llm)).

**"What goes into a pretraining dataset?"**
Crawl → extract text → language ID → heuristic then model-based quality filters → near-duplicate removal (MinHash + LSH) → PII and safety filtering → domain mixing → synthetic data → decontamination against benchmarks → ordering and a final high-quality "annealing" phase. Data quality moves the result more than architecture tweaks ([Ch 17 §8.1](#content/17_llm)).

**"My 7B model does not fit on one GPU for training — what do you do?"**
Count first: mixed-precision AdamW is 16 bytes per parameter, so 112 GB. Shard the states with FSDP / ZeRO-3 or freeze the base with LoRA; shrink activations with a smaller micro-batch plus gradient accumulation (effective batch = micro-batch × steps × GPUs, each loss ÷ k) and activation checkpointing (about +33% compute). Evaluate an EMA of the weights if you train a diffusion model or GAN ([Ch 16 §1.9](#content/16_deep_learning), [Ch 17 §8.3](#content/17_llm)).

**"How do you initialise a deep network — and which activation do modern LLMs use?"**
Keep the signal's variance constant through depth: He init (2/fan_in) for ReLU, Xavier for tanh. Transformers use std 0.02, zero biases and scale each residual branch's output projection by 1/√(2L), so the residual stream does not grow with depth. Modern LLMs use gated SwiGLU with the hidden width cut to 8d/3, so the parameter count matches a plain FFN ([Ch 16 §1.8](#content/16_deep_learning)).

**"Why are MobileNets cheap?"**
A depthwise-separable convolution splits one convolution into a per-channel spatial filter and a 1×1 channel mixer. Cost falls to 1/C_out + 1/K² of the original — about 8–9× fewer multiply-adds for 3×3 filters, for roughly one point of ImageNet accuracy in MobileNet v1 ([Ch 16 §2.6](#content/16_deep_learning)).

**"How would you make an image model robust to adversarial examples?"**
Tiny, aligned nudges (FGSM: x + ε·sign(∇ₓL)) add up like n while random noise adds up like √n, so passing a random-noise test proves nothing. Adversarial training — PGD attacks inside the training loop, about K+1× the cost and some clean accuracy lost — is the reliable defence; randomized smoothing gives a certified radius; beware gradient masking ([Ch 16 §2.7](#content/16_deep_learning)).

---

## P13. Must-Know Checklist and Code Ladder

The last-week page. Tracks, the L1–L4 depth ladder and the full 18-rung coding ladder live in the **Section map** at the top of [Ch 16](#content/16_deep_learning); this is the short version. The rule that saves the most time: **L2 on every ★★★ topic, L3 only on the ladder below, L1 on everything else** — the "Depth" column is the target depth (Ch 16 tags each heading with it; Ch 17 onward is untagged).

### Must-know topics — where each one lives

| Topic | Depth | Read | Runnable code |
|---|---|---|---|
| Weight init and activations (He / Xavier, std 0.02, SwiGLU) | L2 | [Ch 16 §1.8](#content/16_deep_learning) | 20-layer signal experiment; SwiGLU parameter count |
| Gradient accumulation, checkpointing, EMA; the 16-byte budget | L2 | [Ch 16 §1.9](#content/16_deep_learning) | Accumulation = big batch; memory table; EMA |
| Depthwise-separable convs, MobileNet | L2 | [Ch 16 §2.6](#content/16_deep_learning) | Conv vs separable cost |
| Adversarial examples (FGSM, PGD, adversarial training) | L1 | [Ch 16 §2.7](#content/16_deep_learning) | FGSM on a linear model |
| FlashAttention (tiles + online softmax) | L2 | [Ch 17 §7.4](#content/17_llm), [Ch 29 §24.5](#content/29_gpus_tpus_infrastructure) | — |
| Long context, attention sinks, needle-in-a-haystack vs RULER | L2 | [Ch 17 §7.5](#content/17_llm) | — |
| The pretraining data pipeline (filter, dedupe, mix, decontaminate) | L2 | [Ch 17 §8.1](#content/17_llm) | — |
| In-context learning vs emergent abilities | L2 | [Ch 17 §5.8](#content/17_llm) | — |
| Multimodal LLMs (patches → tokens, bolt-on vs native) | L2 | [Ch 17 §7.7](#content/17_llm), [Ch 16 §2.4](#content/16_deep_learning), [Ch 16 §4.3](#content/16_deep_learning) | ViT patchify (Ch 16) |
| MoE routing, load balancing, capacity factor | L2 (layer: L3) | [Ch 17 §7.6](#content/17_llm), [Ch 16 §6.1](#content/16_deep_learning) | Top-2 router; load balancing (Ch 16) |
| Reasoning-trace faithfulness | L2 | [Ch 17 §9.6](#content/17_llm) | — |
| Alignment family and reward hacking | L2 | [Ch 17 §9.5](#content/17_llm) | — |
| RAG: hybrid + RRF, rerank, cite, faithfulness | L2 | [Ch 17b §6–7](#content/17b_llm_applications) | RAG lab ([Ch 19b §2](#content/19b_hands_on_lab)) |
| Agent loop, guards, MCP, pass^k | L2 | [Ch 18 §1–3](#content/18_ai_agents), [Ch 18b §1–2](#content/18b_agents_in_production) | Agent + MCP lab ([Ch 19b §3–5](#content/19b_hands_on_lab)) |

### The coding ladder — in the order to practise it

These are the problems candidates report implementing from scratch in 20–40 minutes; work top-down, because each rung reuses the one above.

| Rungs | Implement | Where |
|---|---|---|
| 1–5 · warm-ups | BPE · sinusoidal positions · RoPE · RMSNorm · stable softmax | [Ch 17 §2.2](#content/17_llm), [Ch 16 §3.4](#content/16_deep_learning), [Ch 16 §1.5](#content/16_deep_learning), [Ch 17 §4.1](#content/17_llm) |
| 6–10 · the realistic bar | Scaled dot-product attention · multi-head · grouped-query · KV cache · sampling (temperature, top-k, top-p) | [Ch 17 §3 and §7.2](#content/17_llm), [Ch 17c §1.2](#content/17c_llm_systems), [Ch 17 §4.4](#content/17_llm) |
| 11–13 | Sliding-window attention · LoRA layer · KL divergence | [Ch 17 §7.3](#content/17_llm), [Ch 17b §9.2](#content/17b_llm_applications), [Ch 17 §9.1](#content/17_llm) |
| 14–18 · research and infra roles | DPO loss · MoE layer · speculative decoding · continuous batching · GRPO | [Ch 17 §9.3](#content/17_llm), [Ch 17 §7.6](#content/17_llm), [Ch 17c §2.5](#content/17c_llm_systems), [Ch 17c §2.1](#content/17c_llm_systems), [Ch 17 §9.4](#content/17_llm) |

**Only a weekend?** Rungs 6, 7, 9 and 10 — attention, multi-head, KV cache, sampling — cover most reported LLM coding rounds. Say tensor shapes out loud as you go; shape errors are the commonest way to lose a correct answer.

---

## Key Takeaways

```
╔════════════════════════════════════════════════════════════════════╗
║  DEEP LEARNING & LLMs PLAYBOOK — FIELD GUIDE                       ║
╠════════════════════════════════════════════════════════════════════╣
║  PIPELINE                                                          ║
║    • Data (crawl→filter→dedupe→mix) → tokenise (BPE) →             ║
║      pretrain (next-token) → post-train (SFT → DPO/RLHF/RLAIF;     ║
║      RLVR + GRPO for reasoning) → serve                            ║
║    • Sketch the train/inference map; it answers 80%                ║
╠════════════════════════════════════════════════════════════════════╣
║  MODEL CHOICE                                                      ║
║    • Default prototype: mid tier, low effort (Sol/Sonnet/Hydrogen) ║
║    • Pick the tier first (top = 80× small); escalate only on evals ║
║    • Reasoning is a dial billed as output; raise it only on hard   ║
║      math/code/planning                                            ║
║    • MoE: memory = total params, compute = active params           ║
║    • On-device: privacy, latency, scale, offline                   ║
╠════════════════════════════════════════════════════════════════════╣
║  TRAINING DEFAULTS                                                 ║
║    • LR 3e-4 (falls with model size); fine-tune 1e-5–5e-5;         ║
║      LoRA 1e-4–2e-4, r=16                                          ║
║    • AdamW + warmup + cosine; BF16 mixed precision; clip 1.0       ║
║    • Init: He/Xavier; Transformers std 0.02, residual ×1/√(2L)     ║
║    • Won't fit? 16 B/param: accumulate, checkpoint, shard/LoRA     ║
║    • Won't converge? lower LR, check data/labels first             ║
║    • Fine-tune behaviour, not facts; prompt + RAG come first       ║
╠════════════════════════════════════════════════════════════════════╣
║  SERVING (COST/LATENCY)                                            ║
║    • vLLM is the 2026 default (continuous batching, paged KV)      ║
║    • Cut cost in order: prompt cache (90–97.5% off input) →        ║
║      routing/cascade → batch API (50%) → lower effort → quantize   ║
║    • KV cache ≈ 320 KiB/token (70B GQA) — often the limit          ║
║    • BF16 = 2 bytes/param; INT4 = 0.5 — size your GPU              ║
╠════════════════════════════════════════════════════════════════════╣
║  RAG & LONG CONTEXT                                                ║
║    • Rewrite → hybrid (BM25+vector, RRF) → rerank 20→3–5 → cite    ║
║    • Chunk 300–500 tokens, 10–20% overlap; filter access inside    ║
║      the search; eval faithfulness                                 ║
║    • Long context replaces RAG only when it all fits and all       ║
║      of it is needed; advertised window ≠ effective window         ║
╠════════════════════════════════════════════════════════════════════╣
║  AGENTS & DIAGNOSTICS                                              ║
║    • One call → workflow → agent (pⁿ: 95% × 10 steps = 60%)        ║
║    • Loops forever → step/token/USD budgets + repeat detector      ║
║    • Injection: contain it (Rule of Two); report pass^k            ║
║    • Hallucinates → RAG + JSON schema + 'cite or IDK'              ║
║    • Visible reasoning is a trace, not proof — verify answers      ║
║    • Fine-tune worse → forgetting/overfit: mix data, lower LR      ║
╠════════════════════════════════════════════════════════════════════╣
║  BENCH IN 2026: Terminal-Bench 4.1, OSWorld 2.0, HLE, ARC-AGI-3 —  ║
║  NOT MMLU/HumanEval/GPQA. SWE-bench Verified retired (Feb 2026);   ║
║  Pro ~30% broken (OpenAI, Jul 2026) — treat its scores as rough    ║
╚════════════════════════════════════════════════════════════════════╝
```

---

**See also:** [Ch 14 Neural Networks](#content/14_neural_networks) · [Ch 16 Deep Learning Reference](#content/16_deep_learning) · [Ch 17 LLMs](#content/17_llm) · [Ch 17b LLM Applications](#content/17b_llm_applications) · [Ch 17c LLM Systems](#content/17c_llm_systems) · [Ch 18 AI Agents](#content/18_ai_agents) · [Ch 18b Agents in Production](#content/18b_agents_in_production) · [Ch 19 AI Frameworks](#content/19_ai_frameworks) · [Ch 19b Hands-on Lab](#content/19b_hands_on_lab) · [Ch 20 The 2026 AI Landscape](#content/20_2026_landscape) · [Ch 00 Cheat Sheet](#content/00_quick_reference_cheat_sheet)
