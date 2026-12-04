# Deep Learning & LLMs — Quick Revision

> **Purpose:** This is a fast revision recap of the **Deep Learning & LLMs** section — Ch 16 (Deep Learning), Ch 17 / 17b / 17c (LLMs: how they work, how you build with them, how you serve them), Ch 18 / 18b (AI agents, and agents in production), Ch 19 / 19b (frameworks and SDKs, and the hands-on lab) and Ch 20 (the 2026 Landscape, a snapshot as of 3 Dec 2026). Skim it the night before an interview instead of re-reading the full chapters. Full explanations, worked examples, and diagrams live in the source chapters — treat this as your flashcard deck, not a replacement.

---

## Contents

- [Ch 16 — Deep Learning: Complete Reference](#ch-16--deep-learning-complete-reference)
- [Ch 17 — How LLMs Work](#ch-17--how-llms-work)
- [Ch 17b — Building with LLMs](#ch-17b--building-with-llms)
- [Ch 17c — LLM Systems: Serving & Measuring at Scale](#ch-17c--llm-systems-serving--measuring-at-scale)
- [Ch 18 / 18b — AI Agents & Tool Use](#ch-18--18b--ai-agents--tool-use)
- [Ch 19 / 19b — AI Frameworks, SDKs & the Hands-on Lab](#ch-19--19b--ai-frameworks-sdks--the-hands-on-lab)
- [Ch 20 — The 2026 AI Landscape](#ch-20--the-2026-ai-landscape)
- [One-page cheat recap](#one-page-cheat-recap)

> **The section is now nine chapters, plus the Playbook.** Ch 17 and Ch 18 were each split so no chapter is a nine-hour read, the LLM chapters were rewritten as question cards in December 2026, and Ch 19b adds a hands-on design-and-build lab in TypeScript. From Ch 17b on, each topic's **Home:** line points to the section that now owns it. Full map, the three learning tracks and the L1–L4 depth ladder → [Ch 16](#content/16_deep_learning).

---

## Ch 16 — Deep Learning: Complete Reference

![Deep Learning on One Page map: training-recipe chips (AdamW with beta2 0.95 for LLMs, weight decay 0.1 not on biases or norms, warmup 0.1-2% of steps then cosine to 10% or WSD, clip gradient norm at 1.0, BF16 plus FP32 master = 16 bytes per parameter, pre-norm RMSNorm, init std 0.02 and He for ReLU); a 4-step fix order when a 7B model runs out of memory (112 GB before activations): shard states with ZeRO-3 or FSDP, FlashAttention, activation checkpointing at +33% compute, smaller micro-batch plus accumulation; an architecture chooser grid for images, edge, detection, segmentation, text understanding, text generation, streams, graphs, tabular and image or video generation; a pick-by-question table; a 3-step debug list (initial loss ln K = 2.3 for 10 classes, overfit one batch, model.eval before testing); trap: a 7B model cannot train on one 80 GB GPU.](diagrams/rec20s_info_ch16_dl_map_ai.png)

> 💡 **In a sentence —** Deep learning is a toolbox of neural-network architectures and training recipes — backprop + gradient descent + normalization — that share a common structure but differ by what data they process and what structure they exploit.

---

### Part 1: Training Deep Networks

#### Backpropagation

Backprop answers: *"If I change weight W by a tiny amount, how does the total loss change?"*  
It uses the **chain rule** of calculus, multiplying local gradients from the output layer back to the input layer in a single reverse pass.

Key insight: every gradient is computed once and reused by all the weights to its left. Details in [Ch 16 §1.1](#content/16_deep_learning):

- **Computational graph:** frameworks record each op as a node that knows its *local* derivative; `loss.backward()` walks the graph and multiplies. When a value feeds two places the gradients **add** — forgetting that sum is the classic hand-derivation bug.
- **Cost:** all $N$ gradients in one backward pass (backward ≈ 2× forward, so a step ≈ 3 forward passes ≈ 6 FLOPs/param/token) versus $N+1$ forward passes by finite differences. The price is memory: activations stay alive until the backward pass uses them.
- **Gradient check:** $\frac{L(w+\epsilon)-L(w-\epsilon)}{2\epsilon}$ in float64, $\epsilon \approx 10^{-5}$–$10^{-7}$, pass if relative error $\lesssim 10^{-6}$. Two forward passes per weight — a debugging tool, never a training method.
- **Vanishing gradients:** the sigmoid slope is ≤ 0.25, so ten sigmoid layers scale the gradient by ≈ $0.25^{10} \approx 10^{-6}$. Cures: ReLU-family activations, residual connections, normalisation, good init, clipping.
- **Dead ReLU:** if a neuron's pre-activation is negative on every example, its output *and* gradient are 0 and the weight never updates again; a leaky or smooth activation lets it recover.

#### Optimizers

| Optimizer | Adapts per weight? | Uses momentum? | Best for |
|-----------|-------------------|----------------|---------|
| SGD | No | No | Simple problems |
| SGD+Momentum | No | Yes | CNNs (well-tuned, matches or beats Adam) |
| AdaGrad | Yes | No | Sparse data, short training |
| RMSProp | Yes (decaying avg) | No | Historically RNNs; superseded by Adam |
| Adam | Yes | Yes | General deep learning |
| AdamW | Yes | Yes | **Transformers, LLMs (standard)** |

**Adam** update ($\beta_1=0.9$, $\beta_2=0.999$, $\alpha=0.001$):

$$m \leftarrow 0.9m + 0.1\nabla w, \quad v \leftarrow 0.999v + 0.001(\nabla w)^2$$

$$w \leftarrow w - 0.001 \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + 10^{-8}}$$

Bias correction: $\hat{m} = m/(1-0.9^t)$, $\hat{v} = v/(1-0.999^t)$.

**AdamW** separates weight decay: $w \leftarrow w - \alpha \frac{\hat{m}}{\sqrt{\hat{v}}+\epsilon} - \alpha\lambda w$. This is correct regularisation for Transformers; plain Adam+L2 underdoes regularisation on frequently-updated weights.

**Bias-correction trap:** at step 1 the *uncorrected* update $m/\sqrt{v}$ is ~3.2× **too large** (peaking ~6.5× around steps 10–15 for a steady gradient), not too small — $v$ is understated 1000× and sits under a square root. Bias correction fixes that systematic error; warmup is still used because $\hat v$ is noisy early on.

**Beyond AdamW (2024–26, [Ch 16 §1.2](#content/16_deep_learning)):** **Muon** orthogonalises the momentum of each 2-D hidden weight matrix with a few Newton–Schulz iterations (embeddings, head and norms stay on AdamW) — used in Kimi K2 (as MuonClip), GLM-4.5/5 and reportedly DeepSeek-V4; Moonshot measured ~2× the compute efficiency of AdamW. **Adafactor** factors the second moment to save memory (T5; PaLM used it *without* the factorisation). **Lion** steps by the sign of momentum (one state buffer; needs a 3–10× smaller LR). LLM pre-training habit: $\beta_2 = 0.95$ (not 0.999) for stability.

#### Loss Functions

- **MSE** — regression, sensitive to outliers. **MAE** — robust. **Huber** — smooth small, robust large.
- **Binary cross-entropy**: $L = -[y\log\hat{y} + (1-y)\log(1-\hat{y})]$
- **Categorical cross-entropy**: $L = -\sum_i y_i \log\hat{y}_i$ (one-hot $y_i$)
- **Focal Loss** (imbalanced): $FL = -\alpha_t(1-p_t)^\gamma \log(p_t)$. With $\gamma=2$, a confident correct example ($p_t=0.95$) is down-weighted 400× (weight 0.0025) while a hard one ($p_t=0.2$) barely changes. RetinaNet used $\gamma=2$, $\alpha=0.25$. Trap: it cannot tell *hard* from *mislabelled*.
- **Triplet Loss** (similarity): $L = \max(0, d(A,P) - d(A,N) + \text{margin})$. Used in face recognition.
- **NT-Xent** (contrastive, SimCLR): softmax over $\exp(\text{sim}/\tau)$ — pick your partner view out of the whole batch; low τ = sharper. (See Part 4.)

#### Normalisation

| Method | Normalises over | Use when |
|--------|----------------|---------|
| Batch Norm | across samples per feature | CNNs, large batches |
| Layer Norm | across features per sample | Transformers, RNNs |
| Group Norm | groups of channels per sample | Small-batch vision |
| RMS Norm | root-mean-square (no mean sub) | LLaMA, modern LLMs |

LayerNorm formula: $\text{LN}(x) = \gamma \cdot \frac{x-\mu}{\sqrt{\sigma^2+\epsilon}} + \beta$. **Pre-LN** (normalise *before* each sub-layer, $x' = x + F(\text{Norm}(x))$) is standard in GPT-2/3, Llama, Qwen, DeepSeek: the residual path stays a clean identity highway, so it needs little warmup — the cost is a residual stream that grows with depth, hence a **final norm** before the head. **QK-Norm** (RMSNorm on each query and key; Gemma 3, Qwen3, OLMo 2) stops attention logits exploding ([Ch 16 §1.5](#content/16_deep_learning)).

#### Gradient Clipping & Mixed Precision

**Gradient clipping (norm clipping):** if $\|g\| \gt 1.0$, scale $g \leftarrow g \times 1.0/\|g\|$. Preserves direction; prevents exploding gradients. PyTorch: `clip_grad_norm_(params, 1.0)`. Standard for Transformers and RNNs.

**Mixed precision (BF16):** matmuls in 16-bit, FP32 master weights and optimiser state. BF16 has FP32's exponent range, so **no loss scaling** (FP16 needs it). Gives 2×+ faster matmuls and halves *activation* memory — weights + gradients + Adam state stay **16 bytes/param** (2+2+4+4+4; a 7B model = 112 GB before activations). **FP8** is the 2025–26 frontier: NVIDIA's recipe uses E4M3 forward / E5M2 for gradients, while DeepSeek-V3 trained with E4M3 throughout plus block-wise scaling (embeddings, head, norms, attention and gating stayed in higher precision); NVFP4 pushes to 4-bit with a shared FP8 scale per 16 values ([Ch 16 §1.7](#content/16_deep_learning)).

#### Regularisation

**Dropout**: randomly zero out a fraction $p$ of neuron activations during training; at test time, scale activations by $1-p$ (or equivalently scale during training and don't change at test). Acts like ensembling many sub-networks. Typical: $p=0.1$ (Transformers), $0.3$–$0.5$ (large fully-connected layers); use lower values closer to the output or in attention blocks; **0 for LLM pre-training** (Llama).

**L2 / weight decay**: adds $\frac{\lambda}{2}\|W\|^2$ to the loss, pulling weights toward zero. Effective penalty: $w \leftarrow (1-\alpha\lambda)w - \alpha\nabla L$. With Adam, L2 does *not* equal weight decay due to the adaptive scaling — AdamW fixes this with decoupled decay (see Optimizers section). Typical: $10^{-4}$ for CNNs with SGD; 0.01–0.1 for AdamW on Transformers (0.1 in LLM pre-training, not applied to biases/norm gains).

**Early stopping**: monitor validation loss; stop training when it plateaus or starts rising (save the checkpoint from the minimum). Prevents overfitting without changing the objective. The simplest and most reliable regulariser.

**Label smoothing**: replace one-hot targets with $(1-\epsilon)\cdot \mathbf{1}_y + \epsilon/C$. Prevents the model from driving logits to $\pm\infty$ trying to achieve 100% probability on training labels. Improves calibration; $\epsilon=0.1$ is a common default.

**Batch size interaction**: bigger batches mean fewer, noisier-to-signal steps and can generalise worse (the "generalisation gap"). Raise the peak LR with the batch — **linear** rule for SGD (batch ×k → LR ×k; ResNet-50: 0.1 at batch 256 → 3.2 at 8,192), **square-root** rule for Adam (batch ×4 → LR ×2) — and always warm up. Both break down past the **critical batch size** (where extra examples stop reducing the steps needed), so confirm with a short LR sweep ([Ch 16 §1.3](#content/16_deep_learning), [§1.9](#content/16_deep_learning)).

#### Learning Rate Schedules

The LR schedule matters as much as the optimiser:

| Schedule | Shape | Use when |
|----------|-------|---------|
| Constant | flat | Quick experiments only |
| Step decay | drops every N epochs | CNNs on ImageNet |
| Cosine annealing | smooth cosine curve | Standard when the total length is fixed |
| Linear warmup + decay | ramp up, then fall | All large-model training |
| OneCycleLR | one big spike | Fast convergence on smaller models |
| **Warmup–stable–decay (WSD)** | flat, then a short final decay | **Long / open-ended LLM pre-training** — branch a decay at any checkpoint |

LLMs use: linear warmup for ~0.1–2% of steps (Llama 2: 2,000 of ~500K steps; Llama 3.1 405B: 8,000), then cosine decay to 10% of peak (Llama 3: 1%) — or WSD when the run length isn't fixed (peak LR shrinks as models grow: ~3e-4 at 1–13B → ~8e-5 at 405B). Smaller / vision / fine-tuning runs warm up 3–10%. Why warmup? Adam moves *every* weight by ~the full LR on step 1 while $\hat v$ is built from a handful of samples, and a fresh Transformer is at its most fragile; a full-size step then can permanently damage the run.

#### Weight Initialisation & Activation Functions ([Ch 16 §1.8](#content/16_deep_learning))

A layer multiplies the signal's variance by $n_\text{in}\cdot\text{Var}(w)$; init picks $\text{Var}(w)$ so that factor is 1 (20 layers of "0.8× fainter" leave 1%; "1.2× louder" explodes). Zero biases are fine, but **all-equal weights** keep neurons clones (symmetry), so weights must be random.

| Recipe | Variance | Built for |
|---|---|---|
| **Xavier / Glorot** | $2/(\text{fan}_{in}+\text{fan}_{out})$ | tanh, sigmoid, linear |
| **He / Kaiming** | $2/\text{fan}_{in}$ | ReLU — it zeroes half the pre-activations (keeps half the mean square); the 2 wins it back |
| **Transformer (GPT-2 style)** | std 0.02, biases 0, norm gain 1; residual out-projections $0.02/\sqrt{2L}$ | the stream receives $2L$ additions; shrinking each keeps variance bounded at any depth |

PyTorch's `nn.Linear` default is *neither* (variance $1/(3\,\text{fan}_{in})$) — normalisation repairs the scale. **Zero-init the end of a branch** so it starts as "do nothing" (LoRA's $B$, adaLN-Zero in DiT, ControlNet).

**Activations:** sigmoid/tanh saturate (slope ≤ 0.25), so hidden layers use ReLU-family or smooth units. **GELU** (BERT, GPT-2/3, ViT) and **SiLU** are smooth; **gated SwiGLU / GeGLU** is the 2023–26 LLM default (Llama, PaLM, Mistral, Qwen, DeepSeek = SwiGLU; Gemma = GeGLU): $(\text{SiLU}(xW_\text{gate}) \odot xW_\text{up})W_\text{down}$ — three matrices, so the hidden width shrinks to $8d/3$ to match a $4d$ FFN (Llama 2 7B: 11,008). Gating helps empirically; there is no proof.

#### Training Big Models — Accumulation, Checkpointing, EMA ([Ch 16 §1.9](#content/16_deep_learning))

- **Four buckets of memory per step:** weights (2 B/param) + gradients (2) + optimizer state (12) = **16 B/param** (fixed by the model), plus activations (fixed by *you*). A 7B model = 112 GB before activations, so it cannot train on one 80 GB GPU however you tune the batch.
- **Gradient accumulation:** effective batch = micro-batch × accumulation steps × data-parallel GPUs. Divide each micro-batch loss by $k$, step (optimizer, scheduler, clipping) once per $k$, and normalise by real tokens when sequences are padded. Exact for LayerNorm/RMSNorm; **not** for BatchNorm (per-micro-batch statistics).
- **Activation checkpointing:** keep each layer's input and recompute the rest in the backward pass — ≈ **+33% compute** (4F vs 3F; measured 30–40%) for 5–10× less activation memory.
- **EMA of weights:** $\theta_\text{ema} \leftarrow d\,\theta_\text{ema} + (1-d)\,\theta$, $d = 0.999$–$0.9999$ (memory ≈ $1/(1-d)$ steps; DDPM used 0.9999); train the live copy, **evaluate and ship the EMA**.
- **If a 7B model OOMs, in order:** shard the states (ZeRO-3/FSDP, or LoRA / a lighter optimizer) → FlashAttention → activation checkpointing → smaller micro-batch + accumulation.

---

### Part 2: Computer Vision

#### CNN Architecture Evolution

```
LeNet (1998) ──► AlexNet (2012) ──► VGG (2014) ──► ResNet (2015) ──► EfficientNet (2019) ──► ViT (2020) ──► ConvNeXt (2022)
5 layers        8 layers           16-19 layers    18-152 layers    Compound scale      Patch-based
(MNIST)         (ImageNet rev)      (3×3 only)      (skip conn.)     (balanced 3D)       Transformer         (modern CNN ≈ ViT)
```

**ResNet skip connections** (★★★): Each block learns the *residual* $F(x)$, and the output is $F(x) + x$. Fixes an **optimization** problem — deeper plain nets had *higher training error* even with BatchNorm; now "do nothing" is easy ($F=0$) and the gradient always has a direct path of 1. Enabled 152-layer networks (3.57% top-5 on ImageNet 2015, below the ~5.1% human estimate); 50/101/152 use a 1×1–3×3–1×1 **bottleneck** block, so ResNet-152 has fewer parameters than VGG-16.

**EfficientNet compound scaling**: depth $\propto 1.2^\phi$, width $\propto 1.1^\phi$, resolution $\propto 1.15^\phi$ (each +1 in $\phi$ ≈ 2× compute). B7: 84.3% top-1, 8.4× smaller and 6.1× faster than the best ConvNet then (GPipe) — but fewer FLOPs ≠ faster on a GPU (depthwise convs are memory-hungry), hence EfficientNetV2's fused 3×3 convs.

**Convolution arithmetic** ([Ch 16 §2.1](#content/16_deep_learning)): output width $\lfloor (W-K+2P)/S \rfloor + 1$; parameters $K^2 C_{in} C_{out} + C_{out}$ (shared across positions); MACs $= K^2 C_{in} C_{out} H_{out} W_{out}$ — so early layers are cheap in parameters but costly in compute (VGG-16 layer 1: 1,792 params, 87M MACs; 89% of its 138M params sit in three dense layers). Two 3×3 layers see a 5×5 area with 28% fewer weights. Papers often write "FLOPs" and mean MACs.

**ViT (Vision Transformer)**: Chop $224\times224$ into $16\times16$ patches → 196 tokens → standard Transformer. Each patch attends to all others from layer 1. Lacks a CNN's locality bias: the original ViT needed 300M-image pre-training, but **DeiT** matched CNNs on ImageNet-1k alone with strong augmentation + distillation.

#### Object Detection & Segmentation

**YOLO**: the original divides the image into a $7\times7$ grid (each cell: 2 boxes + 20 class scores → a 7×7×30 output); modern versions predict at several scales, anchor-free, and v10/YOLO26 are NMS-free. One forward pass. Non-Maximum Suppression (NMS) keeps the best box and deletes others with IoU above ~0.5 (too low a threshold also deletes two real neighbours). IoU = Area(Overlap)/Area(Union); a box is "correct" if IoU ≥ threshold. **DETR** frames detection as set prediction with one-to-one Hungarian matching — no anchors, no NMS (RT-DETR is real-time).

**U-Net**: Encoder shrinks (learns *what*), decoder expands (predicts per pixel), skip connections bridge them (give the decoder fine-grained spatial info). Designed for medical images; used for satellite, road segmentation, etc. **SAM / SAM 2**: promptable "segment anything" from a click or box, no task training; SAM 2 tracks through video.

#### Efficient CNNs — Depthwise-Separable Convolutions & MobileNet ([Ch 16 §2.6](#content/16_deep_learning))

A standard $K\times K$ conv is split into a per-channel $K\times K$ **depthwise** filter + a $1\times1$ **pointwise** channel mix. Cost ratio $= \frac{1}{C_\text{out}} + \frac{1}{K^2}$ — ≈ **8–9× cheaper** for 3×3 (128 → 128 channels on 56×56: 55M vs 462M MACs; the 1×1 part is ~93% of the separable layer's cost).

| Version | The one fix |
|---|---|
| MobileNet V1 (2017) | stacks of separable blocks; width multiplier $\alpha$ (cost ≈ $\alpha^2$), resolution multiplier $\rho$ ($\rho^2$); 32× fewer params than VGG-16 for −0.9 pt top-1 |
| V2 | **inverted residual** (expand → depthwise → project) with a **linear bottleneck** — no ReLU after the projection, which would destroy information in a thin layer |
| V3 / V4 | V3: squeeze-and-excitation + h-swish + hardware-aware search; V4 (2024): Universal Inverted Bottleneck + Mobile MQA |

EfficientNet's MBConv = the V2 block + SE; ConvNeXt's 7×7 depthwise conv is the same idea. **Trap:** fewer FLOPs ≠ lower latency — depthwise convs are memory-bound.

#### Adversarial Examples ([Ch 16 §2.7](#content/16_deep_learning))

A tiny, worst-case perturbation that flips a confident prediction (Goodfellow et al.: "panda" 57.7% → "gibbon" 99.3%, $\varepsilon = 0.007$). **FGSM:** $x' = x + \varepsilon\,\text{sign}(\nabla_x L)$ — one backward pass w.r.t. the *input*. **Why it works:** the logit shifts by $\Delta z \approx \varepsilon\|w\|_1$, which grows with the number of inputs (150,528 pixels × $|w| \approx 0.01$ × $\varepsilon = 1/255$ ≈ 5.9 — enough to flip 95% → 5%), while random noise of the same size shifts it ~390× less (aligned nudges add like $n$, random like $\sqrt{n}$) — so "survives random noise" says nothing about robustness. **PGD** = many FGSM steps, each clipped back into the $\varepsilon$-ball. **Defences:** adversarial training (min-max with a PGD inner attack; ≈ $K+1$× cost, some clean-accuracy loss, only the trained threat model), randomized smoothing (certified $L_2$ radius); beware **gradient masking** — a defence counts only if adaptive attacks fail. LLM analogues: GCG gradient-searched suffixes and prompt injection.

---

### Part 3: Sequence Models & Transformers

#### LSTM & GRU

Plain RNNs vanish: gradient through $T$ Jacobians of $W_h$ exponentially decays if dominant eigenvalue $\lt 1$.

**LSTM** has a *cell state* $C_t$ — the gradient highway:
$$C_t = f_t \odot C_{t-1} + i_t \odot \tilde{C}_t, \quad f_t = \sigma(W_f[h_{t-1}, x_t])$$
When $f_t \approx 1$ the gradient flows with near-unit multiplication. All 4 LSTM equations:

$$f_t = \sigma(W_f[h_{t-1},x_t]+b_f), \quad i_t = \sigma(W_i[h_{t-1},x_t]+b_i)$$
$$\tilde{C}_t = \tanh(W_C[h_{t-1},x_t]+b_C), \quad C_t = f_t \odot C_{t-1} + i_t \odot \tilde{C}_t$$
$$o_t = \sigma(W_o[h_{t-1},x_t]+b_o), \quad h_t = o_t \odot \tanh(C_t)$$

**GRU** merges forget+input into one update gate $z_t$, plus a reset gate $r_t$ to partially forget past hidden state. No separate cell state — 3 weight blocks vs 4, so ~25% fewer parameters than an LSTM of the same size (the LSTM has ~33% more). When reset gate ≈ 0, the GRU ignores prior hidden state (fresh start). When update gate ≈ 1, prior state passes through unchanged (long memory).

| | LSTM | GRU | Transformer |
|--|------|-----|------------|
| Memory mechanism | Cell state + gates | Gated hidden state | Self-attention over all past |
| Parallelisable over time? | No | No | **Yes** |
| Parameters | Most | Moderate | Most (but parallelised) |
| Long-range deps | Good | Good | **Excellent** |
| Best 2026 use case | Streaming time-series, edge | Streaming, fast inference | **All language tasks** |

Prefer Transformers for new projects; LSTM/GRU for streaming/low-latency inference on constrained hardware.

#### Self-Attention (★★★)

$$\text{Attention}(Q,K,V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$

Each token creates Q (what am I looking for?), K (what do I offer?), V (what do I give?). $\sqrt{d_k}$ prevents large dot products from saturating softmax: a dot product of $d_k$ unit-variance terms has variance $d_k$ (std ≈ 22 at $d_k=512$ → near one-hot softmax, vanishing gradients); dividing restores variance ≈ 1. Complexity $O(n^2)$ in sequence length. **Stable softmax** = subtract the row max before `exp`.

**Multi-Head Attention**:
$$\text{MultiHead}(Q,K,V) = \text{Concat}(\text{head}_1,\ldots,\text{head}_h)W^O, \quad \text{head}_i = \text{Attention}(QW^Q_i,KW^K_i,VW^V_i)$$
$W^O$ mixes information from all heads. Typical: 12 heads (BERT-base), 96 heads (GPT-3). Don't over-read "each head specialises" — many heads can be pruned at test time with little loss.

**GQA/MQA/MLA** (full table: [Ch 17 §7.2](#content/17_llm)): standard MHA caches one K,V set per head ($2\,h\,d_h$ numbers per token per layer). **Multi-Query Attention (MQA)**: all heads share one K,V — ÷$h$ (32× for 32 heads), noticeable quality drop on hard tasks. **Grouped-Query Attention (GQA)**: $g$ KV heads for $h$ query heads — ÷$(h/g)$, quality ≈ MHA (Llama 2 34B/70B, Llama 3, Mistral, Gemma 2/3, Qwen3). **MLA** (DeepSeek-V2/V3): cache a compressed latent (512 + 64 rotary numbers per token per layer ≈ GQA with 2.25 groups) while keeping per-head diversity. MQA/GQA/MLA shrink *bytes per token*; sliding-window shrinks *tokens kept* — they compose (Mistral 7B uses GQA + sliding window).

#### Positional Encodings (★★★)

| Method | Used By | Relative Pos? | Longer than training? |
|--------|---------|--------------|--------------|
| Sinusoidal | Original Transformer | Partially | Defined for any length; degrades in practice |
| Learned | BERT, GPT-2 | No | No (truncates) |
| **RoPE** | **Llama, Gemma, Qwen, Mistral, DeepSeek** | **Yes** | **With scaling (PI / NTK / YaRN) + long-context training** |
| ALiBi | BLOOM, MPT | Yes | Good — designed for it |

**RoPE**: rotates Q and K by a position-dependent angle before $QK^T$. The dot product depends only on relative distance $m-n$, not absolute position. Dominant in 2024–2026 LLMs. Extend context by rescaling the frequencies (Position Interpolation, NTK-aware, YaRN) plus a short fine-tune.

**Sinusoidal**: $PE(\text{pos}, 2i) = \sin(\text{pos}/10000^{2i/d})$; $PE(\text{pos}, 2i+1) = \cos(...)$.

#### BERT vs GPT

![Same attention, different mask: three columns for encoder-only (full 4x4 mask grid), decoder-only (lower-triangle causal grid) and encoder-decoder (encoder to decoder via cross-attention) with the formula softmax(QK^T/sqrt(d) + M)V, a pick-by-need table, why decoder-only won, and common mix-ups](diagrams/llm17_info_encoder_decoder_compare_ai.png)

| | BERT | GPT |
|--|------|-----|
| Architecture | Encoder-only | Decoder-only |
| Attention | **Bidirectional** (sees all tokens) | **Causal** (sees past only) |
| Pre-training | MLM (fill-in-the-blank); NSP was dropped (RoBERTa) | Next-token prediction |
| Best for | Understanding, classification, NER, Q&A | Generation, chat, code |
| Examples | BERT-base (110M), RoBERTa, DeBERTa | GPT-3/4, LLaMA, Claude, Mistral |

BERT-base: 12 layers, 12 heads, 768 hidden dim, 110M params. BERT-large: 24 layers, 16 heads, 1024 hidden dim, 340M params. **T5 (encoder-decoder)**: span-corruption pre-training, text-to-text — translation, summarisation; Whisper uses the same shape for speech. Almost every large LLM is decoder-only (simple to scale, prompt-everything, cacheable K/V); encoders still power embeddings, reranking and classification (ModernBERT, 2024: RoPE + GeGLU + local/global attention, 8K context).

The full Transformer block: Input → Self-Attention → Add&Norm → FFN → Add&Norm → Output (the 2026 version: pre-norm RMSNorm, RoPE, GQA/MLA, SwiGLU FFN — [Ch 17 §7.1](#content/17_llm)). FFN holds ~2/3 of a layer's parameters ($8d^2$ vs attention's $4d^2$) and much of the factual knowledge. Attention handles token relationships. Parameter rule of thumb: ≈ $12\,L\,d^2$.

#### Transformer Depth by the Numbers

| Model | Layers | Heads | Hidden | Params |
|-------|--------|-------|--------|--------|
| BERT-base | 12 | 12 | 768 | 110M |
| GPT-2 large | 36 | 20 | 1280 | 774M |
| GPT-3 | 96 | 96 | 12288 | 175B |
| LLaMA 3 8B | 32 | 32 | 4096 | 8B |
| LLaMA 3 70B | 80 | 64 | 8192 | 70B |

Context window = maximum input **plus** output tokens: 2K (GPT-3, 2020) → 8K/32K (GPT-4, 2023) → 200K (Claude 2.1) → 1M, later 2M (Gemini 1.5) → 128K (Llama 3.1) → 10M advertised (Llama 4 Scout). As of late 2026 ~128–256K is the floor and 200K–1M is typical at the frontier; *advertised is not effective* ([Ch 17 §7.5](#content/17_llm)). The window is in *tokens*, not words (1M ≈ 750K words).

---

### Part 4: Representation Learning

Learn embeddings without labels, then reuse them for search, zero-shot classification and multimodal encoders.

- **Triplet loss** (faces, similarity): $\max(0,\, d(A,P) - d(A,N) + \text{margin})$ — zero once the negative is far enough.
- **SimCLR / NT-Xent**: two augmented views of each image; a softmax over $\exp(\text{sim}/\tau)$ across the batch must pick the partner. Needs big batches (more negatives).
- **CLIP**: image + text encoders on 400M pairs; maximise the diagonal of the $N \times N$ similarity matrix → zero-shot classification with prompts like "a photo of a {class}".
- **SigLIP**: independent **sigmoid** per image–text pair instead of a batch-wide softmax — no huge batches needed; the vision encoder in PaliGemma and Gemma 3.
- **DINO / DINOv2**: student matches a slow-moving (EMA) teacher; centering + sharpening prevent collapse — **no negatives**. Strong frozen features.
- **MAE**: hide 75% of patches, reconstruct them; the encoder sees only the visible 25%.

---

### Part 5: Generative Models

**VAE**: Encoder outputs $\mu, \sigma$ (a distribution, not a point). Reparameterisation trick: $z = \mu + \sigma \cdot \epsilon$, $\epsilon \sim \mathcal{N}(0,1)$ — makes sampling differentiable. Loss = reconstruction + $D_{KL}(q(z|x) \| p(z))$. Organised latent space enables smooth interpolation.

**Diffusion**: Fixed forward process adds noise 1000 steps ($x_t = \sqrt{\bar\alpha_t} x_0 + \sqrt{1-\bar\alpha_t}\epsilon$). A denoiser (U-Net, now usually a Transformer — DiT) is trained to predict the added noise $\hat\epsilon$ given $x_t$ and step $t$. Generation runs it backwards from pure noise. Production: VAE **latent** space (SD's 512×512×3 → 64×64×4, 48× fewer numbers) + text cross-/joint attention + **classifier-free guidance** $\hat\epsilon = \epsilon_u + w(\epsilon_c - \epsilon_u)$, $w\approx3$–8 (SD default 7.5; two forward passes per step) + 20–50-step samplers. Stable training; strong mode coverage.

**Flow matching / rectified flow**: learn the **velocity** $\epsilon - x_0$ along a straight line $x_t = (1-t)x_0 + t\epsilon$ — plain regression. Straighter paths *can* use fewer steps, but SD3 and FLUX.1 [dev] still default to ~20–50; 1–4 steps come from distilled models (FLUX.1 [schnell]). Used by Stable Diffusion 3 and FLUX.

**GAN**: $\min_G \max_D \mathbb{E}[\log D(x)] + \mathbb{E}[\log(1-D(G(z)))]$. Mode collapse: generator finds one or few outputs that fool D. WGAN replaces JS divergence with Wasserstein (Earth Mover's) distance — smooth gradients even when distributions don't overlap. WGAN-GP adds gradient penalty for Lipschitz constraint.

| Aspect | GAN | Diffusion |
|--------|-----|-----------|
| Speed | Single forward pass (fast) | 20–1000 steps (1–4 when distilled) |
| Stability | Notoriously unstable | Stable |
| Mode coverage | Drops modes | Strong |
| 2026 role | A loss for sharpening VAEs/tokenizers and distilling fast samplers (SDXL-Turbo) | Dominant for image **and** video |

---

### Part 6: Scaling & Specialised Architectures

**MoE** ([Ch 16 §6.1](#content/16_deep_learning); deep dive: [Ch 17 §7.6](#content/17_llm)): replace the FFN with $E$ experts + a router; $y=\sum_i g_i E_i(x)$ over the token's top-$k$ experts (softmax over just the chosen scores). Mixtral 8x7B: 46.7B total / 12.9B active — *not* 2/8 of 46.7B, because attention, embeddings and the router are shared by every token and only FFNs are replicated. 2024–26 designs use many small experts + a shared expert (DeepSeek-V3: 256 routed, top-8, + 1 shared → 671B / 37B active). Trend: active share fell from 28% (Mixtral) to ~3–6% (2025–26 frontier open models). Experts are *not* topic specialists (routing follows syntax / token type).

**MoE routing & balancing:** left alone, routing collapses (rich-get-richer). The Switch aux loss $\alpha E\sum_i f_iP_i$ is minimal ($=\alpha$) at even load — $f_i$ is a count with no gradient, so the gradient flows through $P_i$. Alternatives: **auxiliary-loss-free** balancing (DeepSeek-V3: a per-expert bias used only when picking the top-$k$, nudged by load), capacity factor + token dropping (or dropless kernels), router z-loss. Compute ≈ active params; **memory** must still hold every expert (DeepSeek-V3 = 671 GB in FP8 — more than one 8×H100 node), tokens cross GPUs in an all-to-all, and at serving batch sizes nearly every expert is touched each step.

**SSM / Mamba**: linear recurrence $h_t = Ah_{t-1} + Bx_t$ → $O(n)$ time, fixed-size state (no KV cache). Mamba makes $A,B$ input-dependent (selective). Weaker at exact recall, so production models are **hybrids**: Jamba, Nemotron-H, Granite 4.0, Qwen3-Next (Gated DeltaNet + attention).

**GNN**: Message passing — each node aggregates neighbour features, applies a small neural net to update. After K rounds, nodes know their K-hop neighbourhood. Used in: drug discovery, social networks, Google Maps ETAs, AlphaFold. Keep them 2–3 layers deep — more causes **over-smoothing** (all nodes converge to the same value). GraphSAGE samples neighbours → inductive, scales to billions of nodes.

---

### Practical Debugging (quick checklist)

1. Check the **initial loss** ≈ $\ln K$ (2.3 for 10 classes; ln 128,256 ≈ 11.8 for a 128K-vocab LM) — far above means oversized last-layer weights, unnormalised inputs or a loss summed instead of averaged.
2. **Overfit one batch** — loss should approach 0; if not, it's a bug, not a modelling problem.
3. Check the data, then monitor per-layer gradient norms; zeros = dead layer, NaN = exploding.
4. Always call `model.eval()` before testing (disables dropout, BatchNorm uses running stats).
5. Read train vs val curves: val rising while train falls = overfitting; both high = underfitting; jagged = LR too high; suspiciously good = leakage. Then an **LR range test**, then tune.
6. LLM loss spike after thousands of healthy steps: roll back + skip the bad batch → lower LR / longer warmup → $\beta_2=0.95$ + clip at 1.0 → QK-norm and z-loss.

**Architecture quick-reference:**

| Data type | Go-to architecture |
|-----------|--------------------|
| Images | ResNet / ConvNeXt (standard), ViT (large dataset or good pre-trained backbone); MobileNet / EfficientNet on edge devices |
| Object detection | YOLO (fastest), DETR family (no NMS) |
| Segmentation | U-Net (fixed classes), SAM (promptable) |
| Text understanding | BERT family (embeddings, reranking, classification) |
| Text generation | Decoder-only GPT/LLaMA family (MoE when you can hold every expert) |
| Sequences (streaming) | LSTM/GRU; very long streams: SSM hybrids |
| Graphs | GNN |
| Tabular | XGBoost first |
| Image / video generation | Diffusion or flow matching |
| Self-supervised image | DINOv2 / MAE; image + text: CLIP / SigLIP |

> ✅ **Must-remember**
>
> - **Backprop** = chain rule, one backward pass computes ALL gradients (backward ≈ 2× forward); verify by central-difference gradient checking.
> - **AdamW** = correct optimizer for Transformers; separates weight decay from gradient update. Uncorrected early Adam steps are too *large*, not too small.
> - **ResNet skip connections** fixed an *optimization* problem, not overfitting — the gradient always has a direct path.
> - **The 2026 LLM block** = RMSNorm (pre-norm) + RoPE + GQA/MLA attention + SwiGLU feed-forward (a MoE feed-forward in many frontier models).
> - **Diffusion / flow matching** dominate image and video generation; **GANs** risk mode collapse and now serve mainly as a sharpening/distillation loss.
> - **Focal Loss** for class imbalance; **Triplet Loss** for similarity learning.
> - **Activation functions** ([§1.8](#content/16_deep_learning)): ReLU is the CNN default (watch for dead units); **GELU** in BERT/GPT-2/3/ViT; **gated SwiGLU/GeGLU** is the LLM default (hidden width $8d/3$); sigmoid only for binary outputs/gates; softmax for multi-class outputs.
> - **Vanishing gradient** flow in order of vulnerability: plain RNN (worst) < LSTM/GRU < ResNet < pre-LN Transformer (best).
> - **Weight initialization** keeps the signal's variance constant through depth: **He** $2/\text{fan}_{in}$ for ReLU; **Xavier** $2/(\text{fan}_{in}+\text{fan}_{out})$ for tanh/sigmoid; Transformers: std 0.02, zero biases, residual out-projections $0.02/\sqrt{2L}$. A wrong init can diverge in the first few steps.
> - **Training big models** ([§1.9](#content/16_deep_learning)): mixed-precision AdamW = 16 B/param (7B → 112 GB before activations). *Effective batch = micro-batch × accumulation × GPUs* — divide each micro-batch loss by $k$. Checkpointing ≈ +33% compute for activation memory. Evaluate the **EMA** weights.
> - **Depthwise-separable conv** ([§2.6](#content/16_deep_learning)) costs ≈ $1/C_\text{out} + 1/K^2$ of a standard conv (≈ 8–9× less for 3×3); MobileNet V2 = inverted residual + linear bottleneck. Fewer FLOPs ≠ lower latency.
> - **Adversarial examples** ([§2.7](#content/16_deep_learning)): FGSM $x + \varepsilon\,\text{sign}(\nabla_x L)$; tiny aligned changes add up in high dimensions ($\Delta z \approx \varepsilon\|w\|_1$). PGD = iterated; adversarial training (min-max) is the main defence.
> - **MoE routing** ([§6.1](#content/16_deep_learning)): top-$k$ gates + a balance loss (or DeepSeek's bias trick) to stop collapse; compute = active params, **memory = all params**.

---

## Ch 17 — How LLMs Work

![How an LLM Works, by the Numbers: inference path Text, Tokenise (BPE, 1 token about 4 characters or 0.75 words), Embed, N x block (RMSNorm, GQA attention + RoPE, RMSNorm, SwiGLU FFN holding about 2/3 of the parameters), softmax over the vocabulary, decode (greedy, top-k, top-p), with attention = softmax(QK^T / sqrt(d_k)) V; a 4-step training staircase pre-train on about 15T tokens, SFT on reply tokens (LIMA 1,000 examples), RLHF or DPO on preference pairs, RLVR / GRPO with a checker reward (R1-Zero AIME 2024 15.6% to 77.9% in the revised paper); eight number cards C = 6ND, 20 tokens per parameter, about 1,900 tokens per parameter for Llama 3 8B, 16 bytes per parameter (7B = 112 GB), KV cache 320 KiB per token (40 GiB at 128K), MoE 671B total / 37B active, vocabularies 30K-260K, about 1M-token windows (advertised is not effective); a pick-by-question table; trap: emergence is partly a metric artefact, exact match on k tokens = p^k.](diagrams/rec20s_info_ch17_llm_numbers_map_ai.png)

> **Three chapters, three questions** (all rewritten as question cards, Dec 2026). [Ch 17](#content/17_llm) = how an LLM works inside (tokens → Transformer → generation → training → families, then deep dives). [Ch 17b](#content/17b_llm_applications) = how you build with one (calling, prompting, context, output, RAG, tools, fine-tuning, evals, guardrails). [Ch 17c](#content/17c_llm_systems) = how you serve and measure one at scale. Each has its own section below.

> 💡 **In a sentence —** An LLM is a massive decoder-only Transformer that learns to predict the next token from a trillion-token corpus; reasoning, code and translation capabilities arise from that single objective (how *sudden* they appear is partly a measurement artefact — see In-Context Learning & Emergent Abilities below).

---

### The Core Idea

Every token an LLM generates is a conditional probability:

$$P(\text{next word} | \text{all previous words})$$

The full sentence probability is the chain rule product:

$$P(w_1,\ldots,w_n) = P(w_1)\cdot P(w_2|w_1)\cdots P(w_n|w_1,\ldots,w_{n-1})$$

Multiplying probabilities makes them tiny; log-probs convert to manageable sums. Training objective (cross-entropy): $\mathcal{L} = -\frac{1}{N}\sum_i \log P(x_i|\text{context}_i,\theta)$; perplexity $= e^{\mathcal{L}}$ (loss 2.3 → ≈ 10; a uniform guess over $V$ tokens has perplexity $V$). **Softmax** must subtract the row max before `exp` (numerical stability).

**KL divergence** (used throughout LLM training; more in [Ch 17 §9.1](#content/17_llm)):

$$D_{KL}(P \| Q) = \sum_x P(x) \log \frac{P(x)}{Q(x)}$$

KL is always ≥ 0 and not symmetric: $D_{KL}(P\|Q) \neq D_{KL}(Q\|P)$. It measures how far a policy drifts from its SFT/reference model in RLHF/PPO, and is the implicit regulariser in DPO.

---

### Tokenization & BPE (★★)

LLMs work on **subword tokens**, not characters or words.

**BPE (Byte Pair Encoding)** — GPT-2/3/4/4o, Llama 3, Qwen, DeepSeek: start from bytes/characters and repeatedly merge the most-frequent adjacent pair until the vocab hits its target (`vocab = base symbols + merges`; GPT-2: 256 + 50,000 + 1 special = 50,257). Encoding replays the learned merges **in merge-rank order**, not letter order ([Ch 17 §2.2](#content/17_llm), rung 1). Rare words → subword pieces; byte-level BPE never has an "unknown" token. Vocabularies run 30K–260K: BERT 30.5K, Llama 2 32K, GPT-2/3 50K, GPT-4 ≈100K, GPT-4o ≈200K, Llama 3 128K, Gemma ≈256K — bigger = fewer tokens per text but a larger $V\times d$ embedding table.

**WordPiece** (BERT): likelihood-scored merges, `##` continuation pieces. **Unigram** (T5, ALBERT): prune a huge vocab. **SentencePiece** is a *library* (Llama 1/2, T5, Gemma) that runs BPE or Unigram on raw text (`▁` marks spaces); Llama 3 switched to tiktoken-style byte-level BPE.

1 token ≈ 4 characters ≈ 0.75 English words (code, numbers and other languages cost more). The context window in tokens is a hard limit; going over silently truncates or errors. Many "LLMs can't spell or count" failures are tokenization — the model never sees letters.

Special tokens: `[BOS]`, `[EOS]`, `[PAD]`, `[MASK]`, `<|system|>`, `<|user|>`, `<|assistant|>`, `<|end_of_turn|>` — use the tokenizer's own chat template; the wrong one silently degrades answers.

---

### Transformer Internals (★★★)

Full pipeline for a prompt:

```
Text ──► Tokenise ──► Embed ──► N × Transformer Blocks ──► Head ──► Token probabilities
```

**Embedding**: each token ID → learned vector of size $d_\text{model}$ (768 to 12,288 depending on model).

**Transformer block** (2017 → 2026 differences in brackets):
```
Input
  ↓ Self-Attention (with positional encoding)   [RoPE on Q,K; GQA/MLA]
  ↓ Add & Norm                                   [pre-norm RMSNorm instead of post-LN LayerNorm]
  ↓ FFN (expand 4× → activation → compress)      [SwiGLU, hidden ≈ 8d/3]
  ↓ Add & Norm
Output
```

**Attention formula**: $\text{Attention}(Q,K,V) = \text{softmax}(QK^T/\sqrt{d_k})V$ — the code interviewers ask for most ([Ch 17 §3.2–3.3 and §7.2–7.3](#content/17_llm): scaled dot-product, multi-head, GQA, sliding-window).

**Softmax**: converts raw logits to probabilities summing to 1; larger inputs get disproportionately more weight.

**FFN**: stores much of the factual knowledge. Attention handles relationships. FFN ≈ 2/3 of each layer's parameters ($8d^2$ vs $4d^2$).

**Causal mask** (GPT-style): lower-triangular — token $i$ only attends to positions $\leq i$.

**GQA/MQA/MLA and sliding-window** (details: Part 3 above and [Ch 17 §7.2–7.3](#content/17_llm)): GQA cuts the KV cache ÷$(h/g)$ — 4× for 32 → 8 heads, 8× for Llama-3-70B's 64 → 8 — at ≈ MHA quality; MQA is the $g=1$ extreme; MLA caches a low-rank latent. **Sliding-window** attention keeps only the last $W$ tokens (Mistral 7B $W$=4096; Gemma 3: 5 local layers per global one, window 1,024) — a fixed rolling cache, but weak at exact recall of distant facts.

**Modern LLM defaults**: pre-norm, RMSNorm, RoPE, GQA (or MLA), SwiGLU, AdamW (β₂ 0.95) + warmup + cosine or WSD schedule.

#### FlashAttention — Same Maths, Far Less Memory Traffic ([Ch 17 §7.4](#content/17_llm))

Attention is **memory-bound**: the textbook version writes the $n\times n$ score matrix to slow HBM and reads it back several times (8K tokens, 32 heads: ≈ 16 GiB of traffic vs 256 MiB for Q,K,V,O). FlashAttention **tiles** Q,K,V into on-chip SRAM and keeps an **online softmax** — a running max $m$ and sum $l$ per row, rescaling the old sum by $e^{m_\text{old}-m_\text{new}}$ whenever a tile raises the max — so the matrix is never materialised. It is **exact**, needs **$O(n)$** extra memory, recomputes tiles in the backward pass (≈ 3× faster GPT-2 training in v1; v2 parallelism, v3 Hopper + FP8, v4 Blackwell). **Compute is still $O(n^2 d)$** and the KV cache is unchanged. Don't confuse the three: the **KV cache** decides *what* is kept, **PagedAttention** *where* it lives, **FlashAttention** *how the maths reads it*.

#### Context Window, Long Context & Attention Sinks ([Ch 17 §7.5](#content/17_llm))

**Context window** = maximum total tokens (prompt + completion), held in the KV cache; nothing persists across sessions unless you manage memory. Sizes: 2K (GPT-3) → 8K/32K (GPT-4) → 200K (Claude 2.1) → 1M–2M (Gemini 1.5) → 10M advertised (Llama 4 Scout, trained at 256K); Dec 2026: ~128–256K is the floor and GPT-6.2 (1.05M), every current Claude and Gemini 4 list ~1M.

**Four problems:** (1) attention compute $\propto n^2$ (16× the tokens → 256× the scores); (2) the KV cache grows **linearly** — 320 KiB/token for a 70B GQA model → **40 GiB at 128K** (≈ 43 GB), 320 GiB at 1M; (3) positions the model never trained on (RoPE angles at 100,000); (4) **lost in the middle** — facts at the start or end of the prompt are found more reliably than in the middle, and RULER shows many models degrade well before their advertised limit. Put key evidence and the question at the ends of the prompt.

**Stretch levers:** RoPE scaling (PI / NTK / YaRN) + a short long-sequence fine-tune; staged long-context training at the end of pre-training (Llama 3 405B: 8K → 128K); local + global attention; a smaller KV cache (GQA/MLA, FP8 cache, eviction); ring attention; or retrieval instead of stuffing.

**Attention sinks (StreamingLLM):** softmax weights sum to 1, so with nothing relevant the model parks surplus attention on the **first tokens**; evict them from a sliding window and quality collapses. Keep ~4 sink tokens + a rolling window → a fixed-size cache over endless streams — stable generation, **not a longer memory**.

**Long context vs RAG:** long context when the whole thing fits and the task needs all of it; RAG when material is huge/changing or only a few passages matter (long prompts cost every query and a slow first token); combine them by retrieving 20–50 chunks into a generous window. **Needle-in-a-haystack is only a smoke test** — RULER, NoLiMa, HELMET and Michelangelo test multi-needle, multi-hop and no-word-overlap retrieval.

---

### Decoding Strategies

![Output knobs infographic: the temperature softmax p_i = exp(z_i / T) / sum exp(z_j / T); bar charts for 'The capital of France is ___' over Paris, Lyon, Nice, Rome, Berlin at T = 0.5 (Paris 0.769), T = 1 (0.50) and T = 2 (0.340), with top-p 0.9 keeping 3, 4 and 5 tokens; a 1,000-token cap split into 900 thinking and 100 answer tokens; a who-supports-what grid as of Nov 2026 for OpenAI GPT-6, Claude 5.5, Gemini 4 and open-weight models (temperature, effort dial, stop sequences, penalties); frequency and presence penalty arithmetic for 'cat' (2.0 to 0.5 and 1.5); trap: temperature 0 does not guarantee identical output.](diagrams/llm17b_info_output_knobs_ai.png)

**Greedy**: always pick $\arg\max$. Deterministic, can loop ("the the the…").

**Beam search (width B)**: keep top-B sequences; better for translation/summarisation but bland for open-ended chat; width 1 *is* greedy; rank finished hypotheses by length-normalised score, not raw score.

**Top-K sampling**: sample from top-K tokens only; renormalise. K=50 is a common library default.

**Top-P (nucleus) sampling**: include the smallest set of tokens whose cumulative probability ≥ P (e.g. 0.9; API default 1) — *including* the token that crosses P. Adapts to model confidence — narrow when confident, wide when uncertain. **Min-p**: keep tokens with $p_i \ge p_\text{base}\cdot p_\text{top}$ (0.01–0.2) — the cut-off scales with confidence and holds up better at high temperature.

**Temperature** rescales logits before softmax: $p_i \propto e^{z_i/T}$; it never changes the ranking, so greedy/beam are unaffected. Order in libraries: penalties → temperature → top-k → top-p → softmax → draw. The code interviewers ask for ([Ch 17 §4.4](#content/17_llm), rung 10): work on *logits* and mask dropped ones with $-\infty$, **not 0** (a logit of 0 still gets probability).

| Temperature | Effect |
|-------------|--------|
| 0 | Special case = greedy (dividing by 0 is undefined); repeatable, not more *true*, and hosted APIs still don't promise identical output |
| 0.7 | Natural, varied — conversation, writing |
| 1.0 | The model's own distribution (OpenAI's default) |
| 2.0 | Wild, often incoherent |

**In practice** ([Ch 17b §4.1](#content/17b_llm_applications)): low temperature (0–0.3) for extraction, classification and code, about 0.7–1 for chat, and tune temperature **or** top-p, not both. **Hosted reasoning models drop these knobs** (Dec 2026): OpenAI rejects them unless reasoning effort is `none` (which GPT-6.2 Astra and Sol don't offer), Claude 5.5 models reject non-default values, Gemini 4 silently ignores them — you steer with the effort setting, the output cap and a schema instead. Temperature and top-p still control non-reasoning models and the open-weight models you serve yourself.

Repetition / presence / frequency penalties push down already-seen tokens but also hurt names, code identifiers and JSON keys — leave them at 0 unless you see loops (logit 2.0 seen 3 times: frequency 0.5 → 0.5, presence 0.5 → 1.5).

**Autoregressive loop**: one token per forward pass; the KV cache stores past keys/values so each step computes only the *new* token's K,V and attends over the cache instead of re-processing the whole prefix (it trades memory for time — the cache grows linearly with context).

---

### LLM Training Pipeline (★★★)

**Stage 1 — Pre-training**: next-token prediction on trillions of tokens (Llama 3 ≈ 15T — 15.6T for the 405B; Qwen3 ≈ 36T; GPT-3 only 300B). Compute $C \approx 6ND$ (GPT-3 ≈ 3,640 petaflop/s-days; Llama 3 405B ≈ 3.8·10²⁵ FLOPs; use *active* params for MoE). "GPT-3 cost 4.6M USD" is a 2020 Lambda Labs estimate of renting V100s at the cheapest cloud price, not OpenAI's bill.

**Data composition and mixing** ([Ch 17 §8.1](#content/17_llm)). Mix shares are *sampling weights*, not corpus sizes: GPT-3 sampled 60% filtered Common Crawl / 22% WebText2 / 8% Books1 / 8% Books2 / 3% Wikipedia — so Wikipedia was seen 3.4× but raw web only 0.44×. Newer labs disclose only coarse splits (**Llama 3 ≈ 50% general knowledge, 25% maths & reasoning, 17% code, 8% multilingual**). Code in the mix also helps non-code reasoning; quality > quantity past a certain scale.

#### The Pretraining Data Pipeline — Crawl, Filter, Deduplicate, Mix ([Ch 17 §8.1](#content/17_llm))

Raw web text is mostly junk, so a corpus is *manufactured* — often moving quality as much as an architecture change: `crawl → extract text → language ID → heuristic filters → model-based quality filter → deduplicate → PII / toxicity → domain mix (+ synthetic) → decontaminate → order + anneal`.

- **Each stage discards a lot:** GPT-3 45 TB → 570 GB; FineWeb 15T tokens; DCLM-Baseline keeps ≈ 1.6% of a 240T pool (top 10% by a fastText classifier) and a 7B model on it performs similarly to Llama 3 8B with ~6.6× less compute (the DCLM authors' own comparison).
- **Dedup:** URL → exact hash → line → **near-duplicate = MinHash + LSH** (the chance two documents share a min-hash equals their Jaccard similarity $|A\cap B|/|A\cup B|$; LSH buckets avoid comparing all $n^2$ pairs) → **substring** (suffix array). Duplicates waste compute, cause memorisation/regurgitation and over-weight repeated content — but don't dedup blindly, and ≲ 4 epochs of repeated data is nearly as good as fresh.
- **Decontamination:** drop training text overlapping benchmarks — GPT-3 used **13-gram overlap** (and still had a bug). Do it *before* training; you can't un-memorise test data.
- **Synthetic data:** beware **model collapse** when it *replaces* real data (Shumailov, *Nature* 2024); *accumulating* it beside real data avoids it.
- **Order + anneal:** best data last — Llama 3 annealed on its final 40M tokens (LR → 0, upsampled code/maths), after long-context extension (8K → 128K).

**Stage 2 — SFT (Supervised Fine-Tuning)**: same next-token loss, only on the reply tokens (prompt masked); LR 10–100× below pre-training, 2–3 epochs. Hundreds–thousands of examples teach a *format* (LIMA: 1,000; InstructGPT: ~13K); hundreds of thousands (often synthetic; Tulu 3: ~940K) teach *skills*. Teaches the model *how* to be an assistant, not just to continue text.

**Stage 3a — RLHF**: human raters rank 4–9 responses per prompt → reward model (Bradley–Terry) → PPO with a KL constraint (clip ε = 0.2; up to 4 models in memory: policy, reference, reward model, critic):

$$R_\text{total} = R_\text{RM} - \beta D_{KL}(\pi \| \pi_\text{SFT})$$

The reward model learns from ranked pairs, $L = -\log\sigma(s_\text{win}-s_\text{lose})$; the KL term keeps the policy near the SFT model, which limits reward hacking but doesn't rule it out. InstructGPT's headline: raters preferred the **1.3B** aligned model over 175B GPT-3.

**Stage 3b — DPO (alternative)**: the KL-regularised RLHF objective has a closed-form optimum, so the reward is $\beta\log(\pi/\pi_\text{ref})$ and the partition function cancels in the Bradley–Terry loss, leaving

$$\mathcal{L}_\text{DPO} = -\log\sigma\Big(\beta\big[(\log\tfrac{\pi_\theta(y_w)}{\pi_\text{ref}(y_w)}) - (\log\tfrac{\pi_\theta(y_l)}{\pi_\text{ref}(y_l)})\big]\Big),\ \beta\approx0.1$$

on (prompt, chosen, rejected) pairs — no reward model, no RL loop; used by Llama 3, Zephyr, Tulu 3. It is **offline** (never sees the model's own latest mistakes), so tuned PPO can still beat it; weak spots: length bias, the chosen log-prob can fall, over-fitting near-deterministic preferences (→ IPO). Cousins: KTO (thumbs-up/down), SimPO/ORPO (no reference model). More: [Ch 17 §9.3](#content/17_llm), rung 14.

**Stage 3c — RLVR & GRPO ([Ch 17 §9.4](#content/17_llm))**: **RLVR** = reward from an *automatic checker* (answer match, unit tests) instead of a hackable learned reward model; **GRPO** is the optimiser that drops PPO's critic — sample $G$ answers per prompt and use $A_i = (r_i - \text{mean}(r))/(\text{std}(r)+\epsilon)$ as the advantage of all of answer $i$'s tokens, with PPO's clipped ratio + a separate KL term. A group that is all right or all wrong has advantage 0 and teaches nothing. DeepSeek-R1-Zero: GRPO straight on the base model with rule-based accuracy + format rewards (AIME 2024: 15.6% → 77.9% in the revised paper). Modern stack: **SFT → DPO → RLVR/GRPO**. Code: rung 18. **Pick by the feedback you have:** demonstrations → SFT; chosen/rejected pairs → DPO; thumbs-up/down → KTO; a checker → RLVR; only a rulebook → RLAIF.

**Reward hacking** ([Ch 17 §9.5](#content/17_llm)): the policy scores high on the proxy without doing what you meant — verbosity is the commonest hack; **proxy reward rising while KL balloons** is the warning light. Defences: KL penalty / β sweep, early stopping on a gold eval, length control, verifiers instead of learned rewards.

**Constitutional AI (Anthropic)**: the model critiques and revises its answers against written principles, then RLAIF (AI-generated preference labels) — no per-example human labels for harmlessness.

![RLHF pipeline: SFT, reward model, PPO+KL, and DPO](diagrams/dlrev_rlhf_ai.png)

*Fine-tuning in practice — LoRA, QLoRA, which method, when it fails — is now in the Ch 17b section below ([Ch 17b §9](#content/17b_llm_applications)).*

#### Will It Fit? Training Memory & ZeRO/FSDP ([Ch 17 §8.3](#content/17_llm))

Mixed-precision AdamW = **16 bytes/param** (2 BF16 weights + 2 grads + 12 for the FP32 master copy, Adam $m$ and $v$) → 7B = **112 GB**, 70B = 1,120 GB *before* activations; inference needs only the weights (7B = 14 GB). **ZeRO / FSDP** shard that redundancy across $N$ data-parallel GPUs: stage 1 optimizer state ($4+12/N$ B/param), stage 2 + gradients ($2+14/N$), stage 3 = FSDP + weights ($16/N$; 70B on 64 GPUs ≈ 17.5 GB each). Sharding makes the model *fit*, not train faster (ZeRO-3 moves ~1.5× DDP's traffic). Order of attack: DDP if it fits → FSDP/ZeRO-3 → tensor parallel *inside* an NVLink node → pipeline parallel across nodes (bubble ≈ $(p-1)/(m+p-1)$) → context parallel for long sequences, expert parallel for MoE.

---

### Scaling Laws (★★★)

![Infographic: scaling laws. Training compute C = 6 x N x D; Chinchilla uses about 20 tokens per parameter. Left chart: predicted loss falls with model size (0.1B 3.49, 1B 2.58, 7B 2.18, 65B 1.94, 1T 1.80) toward the floor E = 1.69. Right chart: tokens per parameter for Gopher 1.1, GPT-3 1.7, Chinchilla 20, LLaMA-13B 77, Llama 3 8B about 1,900. Budget table for 1e21, 1e23 and 1e25 FLOPs.](diagrams/llm17_info_scaling_laws_ai.png)

**Kaplan et al. (2020)**: loss scales as a power law in parameters $N$, data $D$, and compute $C$ (exponents ≈ 0.076, 0.095, 0.050 → ≈ 5% lower loss per doubling of $N$):
$$\mathcal{L} \propto N^{-\alpha}, \quad \mathcal{L} \propto D^{-\beta}, \quad \mathcal{L} \propto C^{-\gamma}$$
This justified the push to ever-larger models (Kaplan: spend most extra compute on a bigger model — GPT-3 followed it, 175B on only 300B tokens).

**Chinchilla (Hoffmann et al., 2022)**: for a fixed *training*-compute budget, scale model size and data together. Rule of thumb:

> **Training tokens ≈ 20 × parameters**  (with $C \approx 6ND$: $N_\text{opt} = \sqrt{C/120}$)

Chinchilla (70B, 1.4T tokens) beat GPT-3 (175B, 300B) and Gopher (280B, 300B) at similar compute; LLaMA-13B (**1.0T** tokens, 77 tokens/param) beat GPT-3 on most benchmarks. Data quality and quantity matter as much as scale. **Over-training:** a model is trained once and served billions of times, so labs train smaller models far past 20 tokens/param — Llama 3 8B saw ≈ 15T tokens ≈ 1,900 tokens/param (~94× Chinchilla); inference compute passes training compute after serving ≈ $3D$ tokens. The fitted constants are illustrations (fit on 70M–16B models, hard to replicate), not a planning tool. Other axes: data-constrained scaling (repeat ≲ 4 epochs) and **test-time compute** (reasoning budget) as a third scaling axis.

#### In-Context Learning & Emergent Abilities ([Ch 17 §5.8](#content/17_llm))

**ICL** = the model learns a task from examples *in the prompt* with **frozen weights**. The mechanism is unsettled: **induction heads** (copy `[A][B]…[A]→[B]`), *task recognition* (works even with wrong labels, doesn't improve with scale) versus *task learning* (a genuinely new mapping; appears with scale), and gradient-descent-like behaviour in toy settings. It is sensitive to **example order** (permuting can swing accuracy from near-SOTA to chance), format, label balance/recency and which examples (retrieve similar ones). **Many-shot** ICL (hundreds–thousands of examples in a 1M window) works, but you pay the example tokens on every call. ICL = change in minutes, fragile, per-call token cost; fine-tune = pay once, stable format/tone, for high volume; use RAG, not either, for new facts.

**Emergent abilities:** Wei et al. (2022) — skills absent in small models that appear at scale (CoT only paid off at ≈ 100B parameters in their model families). **Schaeffer et al. (2023): much of the sharpness is a metric artefact** — if per-token accuracy $p$ improves smoothly, an all-or-nothing score on a $k$-token answer is $p^k$ (a 20-token exact match jumps 0.12 → 0.82 as $p$ goes 0.90 → 0.99), while smooth metrics (log-loss, edit distance) rise gradually. Not all a mirage: users feel the threshold, and Du et al. (2024) report loss-threshold effects. Same arithmetic as agents: 20 steps at 95% each ≈ 36% end-to-end. Hold both views and forecast with continuous metrics.

---

### LLM Families

| Family | Architecture | Latest (3 Dec 2026) and best for |
|--------|-------------|---------|
| GPT (OpenAI) | Decoder-only, closed; reasoning is a dial (`reasoning.effort`), not a separate o-series; gpt-oss open weights (2025) | GPT-6.2 Astra and Sol (17 Nov), GPT-6.1 Terra, GPT-6 Luna; ~1.05M context; chat, code, agents |
| BERT (Google) | Encoder-only, bidirectional | Classification, NER, embeddings, reranking, search |
| Gemini (Google) | Sparse-MoE decoder, natively multimodal, closed; Gemma 4 open | Gemini 4 Carbon, Neon, Hydrogen (Argon deprecated → Carbon from 15 Dec); text + image + audio + video in; 1M context |
| Claude (Anthropic) | Decoder-only, closed | Haiku, Sonnet and Opus 5.5 + Fable 5.2 (9 Nov); coding agents, tool and computer use; 1M context |
| Llama / Muse (Meta) | Llama 1–4 open (Llama 4: MoE, natively multimodal); Muse mostly API | Muse Spark Open (816B / 42B active, Oct); Llama 4 Scout advertises 10M context |
| DeepSeek · Qwen · Mistral · Kimi | Open-weight MoEs (DeepSeek MIT; Qwen mostly Apache 2.0) | DeepSeek V4 / V4.1 Flash, Qwen3.8, Mistral Large 4, Kimi K3.1 Pro: self-hosting, fine-tuning, privacy |
| T5/BART | Encoder-decoder | Translation, summarisation, seq2seq |

*Names as of 3 Dec 2026 ([Ch 17 §6.2](#content/17_llm), current line-up in [Ch 20 §1.1](#content/20_2026_landscape)) — they date within weeks; learn the families, tiers and licences, and quote versions with a date. Open weights ≠ open source: training data and code are almost never published (OLMo is the rare fully open one).*

**Why decoder-only won**: simpler scaling, natural few-shot (examples are input), one architecture for both understanding and generation, cacheable K/V, better compute efficiency per parameter. Evidence is nuanced: encoders do best after fine-tuning; decoders win the prompt-everything regime.

**MoE in modern LLMs** (routing and balancing: Ch 16 Part 6; deep dive: [Ch 17 §7.6](#content/17_llm)): Llama 4 Scout = 109B total / 17B active (16 experts); DeepSeek-V3/R1 = 671B / 37B (256 routed, top-8, + 1 shared); DeepSeek-V4-Pro = 1.6T / 49B and V4-Flash 284B / 13B (computes like a 13B model, stores 284 GB at 8-bit — at least four 80 GB GPUs); Kimi K3.1 Pro 2.8T / 104B. Per-token **compute** ≈ a small dense model, but **memory** is the full total (671 GB at FP8 for V3) and quality lands between the two, closer to the large one; it needs large serving batches and fast GPU-to-GPU links.

#### Multimodal LLMs — Vision, Audio & Native Multimodality ([Ch 17 §7.7](#content/17_llm))

A multimodal LLM turns non-text inputs into **tokens in the LLM's embedding space**. **Bolt-on:** a pretrained vision encoder (ViT / CLIP / SigLIP) + a small **projector** (MLP, Q-Former, resampler) + the LLM — cheap, but the encoder is a bottleneck (LLaVA, BLIP-2, Qwen-VL). **Native / early fusion:** one Transformer trained on interleaved text, images, audio and video from the start (Gemini, GPT-4o-style "omni", Llama 4, Chameleon; Gemma 4 12B is even encoder-free) — costly, text skills can regress; "native" is a spectrum. **Token arithmetic:** tokens $= \lceil H/p\rceil\lceil W/p\rceil$ — 224² at $p$=16 → 196; LLaVA-1.5's 336² at $p$=14 → **576**; video = frames × tokens/frame (Gemini bills ≈ 263 tokens/s, so an hour ≈ 947K tokens — nearly a whole 1M window). Cut cost with 2×2 neighbour merging (÷4), a 32–64-token resampler, lower resolution or fewer frames. Training: align the projector → multimodal instruction tuning → preference/RL, keeping text data mixed in. Failures: hallucinated objects, **counting** (tokens are patches, not objects), left/right, small text, video timing, and **prompt injection via text inside images**. Most models take images/video in but output text; generating images or speech is a separate model.

#### Is the Visible Reasoning Faithful? ([Ch 17 §9.6](#content/17_llm))

Reasoning models (RLVR/GRPO + an adjustable thinking budget) print a chain of thought, but it is a *useful trace, not a guaranteed honest explanation*: training rewards the final answer, so nothing forces the text to mention what drove it. **Hint experiment:** plant a hint ("a professor says C"); if the answer flips, the hint caused it — does the CoT admit it? Chen et al. (Anthropic, 2025): Claude 3.7 Sonnet admitted it ≈ **25%** and DeepSeek-R1 ≈ **39%** of the time (lower for "unauthorised access" hints); models that exploited reward hacks did not mention them more. CoT is still a valuable **monitor** (a weaker model reading it catches reward hacking), but training *against* "bad thoughts" teaches models to hide intent. Say: "CoT raises accuracy and helps monitoring, but can omit or rationalise — evidence, not proof; verify answers independently."

#### LLM Key Papers Timeline

| Year | Paper | Impact |
|------|-------|--------|
| 2017 | *Attention Is All You Need* (Vaswani et al.) | Transformer architecture born |
| 2018 | *BERT* (Devlin et al.) | Bidirectional pre-training, fine-tune once |
| 2018 | *GPT-1* (Radford et al.) | Generative pre-training demonstrated |
| 2020 | *Scaling Laws* (Kaplan et al.) | Power-law loss vs N, D, C |
| 2020 | *GPT-3* (Brown et al.) | In-context learning emergent at scale |
| 2021 | *RoPE / RoFormer* (Su et al.) | Positions as rotations → attention sees relative distance |
| 2021 | *LoRA* (Hu et al.) | Fine-tune a low-rank add-on, not the whole model — PEFT standard |
| 2022 | *Chain-of-Thought Prompting* (Wei et al.) | Worked steps improve multi-step reasoning |
| 2022 | *Chinchilla* (Hoffmann et al.) | Training tokens ≈ 20 × params |
| 2022 | *InstructGPT* (Ouyang et al.) | RLHF for alignment, birth of ChatGPT approach |
| 2022 | *FlashAttention* (Dao et al.) | **Exact** attention via tiling + online softmax; O(N) extra memory, same O(N²) compute |
| 2022 | *Constitutional AI* (Bai et al.) | AI feedback guided by written principles (RLAIF) |
| 2023 | *LLaMA / LLaMA 2* (Meta) | Open-weight competitive models; smaller models trained far longer |
| 2023 | *DPO* (Rafailov et al.) | Preference tuning without a reward model or RL loop |
| 2023 | *Let's Verify Step by Step* | Process supervision beats outcome supervision |
| 2023 | *Mamba* (Gu & Dao) | Linear-time selective state-space model |
| 2024 | *Mixtral of Experts* | Open sparse MoE: 47B total, 13B active |
| 2024 | *LLaMA 3.1/3.3* (Meta) | 405B dense SOTA open-weight |
| 2024 | *DeepSeek-V3* | Frontier-class MoE trained efficiently (MLA, FP8) |
| 2025 | *DeepSeek-R1* | RL-trained reasoning (GRPO + verifiable rewards), 671B MoE |
| 2025 | *Llama 4 Scout* | 10M advertised context (trained at 256K), sparse MoE open-weight |
| 2025 | *Reasoning Models Don't Always Say What They Think* (Chen et al.) | A CoT admits a hint it used only 25–39% of the time |
| 2026 | *FlashAttention-4* | Attention kernels redesigned for Blackwell GPUs |
| 2026 | *DeepSeek-V4* | Compressed, sparse attention makes a 1M-token context cheap |

> ✅ **Must-remember**
>
> - **Chinchilla rule**: training tokens ≈ 20× parameters *for training-compute-optimal* runs; data matters as much as scale. Served-a-lot models are deliberately **over-trained** (Llama 3 8B ≈ 1,900 tokens/param).
> - **Attention** = softmax$(QK^T/\sqrt{d_k})V$, $O(N^2)$ compute. The KV cache grows **linearly** with context (320 KiB/token for a 70B GQA model → 40 GiB at 128K) and spares re-computing the prefix.
> - **FlashAttention** ([§7.4](#content/17_llm)): attention is memory-bound, so tile Q,K,V into SRAM with an online softmax (running max and sum) instead of storing the $N\times N$ matrix — exact, $O(N)$ extra memory, FLOPs unchanged.
> - **Long context** ([§7.5](#content/17_llm)): compute $\propto n^2$, KV cache $\propto n$, untrained positions, lost in the middle; keep the first ~4 **attention-sink** tokens when streaming; advertised ≠ effective length; needle-in-a-haystack is only a smoke test.
> - **Data pipeline** ([§8.1](#content/17_llm)): filter → MinHash + LSH dedup → decontaminate (13-gram) → mix → anneal.
> - **RLHF**: SFT → RM → PPO+KL. **DPO**: closed-form shortcut, direct from preference pairs (offline). **RLVR/GRPO** ([§9.4](#content/17_llm)): a checker reward + group-relative advantage, no critic — what powers reasoning models.
> - **In-context learning vs emergence** ([§5.8](#content/17_llm)): ICL changes behaviour, not weights, and is order/format-sensitive; "emergence" is partly a metric artefact (exact match on $k$ tokens $= p^k$).
> - **MoE** ([§7.6](#content/17_llm)): top-$k$ gates + a balance loss (or a bias) stop routing collapse; compute = active params, **memory = all params**; experts are not topic specialists.
> - **Reasoning traces are evidence, not proof** ([§9.6](#content/17_llm)): models admit a planted hint only ≈ 25–39% of the time; never present CoT as "the explanation".
> - **Sampling**: temperature, top-p/min-p on models you serve (temperature 0 = greedy: repeatable, not true; mask dropped logits with $-\infty$); hosted reasoning models reject or ignore them — steer with effort, the cap and a schema.
> - **Hallucination** ([§5.9](#content/17_llm)): models write likely text, not checked facts, and grading rewards a guess over "I don't know". **Ladder** ([§5.10](#content/17_llm)): prompt → RAG for knowledge → tools for live data and actions → fine-tune for behaviour.

---

## Ch 17b — Building with LLMs

![Building with an LLM: Climb the Ladder. A four-rung ladder from the bottom: prompt (role, context, 2-5 examples, input, output format), add RAG for knowledge (chunk 256-512 tokens, retrieve about 20, rerank, keep 3-5), add tools for actions (your code runs each call, result returned by call id), fine-tune for volume or consistency (LoRA: frozen W0 + B x A, B starts at 0). A table of temperature and top-p support as of Nov 2026: GPT-6 only at effort none, Claude 5.5 removed, Gemini 4 ignored, open weights yes. Eight rules of thumb: reasoning models (goal and criteria, raise effort), output cap includes reasoning tokens, JSON Schema guarantees shape not truth, grading rewards guessing, temperature 0 is repeatable not true, prompt injection OWASP LLM01 least privilege first, same embedding model for queries and documents, LoRA trains r(d+k) not dk (0.78% at r = 16). A pick-by-question table ending with QLoRA 65B on one 48 GB GPU; cost card: output about 5x input, about 5.40 vs 540 USD a month by tier, RAG about 240x cheaper per question than a 667K-token prompt; trap: a system prompt is guidance, not a security boundary.](diagrams/rec20s_info_ch17b_building_map_ai.png)

> **One running example.** Ch 17b (and Ch 18–20) price everything on the **IT-help assistant**: 2,000 questions a day, ≈ 7,000 input and 300 output tokens each, at a mid-tier USD 2 in / USD 10 out per 1M tokens → **USD 34 a day ≈ USD 1,020 a month**. Prompting, RAG, vector-search basics, app evaluation, guardrails and cost/latency all live here now. Dated prices and API field names: [Ch 17b §12.1](#content/17b_llm_applications).

> 💡 **In a sentence —** Building with an LLM is a ladder — prompt, then retrieval for knowledge, tools for actions, fine-tuning for behaviour — wrapped in cost control, evals and guardrails, because the model proposes and your code decides.

---

### Calling a Model — Cost, Latency, Choice & Reliability (★★)

*Home: [Ch 17b §1.1–1.4](#content/17b_llm_applications)*

- **One call** = one stateless request (model, instructions, messages, limits) → the answer, a **usage** count (the bill) and a **stop reason**. The model remembers nothing.
- **Cost** = in_tokens × p_in + out_tokens × p_out (per 1M tokens). Output ≈ 5× input and **thinking bills as output** (2,000 thinking tokens a question would lift IT-help from USD 34 to 74 a day). Input is 82% of IT-help's bill, so caching and trimming the input pay off first. **Latency** = TTFT + output tokens ÷ speed (0.5 + 300 ÷ 100 = 3.5 s; streaming shows words after 0.5 s).
- **Tiers** (Dec 2026, in / out): top 8 / 40 (GPT-6.2 Astra, Claude Fable 5.2) or 4 / 20 (Claude Opus 5.5, Gemini 4 Carbon) · mid 2 / 10 (GPT-6.2 Sol, Claude Sonnet 5.5; Gemini 4 Hydrogen 1.50 / 7.50) · small 0.10 / 0.50 (GPT-6 Luna, Claude Haiku 5.5). IT-help: USD 136 / 34 / 1.70 a day — top is **80×** small.
- **Choose** on *your* test set first, then price, latency, context, modality, residency; prototype on a mid tier and move work down where evals pass. A **cascade** tries the small tier first and escalates failures (cost $c_s + e\,c_b$); a **router** picks up front ($(1-e)\,c_s + e\,c_b$). IT-help escalating 20%: **USD 10.20 a day, 70% less**.
- **Access route — compliance first:** the vendor's API (newest models first) or your cloud — Amazon Bedrock, Microsoft Foundry, Google's Gemini Enterprise Agent Platform — for IAM, regional processing, private networking and one bill. Air-gapped = self-hosted open weights.
- **Reliability:** timeouts; retry only 429s, 5xx and timeouts, at most 3 tries with exponential backoff + **jitter**; then **fall back** to another model behind a circuit breaker; idempotency keys on actions. 8% blips + a 5% outage: one try 87.2%, three tries 95.0%, plus a fallback 100% — **retries fix blips, fallbacks fix outages**.
- **Cost levers, biggest first:** prompt caching · routing / cascades (50–85%) · **batch** at half price for work that can wait 24 h · lower reasoning effort · a trimmed prompt and shorter answers.

---

### Prompting (★★)

*Home: [Ch 17b §2.1–2.4](#content/17b_llm_applications); cheat sheet in [§12.2](#content/17b_llm_applications)*

A strong prompt has five parts — role and instructions, context, examples, the input, and the output format — written like a brief for a smart new colleague. Start **zero-shot**; add 2–5 varied examples only when the format or edge cases go wrong.

| Technique | When to use |
|-----------|------------|
| Few-shot (2–5 clear, varied examples, tricky cases included) | Custom tasks or a style; balance the labels and shuffle — models lean to the most frequent and the most recent label (Zhao 2021); examples beat conflicting instructions |
| Chain-of-Thought ("Let's think step by step") | **Non-reasoning** models only (Wei 2022: the gain appeared only in very large models) |
| Reasoning effort | Reasoning models: set the effort instead of asking them to think |
| Tree of Thoughts / Self-consistency | Search over partial solutions (Game of 24: CoT 4% → ToT 74%) / majority vote over $n$ samples (GSM8K +17.9 points) — both cost many calls |

**System prompt** (OpenAI `instructions` or a `developer` message, Anthropic `system`, Gemini `system_instruction`): role and scope, grounding and safety rules, style, a hand-off path — identical on every call so it caches, with **no secrets**. Models rank it above the user, but it is **guidance, not a security boundary**. A **role** sets tone, not knowledge (Zheng et al. 2024: personas didn't improve factual accuracy).

**Prompting reasoning models** (every 2026 flagship): set the **effort** (OpenAI `reasoning.effort`, Anthropic `output_config.effort`, Gemini `thinking_level`), start low or medium and raise it only where evals show a gain; give the goal, context, constraints and what "done" looks like, not the steps; keep the output cap generous (OpenAI suggests at least 25,000 tokens to start). On few-shot the vendors differ — OpenAI: try zero-shot first; Google: always include a few — so test both.

**Layout**: tag the parts (`<instructions>`, `<document>`); long documents first, the question last (Anthropic: up to 30% better). **Prompts are code:** a template with named slots, a version, tests and a release. One loop per change — baseline the golden set → change **one** thing → re-run the same set on the same model → compare **per case and per slice** → ship behind a canary or roll back. **The 4 prompt sins**: too much in one call; no examples for non-obvious tasks; a critical instruction buried mid-context; prompts not version-controlled.

---

### Context Engineering & Prompt Caching (★★)

*Home: [Ch 17b §3.1–3.3](#content/17b_llm_applications); for agents, [Ch 18 §9](#content/18_ai_agents)*

- **Budget each call yourself** (IT-help ≈ 7,000 in + a 1,000-token answer reserve): cost and latency set the limit, not the window. **Order stable → changing:** tools and system prompt → pinned facts → summary → earlier turns → this question's documents → the question last, so the prefix caches and the question sits where models attend best.
- **Retrieve less but better** (three well-ranked chunks beat twenty), trim tool results, tag each document (`<article id="KB-0412">`) so it is cited and treated as data.
- **Long context vs RAG:** all 1,200 help articles (≈ 1.08M tokens) in every call ≈ USD 2.17 a question vs 0.014 with RAG — **~155×**, slower, and it doesn't fit a 1M window. Long windows for one-off "read it all" jobs; RAG for repeated questions.
- **Prompt caching** reuses stored keys and values for an *identical* prompt start: cached reads bill at **2.5–10%** of input and skip prefill; writes can cost 1.25× (Gemini 4: no surcharge), so it pays above a hit rate of $(w-1)/(w-r)$ ≈ **22%**. IT-help, 5,000 of 7,000 tokens cached on 3 calls in 4: **USD 34 → 20.50 a day**. Killed by a timestamp or user id at the top, edited tools, a new model or effort setting, gaps past the TTL, a prefix under the minimum (OpenAI 1,024, Anthropic 512, Gemini 4 4,096 tokens). A **semantic cache** is different — it can return a wrong answer.
- **Long chats:** a fixed budget; pin key facts, keep recent turns verbatim, fold older ones into a summary in batches, retrieve old chats by topic; never split a tool call from its result. Full history makes turn 100 ≈ 20× turn 1.

---

### Controlling Output — Effort, Caps & Schemas (★★)

*Home: [Ch 17b §4.1–4.2](#content/17b_llm_applications); field names in [§12.1](#content/17b_llm_applications)*

| Setting (Dec 2026) | OpenAI (Responses API) | Anthropic (Messages API) | Google (Gemini API) | Open weights you serve |
|---|---|---|---|---|
| Temperature, top-p | Rejected unless effort is `none` (GPT-6.2 Astra and Sol reject `none`) | Non-default values rejected | Silently ignored (Gemini 4) | Yes |
| Reasoning depth | `reasoning.effort` | `output_config.effort` | `thinking_level` | Model-specific |
| Output cap | `max_output_tokens` (includes reasoning) | `max_tokens` (required; includes thinking) | `max_output_tokens` | `max_tokens` |
| Schema-constrained JSON | `text.format` (`json_schema`, `strict: true`) | `output_config.format` | `response_format` | Guided decoding |

**Output cap:** thinking + answer share one cap. IT-help at USD 10 per 1M output, 2,000 answers a day: cap 1,000 at high effort → 900 thinking leaves 100 tokens, answer cut off, USD 20 a day; cap 1,500 → whole, USD 24; **low effort → whole, USD 9**; no reasoning USD 6. Hitting the cap is a stop reason (`incomplete`, `max_tokens`), not an error — check it every time.

**Structured output, three levels:** ask in the prompt (no guarantee) → JSON mode (parses; keys and types unchecked) → schema-constrained (required keys, right types, no extra keys — the server sets every forbidden token to $-\infty$). A schema guarantees the **shape, not the truth**: validate values in code, re-prompt with the error, cap at two retries (1 ÷ (1 − f) calls per item at failure rate f), then a safe fallback. Refusals come back separately; a cut-off reply is broken JSON even in schema mode. Use enums, required fields and an "unknown" option; put evidence fields before the verdict.

---

### Limits & Hallucinations (★★)

*Home: [Ch 17b §5.1–5.2](#content/17b_llm_applications); why it happens in [Ch 17 §5.9](#content/17_llm)*

**Hand each weak spot to something exact:** counting, maths and dates → code; fresh or private facts → retrieval; strict formats → a schema; identical output → your code or a cache.

A hallucination is a confident false statement — the model writes *likely* text, not *checked* facts. Causes: facts seen only a few times are stored weakly; **grading rewards guessing** (fix the incentive: right = 1, "I don't know" = 0, wrong = $-t/(1-t)$, so answering pays only when $P(\text{right})$ exceeds $t$); preference training rewards confidence; the training cutoff. **Types:** **intrinsic** (contradicts the source you gave) · **extrinsic** (adds unsupported claims) · **fabricated citation** · **sycophancy** (accepts a false premise or caves under push-back).

**Mitigation** (lower the rate, catch the rest): ground with RAG; require citations and verify every ID and quote in code — **no citation, no claim**; tools for facts and arithmetic; allow "I don't know" and a hand-off; consistency checks (disagreement across samples flags invention, SelfCheckGPT); measure the rate on a golden set after every change. **Not a fix: temperature 0** — repeatable, not true.

---

### Embeddings & Vector Search (★★)

*Home: [Ch 17b §6.1–6.2](#content/17b_llm_applications); search at scale in [Ch 28](#content/28_semantic_search)*

An embedding model turns a whole text (or image, audio) into one vector; similar meanings land close together. Dec 2026 examples: `text-embedding-3-large` (3,072 dims, USD 0.13 per 1M tokens), `gemini-embedding-2` (3,072 → 768; text, images, audio, video and PDF in one space), Voyage 4, open `Qwen3-Embedding-8B` and EmbeddingGemma 2 (270M).

- **Choose on your own data:** shortlist 2–3 on MTEB's **retrieval** score (gaps under ~2 points are noise), then measure **recall@5** on 50–100 labelled real questions.
- **Same model for queries and documents;** switching means re-embedding everything — store the model name and version per vector.
- **Storage** = vectors × dims × 4 bytes: 10M chunks = 123 GB at 3,072 dims, 31 GB at 768 (Matryoshka models let you keep a prefix).

$\text{cosine}(A,B) = \frac{A \cdot B}{\|A\|\|B\|}$ — angle only. Normalise once at write time and cosine, dot product and Euclidean distance give the **same ranking**; an un-normalised dot product rewards long vectors. **Search:** exact ($N \times d$ multiply-adds; fine for thousands) vs approximate — **HNSW** layered graph (≈ log N hops), IVF, PQ; aim for recall@10 of 0.95+ against exact search. **Stores:** **pgvector** first if you run Postgres (under ~10M vectors; its `vector` type indexes up to 2,000 dims) or MongoDB Atlas / Elasticsearch; Qdrant (filtering), Weaviate (built-in hybrid), Milvus (billions); managed Pinecone, Zilliz or Google Vector Search; FAISS and Chroma are libraries for prototypes.

---

### RAG — Retrieval-Augmented Generation (★★★)

*Home: [Ch 17b §7.1–7.3](#content/17b_llm_applications)*

```
INDEXING (once, then per changed document):
    parse → chunk (300–500 tokens, 10–20% overlap, on structure) → embed → store vector + text + metadata

EVERY QUESTION:
    question → embed with the SAME model → hybrid search (vectors + BM25, fused with RRF)
    → retrieve 20–50 → rerank with a cross-encoder → keep the best 3–5
    → prompt with numbered sources, question last → grounded answer citing [1], [2]
```

IT-help: 1,200 articles (≈ 1.08M tokens) → ≈ 2,400 chunks; three chunks ≈ 1,500 tokens of each call. **Chunk count:** $\lceil (N-\text{overlap}) / (\text{size}-\text{overlap}) \rceil$ — 2,000 tokens at 512 with 100 overlap → ⌈1,900 / 412⌉ = 5 chunks (+20% storage). Keep headings, steps and tables whole; put id, title, date and **access rights** on every chunk.

**Why RAG for facts:** **fresh** (re-index in minutes), **private**, **checkable** (citations), **permission-aware**, **cheap** — though the model can still misread a chunk. **RAG supplies knowledge, fine-tuning shapes behaviour**. Ladder: prompt → retrieval → tools → fine-tune ([Ch 17 §5.10](#content/17_llm)).

**Diagnose first** — was the right chunk in the top 20? No → fix retrieval; yes → fix ranking or the prompt:

| Fails when | Fix |
|---|---|
| A fact is split across chunks | Structure-aware chunks, overlap, **small-to-big** (search small, return the parent) |
| Exact IDs or error codes missed | **Hybrid search**: BM25 + vectors fused with **RRF** = Σ 1/(60 + rank) — ranks only, no score rescaling |
| The right chunk ranks 7th of 10 | **Reranking**: a cross-encoder reads question + chunk together; retrieve 20–50, keep 3–5 |
| Vague or multi-part question / wording unlike the docs | **Query rewriting** / **HyDE** (embed a hypothetical answer — a search key, never evidence) |
| A chunk means nothing alone | **Contextual retrieval** (an LLM-written 50–100-token note per chunk: 49% fewer failed retrievals, 67% with reranking) or late chunking |
| Stale or leaking answers | Re-index on change; **filter permissions inside the search** (post-filtering a top-20 leaves 0.6 results for a user who may see 3%) |
| Not every question needs retrieval / global or multi-hop questions | **Agentic RAG** (search as a tool) / **GraphRAG** (an expensive graph build) |

**Hybrid + rerank is the strong baseline**; add the rest only when evals show their failure. The highest-leverage changes are usually a better embedding model and a reranker.

---

### Tool Calling & When You Need an Agent (★★)

*Home: [Ch 17b §8.1–8.2](#content/17b_llm_applications); the agent loop in [Ch 18 §1–2](#content/18_ai_agents)*

**Tool calling:** send definitions (name, description, JSON Schema) → the model returns calls with ids → **your code** validates the arguments and permissions and runs them (the safety boundary) → send each result back with its id → repeat until it answers in text. Model calls = sequential tool rounds + 1 (parallel calls save rounds). Every call id needs exactly one result; `strict: true` guarantees the argument *shape*, not sense. Keep the tool list short (OpenAI suggests under ~20; load rare tools on demand), treat tool results as untrusted text, and send a reasoning model's reasoning items back unchanged.

**Workflow vs agent:** if you can list the steps, build a **workflow** (your code fixes the order — cheaper, testable; most features); use an **agent** (the model picks the next step in a loop) only when the path depends on what each step finds, because errors compound ($0.95^{10} \approx 60\%$). Shared tools plug in through **MCP** (spec 2026-07-28; [Ch 18 §3](#content/18_ai_agents)).

---

### Fine-Tuning in Practice — LoRA & QLoRA (★★★)

*Home: [Ch 17b §9.1–9.3](#content/17b_llm_applications); SFT and DPO theory in [Ch 17 §5.4–5.5](#content/17_llm)*

**When:** only when prompting and RAG fall short and the gap is *behaviour* — format, tone, a narrow skill, a small model matching a big one. **Recipe:** a few hundred to a few thousand clean examples (hold some out) → SFT, then DPO if you have preference pairs → a **LoRA** adapter on an open-weight model with TRL + PEFT → ship only if it beats the base model on the same golden set plus general-skill and safety checks. **No golden set, no fine-tune.** Hosted tuning is shrinking: OpenAI's self-serve fine-tuning takes no new jobs from **15 December 2026**.

**LoRA**: Freeze $W_0$ ($d\times k$); learn $h = W_0x + \frac{\alpha}{r}BAx$ with $B \in \mathbb{R}^{d \times r}$, $A \in \mathbb{R}^{r \times k}$, $r \ll \min(d,k)$ — $r(d+k)$ trainable numbers instead of $dk$. $B$ starts at 0, so training begins exactly at the pretrained model. One 4096×4096 matrix at $r=16$: 131,072 vs 16.8M = **0.78%**; Llama-2-7B with LoRA on q_proj + v_proj in all 32 layers: 8.4M trainable ≈ **0.12%**, a ~17 MB adapter. Merge after training ($W' = W_0 + \frac{\alpha}{r}BA$) → **no extra inference latency**; keep adapters unmerged to serve many on one base ([Ch 17c §4.3](#content/17c_llm_systems)).

**QLoRA** = frozen 4-bit **NF4** base + double quantization + paged optimizers, adapters in 16-bit: a 7B base is ≈ 3.7 GB plus activations (one 16–24 GB GPU); the paper fine-tuned **65B on one 48 GB GPU**. A 4-bit 70B (≈ 37 GB) does **not** fit a 24 GB card.

| Method | Trainable params | Memory for 7B (before activations) | Use case |
|--------|-----------------|-----------|---------|
| Full fine-tuning | 100% | **112 GB** (16 B/param) | Highest ceiling; multi-GPU; most forgetting |
| LoRA (r=16, q+v) | ≈ 0.12% | ≈ 14 GB | **The default** — close to full FT on a narrow task, forgets less |
| QLoRA (4-bit NF4 + LoRA) | ≈ 0.12% | **≈ 3.7 GB** | When GPU memory is the limit |
| DoRA | ≈ LoRA | ≈ LoRA | Drop-in LoRA variant (magnitude + direction) |
| Prefix / prompt tuning, Adapters, IA3 | Very few | ≈ base model | Usually weaker than LoRA; adapters add a little latency |

**Hyperparams**: rank $r$ (4–8 for style or format; **16 a common default**), alpha (scale $=\alpha/r$; often $\alpha = 2r$), target modules (q_proj, v_proj at minimum; QLoRA used every linear layer). LoRA learns less and forgets less (2024). **Why fine-tunes fail** — data and evaluation, rarely the run: facts that go stale, overfitting, **test leak** (freeze the golden set, then de-duplicate training data against it), no baseline, raw logs with PII, a train/serve **chat-template mismatch**, lock-in to one base model or hosted service.

---

### Evaluating Your App (★★★)

*Home: [Ch 17b §10.1–10.5](#content/17b_llm_applications); tools in [Ch 19 §7.1](#content/19_ai_frameworks); public benchmarks in [Ch 17c §6](#content/17c_llm_systems)*

```
5. A/B + ONLINE   real users, one outcome; trace everything, judge a live sample   ← slowest, truest
4. HUMAN          100–200 labels to calibrate the judge
3. JUDGE          LLM-as-judge on open-ended criteria
2. GOLDEN SET     50–200 real cases, run on every change
1. ASSERTIONS     valid JSON? cites a retrieved article? no PII?                     ← fastest
```

Push every check as low as it will go, test the whole app (retrieval, prompt, tools, model), and turn every production failure into a golden case. **Golden sets:** real traffic and past failures, versioned, tagged by slice with per-slice pass rates; expected *behaviour*, checked in code where possible; each case run 3–5 times (5/5 → 3/5 is a regression); CI blocks the merge on any failing **must-pass** case or a slice drop. 150 cases at 90% has a ±4.8-point error bar — read *which* cases flipped.

**LLM-as-judge:** pass/fail per criterion, a reason before the verdict, the source included; **pairwise** beats 1–10 scores. Biases: *position* (judge both orders; a win must survive the swap), *verbosity* (length-control), *self-preference* (a different model family). Calibrate on 100–200 human labels; never self-grade in the same call. **RAG:** score retrieval (context precision / recall) and answer (faithfulness, relevance) separately. **Online:** size the judged sample by *count* — 1% of IT-help's 2,000 a day is ±13 points; 25% (500, ≈ USD 3) is ±2.6.

**A/B tests:** one primary outcome (e.g. "solved without a ticket") + guardrail metrics that can only block (P95 latency, cost, hand-offs, safety). Fix the sample size first — n per arm ≈ 7.85 × [p₁(1−p₁) + p₂(1−p₂)] ÷ Δ², ≈ 9,333 for 60% → 62% — and look once: peeking daily for 10 days turns 5% false positives into ~19%. Canary first, randomise by user, run two full weeks.

---

### Safety, Security & Guardrails (★★★)

*Home: [Ch 17b §11.1–11.4](#content/17b_llm_applications); agent defences in [Ch 18b §1](#content/18b_agents_in_production)*

**Prompt injection** (OWASP **LLM01**, first in both the 2025 and 2026 editions): text the model reads — typed by the user (**direct**) or hidden in a page, PDF, email, retrieved chunk or tool result (**indirect**, the dangerous one) — overrides your instructions. Instructions and data share one token stream, so there is no parameterised-SQL cure: **limit the damage** — least privilege (the key layer), permissions checked in code, untrusted text marked as data (**spotlighting**), a **canary token**, human approval for risky actions, red-teaming. Break the **lethal trifecta** (private data + untrusted content + a way out) by removing one leg. A jailbreak attacks the vendor's safety training; an injection attacks *your app's* instructions.

**OWASP Top 10 for LLM Applications, 2026 edition** (Aug 2026; eight of ten reordered — say the risk's *name*): LLM01 prompt injection (2025: 01) · LLM02 sensitive information disclosure (02) · **LLM03 excessive agency** (up from 06) · LLM04 supply chain (03) · LLM05 data and model poisoning (04) · **LLM06 unbounded consumption** (up from 10) · LLM07 misinformation (09) · **LLM08 hidden context exposure** (was system prompt leakage, 07) · LLM09 vector and embedding weaknesses (08) · **LLM10 improper output handling** (down from 05 — treat output as untrusted: escape, parameterise, never `eval`). Agents also need OWASP's **Top 10 for Agentic Applications** (Dec 2025): ASI01 agent goal hijack … ASI10 rogue agents ([Ch 18b §1.2](#content/18b_agents_in_production)).

**Guardrails architecture:**
```
User input
    ↓  Input checks (blocking, ms): injection / jailbreak classifier, PII, topic allow-list, length
LLM proposes an answer or a tool call
    ↓  Tool permission check in code (deny by default) + human approval for risky actions
    ↓  Output checks: schema, PII and secret leakage, canary token, harmful content
User or tool          ·   async: an LLM judge on a sample, audits, alerts
```

Layers multiply — two independent filters that each miss 10% let ~1% through. Security checks fail **closed**, low-risk quality checks fail open; with streaming, check each sentence before showing it. Filters are **not** a security boundary against injection — permissions and approvals are. Tools (Dec 2026): Llama Guard 4 and Llama Prompt Guard 2 (Meta, open), ShieldGemma (Google), NeMo Guardrails, Guardrails AI, managed Model Armor, Azure AI Content Safety, Bedrock Guardrails.

**Responsible deployment:** counterfactual bias tests (change only the name, gender or dialect); little personal data, briefly, with "forget me"; no verbatim copying; a paper trail (model or system card, eval report). Serving energy dominates: ≈ 0.24 Wh per median Gemini Apps prompt, so a billion prompts a day pass GPT-3's ≈ 1,287 MWh training run in ~5 days.

> ✅ **Must-remember**
>
> - **A call is stateless; usage is the bill.** Output ≈ 5× input, thinking bills as output; IT-help costs USD 34 a day on a mid tier (top 80× small). Cheapest tier that passes your evals, cascade the rest (−70%), timeouts + backoff with jitter + a fallback.
> - **Prompts are code**: five parts, rules in the system prompt (guidance, not a boundary), zero-shot first; on reasoning models set the effort instead of "think step by step"; version prompts and compare per slice.
> - **Context is a budget**: stable first, question last, retrieve less but better; caching cuts IT-help to USD 20.50 a day and pays above a ~22% hit rate.
> - **Steer reasoning models with effort, the output cap and a schema**; the cap covers thinking + answer — check the stop reason; schemas guarantee shape, not truth.
> - **Hallucination is a rate**: ground and cite, verify citations in code, allow "I don't know"; temperature 0 is repeatable, not true.
> - **RAG** = 300–500-token chunks with 10–20% overlap, hybrid search (RRF) + a reranker (retrieve 20–50, keep 3–5), permissions filtered *inside* the search; same embedding model for queries and documents. RAG supplies knowledge; fine-tuning shapes behaviour.
> - **LoRA** trains $r(d+k)$ numbers instead of $dk$ (0.78% at $d=k=4{,}096$, $r=16$), $B$ starts at 0, merged adapters add no latency; **QLoRA** fits a 7B fine-tune in ≈ 3.7 GB. No golden set, no fine-tune.
> - **Evals are a stack**: assertions and a golden set on every change, a calibrated judge on samples, retrieval and answer scored separately, A/B tests with a fixed sample size and no peeking.
> - **Contain what you can't prevent**: break the lethal trifecta, least privilege, approvals in code; map OWASP 2026 risks (LLM01 injection, LLM03 excessive agency, LLM10 improper output handling) to controls by name.

---

## Ch 17c — LLM Systems: Serving & Measuring at Scale

![LLM serving map: nine cards (prefill is compute-bound and sets TTFT; decode is bandwidth-bound and sets TPOT; bandwidth ceiling tok/s = bandwidth / weight bytes per GPU, 48 tok/s for 70B FP16 on 2xH100 and 96 tok/s for INT4 on one H100; KV cache formula with Llama-3-70B at 128K = 40 GiB, more than the 35 GB INT4 weights; TTFT under 300 ms and TPOT under 30 ms, sell goodput; continuous batching Orca 36.9x and PagedAttention 20-38% to 90%+ KV use; speculative decoding 3.36 tokens per pass at alpha 0.8, k 4; weight-only quantization helps decode, FP8 helps both; eval stack assertions, golden set, judge, online A/B), a bill strip (1M requests/day at 4 / 20 USD per 1M tokens = 6,000 USD/day; one 8xH100 node about 17,520 USD/month) and a pick-by-question table](diagrams/rec20s_info_ch17c_serving_map_ai.png)

> 💡 **In a sentence —** Inference has two phases with opposite bottlenecks (prefill = compute-bound, decode = bandwidth-bound); almost every serving optimisation helps exactly one of them, the KV cache — not the weights — usually sets how many users a GPU serves, and a public score means nothing without its version, harness and error bar.

---

### Prefill vs Decode — the master model

*Home: [Ch 17c §1.1](#content/17c_llm_systems)*

| | **Prefill** | **Decode** |
|---|---|---|
| Processes | Whole prompt in parallel | One token at a time |
| Bottleneck | **Compute** (math units) | **Memory bandwidth** |
| Sets | **TTFT** | **TPOT / ITL** |
| Helped by | Chunked prefill, prefix caching, W8A8/FP8 | Batching, weight-only quantization, speculative decoding, GQA |

**Bandwidth ceiling:** max tok/s = per-GPU bandwidth ÷ bytes of weights **per GPU**. A 70B FP16 (140 GB) sharded over 2×H100 → 70 GB each ÷ 3.35 TB/s ≈ **48 tok/s** for one stream. At INT4 (35 GB) on one GPU ≈ **96 tok/s**. Always state the shard count. More FLOPs at the same bandwidth do nothing for decode; the H200 (4.8 TB/s) decodes ~1.4× faster than the H100.
![Prefill vs decode and the bandwidth ceiling formula](diagrams/dlrev_bandwidth_ai.png)

### KV cache — the formula to memorise

*Home: [Ch 17c §1.2](#content/17c_llm_systems)*

**KV bytes = 2 × layers × KV-heads × head-dim × seq-len × bytes**

Llama-3-70B (80 layers, 8 KV heads, dim 128, FP16) → **320 KiB/token** (≈ 0.33 MB). With plain MHA (64 KV heads) it would be 2.5 MiB/token — the 8× gap *is* why GQA exists (MLA in DeepSeek-V3 caches 576 numbers per token per layer, ÷ 57 vs MHA of its shape). Use KV heads, not query heads, in the formula, and multiply by concurrent requests.

| Context | 4K | 8K | 32K | 128K |
|---|---|---|---|---|
| KV cache per request (GiB) | 1.25 | 2.5 | 10 | **40** (≈ 43 GB decimal) |

At 128K one request's cache is already **bigger** than the INT4 weights (35 GB), and at 1M (320 GiB) it exceeds even the FP16 weights → KV quantization (FP8 halves it) becomes the lever, not weight quantization. The cache grows *linearly* with context; attention *compute* grows quadratically. MoE does not shrink the cache (it depends on attention, not experts), and the cache — not the weights — usually sets your batch size.

### The four metrics

*Home: [Ch 17c §1.3](#content/17c_llm_systems)*

**TTFT** (queue + prefill) · **TPOT/ITL** (decode; watch the worst gaps too) · **throughput** (your bill) · **goodput** (requests/s that meet *every* SLO — the capacity you can actually sell). Report P50 and P99, never just the mean. Chat targets: TTFT < 300 ms, TPOT < 30 ms. Total = TTFT + TPOT × (N − 1): 200 tokens at 300 ms + 25 ms ≈ 5.3 s, 94% of it decode. Bigger batch → more throughput, worse TPOT and tail — and past a point *lower* goodput.

### Serving optimisations

*Home: [Ch 17c §2.1–2.6](#content/17c_llm_systems); parallelism and GPU sizing in [§3.1–3.2](#content/17c_llm_systems)*

| Technique | What it does | Watch out for |
|---|---|---|
| **Continuous batching** | Refills slots at token granularity — the biggest throughput win (Orca 36.9× over FasterTransformer; Anyscale ~8× alone, up to 23× with vLLM) | Needs paged KV; raises TPOT under load |
| **PagedAttention** | Block table + free list; KV memory used for real tokens 20–38% → 90%+ (2–4× throughput, vLLM paper) | Kernel indirection; block-size trade-off |
| **FlashAttention** | Exact tiled attention + online softmax — never writes the $n\times n$ matrix to HBM | Helps training and prefill most; FLOPs and KV-cache size unchanged (Flash-Decoding for decode) |
| **Chunked prefill** | Interleaves prefill slices with decode; on by default in vLLM V1 (`max_num_batched_tokens`) | Slightly worse TTFT for the long request |
| **Prefix caching** | Reuses KV of an identical prefix, whole blocks only | Put variable content **last**, or it never hits |
| **Semantic caching** | Skips the model on similar questions | Can return a *wrong* answer (opposite meaning, another user's data) |
| **Speculative decoding** | Draft + verify; lossless | Needs α above ~0.6 and a cheap draft; gains shrink at high batch |
| **Disaggregation** | Separate prefill/decode pools | Must ship GB of KV between pools (~3.3 GB for a 10K-token prompt) |

**Speculative decoding maths:** E[tokens per target pass] = (1 − α^(k+1))/(1 − α); speed-up ≈ E ÷ (1 + k·c) for a draft costing c of a target step. At α = 0.8, k = 4 → **3.36 tokens/pass** (2.80× with a cheap draft). At α = 0.3 → 1.43 tokens: 1.19× with a cheap draft, 0.79× (a net loss) with a costly one.

**Split to fit, replicate to scale** ([Ch 17c §3.1–3.2](#content/17c_llm_systems)): tensor parallelism inside an NVLink node lowers per-token latency (the GPUs talk twice per layer); pipeline parallelism fits a bigger model but does not speed one stream; expert parallelism spreads MoE experts (an all-to-all every layer); replicas add throughput only. **Sizing:** weights + the KV cache for peak traffic must fit ~90% of memory, then bandwidth per chip must meet the TPOT target. Newer chips mostly add memory and bandwidth — B200 ≈ 2.3× the H100's compute, 8 TB/s, FP4 tensor cores; GB200 NVL72 joins 72 GPUs in one NVLink domain.

### Quantization — the question people get wrong

*Home: [Ch 17c §4.1–4.4](#content/17c_llm_systems)*

| Precision | 70B weights | Fits |
|---|---|---|
| FP16/BF16 | 140 GB | 2 × 80 GB GPUs |
| INT8 / FP8 | 70 GB | one 80 GB GPU, little room for cache |
| **INT4 / FP4** | **35 GB** | one 48–80 GB GPU or 2×24 GB — *not* a single 24 GB card — plus KV cache |

- **Weight-only** (GPTQ, AWQ, NF4) → helps **decode** only (fewer bytes streamed; the matmul still runs in BF16)
- **W8A8 / FP8** → helps **both**, because activations are quantized too and the low-precision tensor cores engage (H100: ~1,979 FP8 vs ~989 BF16 dense TFLOPS); FP4 (NVFP4 / MXFP4) on Blackwell runs at twice the FP8 rate (gpt-oss ships MXFP4 experts). FP8 is near-lossless for most models; judge 4-bit damage with task evals, not perplexity. GGUF is llama.cpp / Ollama's format for CPUs and laptops.
- INT4 on one H100 leaves about 39 GiB for KV cache (fifteen 8K requests) — the concurrency win usually beats the hardware saving.
- **KV cache quantization / offload:** at long context the cache, not the weights, fills the GPU — FP8 halves it, 4-bit quarters it; cold blocks can move to CPU memory.
- **Multi-LoRA:** one resident base model, ~30 MB adapters per request (rank 8 on Q and V of a 70B); different adapters share a batch because only the low-rank term differs — 50 fine-tuned variants cost about one deployment.
- **Shrink in this order:** quantise first (cheap, reversible, no training), distil when the task is narrow and you need a much smaller model, prune last and only in patterns your hardware turns into real speed.

### Serving Engines & Reasoning Models

![Infographic comparing inference server tiers as of Nov 2026: local dev (Ollama, llama.cpp, MLX, LM Studio), production serving (vLLM as the default, SGLang, TensorRT-LLM, TGI archived Mar 2026) and orchestration (NVIDIA Dynamo, llm-d, Ray Serve, Dynamo-Triton). Shows throughput = concurrent requests x tokens/s per request (32 users x 25 tokens/s = about 800 tokens/s), and the Red Hat Aug 2025 benchmark on one A100 40 GB with Llama 3.1 8B: vLLM 793 vs Ollama 41 output tokens/s and P99 time-to-first-token 80 ms vs 673 ms, plus a need-to-tool table.](diagrams/fw19_info_inference_servers_ai.png)

*Home: [Ch 17c §5.1–5.2](#content/17c_llm_systems)* (moved here from Ch 19)

An engine loads the weights behind an **OpenAI-compatible** HTTP API (switching from a vendor API = changing the base URL); inside, a scheduler (continuous batching, chunked prefill), a KV block manager (paging, prefix cache, FP8 cache) and a model runner (quantised kernels, parallelism, speculative decoding, LoRA) do the work. Releases checked 3 Dec 2026:

| Engine | Strengths | Choose it when |
|---|---|---|
| **vLLM** (0.34) | PagedAttention, continuous batching, prefix caching, speculative decoding, multi-LoRA; widest model and hardware support (NVIDIA, AMD, Intel, TPU); `vllm serve` | **The default** for self-hosting |
| **SGLang** (0.5.23) | **RadixAttention** — a prefix tree that reuses any shared prefix automatically; fast structured output; TPU7x via SGLang-TorchTPU | Agents, multi-turn chat, heavy prompt reuse, strict JSON |
| **TensorRT-LLM** (1.3) | NVIDIA's FP8/FP4 kernels, built on PyTorch, `trtllm-serve` | Peak NVIDIA performance, worth extra setup |
| **llama.cpp / Ollama** | GGUF files on CPUs, Apple silicon and laptop GPUs; one command | Local development, on-device, one user — *not* a production server |
| **TGI** | Maintenance mode from 11 Dec 2025; **archived 21 Mar 2026** | Never for new work — Hugging Face points to vLLM and SGLang |

Above the engines, a cache-aware router — **NVIDIA Dynamo**, **llm-d**, Ray Serve — sends each request to the replica holding its prefix and can split prefill from decode. Tuning guides age fast (vLLM 0.34 sizes the KV cache itself and moved its default block size from 16 to 64 tokens). Pin engine version, model revision and chat template together and re-run evals when you switch. Check the bill first: one H100 at USD 3 an hour (USD 72 a day) costs more than IT-help's USD 34 API bill.

**Reasoning models** decode hundreds to thousands of hidden thinking tokens — each a decode step, a batch slot and KV memory. On one illustrative replica (25 ms per token, 3,000 tok/s): no thinking → first visible word after 0.3 s, 10 answers/s; ≈ 2,000 thinking tokens → 50.3 s, 1.3 answers/s; ≈ 8,000 → 3.3 min, 0.36 answers/s (≈ 28× the GPUs of no thinking). Routing 80% low / 20% medium gives 2.7× the capacity of medium everywhere. Set SLOs on **time to first visible token**; cap the budget (vLLM `thinking_token_budget`) well below max output tokens; use the right `--reasoning-parser`; stream progress past 60-second proxy timeouts; never show or log raw thinking.

### Measuring Models — Benchmarks, Perplexity, BLEU & Arena

*Home: [Ch 17c §6.1–6.4](#content/17c_llm_systems); app evaluation in the Ch 17b section above; benchmark status as of Dec 2026 in [Ch 20 §6.3](#content/20_2026_landscape)*

| Metric | What it measures | Notes |
|--------|-----------------|-------|
| **Perplexity** | $e^{\text{loss}}$ (nats) $= 2^{H}$ (bits) — the effective number of equally likely next tokens | Lower = better *at predicting text*, not at being right; compare only models sharing a tokenizer and test text |
| BLEU | N-gram precision vs a reference (translation) | Blind to meaning; punishes a correct answer worded differently |
| ROUGE-L | Longest common subsequence recall (summarisation) | ROUGE-1 = unigram, ROUGE-2 = bigram |
| **Arena** (arena.ai; called LMArena until Jan 2026) | Crowd head-to-head preference, Elo-like | Measures preference, not correctness; a 20-point lead is only a 53% win rate |

**Why public scores inflate:** **contamination** (test items leak into training data, so the model recalls instead of reasoning) and **Goodhart's law** (once a score is the target, labs tune for it). Read any score with its test and version, harness and effort, number of questions and **error bar** (95% ≈ ±1.96·√(p(1−p)/n)), and whether it is saturated or leaked. Coding and agent scores are self-reported and **harness-sensitive** — report model + harness + effort + date.

### Cost arithmetic (do this out loud)

*Home: [Ch 17c §7.2](#content/17c_llm_systems)*

1M req/day × (500 in + 200 out) = 500M in + 200M out. At 4 / 20 USD per 1M tokens (a frontier tier such as Claude Opus 5.5 or Gemini 4 Carbon, Dec 2026) → **6,000 USD/day ≈ 182,500 USD/month**; the mid tier (2 / 10) halves it.

Self-host a 70B: 700M tokens ÷ 86,400 s ≈ 8,100 tok/s on average, 24,300 at a 3× peak × 140 GFLOPs per token ≈ 3.4 PFLOP/s; plan on 40% MFU. The workload is input-heavy (prefill-bound), so FP8 W8A8 fits it on **one 8×H100 node** (≈ 17,520 USD/month at 3 USD per GPU-hour) where INT4 weight-only needs two; two B200s in FP8 ≈ 8,760 USD/month. Break-even = monthly GPU cost ÷ the blended API price (USD 8.57 per 1M) ≈ **2B tokens/month** for the H100 node (4.1B vs the mid tier; 1B for the B200s); this workload is 21.3B. Caveats: headcount, redundancy, peak-vs-mean capacity, the quality gap — and at late-Nov 2026 on-demand prices (≈ USD 4 per H100-hour) the node breaks even at 2.7B. Spec sheets headline *sparse* FLOPs, twice the dense number.

**Cheaper API levers first** (USD 6,000 a day): routing 70% to the mid tier → USD 3,900 (−35%); a semantic cache answering 30% → USD 4,200 (−30%, with the risk of wrong cached answers); prompt caching 60% of input at 10% → USD 4,920 (only −18%, because output is two-thirds of this bill); batch half price for work that can wait.

**In production** ([Ch 17c §7.1, §7.3–7.4](#content/17c_llm_systems)): gateway → cache-aware router → engine → orchestrator → metrics. Diagnose from the **P99**, not the mean (slow tail, throughput collapse, OOM under load, quality drift after an "invisible" change); pick levers by traffic shape — long prompts/short answers are prefill-bound, short prompts/long answers decode-bound, long/long KV-bound; size one replica to the SLO, then add replicas. Treat every serving change as a model change: evals, canary, rollout.

> ✅ **Must-remember**
>
> - **Prefill vs decode is the master model**: prefill is compute-bound (TTFT), decode is bandwidth-bound (TPOT); one stream ≈ per-GPU bandwidth ÷ weight bytes per GPU (70B FP16 on 2×H100 ≈ 48 tok/s).
> - **The KV cache usually sets the batch**: 320 KiB/token for Llama-3-70B → 40 GiB at 128K; GQA, MLA, paging and FP8 caches exist because of it.
> - **Sell goodput, alert on the P99**; end-to-end = TTFT + TPOT × (N − 1).
> - **Continuous batching + PagedAttention** (KV use 20–38% → 90%+) are the big throughput wins; chunked prefill and prefix caching keep streams flowing; speculative decoding is lossless (α = 0.8, k = 4 → 3.36 tokens per pass).
> - **Weight-only quantisation speeds decode; W8A8/FP8 speeds both**; INT4 shrinks 70B to ≈ 35 GB (one 48–80 GB GPU, not 24 GB); freed memory buys concurrency.
> - **vLLM by default**, SGLang for heavy prefix reuse, TensorRT-LLM for peak NVIDIA speed, Ollama on a laptop; **TGI is archived** (Mar 2026). Reasoning models move the user's wait into decode — budget the thinking.
> - **Public scores inflate and expire** (contamination, Goodhart): read version, harness and error bar; a 20-point Arena lead = 53% win rate; perplexity and BLEU/ROUGE say nothing about correct answers.
> - **Cost out loud**: 1M requests × (500 in + 200 out) at 4 / 20 USD = 6,000 USD/day; self-hosting a 70B breaks even near 2B tokens/month — start on the API.

---

## Ch 18 / 18b — AI Agents & Tool Use

![AI agents map: nine cards (agent loop = LLM + tools + loop + state, observe, think, act, 95% per step gives 60% over 10 steps; tool calling where the model emits JSON and your code validates and runs it, the security boundary; MCP with one client per server, N x M to N + M, tools, resources and prompts, stateless since spec 2026-07-28; A2A agent-to-agent delegation with Agent Cards and Tasks; patterns starting from a single agent, multi-agent at about 15x the tokens of a chat; context stack with stable layers first and the moves write, select, compress, isolate; six failure modes each needing a guard in code; action gates allow, log, confirm, human and the sandbox ladder process, container, gVisor, Firecracker; pass@k vs pass^k at p 0.9, k 8 about 100% vs 43%) and a pick-by-question table](diagrams/rec20s_info_ch18_agents_map_ai.png)

> **Two chapters.** [Ch 18](#content/18_ai_agents) = how an agent works — the agent *concepts* (loop, tools, MCP, A2A, patterns, multi-agent, computer use, skills, memory, context engineering). [Ch 18b](#content/18b_agents_in_production) = how you run one safely in *production* (failure modes, injection defence, evaluation, human gates, sandboxing, long-running agents). Frameworks and SDKs that implement them: Ch 19 below.

> 💡 **In a sentence —** An AI agent is an LLM operating in a loop — observe → think → act → observe — that uses tools to accomplish multi-step goals autonomously in the real world.

---

### The Agent Loop

*Home: [Ch 18 §1.1–1.3](#content/18_ai_agents)*

```
User Goal
    │
    ▼
Observe (context, results) → Think (LLM reasons) → Act (tool call / API)
                                    ▲                       │
                                    └───────────────────────┘
                (repeat until done, stuck, or a step/token/time/cost budget runs out)
```

Agent = **LLM + tools + loop + state** — the *model* picks the next step at run time. **ReAct pattern** (Reason + Act, Yao et al. 2022): `Thought → Action → Observation`, repeated; interpretable, an audit trail for debugging. Native tool calling (since mid-2023) replaced regex-parsing "Action:" text, but the loop is the same.

**Single call vs workflow vs agent:** if one LLM call does it, don't loop; if *you* can list the steps, build a workflow (cheaper, faster, testable); use an agent only when the model must choose the steps.

**Reliability compounds:** P(task) ≈ pⁿ — 95% per step is 60% over 10 steps and 36% over 20; 99% per step gives 90% over 10. The 50% horizon is ⌊ln 0.5 ÷ ln p⌋: 13 steps at 95%, 68 at 99%. Raise per-step reliability and keep tasks short.

---

### Tools in the Agent Loop

*Home: [Ch 18 §2.1–2.2](#content/18_ai_agents); the single-call request format in [Ch 17b §8.1](#content/17b_llm_applications)*

The LLM outputs structured JSON naming a function + arguments; your code validates and executes it. The LLM never executes anything directly — **critical security boundary**.
![Function calling: the LLM never executes tools directly](diagrams/dlrev_toolcalling_ai.png)

**Tool design = prompt design:** specific, namespaced names; 3–4-sentence descriptions (the model reads these); typed parameters with enums and formats; small structured JSON output; one coherent job per tool; few tools per agent. Strict mode guarantees the argument *shape*, not sensible values — still validate.

**Same loop, different field names (Dec 2026):** OpenAI `function_call` / `function_call_output` (`call_id`) · Anthropic `tool_use` / `tool_result` (`tool_use_id`) · Gemini `function_call` / `function_result` (`call_id`). With parallel calls, send back one result per call id.

**What the loop adds to one tool call:** turn model-fixable errors (bad argument, unknown tool) into results that say what is allowed; stop on ones it cannot fix (expired credentials, quota, server down); enforce step, token, cost and time budgets; run independent calls in parallel; never leave a call id unanswered. Cap retries.

---

### Model Context Protocol (MCP)

![Infographic: MCP, the Model Context Protocol (Anthropic, Nov 2024; Agentic AI Foundation since Dec 2025; spec 2026-07-28, as of Nov 2026). Connectors drop from N x M to N + M (10 apps x 50 services = 500 vs 60 pieces); before MCP 3 apps x 3 services need 9 connectors, with MCP a host runs one client per server, each speaking JSON-RPC 2.0 to GitHub, PostgreSQL and Slack servers; cards for host, client, server, stateless spec, tools = verbs, resources = nouns, prompts = recipes and client features; error answers (isError result, -32602, -32022); function calling is model to host, MCP is host to server.](diagrams/ag18_info_mcp_architecture_ai.png)

*Home: [Ch 18 §3.1–3.3](#content/18_ai_agents)*

> **MCP** is an open protocol introduced by Anthropic (Nov 2024) and donated on 9 Dec 2025 to the Linux Foundation's **Agentic AI Foundation (AAIF)** — "a USB-C port for AI apps" — with 10,000+ active public servers at the time; current spec revision **2026-07-28** (as of Dec 2026). Use it when tools are **shared** across apps, teams or vendors; one app's private tools can stay plain function calls.

**Architecture**: Host (your app — owns the model, UI and consent) → one MCP Client **per server** → MCP Servers (GitHub, DB, Slack…) over JSON-RPC 2.0. Replaces N×M custom integrations with N+M (10 apps × 50 services: 500 connectors → 60 pieces).

**MCP vs function calling:** function calling is the model ↔ host contract; MCP is the host ↔ tool-server contract. The host turns MCP tools into the model's tool list — the model never speaks MCP.

**Three primitives**:

| Primitive | What | Who controls |
|-----------|------|-------------|
| **Tools** | Functions (verbs) | Model-controlled |
| **Resources** | Data (nouns) | App-controlled |
| **Prompts** | Templated workflows (recipes) | User-controlled |

**Stateless since 2026-07-28:** no `initialize` handshake, no session, no `Mcp-Session-Id`; every request carries its protocol version and capabilities in `_meta`, so any replica can answer. State lives behind explicit **handles** (e.g. a `reset_id`) — random, expiring, checked against the caller; a server needing more input returns `input_required` and the client retries with the answers. **Sampling** and **roots** are deprecated; **elicitation** stays. Tool errors are results with `isError: true` (the model can retry); protocol errors are JSON-RPC errors the host handles.

**Transports**: stdio (local; the host starts the server as a subprocess) vs Streamable HTTP (remote/production: one HTTP POST per message, the reply a JSON body or an SSE stream; no sticky sessions). The old HTTP+SSE transport is deprecated.

**Security:** every server is third-party code and its tool *descriptions* land in the prompt — injection via tool output, **tool poisoning** (hidden instructions in metadata), **rug pulls** (a definition changed after approval), cross-server shadowing, stolen tokens. Allow only vetted servers, **pin each tool definition with a hash and re-check it on every load**, least privilege per server, risky actions behind a human. Remote servers use **OAuth 2.1** with tokens bound to one server (never forwarded); annotations (`readOnlyHint`, `destructiveHint`) are hints from a server that may lie.

---

### A2A Protocol

*Home: [Ch 18 §4.1](#content/18_ai_agents)*

> **A2A** (Agent2Agent; Google, April 2025 → Linux Foundation June 2025 → Agentic AI Foundation Aug 2026) lets independent, *opaque* agents discover each other and delegate work. MCP = agent-to-tools (vertical). A2A = agent-to-agents (horizontal, cross-org, cross-vendor) — MCP gives an agent *hands*, A2A gives it *colleagues*.

A2A v1.0 (March 2026; 1.0.1 in May): an **Agent Card** at `/.well-known/agent-card.json` (skills, endpoint, auth; may be signed) for discovery, then **Tasks** with a lifecycle (`submitted → working → completed`, pausing at `input-required` / `auth-required`) that return **artifacts**. Bindings: JSON-RPC 2.0, gRPC or HTTP+JSON, with SSE streaming and webhook push. Need a function result now → MCP tool; delegating a long-running job to another team's agent → A2A. A remote agent's output is untrusted input.

---

### Agent Architecture Patterns

*Home: [Ch 18 §5–6](#content/18_ai_agents)*

**Reasoning (one agent):** ReAct (decide as you go) · Plan-and-Execute (plan first, re-plan on failure) · Reflexion (self-critique and retry after a failed check).

| Pattern | When to use | Key detail |
|---------|------------|-----------|
| **Single agent** | One model + a few tools — start here | Breaks down as the context fills or tools multiply |
| **Router** | Distinct request types | A cheap model classifies into fixed labels (+ a "general" fallback); a *workflow* — your code picks the path |
| **Pipeline (sequential)** | Fixed stages known in advance | Latency adds up (t₁ + … + tₙ); gates between steps catch early mistakes |
| **Parallelization** | Independent parts you can name in advance, or votes | Your code splits (PR review: security, correctness and test passes at once); latency = the slowest branch |
| **Orchestrator-worker** | Subtasks you cannot list in advance | Lead model splits at run time; latency ≈ t_plan + max(tᵢ) + t_synth |
| **Evaluator-optimiser** | Clear criteria, feedback helps | Generate → critique → revise; cap at 2–3 rounds |

Ask **who picks the path** — your code (a workflow) or the model (an agent); most production "agents" are mostly workflows. Start with the simplest pattern that could work (Anthropic, *Building effective agents*, Dec 2024). **Coordination** ([Ch 18 §6.2](#content/18_ai_agents)): a *supervisor* calls specialists like tools and keeps control; a *handoff* passes the conversation itself; *shared state* is one common record — pass summaries, not transcripts.

**Multi-agent costs:** Anthropic's multi-agent research system beat a single agent by 90.2% on its internal eval, at ~15× the tokens of a chat (one agent ~4×). Parallel *writers* make conflicting decisions (Cognition) — keep writes single-threaded and let extra agents add intelligence, not actions (a clean-context review agent catches ~2 bugs per PR, Cognition 2026). Add agents for read-only search and fresh-eyes review, on eval evidence only.

---

### Skills, Memory & Context Engineering

*Home: [Ch 18 §8.1–9.2](#content/18_ai_agents)*

**Agent Skills:** a folder with a `SKILL.md` (name, when to use it, steps) plus optional scripts. **Progressive disclosure** — names and descriptions at startup (~100 tokens each), the body when a task matches, other files when a step needs them. Skills carry know-how; tools act; workflows guarantee.

**Memory types** (CoALA): **working** (context window, tool results, scratchpad) · **semantic** (facts about the user or world) · **episodic** (past episodes and outcomes) · **procedural** (how-to: system prompt, Agent Skills, code) — plus **checkpoints** for task state (LangGraph: `InMemorySaver` in tests, `PostgresSaver` in production). Retrieve memories by relevance + recency + importance.

**Context engineering** (the term caught on in mid-2025): designing everything the model sees — the smallest set of high-signal tokens. Room for history = window − system − tools − docs − reserved output. Stable layers go first so the prompt cache can reuse them:

```
1. System prompt          (static, developer-set)
2. Long-term memory       (summarised from past sessions)
3. Retrieved docs         (RAG, per query)
4. Tool results           (per step)
5. Conversation history   (grows every turn)
6. Current user message   (this turn)
```

**Four moves:** write (notes outside the window) · select (RAG, tool search) · compress (compaction, trimmed tool output) · isolate (sub-agents with clean contexts).

**Context rot:** quality drops as the window fills, even on simple tasks and for models that ace needle-in-a-haystack (Chroma, 18 models, July 2025) — failures are poisoning, distraction, confusion and clash. Compact, don't truncate.

**Tool bloat:** selection degrades past 30–50 tools (five common MCP servers ≈ 55,000 tokens of definitions); tool search loads the 3–5 a request needs and cuts definition tokens by over 85%.

---

### Agents in Production — Failures, Injection, Gates & Sandboxes

*Home: [Ch 18b §1.1–1.3](#content/18b_agents_in_production) (failures and injection), [§3](#content/18b_agents_in_production) (human approval), [§4](#content/18b_agents_in_production) (sandboxing, credentials, budgets), [§5](#content/18b_agents_in_production) (long-running agents)*

**Six failure modes, six guards in code** — a rule in the prompt can't enforce anything:

| Failure | Guard |
|---------|-----------|
| Prompt injection (page, email, ticket or tool result) | Least privilege, approval gates, egress control, dual-LLM split |
| Tool misuse — right tool, wrong target | Your own risk registry; confirmation for destructive calls |
| Infinite loops | Step cap, repeat detector (same call, same arguments), timeout |
| Hallucinated tool calls | Validate every call against the registry, its schema and the caller's permissions |
| Cost explosion | Per-task and per-day token, step, time and cost budgets |
| Context overflow | Cap and trim tool output; summarise; per-section token budget |

A **soft guard** returns an error the model can fix; a **hard guard** stops the run and hands off.

**Injection is contained, not filtered.** Indirect injection (a payload inside a page, PDF, ticket or RAG chunk) is the agent threat — invisible to the user, and with tools attached it becomes real actions: **LLM01** in OWASP's LLM lists, **ASI01 agent goal hijack** in its **Top 10 for Agentic Applications** (Dec 2025). Detectors are not a boundary: adaptive attacks beat 12 published defences, most over 90% of the time (Oct 2025).

- **Lethal trifecta** (Willison, 2025): untrusted input + private data + a way to act or communicate out. **Agents Rule of Two** (Meta, Oct 2025): a session holds at most two of the three, or a human approves the third / the work moves to a fresh session.
- **Dual-LLM** (Willison, 2023): the privileged model holds the tools but never sees untrusted bytes; a quarantined model reads them but has no tools; only schema-validated values cross. **CaMeL** (Google DeepMind and ETH, 2025) tags every value with its source and checks a policy at every tool call (AgentDojo: 77% of tasks with provable security vs 84% undefended).

**Human gates:** gate when **P(wrong) × impact** exceeds the cost of a review. Each tool's risk class lives in *your* registry: read-only → allow · small undoable write → allow + log (daily cap) · money, external, irreversible or privileged → a person approves; confidence never overrides the class. At a gate the agent **interrupts** — checkpoint under a thread id, send the request, stop; resume days later: approve, edit the arguments, or reject with a reason so it re-plans (LangGraph: `interrupt()` + a checkpointer, `Command(resume=...)`; the node re-runs from its first line).

**Containment:** process < container < **gVisor** < **Firecracker microVM** — untrusted code goes in a microVM or gVisor; without a **default-deny egress allowlist** (matching the parsed host) isolation still permits exfiltration. The agent's own identity, task-scoped credentials that expire in minutes and the model never sees, budgets per task and per day, a **kill switch**.

**Long-running agents:** a durable job — a trigger, a checkpoint after every step, the goal re-checked before each phase and permissions at point of *use*, expiry and cancel paths; **idempotency keys** from the task and action (never random) on every side effect, because at-least-once retries plus a non-idempotent call mean duplicates.

**Dashboard (AgentOps):** task success · tool-call errors · steps p95 · cost per task · escalation rate (two-sided — zero usually means the gate broke) · safety events · **trace replay**.

#### Agent Evaluation

*Home: [Ch 18b §2.1–2.3](#content/18b_agents_in_production)* — harder than evaluating one LLM call: the output is a multi-step trajectory, many paths are valid, and the same agent can pass one run and fail the next.

**Grade both** the **end state** (is the refund in the database? do the tests pass?) and the **trajectory** (which tools, in what order, any policy broken) — never the agent's own claim that it finished. End-to-end tells you *if* it failed; per-step tells you *where*.

**Key metrics**: task success rate · **consistency (pass^k)** · steps to success · tool-call accuracy and invalid-call rate (hallucinated tools should be 0) · cost per task · latency p50/p95 · safety events.

**pass@k vs pass^k:** pass@k = 1 − (1 − p)^k asks "did *any* try work?" (capability — fits when tests pick the winner); pass^k = p^k asks "did *every* try work?" (reliability, from τ-bench, Sierra 2024). At p = 0.9, k = 8 → ≈ 100% vs **43%**. Ship the consistent agent and route what it cannot do to a human.

**The harness:** each task in a fresh sandbox, the full trace recorded, end state and path graded in code (a judge only for open-ended parts), k runs per task, compared case by case with a frozen baseline before a change ships. Graders have bugs too: Terminal-Bench 4.1 (9 Nov 2026, hardened verifiers) found 89 trials wrongly failed and 45 wrongly passed.

**Benchmarks:** SWE-bench Verified retired (Feb 2026), SWE-bench Pro contested (Jul 2026); name Terminal-Bench 4.1, τ-/τ²-bench, OSWorld, GAIA, BrowseComp and AgentDojo with version, harness, effort and trials.

**LLM-as-judge for agents:** give the judge the full trace (tool calls and results), ask narrow yes/no questions per criterion, make it quote the step it grades, and check in code anything a program can check. Debias it as in [Ch 17b §10.3](#content/17b_llm_applications) — both orders, a different model family.

> ✅ **Must-remember**
>
> - Agent = LLM + tools + loop + state; the model picks the next step. Use the least autonomy that works (one call → workflow → agent); reliability compounds as pⁿ.
> - **ReAct** interleaves Thought/Action/Observation — interpretable and debuggable. The model proposes; your code validates every call and answers every call id.
> - **MCP** = N+M (not N×M) integrations via Tools/Resources/Prompts; stateless since spec 2026-07-28; Agentic AI Foundation. The tool list is part of the prompt — pin definitions against poisoning and rug pulls.
> - **A2A** = agent-to-agent delegation (Agent Cards, Tasks, artifacts; v1.0 Mar 2026); MCP = agent-to-tools. Both now sit in the Agentic AI Foundation.
> - Start with one agent; add multi-agent only with eval evidence (~15× the tokens of a chat vs ~4× for one agent); keep writes single-threaded.
> - **Skills** load know-how on demand (~100 tokens until used); memory = working, semantic, episodic, procedural; context rots long before the limit — write, select, compress, isolate.
> - Production agents need guards in code: budgets, repeat detectors, a risk registry with human gates, least privilege, egress allowlists, microVM sandboxes, idempotency keys, tracing — and **pass^k**, not just pass@1 (0.9⁸ ≈ 43%).


---

## Ch 18c — Agentic Factories

*Home: [Ch 18c](#content/18c_agentic_factories)* — many coding agents run as one production line, from an issue to a merged change that is still working a month later.

**Eight stations:** ① intake → ② triage and route → ③ plan → ④ execute in a sandbox → ⑤ judge (CI, scans, a review agent) → ⑥ repair (at most 2 CI rounds and 3 review rounds) → ⑦ approve and ship (a person merges; merge queue; canary) → ⑧ learn and operate (traces, the funnel, `AGENTS.md`). Code runs the line; agent loops live only inside ③, ④, ⑥ and the review agent.

**Risk tiers:** tier 0 docs and dependency bumps (auto plan); tier 1 small fixes with tests (owner review); tier 2 shared libraries, config and migrations (a person approves the plan; canary); tier 3 auth, payments, security and production access (analysis only; a person changes the code).

**Numbers to quote (illustrative):** 120 runs a day at about USD 1.8 each; funnel 120 attempted → 100 pass CI → 95 reviewed → 66 merged → 63 kept after 30 days. Compute is about USD 3.4 per kept PR, but review is about 92% of the spend, so reviewers, not tokens, are the bottleneck. Widen only while the merge rate stays at 50% or more and 30-day reverts at 5% or less of merged PRs.

**Controls interviewers probe:** the factory never merges; the author can't change the judge (protected tests, hidden holdout scenarios, mutation tests); issue and PR text is untrusted input; code, not the model, talks to GitHub with short-lived repo-scoped tokens; idempotency keys stop duplicate PRs.

**In production (dated, Ch 18c §4.3):** Stripe merges 1,300+ human-reviewed agent PRs a week; about 1 in 8 of Shopify's merged PRs were co-authored by its agent; over 40% of Cursor's internal PRs come from cloud agents; in Google's code migrations an LLM wrote 74% of the changes, with about 50% time saved (an estimate). "Agent-attributed" is not "agent-written".

> ✅ **Must-remember**
>
> - Say which "factory" you mean: a software factory (issues to PRs), Microsoft's Agent Factory (building enterprise agents) or NVIDIA's AI factory (data centres); a "dark factory" ships with no human code review.
> - A deterministic workflow outside, agent loops inside; every run capped; people own every merge.
> - Measure kept PRs, review minutes and reverts, not PR counts, and widen repo by repo on evidence.
---

## Ch 19 / 19b — AI Frameworks, SDKs & the Hands-on Lab

![Five kinds of agent tooling, as stacked bands from the most code you write to the least, with examples as of December 2026. Raw model SDK: you write the loop, tool dispatch, retries and state (openai, anthropic, google-genai). Framework: standard parts plus a basic agent loop, you assemble the agent (open source: LangChain, LlamaIndex, Pydantic AI, DSPy, CrewAI; vendor SDKs: OpenAI Agents SDK, Google ADK, Microsoft Agent Framework, AWS Strands). Runtime: durable runs that save every step, resume, pause for a human and stream (LangGraph, Temporal, Inngest). Harness: a ready agent with planning, files, sub-agents and context control (Deep Agents, Claude Agent SDK, Claude Code, GitHub Copilot CLI). Managed platform: someone else runs it, with scaling, sessions, memory and identity (AWS Bedrock AgentCore, Google Agent Runtime, Foundry Agent Service, LangSmith Deployment, OpenAI Agents API in beta). The kinds stack: create_agent runs on LangGraph, Deep Agents is built on LangChain, and AgentCore and Agent Runtime host any framework.](diagrams/fw19_s1_landscape.svg)

> **Ch 19 is now frameworks and SDKs only.** Prompting, structured output, vector databases, RAG and app evaluation moved to Ch 17b; serving engines to Ch 17c §5.1; the Google stack to Ch 20 §8.1; model access, OWASP and cost to Ch 17b §1 and §11; MLOps to [Ch 27](#content/27_practical_ml) — the map is in [Ch 19](#content/19_ai_frameworks), "Where this chapter fits". Runnable builds live in the new lab, [Ch 19b](#content/19b_hands_on_lab). Versions checked 4 Dec 2026: trust the decision rules more than the numbers.

> 💡 **In a sentence —** Agent tooling comes in five kinds — raw SDK, framework, runtime, harness, managed platform — and the skill is adding only the layer your evals or a hard requirement prove you need.

---

### Framework Landscape — Do You Need One?

*Home: [Ch 19 §1.1–1.2](#content/19_ai_frameworks)*

| Kind | What it gives you | Examples (Dec 2026) |
|---|---|---|
| Raw model SDK | Nothing extra — you write the loop, dispatch, retries, state | `openai`, `anthropic`, `google-genai` |
| **Framework** | Standard parts + a basic loop; you assemble the agent | LangChain, LlamaIndex, Pydantic AI, DSPy, CrewAI; vendor SDKs (OpenAI Agents SDK, Google ADK, Microsoft Agent Framework, AWS Strands) |
| **Runtime** | Durable runs: save every step, resume, pause for a human, stream | LangGraph, Temporal, Inngest |
| **Harness** | A ready agent: planning, files, sub-agents, context control | Deep Agents, Claude Agent SDK, Claude Code, GitHub Copilot CLI |
| **Managed platform** | Hosting, sessions, memory, identity, tracing | Bedrock AgentCore, Google Agent Runtime, Foundry Agent Service, LangSmith Deployment, OpenAI Agents API (beta) |

**Agent = model + harness.** **Climb only the rungs you need:** raw SDK + structured output → `create_agent` or a vendor SDK (a tool loop with guardrails) → a LangGraph graph (fixed steps, branches, fan-out, long waits) → a harness (long, open-ended work). **Your cloud tilts it:** Google → ADK on Agent Runtime; AWS → Strands or any framework on AgentCore; Azure → Agent Framework on Foundry; OpenAI-first → the Agents SDK. Golden set first, one tool per layer, pinned versions. Names churn faster than kinds (AutoGen → Agent Framework, LangGraph Platform → LangSmith Deployment).

---

### LangChain & LangGraph

*Home: [Ch 19 §2.1–2.3](#content/19_ai_frameworks)*

**LangChain 1.x** (1.0 on 22 Oct 2025; 1.5.2 in Dec 2026): `create_agent(model, tools, system_prompt, middleware, response_format)` runs the model → tool → model loop on top of LangGraph (it replaced `create_react_agent`); the model is a `"provider:model"` string; old chains and retrievers moved to `langchain-classic`. **Middleware is the heart of 1.x** — six hooks (`before_agent` / `after_agent` once per run, `before_model` / `after_model` per call, `wrap_model_call` / `wrap_tool_call` around calls). Built-ins: `PIIMiddleware`, `SummarizationMiddleware`, `ModelCallLimitMiddleware`, `HumanInTheLoopMiddleware`, `ModelFallbackMiddleware`, `ToolRetryMiddleware`. Give every agent a call limit from day one.

**LangGraph** (1.2.25): typed **state** with reducers, **nodes** that return updates, **edges** (fixed, conditional, looping). Compiled with a **checkpointer** it saves state every super-step under a `thread_id` → streaming, a pause for a person with `interrupt()`, crash recovery, resume with `Command(resume=...)` (the paused node re-runs from its first line, so keep side effects idempotent). `InMemorySaver` in tests, `PostgresSaver` in production; `Send` fans out parallel workers. The default recursion limit is 10,007 super-steps — set `recursion_limit` yourself.

**Pick:** `create_agent` first → your own graph for fixed steps, branches, parallel workers or long waits → **Deep Agents** (virtual files, sub-agents, summarisation, a sandboxed shell) for long open-ended tasks. **LangSmith** traces all three (`LANGSMITH_TRACING=true`); it is paid with a free tier, the libraries are MIT.

---

### LlamaIndex, DSPy & Pydantic AI

*Home: [Ch 19 §3.1–3.3](#content/19_ai_frameworks)*

**LlamaIndex** (0.14.26) is a **data framework**: load, parse, chunk, index and retrieve your documents in a few lines (`SimpleDirectoryReader → VectorStoreIndex → query_engine`; LlamaParse, the hosted service, handles scans, tables and 130+ formats — now the company's main focus). **Workflows** (`llama-index-workflows` 2.26.1, usable without the rest) is its event-driven runtime: each `@step` waits for one kind of event and emits the next. LlamaIndex wins on parsing and retrieval primitives, LangChain on agent orchestration; many stacks combine both.

**DSPy** (3.5.0, 10 Nov 2026) treats a prompt as **parameters to learn**: declare a `Signature` (inputs → outputs), pick a `Module` (`Predict`, `ChainOfThought`, `ReAct`), supply labelled examples and a **metric**; an optimizer searches instructions and demos — ~10 examples → `BootstrapFewShot`, 50+ → `BootstrapFewShotWithRandomSearch`, 200+ → `MIPROv2`; `GEPA` reads failures and rewrites the instructions. Save the compiled program as JSON, re-compile when you switch models, and confirm the winner on a held-out set. No eval set = nothing to optimise against.

**Pydantic AI** (2.78.0; 1.0 Sep 2025, 2.0 Jun 2026): everything **typed** — output, tool arguments, dependencies; it validates what the model returns and sends errors back for a retry. A `"provider:model"` string with an optional fallback, plus MCP, durable execution (Temporal, DBOS, Prefect), OpenTelemetry and Pydantic Evals. `Instructor` is the cousin for plain calls. A capped validate-and-retry loop costs 1 ÷ (1 − f) calls per item at failure rate f, and a valid shape isn't a true answer.

---

### Vendor Agent SDKs

*Home: [Ch 19 §4.1–4.6](#content/19_ai_frameworks)*

| | OpenAI Agents SDK | Claude Agent SDK | Google ADK | MS Agent Framework |
|---|---|---|---|---|
| Package (Dec 2026) | `openai-agents` 0.26.2 | `claude-agent-sdk` 0.2.189 | `google-adk` 2.16.0 | `agent-framework` 1.26.0 (GA 2 Apr 2026) |
| Kind | framework | **harness** (Claude Code as a library) | framework + graph workflows (2.x) | framework + graph workflows |
| Models | OpenAI; others via adapters | Claude only | Gemini first; others supported | Foundry, OpenAI, Anthropic, Bedrock, Gemini, Ollama |
| Several agents | handoffs, agents as tools | subagents | sub-agents, `AgentTool` | five orchestrations (sequential, concurrent, group chat, handoff, Magentic) |
| Ask a person | `needs_approval=True` | `can_use_tool` callback | `require_confirmation=True` | `approval_mode="always_require"` |
| Deploy | your service, or the hosted **Agents API** | your container, or Managed Agents | Agent Runtime, Cloud Run, GKE | Foundry hosted agents, any container |
| Best for | OpenAI-first apps, handoff-style bots | coding, research, ops agents needing files and a shell | Google Cloud, Gemini, A2A | Azure, .NET, teams leaving AutoGen / Semantic Kernel |

- **OpenAI:** the Agents SDK runs a `Runner` loop in *your* process (10 turns by default; tracing on by default); the **Agents API** (public beta since Sep 2026) runs OpenAI's Codex agent loop in a sandbox as a long-lived session. **Gone:** the Assistants API (sunset 26 Aug 2026), and **Agent Builder and the hosted Evals product, shut 30 Nov 2026** — code workflows go to the Agents SDK, natural-language ones to Workspace Agents in ChatGPT.
- **AWS:** Bedrock **AgentCore** is a platform, not an SDK — Runtime hosts any framework in isolated sessions, Gateway turns APIs and Lambdas into MCP tools, plus Memory, Identity, Policy, Observability, Evaluations; **Strands Agents** is AWS's open-source SDK.
- **Shared core:** instructions + tools in a loop, MCP, an approval flag, traces. **Lock-in hides in the platform** (sessions, memory, identity, traces) — keep tools behind MCP and traces in OpenTelemetry. **Still your job:** value-level permission checks, per-user budgets, idempotent retries, sandboxing, evals in CI.

---

### Multi-Agent Frameworks

*Home: [Ch 19 §5.1](#content/19_ai_frameworks)*

They differ mainly in **who decides the next step**: a graph you draw, a fixed role order, a manager model, or the agents chatting.

| Framework | Mental model | Sweet spot | Status (Dec 2026) |
|-----------|-------|-----------|--------|
| **LangGraph** | Explicit state graph | Production: durability, branching, human approval | GA since 1.0 (Oct 2025); 1.2.25 |
| **CrewAI** | Role-based crews (`sequential` or `hierarchical` with a manager model) inside event-driven **Flows** | Pipeline-style roles, low learning curve — start production apps with a Flow | 1.15.48 |
| **Microsoft Agent Framework** | Agents + graph workflows (AutoGen's ideas + Semantic Kernel's enterprise features) | Python/.NET teams on Azure; anyone leaving AutoGen | GA 1.0 (2 Apr 2026); 1.26.0 |
| **Google ADK** | Code-first, multi-agent, graph workflows in 2.x | Google Cloud deployments | 2.16.0 |
| AG2 | Community fork of AutoGen; v1 "networks" replace `GroupChat` | Research-style conversational agents | 1.4.0 (not a drop-in upgrade) |
| AutoGen | Conversational `GroupChat` | Reading old code only | **Archived 20 Nov 2026** (no fixes) |

Every agent turn is at least one LLM call: a 4-agent debate × 5 rounds = 20 calls, and if every agent re-reads the whole chat (200 new tokens a turn) that is 38,000 input tokens vs 3,800 for a pipeline — cost grows with the *square* of the conversation. Start with one agent; split only for oversized context, truly parallel work or an independent checker; pass summaries, not transcripts.

---

### Hugging Face & Observability Tools

*Home: [Ch 19 §6.1](#content/19_ai_frameworks) and [§7.1](#content/19_ai_frameworks)*

**Hugging Face** is the model warehouse and fine-tuning kit, not the production server: the **Hub** (≈ 3.29M models, 1.16M datasets, 4 Dec 2026; read each card and licence), `transformers` 5 (Jan 2026; pin versions — v4 code can break), **TRL** (SFT, DPO, GRPO) + **PEFT** (LoRA, QLoRA) for adapters ([Ch 17b §9](#content/17b_llm_applications)), and hosted **Inference Providers** or **Endpoints**. Serve real traffic with vLLM or SGLang ([Ch 17c §5.1](#content/17c_llm_systems)).

**Observability and eval tools — one CI test tool + one platform.** Ask "may prompts and traces leave our network?" first, and instrument with OpenTelemetry GenAI spans so switching stays cheap. The concepts (golden sets, judges, RAG metrics, A/B tests) are in the Ch 17b section above.

| Tool | Best at | Where data lives · licence |
|------|---------|---------|
| **Ragas** | RAG metrics: faithfulness, context precision/recall | a library · Apache-2.0 |
| **DeepEval** | pytest-style LLM tests in CI (`deepeval test run`) | a library · Apache-2.0 |
| **promptfoo** | YAML test suites, model comparisons, red-teaming | a local CLI · MIT; now part of OpenAI |
| **LangSmith** | Tracing, evals, prompt management; deepest LangChain/LangGraph integration | LangChain's cloud (self-host on Enterprise) · commercial |
| **Langfuse** | Tracing, evals, prompt management | self-host free or cloud · MIT core; owned by ClickHouse since Jan 2026 |
| **Arize Phoenix** | Tracing and evals on OpenTelemetry | self-host or Arize's cloud · Elastic License 2.0 |
| **MLflow 3** | Classic ML + GenAI: tracing, LLM judges, prompt registry, AI gateway | self-host or Databricks · Apache-2.0 |

Defaults: Langfuse or Phoenix (or MLflow 3) when traces can't leave the network, LangSmith or Braintrust when SaaS is allowed; DeepEval or promptfoo as the CI gate. **OpenAI's hosted Evals shut down on 30 Nov 2026** — move those suites to one of the tools above.

---

### Ch 19b — Hands-on Lab: Design and Build It

*Home: [Ch 19b](#content/19b_hands_on_lab)* — design first, then build, in **TypeScript**: the running **IT-help assistant** from a design sheet to a guarded, evaluated agent (every step runs offline on a `FakeModel` first), then a **PR-review agent** capstone and four more agent designs. Numbers are the lab's illustrative runs.

| Step | You design and build | What to remember |
|---|---|---|
| 1 · Design sheet + first call | Requirements, estimates (≈ USD 34 a day on Sol), the 10-question blueprint; one `ModelClient` (OpenAI adapter, `FakeModel`, a logging decorator); a versioned prompt and 20 golden cases | Least autonomy that works: a RAG workflow first, an agent only when tools arrive |
| 2 · RAG, measured | Index the articles; cited answers as strict JSON, checked in code and re-asked once; recall@5 and a faithfulness judge | Change one thing at a time: with no retrieval 7 of 50 cases pass; recall@5 0.79 dense → 0.87 + BM25/RRF → 0.95 + rerank → 0.97 + contextual chunks |
| 3 · Tools | A tool-design worksheet; `check_ticket_status` (read) and `start_password_reset` (write) as a zod schema plus a function | The model picks *what*; code decides *for whom* and *whether*: caller from the session, allow/ask/deny policy, ownership checks, idempotency keys |
| 4 · A thin harness | `makeAgent()`: one output per `callId`, errors as results, step and cost budgets, a stop reason on every exit; approval cards and `resume()`; memory, streaming, tracing | A held call waits for a person; resume answers every held id and carries the spend |
| 5 · MCP | The same tools in an `McpServer`; a client bridge that pins definition hashes; Streamable HTTP with an OAuth resource server | The model never speaks MCP; a changed tool definition is refused (rug pull) |
| 6 · LangGraph | Typed state, a model node and a tools node, a checkpointer per `thread_id`, `interrupt()` → `new Command({ resume })` | Durable pause and resume; side effects go after the interrupt |
| 7 · Evals in CI | Traces → 150 golden cases; code checks first, then a judge; pass^3 per slice against a frozen baseline; online sampling | Gate per slice with error bars, not on one average |
| 8 · Guardrails | A threat model; input, tool and output guards as a chain of responsibility; promptfoo red-teaming | Report the miss rate *and* the false-block rate on every guard change |
| 9 · Cost and reliability | A scoped response cache, a cheap → strong router, a per-team gateway design | Cache keys include scope, prompt version and model; escalate on checks code can verify |
| 10 · PR-review capstone | HLD → classes → grounded, capped COMMENT reviews → golden PRs and injection tests → a `pr-review` skill → rollout | The model suggests, code decides; it can never approve |
| 11 · Four more designs | Bug triage (idempotent events, safe outputs), on-call triage (read-only tools, approval, replay evals), a coding agent (sandbox, tests as the judge, draft PR), a research team (fan-out against one agent) | Each reuses the platform and adds one tested mechanism |

> ✅ **Must-remember**
>
> - **Start without a framework**; add one when you are about to rebuild it — and only once you have evals. Five kinds: SDK, framework, runtime, harness, managed platform; one tool per layer.
> - **LangChain + LangGraph is the neutral default**: `create_agent` + middleware for the standard loop, LangGraph (state + reducers + nodes + edges + a checkpointer) for custom flows and `interrupt()`, Deep Agents for open-ended work, LangSmith to trace all three.
> - **Specialists for their speciality**: LlamaIndex for document-heavy retrieval, DSPy when you have a metric and labelled data, Pydantic AI when types and validation matter.
> - **Vendor SDKs follow your cloud and models**: OpenAI Agents SDK (loop in your code) vs Agents API (loop at OpenAI); Claude Agent SDK is a harness; ADK for Google Cloud; Agent Framework for Azure/.NET. OpenAI's Agent Builder and hosted Evals shut on 30 Nov 2026; AutoGen was archived on 20 Nov 2026.
> - **Multi-agent multiplies cost** (calls = agents × rounds; re-reading a chat grows with its square). **Hugging Face** is the warehouse and fine-tuning kit; vLLM or SGLang serve.
> - **One CI test tool + one tracing platform**, chosen by where traces may live; instrument with OpenTelemetry.
> - **The lab (Ch 19b)**: design first (requirements, the 10-question blueprint, least autonomy) → one `ModelClient` with a `FakeModel` → RAG scored per upgrade → tools where code owns identity and approval → a thin harness with budgets and stop reasons → MCP → LangGraph → evals gating CI on pass^3 → a guard chain → cache and router → a PR-review agent where the model suggests and code decides, plus four agent designs.

---

## Ch 20 — The 2026 AI Landscape

![Three labs, three tiers, as of 3 December 2026, USD per million tokens in / out. Top: GPT-6.2 Astra 8 / 40, Claude Fable 5.2 8 / 40 and Opus 5.5 4 / 20, Gemini 4 Carbon 4 / 20. Mid: GPT-6.2 Sol 2 / 10, Claude Sonnet 5.5 2 / 10, Gemini 4 Neon 3 / 15 and Hydrogen 1.50 / 7.50. Small: GPT-6 Luna and Claude Haiku 5.5 0.10 / 0.50, Gemini 3.5 Flash-Lite 0.30 / 2.50. The IT-help assistant costs USD 136, 34 and 1.70 a day by tier.](diagrams/ls20_s1_lineup.svg)

> ⏱ **Dated snapshot — 3 December 2026** ([Ch 20](#content/20_2026_landscape); prices identical to [Ch 17b §12.1](#content/17b_llm_applications)). Names and numbers change every few weeks — memorise the *shapes*, say "as of <month, year>", and where a vendor page disagrees, trust the vendor page.

> 💡 **In a sentence —** No single model wins everything: three closed labs each sell a top, a mid and a small tier at near-identical prices per tier, with ~1M-token context and an effort dial; open weights trail by ~4 months; pick the tier first, then the model on your own evals.

---

### Frontier Model Lineup (Dec 2026)

*Home: [Ch 20 §1.1](#content/20_2026_landscape); how to choose a tier in [Ch 17b §1.3](#content/17b_llm_applications)*

```
   Tier     OpenAI                     Anthropic                         Google
   ──────   ────────────────────────   ───────────────────────────────   ──────────────────────────────────
   Top      GPT-6.2 Astra   8 / 40     Claude Fable 5.2   8 / 40         Gemini 4 Carbon        4 / 20
                                       Claude Opus 5.5    4 / 20
   Mid      GPT-6.2 Sol     2 / 10     Claude Sonnet 5.5  2 / 10         Gemini 4 Neon          3 / 15
            GPT-6.1 Terra   1 / 5                                        Gemini 4 Hydrogen   1.50 / 7.50
   Small    GPT-6 Luna   0.10 / 0.50   Claude Haiku 5.5  0.10 / 0.50     Gemini 3.5 Flash-Lite 0.30 / 2.50

   USD per 1M tokens, input / output. Plus Grok 4.7 (SpaceXSI, formerly xAI): 2 / 6, 256K standard, 500K long.
   Everything else ~1M-token context + an effort dial. Gemini 4 Argon: deprecated, routes to Carbon from 15 Dec 2026.
```

- **Newest:** GPT-6.2 Astra and Sol (17 Nov, replacing GPT-6 Astra and GPT-6.1 Sol), Claude Fable 5.2 (9 Nov), Gemini 4 Carbon (open to all 10 Nov), Hydrogen and Neon (12 and 18 Nov).
- **The spread is inside each lab:** top = 80× small per token; the labs' mid tiers are within 2×. The tier sets the bill; the lab sets ecosystem, cloud and data terms.
- **Drop stale prices** (GPT-6 Astra 10 / 50, Argon's launch 2 / 10). Long prompts cost more (OpenAI above 272K, Grok from 200K, Haiku 5.5 above 100K); batch is half price.
- **Staged releases:** **Claude Mythos 5.2** is the *same model* as Fable 5.2 for verified organisations with fewer cyber and biology safeguards — not a stronger tier; OpenAI's GPT-6 Cyber stays restricted.

**Who leads depends on the test:** Artificial Analysis index — Fable 5.2 65, GPT-6.2 Astra and Gemini 4 Neon 62 · ARC-AGI-3 (Standard harness) — Fable 5.2 81.2%, Astra 70.3% · Terminal-Bench 4.1 single models — Opus 5.5 and Fable 5.2 65.8% (a router tops the board) · Arena text — Gemini 4 Carbon.

**Interview tip**: memorise the *shape*, not the digits — leaders sit within a few points, often inside the error bars. Choose the tier, test its models on your evals, and keep a second vendor wired in (Argon's callers got 14 days' notice).

---

### Reasoning Models & Test-Time Compute

![Infographic of the reasoning-effort dial: a normal call versus a call with 8,000 hidden thinking tokens, a low-to-max effort knob with the OpenAI, Anthropic and Gemini parameter names, the cost formula with thinking billed as output, and worked costs at 2 and 10 USD per 1M tokens where reasoning wins on hard maths (0.184 vs 0.354 USD) but loses on easy lookup (0.104 vs 0.029 USD)](diagrams/land20_info_reasoning_dial_ai.png)

*Home: [Ch 20 §2.1](#content/20_2026_landscape); why thinking helps in [Ch 17 §10.1](#content/17_llm); training (RLVR, GRPO) in [Ch 17 §5.6](#content/17_llm); serving in [Ch 17c §5.2](#content/17c_llm_systems)*

> A **reasoning model** spends extra compute *at answer time* — hidden thinking tokens before the answer — so accuracy on hard problems scales with the thinking budget, a third scaling axis beside parameters and data. Every flagship has the dial; there is no separate reasoning line.

| Vendor | Where you set it | Levels | Default |
|---|---|---|---|
| OpenAI | `reasoning.effort` | `none`…`max` by model; GPT-6.2 Astra and Sol `low`–`max` only (they reject `none`) | `medium` |
| Anthropic | `output_config.effort`; adaptive, always on for Fable 5.2 and Opus 5.5 | `low`–`max` | `high` (`medium` on Opus and Haiku 5.5) |
| Google | `thinking_level` | Neon, Hydrogen `low`–`xhigh`; Carbon `low`–`high`; Flash-Lite adds `minimal` | `high`; `medium` on Carbon |
| SpaceXSI | reasoning effort | `low`–`xhigh` | `high` |

- **Levels don't line up:** `high` is Carbon's maximum, Claude's default and OpenAI's middle — compare at matched cost.
- **Effort moves the score as much as the model:** on ARC-AGI-3, GPT-6.2 Sol climbs from 8.2% (low) to 54.9% (max), beating Astra at low and medium at a quarter of the token price; Astra scored lower at `xhigh` (56.5%) than at `high` (58.0%). Compare **cost per solved task**.
- **Thinking can't always be switched off** — for near-zero thinking use GPT-6 Luna, GPT-6.1 Terra or Gemini 3.5 Flash-Lite. Effort is a signal, not a budget; the output cap still bounds thinking + answer.

**When reasoning helps**: maths, logic, multi-step planning, hard code and long agentic coding. **Skip for**: lookups, creative writing, high-throughput classification, real-time voice, bulk extraction. **Cost trap**: a hard IT-help question with 8,000 thinking + 300 answer tokens costs USD 0.0049 on GPT-6 Luna, 0.097 on GPT-6.2 Sol (86% of it thinking) and 0.388 on Astra — sweep the levels on your evals and keep the lowest that passes. The visible reasoning is a summary, not a guaranteed honest explanation.

---

### Open-Weight Race

*Home: [Ch 20 §3.1](#content/20_2026_landscape)*

Almost every open flagship is a **sparse MoE**: memory follows **total** parameters, compute follows **active** ones.

| Model (checked 3 Dec 2026) | Total / active | Licence |
|---|---|---|
| Kimi K3.1 Pro (Moonshot, Oct) | 2.8T / 104B, shipped in 4-bit | custom |
| Qwen3.8-2.4T-A95B · Qwen3.8-27B (Alibaba, Aug) | 2.4T / 95B · 27B dense | custom (Qwen3.8-Max) · **Apache 2.0** |
| DeepSeek V4-Pro / V4-Flash (Apr) · V4.1 Flash (Sep) | 1.6T / 49B; 284B / 13B · 552B (8B active in prefill, 16B in decode) | MIT |
| GLM-5.3 (Z.ai) · Muse Spark Open (Meta, Oct) | ≈ 750B MoE · 816B / 42B, multimodal in | custom · Muse Model License |
| Mistral Large 4 (Oct) | 1T / 49B | modified MIT (hosting it as a service needs a commercial licence) |
| gpt-oss-120b / 20b (OpenAI, 2025) · Gemma 4 (Google, Apr) | 117B / 5.1B; 21B / 3.6B · E2B to 31B dense, incl. a 26B MoE | Apache 2.0 |

Most have 1M-token windows. The best open models trail closed ones by **about 4 months** (Epoch AI, 2026); Kimi K3.1 Pro is 6 points behind on Terminal-Bench 4.1 (59.7% vs 65.8%). **Memory check:** Kimi K3.1 Pro at 4-bit ≈ 1.4 TB → 18+ × 80 GB GPUs; Qwen3.8-27B at 16-bit ≈ 56 GB → one GPU. Check the **licence per model**, not per family; open weights ≠ open source. **Pick open** for in-house data, huge steady volume, deep fine-tuning, offline; **closed** for the newest reasoning, the most reliable agents, spiky traffic and zero ops.

---

### Coding Agents & SWE-bench

![Terminal-Bench 4.1 leaderboard, checked 3 December 2026, each bar a model in its agent harness with a 95% interval: Copilot Fusion (a router) in GitHub Copilot 71.2%; Claude Opus 5.5 and Fable 5.2 in Claude Code 65.8%; Gemini 4 Carbon in Antigravity CLI 64.5%; Claude Sonnet 5.5 63.9%; GPT-6.2 Astra in Codex 62.1%; GPT-6.2 Sol 61.5%; Kimi K3.1 Pro 59.7%; Grok 4.7 in Grok Build 38.8%. Ranks two to seven are a statistical tie.](diagrams/ls20_s4_terminal_bench.svg)

*Home: [Ch 20 §4.1](#content/20_2026_landscape); agent benchmarks in [Ch 18b §2.3](#content/18b_agents_in_production)*

**Agent score = f(model, harness, effort, task set)** — a score without its harness and date is not a fact.

| When | What happened |
|---|---|
| Aug 2024 | SWE-bench Verified (500 human-checked tasks) |
| 23 Feb 2026 | **Verified retired by OpenAI** — 59.4% of 138 audited hard tasks had flawed tests, and models reproduced original fixes; it pointed labs to SWE-bench Pro |
| 8 Jul 2026 | **Pro:** OpenAI estimated ~30% of its 731 public tasks broken and retracted its advice |
| 9 Nov 2026 | **Terminal-Bench 4.1** — 4.0's 66 tasks with hardened verifiers; what vendors quote now |
| 3 Dec 2026 | **Copilot Fusion** (GitHub's router: picks models per step, one drafts, others critique) 71.2%; Opus 5.5 and Fable 5.2 tie at 65.8% (Fable at 3.5× the run cost) |

**Why to be careful**: harness effects (GPT-6.2 Astra: 58.0% on ARC-AGI-3 in the Standard harness, 99.8% in one that keeps its reasoning between steps); cheaper per token ≠ cheaper per task (Sonnet 5.5's run used 19.4B tokens to Opus 5.5's 8.0B and cost more). With six models tied, bake off on your own tickets: merged PRs, rework, cost per merged change.

**Dev tools (Dec 2026):** Claude Code · Codex (CLI, IDE, cloud) · GitHub Copilot (IDE, CLI, a cloud agent that opens PRs; the Fusion router) · **Grok Build** (the former Cursor, bought by SpaceX in August, renamed 30 Nov 2026) · Google's Antigravity 2.0 and Antigravity CLI (the **Jules** cloud agent closes 31 Dec 2026) · Devin and Devin Desktop (formerly Windsurf). Both copilots and delegated agents keep a human reviewing; a PR-review agent, step by step: [Ch 19b](#content/19b_hands_on_lab).

---

### Multimodal Generation

*Home: [Ch 20 §5.1](#content/20_2026_landscape)*

Generation products are **young and short-lived** — build behind your own interface over two vendors, with stored prompts and seeds and an eval set to re-qualify a replacement:

- **Image**: GPT-Image-2.6 Flare and Sunburst (OpenAI, Nov 2026), Nano Banana 2.1 (Google), FLUX.2 to self-host or LoRA-tune (32B [dev] non-commercial; 4B [klein] Apache 2.0).
- **Video**: seconds, not minutes, now with sound — Gemini Omni 1.2 Flash (up to 15 s, conversational editing), Veo 3.1 (4–8 s up to 4K; GA on Agent Platform; its Gemini API preview shut 22 Oct 2026). **Sora was discontinued** (app 26 Apr, API 24 Sep 2026).
- **Voice**: one **full-duplex** model listens and speaks at once and answers in a few hundred ms (GPT-4o averaged ~320 ms) vs 2.8–5.4 s for STT → LLM → TTS — GPT-Live-1 (USD 0.05 a minute for the voice layer; hands hard questions to a reasoning model), Gemini 4 Live, ElevenLabs. Budget the minutes *and* the reasoning tokens.

Label generated media (EU transparency rules). Don't confuse generation (Veo *makes* clips) with understanding (Gemini 4 *reads* video).

---

### Computer-Use Agents

*Home: [Ch 20 §4.2](#content/20_2026_landscape); how the loop works and how to secure it in [Ch 18 §7](#content/18_ai_agents)*

**Which OSWorld?** OSWorld (2024; 369 tasks; humans 72.4%, best model 12.2% at launch) · **OSWorld-Verified** (2025, repaired tasks): top verified **90.2%** (an agent framework; best plain model 86.0%), 93.5% self-reported → saturated · **OSWorld 2.0** (Jun 2026; 108 long workflows, ~318 tool calls each): the paper's best agent completed 20.6%; the leaderboard's best official run (Claude Opus 5, max effort, 500 steps, 1 Dec 2026) completes **44.3%** (77.7% partial). Ask: completion or partial? which release? how many steps? official or self-reported?

**Products (Dec 2026):** API tools (Anthropic, OpenAI, Gemini) in your own sandboxed VM · ChatGPT Work and Gemini Agent (which absorbed Project Mariner, shut May 2026) · **Claude in Chrome** (GA Aug 2026) and Chrome's auto browse in your signed-in browser — the highest injection risk.

**When to use**: legacy software with no API, short supervised back-office tasks, in a sandbox. **When NOT**: high-QPS production, latency-sensitive UX, anything with an API, high blast radius, hour-long unwatched workflows. Prefer an API, then the accessibility tree, pixels last; errors compound (99% per step → ~74% over 30 steps); a 25-step portal task ≈ USD 0.35.

---

### On-Device AI & Quantisation

*Home: [Ch 20 §5.2](#content/20_2026_landscape); quantisation in [Ch 17c §4.1](#content/17c_llm_systems)*

Phones and laptops run **2–4B-active-class** models at 4 bits on the **NPU**. Ships, Dec 2026: **Gemini Nano** via Android AICore (Nano 4 built on Gemma 4), **Apple Foundation Models 3** (AFM 3 Core ≈ 3B; AFM 3 Core Advanced keeps 20B in flash and loads the 1–4B a request needs; bigger requests go to Private Cloud Compute), **Phi Silica** on Copilot+ PCs, open Gemma 4 E2B/E4B and Llama 3.2 1B/3B via llama.cpp (GGUF), MLX or LiteRT-LM.

```
7B model:  FP32 28 GB  →  FP16 14 GB  →  INT8 7 GB  →  INT4 3.5 GB  ← barely fits 4 GB free on a phone
3B model at 4 bits ≈ 1.5 GB (parameters × bits ÷ 8)  ← the comfortable size
```

The OS, other apps and the KV cache share the phone's memory; 4-bit loss hits long reasoning and maths first — measure it on your eval. **The 2026 pattern is a cascade**: a small local model (often fine-tuned; a 3B can match a frontier model on a narrow job) handles the common case — privacy, real-time, offline, billions of free calls — and escalates the hard tail (frontier reasoning, long context, live data, media generation) to the cloud.

---

### Cost Trajectory & Long-Context Era

*Home: [Ch 20 §6.1–6.2](#content/20_2026_landscape)*

**A fixed capability gets ~13× cheaper a year** (Epoch AI, Sep 2026: ~47% a quarter, $(1/0.53)^4 \approx 12.7$; a16z: GPT-3-level text USD 60 → 0.06 per 1M tokens in three years). **But bills rise:** frontier prices stay at USD 4–8 in / 20–40 out and tokens per task grow faster. IT-help's USD 34-a-day chat rebuilt as an 8-call agent (12,000 in + 300 out per call) costs **USD 432 a day — 12.7×, a whole year of decline** spent on one redesign. Pull the levers you control today: a cheaper tier, caching, batch.

**Context windows**: 4K (2022) → 8K/32K (GPT-4) → 100K–200K (Claude 2/2.1) → 1M (Gemini 1.5 Pro, 2024) → 10M advertised (Llama 4 Scout, trained at 256K) → ~1M standard in 2026 (GPT-6.2 1.05M — Astra at most 922K in, 128K out; Claude 1M in / 128K out; Gemini 4 1M; DeepSeek V4 1M; Grok 4.7 256K / 500K) ([Ch 17 §7.5](#content/17_llm)). **Thresholds reprice requests:** on OpenAI one token past 272K doubles input for the whole request; a 400K-token code review costs USD 1.60 on GPT-6.2 Sol vs 0.80 on Sonnet 5.5 and 0.20 on Haiku 5.5. Lost-in-the-middle persists and advertised ≠ effective (RULER), so test at real length. Long context for one-off whole-document jobs, RAG for repeated questions (all 1,200 help articles in every call ≈ 155× the cost) — or both: retrieve 20–50 chunks into a big window and cache the stable prefix.

---

### Model Selection Decision Tree

*Home: [Ch 20 §1.2 and §9.1](#content/20_2026_landscape)* — names are a Dec 2026 snapshot; remember the branches.

```
Start: Can the data leave? How hard is the task? How often does it run?

  Data must stay in-house / huge volume → Self-host Qwen3.8 / DeepSeek V4 / gpt-oss / Gemma 4 on vLLM
  Phone, offline, autocomplete       → On-device: Gemini Nano / Apple AFM 3 / Gemma 4 E2B-E4B
  Classify, extract, route at volume → Small tier at low effort (GPT-6 Luna / Haiku 5.5 / Gemini 3.5 Flash-Lite)
  Chat, RAG answers, tool use        → Mid tier at low effort (GPT-6.2 Sol / Sonnet 5.5 / Gemini 4 Hydrogen) — the default
  Multi-file code, long agentic work → Opus 5.5 / GPT-6.2 Sol or Astra / Gemini 4 Carbon inside a harness
  Hardest reasoning and research     → Top tier, effort raised (GPT-6.2 Astra / Fable 5.2 / Gemini 4 Carbon)
  A whole set of long documents      → Retrieve first; a ~1M-window model only when everything must be read
  An app with no API                 → Computer-use tool in a sandboxed VM
  Real-time voice / images / video   → GPT-Live-1 or Gemini 4 Live / GPT-Image-2.6 or Nano Banana / Veo 3.1 or Omni
  Tabular data / CTR / fraud         → Classical ML first (XGBoost); an LLM only if text is the main signal
```

**Route, don't pick one:** IT-help sends every question to Haiku 5.5 first and the 20% that fail the check to Sonnet 5.5 → USD 8.50 a day instead of 34 (−75%), if evals hold. Re-run your golden set on every new model in your tier and compare **cost per correct answer**.

**Classical ML still wins** ([Ch 20 §9.1](#content/20_2026_landscape)): CTR and tabular fraud → gradient-boosted trees; recommender candidates → two-tower retrieval + ANN; forecasting → Prophet or small networks; search ranking → LambdaMART + neural rerankers. Fraud-scoring 10,000 transactions a second with the cheapest LLM tier is USD 43,200 a day of input alone; trees answer in under a millisecond. Baseline first.

---

### Regulation & Responsible AI

*Home: [Ch 20 §7.1–7.2](#content/20_2026_landscape); guardrails and bias tests in [Ch 17b §11.3–11.4](#content/17b_llm_applications)*

**EU AI Act** — dates as amended by the **AI Omnibus** (in force 27 Jul 2026):

| Date | What applies |
|------|-------------|
| 2 Feb 2025 | **Banned practices** — social scoring, untargeted face scraping, emotion recognition at work or school, most real-time remote biometric ID by police |
| 2 Aug 2025 | **GPAI providers**: technical documentation, a public summary of training content, a copyright policy; systemic-risk models (above 10²⁵ training FLOPs) also evaluations, incident reporting, cybersecurity |
| **2 Aug 2026** | **General application**: transparency (say it's an AI, label deepfakes, machine-readable marking); enforcement, incl. fines on GPAI providers |
| 2 Dec 2026 (in force) | New bans on AI generating non-consensual sexual deepfakes or child sexual abuse material; marking deadline for systems already on the market |
| 2 Aug 2027 | GPAI models placed on the market before 2 Aug 2025 must comply |
| **2 Dec 2027** | **High-risk systems in Annex III** (hiring, credit, education, law enforcement) — delayed |
| **2 Aug 2028** | **High-risk AI in regulated products** (Annex I: machinery, toys, medical devices) — delayed |

Penalties: up to EUR 35M or 7% of **worldwide** turnover for banned practices; GPAI breaches up to EUR 15M or 3%. It applies wherever a system's output is used in the EU. Classify each use case: an IT-help bot is transparency; the same model ranking CVs is high-risk; webcam emotion detection at work is banned.

**Elsewhere (Dec 2026):** no US federal AI statute — Executive Order 14365 seeks to pre-empt state laws but binds only federal agencies; California's **SB 53** (since 1 Jan 2026) binds *frontier developers* (transparency reports, critical incidents within 15 days), not app builders; Colorado's SB 26-189 (from 1 Jan 2027) requires notice, an explanation and human review for automated consequential decisions; the UK AI Security Institute tests frontier models pre-release; China requires CAC filing and AI-content labels.

**Alignment comes first** — RLHF, Constitutional AI, DPO, RLAIF, RLVR/GRPO and red-teaming ([Ch 17 §5.5–5.6, §9](#content/17_llm)) — but the vendor's alignment is not your guardrail. **Google's AI Principles**: the 2018 seven-point list is historical; the **Feb 2025 revision** removed the weapons and surveillance pledges and pursues AI where likely benefits substantially exceed foreseeable risks. Design to the strictest market you sell into and keep the paper trail.

---

### Google's 2026 AI Stack

*Home: [Ch 20 §8.1](#content/20_2026_landscape); ADK in [Ch 19 §4.3](#content/19_ai_frameworks); deep dive in [Ch 30](#content/30_google_ml_ecosystem)* — Google owns all three layers; name the layer first.

| Layer | What's in it (Dec 2026) |
|------|-------|
| **Models** | Gemini 4 **Carbon** (deep work), **Neon** (interactive coding), **Hydrogen** (fast default) — one request format, window and tool set; Gemini 3.5 Flash-Lite (bulk); Gemini Nano (closed, on device); Gemma 4 (open, Apache 2.0); Nano Banana (images), Omni and Veo (video), Gemini 4 Live (voice), Lyria (music). Argon → Carbon from 15 Dec 2026 |
| **Platform**: Gemini Enterprise Agent Platform, Vertex AI's successor since 22 Apr 2026 | **Build**: ADK (open source; Python, TypeScript, Go, Java, Kotlin; A2A and MCP built in), Agent Studio (low-code → ADK), Model Garden (200+ models, Claude included) · **Run**: Agent Runtime (formerly Agent Engine) with sessions, Memory Bank, Agent Sandbox · **Govern**: Agent Identity, Registry, Gateway with Model Armor · **Measure**: Evaluation, Simulation, Observability. Employees use agents in the Gemini Enterprise app; Genkit for AI features inside apps |
| **Chips** | **TPU7x "Ironwood"**: 4,614 FP8 TFLOPS per chip (2,307 BF16), 192 GiB HBM at 7.38 TB/s; 9,216 chips a pod ≈ 42.5 exaFLOPS FP8; JAX and PyTorch, not TensorFlow. TPU 8t (training) and 8i (serving) announced Apr 2026 ([Ch 16 §7.4](#content/16_deep_learning)) |

IT-help on Google: Hydrogen for most turns (USD 25.50 a day), Carbon for hard ones, an ADK agent on Agent Runtime, Agent Identity + Gateway so it resets only the caller's own password, Model Armor, Agent Evaluation on the golden set. "Vertex AI" alone is now out of date (the CLI target is still `agent_engine`). Google papers to know: Transformer, BERT, T5, Switch Transformer, Chain-of-Thought, Chinchilla, the Gemini reports.

---

### 2026 Benchmark Landscape

*Home: [Ch 20 §6.3](#content/20_2026_landscape); how to read a score in [Ch 17c §6.4](#content/17c_llm_systems)* — status as of Dec 2026:

| Benchmark | Status |
|-----------|--------|
| MMLU, HumanEval, GSM8K | **Saturated** for years — citing them is a yellow flag |
| GPQA Diamond · ARC-AGI-2 | **Saturated** — 96.8% shared by GPT-6.2 Astra and the fast Gemini 4 Hydrogen · 95.8% Astra |
| FrontierMath T1–3 | Nearly saturated — 95% Claude Fable 5.2 (Epoch corrected 42% of problems in Jun 2026) |
| **SWE-bench Verified** · **Pro** | **Retired** by OpenAI (Feb 2026) · **contested** (~30% broken; recommendation retracted 8 Jul 2026) |
| OSWorld-Verified | Saturated — 90.2% top verified vs ~72% for humans |
| **Terminal-Bench 4.1** | Current — 71.2% Copilot Fusion (a router); best single models 65.8%; ±3-point intervals |
| **OSWorld 2.0** | Current — best official run completes 44.3%; vendors quote partial credit |
| **Humanity's Last Exam** | Current, nearing its noise ceiling — successor HLE-Diamond (22 Sep 2026) |
| **ARC-AGI-3** | Current — 81.2% Fable 5.2 (Standard harness); the harness alone moves GPT-6.2 Astra from 70.3% to 100% |
| **Arena (text)** | Current — preference, not correctness; Gemini 4 Carbon 1527, 7 points ahead of Argon (22 Nov 2026) |
| **Artificial Analysis Index v5.0.2** | Current composite of nine evals — 65 Fable 5.2, 62 GPT-6.2 Astra |

**How to read any score**: version and split · harness and effort · who ran it · how many tasks (95% interval ≈ ±1.96·√(p(1−p)/n)) · still clean? · when. When a fast mid tier ties the flagship, the test has stopped separating models.

---

### Common Interview Pitfalls

*Home: [Ch 20 §9.2](#content/20_2026_landscape)*

1. High reasoning effort for everything — thinking bills as output, no gain on easy tasks.
2. Citing MMLU, HumanEval, GPQA or SWE-bench Verified as quality signals.
3. Memorising leaderboard digits — gaps at the top sit inside the error bars.
4. Comparing scores across harnesses or versions (ARC-AGI-3: 70.3% vs 100% on the harness alone).
5. "Prices fall 13× a year, so our bill will shrink" — tokens per task grow faster.
6. Long context instead of retrieval — costly per question, stale, no citations.
7. Pre-Omnibus EU dates — high-risk is Dec 2027 / Aug 2028, not Aug 2026.
8. Google's 2018 AI Principles as current — revised Feb 2025.
9. Computer use where an API exists.
10. Skipping classical ML on tabular data and ranking.
11. Ignoring open weights at scale — price both, check the licence.
12. Confusing video generation (Veo, Omni) with video understanding (Gemini 4).
13. One vendor, no fallback — Sora's API, Project Mariner and Veo 3.1's API preview all shut in 2026.
14. Saying only "Vertex AI" — it ships as Gemini Enterprise Agent Platform.

> ✅ **Must-remember**
>
> - **The frontier is plural and tiered**: three labs × top / mid / small at near-identical prices per tier, ~1M context, an effort dial everywhere; GPT-6.2 Astra, Claude Fable 5.2 and Gemini 4 Carbon lead different tests — pick the tier, then the model on your own eval.
> - **Reasoning is a dial, not a product**: thinking tokens bill as output; levels differ by vendor; a cheaper model at higher effort often wins on cost per solved task.
> - **Open weights trail by ~4 months**: memory follows total parameters, compute follows active ones; check the licence per model.
> - **Agents = model × harness × effort**: SWE-bench Verified retired, Pro contested, Terminal-Bench 4.1 current (a router on top); computer use beats people on short tasks (90.2%) and completes 44% of long workflows.
> - **Generation products churn** (Sora's API shut in 2026); on-device runs 2–4B-class models on the NPU, local-first with a cloud tail.
> - **Capability gets ~13× cheaper a year, but bills still rise** — one agent redesign can spend a year of decline; ~1M windows don't replace retrieval, and thresholds (272K) reprice requests.
> - **EU AI Act**: bans since Feb 2025 (more since 2 Dec 2026), GPAI duties since 2 Aug 2025, transparency since 2 Aug 2026, high-risk moved to 2 Dec 2027 / 2 Aug 2028; fines up to EUR 35M or 7% of worldwide turnover.
> - **Google's stack**: Gemini 4 (Carbon / Neon / Hydrogen) + Gemini Enterprise Agent Platform (ADK, Agent Runtime, Agent Identity and Gateway) + TPU7x Ironwood (42.5 exaFLOPS pod).

---

## One-page cheat recap

| Chapter | Single most important fact/formula |
|---------|-----------------------------------|
| **Ch 16 — Deep Learning** | $\text{Attention}(Q,K,V) = \text{softmax}(QK^T/\sqrt{d_k})V$; **AdamW** = correct optimizer for Transformers (uncorrected early Adam steps are too large); **ResNet skip** solved deep training; init keeps variance constant (He $2/\text{fan}_{in}$, Xavier $2/(\text{fan}_{in}+\text{fan}_{out})$); **RMSNorm + RoPE + SwiGLU** in modern LLMs; mixed-precision AdamW = 16 B/param, accumulation / checkpointing (+33% compute) / EMA; depthwise-separable conv ≈ $1/C_\text{out}+1/K^2$; FGSM = $x+\varepsilon\,\text{sign}(\nabla_xL)$; **flow matching** (SD3, FLUX) = straighter paths; **MoE**: compute ≈ active params, memory = all params. |
| **Ch 17 — How LLMs Work** | **Chinchilla rule**: training tokens ≈ 20× params (but served-a-lot models over-train); **KV cache** grows *linearly* with context, **FlashAttention** is exact with $O(N)$ extra memory and unchanged FLOPs; data pipeline = filter → MinHash dedup → decontaminate → mix → anneal; DPO replaces 3-stage RLHF with one direct preference loss, GRPO/RLVR power reasoning models; ICL changes behaviour not weights, "emergence" is partly the $p^k$ metric; CoT is evidence, not proof (hint admitted ≈ 25–39%); MoE: compute follows active parameters, memory follows the total. |
| **Ch 17b — Building with LLMs** | Cost = in × p_in + out × p_out, output ≈ 5× input, thinking bills as output: IT-help is USD 34 a day on a mid tier, 20.50 with caching, 10.20 with a cascade. System prompts are guidance, **not a security boundary**; reasoning models get an effort setting, not "think step by step"; the output cap covers thinking + answer; schemas guarantee shape, not truth. **RAG** for knowledge (300–500-token chunks, 10–20% overlap, hybrid + rerank, permissions inside the search), **fine-tune** for behaviour (LoRA r·(d + k), 0.78% at r = 16). Evals are a stack (assertions → golden set → judge → A/B); injection is contained, not filtered (OWASP 2026 LLM01). |
| **Ch 17c — LLM Systems** | **Prefill** is compute-bound (sets TTFT), **decode** is bandwidth-bound (sets TPOT): one stream ≈ per-GPU bandwidth ÷ weight bytes per GPU (70B FP16 on 2×H100 ≈ 48 tok/s). KV bytes = 2 × layers × KV-heads × head-dim × tokens × bytes (320 KiB/token → 40 GiB at 128K for Llama-3-70B). Continuous batching + PagedAttention are the big throughput wins; weight-only quantization helps decode, FP8 helps both; speculative decoding is lossless (α = 0.8, k = 4 → 3.36 tokens per pass). Sell **goodput**, not throughput; vLLM by default (TGI archived); budget reasoning models' thinking; self-hosting beats frontier API prices only above ~2B tokens/month. |
| **Ch 18 / 18b — AI Agents** | An agent = LLM + tools + loop + state; reliability compounds (0.95¹⁰ ≈ 60%). **MCP** = N+M (not N×M) integrations via Tools/Resources/Prompts, stateless since spec 2026-07-28. **A2A** = agent-to-agent delegation. Critical security rule: the LLM never executes tools directly — your code does. In production, injection is contained, not filtered (least privilege, approval gates, egress allowlist), and you report **pass^k** (0.9⁸ ≈ 43%), not just pass@1. |
| **Ch 19 / 19b — Frameworks, SDKs & Lab** | Five kinds — SDK, framework, runtime, harness, managed platform — add one only when evals demand it. LangChain `create_agent` + middleware, LangGraph for durable graphs and `interrupt()`, Deep Agents for open-ended work; vendor SDKs follow your cloud (OpenAI Agents SDK, Claude Agent SDK = a harness, ADK, Microsoft Agent Framework). OpenAI's Agent Builder and hosted Evals shut 30 Nov 2026; AutoGen archived 20 Nov 2026. One CI eval tool + one tracing platform. The lab builds IT-help step by step — wrapper → RAG → loop → MCP → LangGraph → evals → guards — and a PR-review agent where code decides. |
| **Ch 20 — 2026 Landscape** | No single model wins everything (3 Dec 2026: GPT-6.2 Astra, Claude Fable 5.2, Gemini 4 Carbon): three tiers per lab at near-identical prices, top = 80× small, ~1M context, open weights ~4 months behind → pick the tier, then the model on your own eval. **Test-time compute** is a dial billed as output tokens — turn it up for hard tasks only. **EU AI Act**: GPAI duties since 2 Aug 2025, general application 2 Aug 2026, high-risk moved to Dec 2027 / Aug 2028. **SWE-bench Verified** retired (Feb 2026), **Pro** contested (Jul 2026), Terminal-Bench 4.1 current — quote any score with version, harness and date. |

---

### What you must be able to code — the 18-rung ladder ([Ch 16 "Start Here"](#content/16_deep_learning))

The problems candidates report implementing from scratch (20–40 min, NumPy or PyTorch tensors). Work top-down; "reported at" is a hint, not a guarantee.

| # | Implement | Where it's explained | Difficulty |
|---|---|---|---|
| 1 | **Byte-Pair Encoding** — train merges, then encode | [Ch 17 §2.2](#content/17_llm) (BPE) | Easy |
| 2 | **Sinusoidal positional encoding** | [Ch 16 §3.4](#content/16_deep_learning) | Easy |
| 3 | **RoPE** — rotate Q and K by position | [Ch 16 §3.4](#content/16_deep_learning) | Easy |
| 4 | **RMSNorm** | [Ch 16 §1.5](#content/16_deep_learning) | Easy |
| 5 | **Numerically stable softmax** — subtract the max | [Ch 17 §4.1](#content/17_llm) | Easy |
| 6 | **Scaled dot-product attention** — the most-asked of all | [Ch 17 §3.2](#content/17_llm) (Query, Key, Value) | Medium |
| 7 | **Multi-head attention** — split, attend, concat, project | [Ch 17 §3.3](#content/17_llm) | Medium |
| 8 | **Grouped-query attention** — share K/V across groups | [Ch 17 §7.2](#content/17_llm) | Medium |
| 9 | **KV cache** — append and reuse across decode steps | [Ch 17c §1.2](#content/17c_llm_systems) | Medium |
| 10 | **Sampling** — temperature, top-k, top-p | [Ch 17 §4.4](#content/17_llm) (Choosing the next token) | Medium |
| 11 | **Sliding-window attention** | [Ch 17 §7.3](#content/17_llm) | Medium |
| 12 | **LoRA layer** — low-rank adapter on a frozen weight | [Ch 17b §9.2](#content/17b_llm_applications) | Medium |
| 13 | **KL divergence loss** | [Ch 17 §9.1](#content/17_llm) | Easy |
| 14 | **DPO loss** | [Ch 17 §9.3](#content/17_llm) (DPO loss) | Hard |
| 15 | **Mixture-of-Experts layer** — routing + top-k gating | [Ch 17 §7.6](#content/17_llm) (Mixture of Experts) | Hard |
| 16 | **Speculative decoding** — draft, verify, accept prefix | [Ch 17c §2.5](#content/17c_llm_systems) | Hard |
| 17 | **Continuous batching** — the scheduler loop | [Ch 17c §2.1](#content/17c_llm_systems) | Hard |
| 18 | **GRPO** — group-relative advantage, no critic | [Ch 17 §9.4](#content/17_llm) (GRPO) | Expert |

**Rungs 1–10 are the realistic bar** for product and applied roles; **14–18 are research/infra-lab territory**. Weekend plan: rungs **6, 7, 9, 10** (attention, multi-head, KV cache, sampling) cover most reported LLM coding rounds. Write each once from scratch, then once from memory a week later, and say your tensor shapes out loud. Also L3 in Ch 16: backprop by hand ([§1.1](#content/16_deep_learning)), the Adam update in six lines ([§1.2](#content/16_deep_learning)), IoU + NMS ([§2.2](#content/16_deep_learning)).
