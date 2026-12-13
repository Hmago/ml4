# Chapter 20 — The 2026 AI Landscape

Which models lead, what do they cost, how far have agents come, and which rules apply? This chapter is a snapshot of the field **as of 3 December 2026**: read every fact as dated, and if a vendor's page disagrees, trust the vendor. The ideas live in Ch 17–19; here you get the current facts and what they mean for your design. One running example turns each fact into a bill: the IT-help assistant from [Ch 17b](#content/17b_llm_applications), with 2,000 questions a day, about 7,000 tokens in and 300 out each.

## How to use this chapter

| Sections | What they cover | Level | Time |
|---|---|---|---|
| 1–5 | today's models: the line-up and how to pick one, the reasoning dial, open weights, coding and computer-use agents, media and on-device models | **Core** — read in order | ≈ 1 h |
| 6–9 | trends and rules: cost, context and benchmarks, regulation, Google's AI stack, what still wins | **Core** | ≈ 50 min |
| 10 | how the scoreboards changed, and how to keep up | **Deeper** | 10 min |
| 11 | numbers and takeaways | Revision | 10 min |

- **Every topic follows one pattern:** **In short** (one line) → a picture or a table → key points → an example → one **Gotcha**.
- **Each section starts with a map** of its topics, what each one adds, and how they connect.
- **No jumping ahead.** A reference like §2.1 points back to a topic you have already read. A "see §x" pointer looks ahead; you can skip it on a first read.
- **You need:** tokens and the context window ([Ch 17 §2.2](#content/17_llm), [Ch 17 §4.5](#content/17_llm)), mixture of experts ([Ch 17 §6.5](#content/17_llm)) and reasoning models ([Ch 17 §5.6](#content/17_llm)); what a call costs and how to choose a tier ([Ch 17b §1](#content/17b_llm_applications)); the agent loop ([Ch 18 §1](#content/18_ai_agents)) and computer use ([Ch 18 §8](#content/18_ai_agents)).
- **Next:** revise the LLM and agents part in the [quick revision chapter](#content/20s_deep_learning_llms_recap); Google's ML ecosystem in depth in [Ch 30](#content/30_google_ml_ecosystem).

![The chapter on one map. A new job flows left to right: pick a tier and a model (§1), set the effort (§2), choose open or closed weights (§3), then build agents (§4) or media, voice and on-device features (§5). Before shipping, check cost, context and benchmarks (§6), the rules (§7) and Google's stack (§8). Then what still wins (§9), staying current (§10, deeper) and the cheat sheet (§11).](diagrams/ls20_map.svg)

*The whole chapter on one map. Follow a new job from left to right; the tag on each box is the section that teaches it.*

---

## 1 · Frontier Models Today

Three labs sell most frontier tokens: OpenAI, Anthropic and Google. Each sells three price tiers, and the leaders swap places every few weeks.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 1.1 | Three labs, three tiers | the December 2026 line-up and its prices | Core |
| 1.2 | Who leads depends on the test | four leaderboards, four different leaders | Core |
| 1.3 | Picking a model for a job | three questions, then your own evals | Core |

**How they connect:** 1.1 is the menu. 1.2 shows why the menu has no single winner. 1.3 turns both into a choice: the tier first, then the model inside it.

### 1.1 Three labs, three tiers

**In short:** OpenAI, Anthropic and Google each sell a top, a mid and a small tier, at near-identical prices per tier. The newest flagships are **GPT-6.2 Astra** (17 November), **Claude Fable 5.2** (9 November) and **Gemini 4 Carbon** (open to all since 10 November).

![The closed frontier line-up on 3 December 2026, in USD per million tokens in and out. Top: GPT-6.2 Astra and Claude Fable 5.2 at 8 and 40; Claude Opus 5.5 and Gemini 4 Carbon at 4 and 20. Mid: GPT-6.2 Sol and Claude Sonnet 5.5 at 2 and 10; Gemini 4 Neon 3 and 15, Hydrogen 1.50 and 7.50. Small: GPT-6 Luna and Claude Haiku 5.5 at 0.10 and 0.50; Gemini 3.5 Flash-Lite 0.30 and 2.50. The IT-help assistant costs USD 136, 34 or 1.70 a day.](diagrams/ls20_s1_lineup.svg)

*The tier moves the bill 80×; the lab moves it far less.*

- **Tier:** a price class. Top is for the hardest work, mid is the everyday default, and small is for simple jobs at high volume ([Ch 17b §1.3](#content/17b_llm_applications)).
- **The spread is inside each lab:** GPT-6.2 Astra costs 80× GPT-6 Luna per token, while the three labs' mid tiers sit within 2× of each other.
- **Argon is deprecated:** from 15 December, Gemini 4 Argon's API calls route to Carbon, at Carbon's price. Google warns that Carbon "can spend more thinking tokens", so re-check effort, output caps and timeouts.
- **Staged releases:** Claude Mythos 5.2, the same model as Fable 5.2 with fewer cyber and biology safeguards, goes only to verified organisations.

**Example:** The IT-help assistant costs USD 0.017 a question on Sonnet 5.5 and USD 0.068 on Fable 5.2: USD 1,020 against 4,080 a month. Before switching "for quality", ask which cases fail today.

> **Gotcha:** Old prices linger in slides. GPT-6 Astra's USD 10 in, 50 out and Argon's launch price of USD 2 in, 10 out are gone; Argon and Carbon have cost USD 4 in, 20 out since 1 December.

### 1.2 Who leads depends on the test

**In short:** A **benchmark** is a fixed set of tasks with a score, and a leaderboard ranks models on it. Each leaderboard measures something different, so each has a different leader.

| Leaderboard (what it measures) | Leader | Next |
|---|---|---|
| Artificial Analysis Intelligence Index (a blend of benchmarks) | Claude Fable 5.2, 65 | GPT-6.2 Astra and Gemini 4 Neon, 62 |
| ARC-AGI-3, Standard harness (unfamiliar interactive games) | Claude Fable 5.2, 81.2% | GPT-6.2 Astra, 70.3% |
| Terminal-Bench 4.1, single models (coding agents) | Claude Opus 5.5 and Fable 5.2, 65.8% | Gemini 4 Carbon, 64.5% |
| Arena text (crowd votes on chat answers) | Gemini 4 Carbon | — |

- **Harness:** the code around the model during a test — its tools, prompts and loop. A different harness gives a different score.
- **Error bars:** a lead of one to three points is usually inside them, so it is a tie (see §6.3).

**Example:** A colleague says "GPT-6.2 Astra is the best model". Ask: best at what, measured how? "Best" depends on the task, the harness, the effort and the price.

> **Gotcha:** Your task is on no leaderboard. Only your own evals can rank models for the IT-help assistant's questions.

### 1.3 Picking a model for a job

**In short:** Start from the job, not the leaderboard. Ask whether the data may leave, how hard the task is and how often it runs; then take the cheapest tier that passes **your own evals**. The method is in [Ch 17b §1.3](#content/17b_llm_applications); here are the December 2026 names.

![A decision tree for a new job. Must the data stay in-house or on the device? Yes: open weights or an on-device model. If not, is it a simple task at high volume? Yes: the small tier at low effort. If not, is it hard reasoning or long agentic work? Yes: the top tier with effort raised. Otherwise: the mid tier at low effort, the default. Each box lists December 2026 models; your golden set then picks one, plus a fallback.](diagrams/ls20_s1_pick_tree.svg)

*Three questions pick the tier. Your evals pick the model inside it.*

- **Golden set:** a fixed list of real questions with known good answers ([Ch 17b §8.2](#content/17b_llm_applications)). On it, compare **cost per correct answer**, not price per token.
- **Coding and long agentic work:** Claude Opus 5.5, GPT-6.2 Sol or Astra, or Gemini 4 Carbon, inside an agent harness (see §4.1).
- **Cascade:** send every request to a small model first, and pass only its failures to a bigger one.
- **Keep a second vendor** behind your own interface. Models are deprecated, re-priced and rate-limited at short notice: Google gave 14 days' notice before Argon's calls moved to Carbon. With a tested second model, a switch takes hours, not weeks.

**Example:** The IT-help assistant's mid tier costs USD 34 a day. A cascade sends every question to Claude Haiku 5.5 (USD 0.00085) and the 20% that fail a check on to Sonnet 5.5 (USD 0.017): 0.00085 + 0.20 × 0.017 = USD 0.00425 a question, **USD 8.50 a day** — 75% less, if the evals hold. Self-hosting loses here: 2,000 questions a day leave a GPU idle most of the time.

> **Gotcha:** The top tier everywhere "to be safe" multiplies the bill 4× to 80× for little gain on easy questions.

---

## 2 · The Reasoning Dial

Every flagship now thinks before it answers. **Thinking tokens** are hidden tokens written before the answer and billed as output; an **effort** setting chooses how many. Training: [Ch 17 §5.6](#content/17_llm); effort in an app: [Ch 17b §2.3](#content/17b_llm_applications).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 2.1 | The dial by vendor | names, levels and defaults, side by side | Core |
| 2.2 | More effort or a bigger model? | what effort does to the score and the bill | Core |

**How they connect:** 2.1 is the controls. 2.2 is what turning them buys, and when a cheap model thinking hard beats a dear one thinking little.

### 2.1 The dial by vendor

**In short:** OpenAI, Anthropic, Google and SpaceXSI all sell the same dial, from "think a little" to "think a lot", under different names, levels and defaults.

![Effort levels from none to max for five model groups, with each default filled in. GPT-6.2 Astra and Sol: low to max, start at medium. Claude: low to max, default high. Gemini 4 Neon and Hydrogen: low to xhigh, default high. Gemini 4 Carbon: low to high, default medium. Grok 4.7: low to xhigh, default high. The high column is highlighted: Carbon's top, Claude's default, OpenAI's middle.](diagrams/ls20_s2_dial.svg)

*Compare columns, not names: the same level means a different amount of thinking at each vendor.*

- **Where you set it:** `reasoning.effort` (OpenAI Responses API), `output_config.effort` (Anthropic Messages API), `thinking_level` (Gemini API), reasoning effort (Grok 4.7).
- **Same word, different scale:** `high` is Gemini 4 Carbon's top setting, Claude's default and OpenAI's middle. Compare vendors at matched cost, not by level name.
- **Thinking can't always be switched off:** GPT-6.2 rejects `none`, Gemini 4 has no `minimal`, and thinking is always on for Claude Fable 5.2 and Opus 5.5. For near-zero thinking, use GPT-6 Luna, GPT-6.1 Terra or Gemini 3.5 Flash-Lite.
- **Effort is a signal, not a budget:** at any level the model spends less on easy prompts and more on hard ones. The output cap still limits thinking plus answer.

**Example:** A latency-critical classifier sets `reasoning.effort` to `none` on GPT-6.2 Sol, and the API rejects the call. Use `low` on Sol, or move the classifier to GPT-6 Luna or GPT-6.1 Terra, which accept `none` and are cheaper anyway.

> **Gotcha:** Defaults can spend more than you expect. Claude and Gemini 4 Neon and Hydrogen default to `high`, so a Hydrogen bill above budget usually means thinking at `high`, billed at USD 7.50 per million output tokens.

### 2.2 More effort or a bigger model?

**In short:** Effort moves the score as much as the choice of model does. A cheaper model at high effort can beat a dearer one at low effort, but thinking bills as output, so compare **cost per solved task**.

![ARC-AGI-3 scores in the Standard harness at five effort levels, checked 3 December 2026. GPT-6.2 Sol, at USD 2 in and 10 out: 8.2, 22.1, 31.1, 40.1 and 54.9% from low to max. GPT-6.2 Astra, at USD 8 and 40: 38.7, 44.0, 58.0, 56.5 and 70.3%. Sol at max beats Astra at low and medium, and Astra scores lower at xhigh than at high.](diagrams/ls20_s2_effort_sweep.svg)

*Thinking harder lifts the cheaper Sol past the dearer Astra at its low settings.*

**How it works:** A call costs input tokens × input price + (thinking + answer tokens) × output price. Thinking can run to thousands of tokens, so at high effort the output price dominates.

- **Cheap and hard can win:** GPT-6.2 Sol at `max` (54.9%) beats GPT-6.2 Astra at `low` and `medium`, at a quarter of the price per token — though it may think far longer. And more is not always better: Astra scored lower at `xhigh` (56.5%) than at `high` (58.0%).
- **Where effort pays:** hard, checkable, multi-step work such as maths, code and planning — not lookups, bulk classification or real-time voice.
- **Rule of thumb:** sweep every level on your own evals with a large output cap, and keep the lowest that meets your bar (Google's own advice).

**Example:** A hard IT-help question, "VPN error 809 after the update", takes 7,000 tokens in, 8,000 thinking tokens and a 300-token answer.

| Model (USD per million, in / out) | Input | Output | Total |
|---|---|---|---|
| GPT-6 Luna (0.10 / 0.50) | 0.0007 | 0.00415 | USD 0.0049 |
| GPT-6.2 Sol (2 / 10) | 0.014 | 0.083 | USD 0.097 |
| Gemini 4 Carbon (4 / 20) | 0.028 | 0.166 | USD 0.194 |
| GPT-6.2 Astra (8 / 40) | 0.056 | 0.332 | USD 0.388 |

Output, almost all of it thinking, is 86% of Sol's bill.

> **Gotcha:** A score without its effort level is half a fact. Good leaderboards now list the effort on every row.

---

## 3 · Open-Weight Models

**Open-weight** models can be downloaded and run on your own hardware. The best of them trail the closed frontier by months, not years, and most of the strongest come from Chinese labs.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 3.1 | The open-weight line-up | who makes them, how big they are, which licence | Core |
| 3.2 | Open or closed? | the memory they need, and when each side wins | Core |

**How they connect:** 3.1 is what you can download. 3.2 is whether you should, and what it takes to run.

### 3.1 The open-weight line-up

**In short:** The leaders are huge mixture-of-experts (MoE) models from Moonshot, Alibaba, DeepSeek, Meta and Mistral, plus smaller permissive ones such as gpt-oss, Gemma 4 and Qwen3.8-27B. The best trail the best closed models by about four months.

![How far the best open model trails the best closed one, December 2026: about 4 months on average (Epoch AI, January to May 2026); 6 points on Terminal-Bench 4.1, 59.7% for Kimi K3.1 Pro against 65.8%; and 18 points on the Artificial Analysis index, 47 against 65.](diagrams/ls20_s3_gap.svg)

*Months, not years — but how far behind depends on the test.*

| Model (lab) | Released | Total / active parameters | Licence |
|---|---|---|---|
| Kimi K3.1 Pro (Moonshot AI) | Oct 2026 | 2.8T / 104B, shipped in 4-bit | custom |
| Qwen3.8-2.4T-A95B (Alibaba) | Aug 2026 | 2.4T / 95B | custom (Qwen3.8-Max licence) |
| Qwen3.8-27B (Alibaba) | Aug 2026 | 27B dense | Apache 2.0 |
| DeepSeek V4-Pro / V4-Flash | Apr 2026 | 1.6T / 49B; 284B / 13B | MIT |
| Muse Spark Open (Meta) | 15 Oct 2026 | 816B / 42B; reads text, images, audio and video | custom |
| Mistral Large 4 (Mistral AI) | Oct 2026 | 1T / 49B | modified MIT |
| gpt-oss-120b / 20b (OpenAI) | Aug 2025 | 117B / 5.1B; 21B / 3.6B | Apache 2.0 |
| Gemma 4 (Google) | Apr 2026 | five sizes, E2B to 31B dense | Apache 2.0 |

*From the Hugging Face model cards, checked 3 December 2026. Context: about 1M tokens for most; Qwen3.8 262K natively, gpt-oss 131K, Gemma 4 128K–256K.*

- **MoE:** a model with many expert sub-networks that uses only a few for each token ([Ch 17 §6.5](#content/17_llm)). "2.8T / 104B" means 2.8 trillion parameters stored, 104 billion used per token.
- **The gap is months:** Epoch AI found the best open models about **4 months** behind the best closed ones on average (January–May 2026), and warned that open models do worse on private tests.
- **Open weights is not open source:** you get the weights, but the training data and code are almost never published.
- **Licences differ even inside a family:** Qwen3.8-27B is Apache 2.0, but the 2.4T flagship has its own licence. Selling Mistral Large 4 as a hosted service needs a commercial licence.

> **Gotcha:** A model card's scores are the lab's own runs. Moonshot's card reports 65.7% on Terminal-Bench 4.0 for Kimi K3.1 Pro; the official 4.1 board lists 59.7%. Quote the independent leaderboard.

### 3.2 Open or closed?

**In short:** Pick open weights when data must stay in your network, volume is huge and steady, or you need deep fine-tuning. Pick a closed API for the newest capability and zero operations. Check the licence, then the memory, then your evals.

![Weights on 80 GB GPUs, before the KV cache. Qwen3.8-27B, dense, at 16-bit: about 56 GB, one GPU with 24 GB left for the cache. Kimi K3.1 Pro, a mixture of experts, at 4-bit: about 1.4 TB, at least 18 GPUs, although only 104B of its 2.8T parameters work on each token.](diagrams/ls20_s3_memory.svg)

*Kimi uses only 104B parameters per token, yet needs 18 GPUs just to hold its weights.*

**How it works:** The weights need about total parameters × bytes per weight. On top comes the **KV cache**, the memory each request keeps while the model writes ([Ch 17 §4.4](#content/17_llm)). An MoE must load every expert, so it saves compute, not memory. Sizing GPUs: [Ch 17c §6.2](#content/17c_llm_systems); quantisation: [Ch 17c §4.1](#content/17c_llm_systems).

- **Busy GPUs or a token bill:** open weights swap a per-token bill for GPUs that bill by the hour, busy or idle. They pay off only at high, steady volume; low or spiky traffic favours an API.
- **A middle route:** clouds host models with regional processing and no training on your data ([Ch 17b §1.3](#content/17b_llm_applications)). If the rule is "data stays in the EU", that may be enough.
- **Weights can't be recalled:** labs add safety training before release, but your own guardrails still apply ([Ch 17b §9.3](#content/17b_llm_applications)).

**Example:** A new rule says help-desk data must not leave your network. Qwen3.8-27B at 16-bit needs 27.8B × 2 bytes ≈ 56 GB: one 80 GB GPU with about 24 GB left for the KV cache, under Apache 2.0. Kimi K3.1 Pro at its native 4-bit needs 2.8T × 0.5 bytes ≈ 1.4 TB: at least 18 GPUs before any cache.

> **Gotcha:** Reading an MoE's active parameters as its memory need. Kimi's 104B active parameters set the compute per token; all 2.8T must still be loaded.

---

## 4 · Agents Today

Coding agents are the biggest commercial use of agents in 2026. How agents work is in [Ch 18](#content/18_ai_agents); here are today's scores and products, and how to read them.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 4.1 | Coding agents and their scores | the Terminal-Bench board; a score belongs to model + harness | Core |
| 4.2 | The coding tools | the main products, interactive or delegated | Core |
| 4.3 | Computer use | short tasks solved, long workflows not | Core |

**How they connect:** 4.1 is how good coding agents are, and how to read the number. 4.2 is what you can buy. 4.3 is the harder case: agents that drive a screen.

### 4.1 Coding agents and their scores

**In short:** A coding agent is a model inside a harness ([Ch 18 §1.4](#content/18_ai_agents)) that edits a repo, runs the tests and tries again, so a score belongs to the pair. On Terminal-Bench 4.1 the best single models tie, and a router tops the board.

![Terminal-Bench 4.1 on 3 December 2026, with 95% intervals and run costs. Copilot Fusion, a router, scores 71.2%. Then Claude Opus 5.5 and Fable 5.2 at 65.8% (runs costing USD 4.7k and 16.5k), Gemini 4 Carbon 64.5%, Claude Sonnet 5.5 63.9%, GPT-6.2 Astra 62.1%, GPT-6.2 Sol 61.5%, open-weight Kimi K3.1 Pro 59.7% and Grok 4.7 38.8%. Ranks two to seven are a statistical tie.](diagrams/ls20_s4_terminal_bench.svg)

*A router tops the board; the best single models tie; the same score can cost 3.5× more.*

- **Terminal-Bench 4.1** (9 November 2026): real command-line tasks, with checkers hardened against reward hacking. It is the score vendors quote now.
- **Score = model + harness + effort + task set:** on ARC-AGI-3, GPT-6.2 Astra at high effort scores 58.0% in the Standard harness and 99.8% in one that keeps its reasoning between steps.
- **A router tops the board:** GitHub's **Copilot Fusion** picks a model for each step, and can have one draft while others critique. Its 71.2% is 5.4 points above the best single model; the 95% intervals just touch.
- **SWE-bench is no longer the yardstick:** OpenAI stopped reporting SWE-bench Verified in February 2026 (flawed tests, memorised fixes), and its suggested successor was found about 30% broken in July (see §10.1).

**Example:** Six single models sit inside each other's intervals, so the board can't choose your coding agent. Run a two-week bake-off on 50 of your own closed tickets with three tied entries that span the price range: GPT-6.2 Sol (USD 0.3k for its leaderboard run), Gemini 4 Carbon (USD 1.4k) and Claude Opus 5.5 (USD 4.7k). Measure merged pull requests, rework and cost per merged change. Price per token misleads: Sonnet 5.5's run used 19.4B tokens to Opus 5.5's 8.0B, and cost more.

> **Gotcha:** Quote model, harness, effort, benchmark version and date — or don't quote.

### 4.2 The coding tools

**In short:** **Interactive** tools work in your editor or terminal while you watch. **Delegated** tools take a ticket in the cloud and open a pull request for you to review. Both keep a person reviewing the change.

| Tool (maker) | What it is, December 2026 |
|---|---|
| Claude Code (Anthropic) | terminal agent, also in IDEs, web and GitHub; the harness behind the top single-model rows |
| Codex (OpenAI) | CLI, IDE extension and cloud tasks, GPT-6.2-native |
| GitHub Copilot | IDE, CLI and a cloud agent that opens pull requests; several vendors' models, plus the Fusion router |
| Grok Build (SpaceXSI) | the former Cursor, renamed on 30 November 2026 after SpaceX bought it |
| Antigravity 2.0 and Antigravity CLI (Google) | agent-first IDE and terminal agent; the Jules cloud agent closes on 31 December 2026 |
| Devin and Devin Desktop (Cognition) | cloud agent for delegated tickets, and an IDE (formerly Windsurf) |

- **Factories:** companies now run these agents as production lines, from issue to merged pull request ([Ch 18c §4.2](#content/18c_agentic_factories)).
- **Measure impact with a control group:** track cycle time, changes merged without rework, defects and rollbacks, cost per merged change and adoption — not lines of code. A PR-review agent, built step by step: [Ch 19b §10](#content/19b_hands_on_lab).

> **Gotcha:** Pull-request text and linked issues are untrusted input. They can carry injected instructions ([Ch 18b §1.2](#content/18b_agents_in_production)).

### 4.3 Computer use

**In short:** A **computer-use agent** sees the screen and clicks and types like a person ([Ch 18 §8](#content/18_ai_agents)). On short desktop tasks it now beats people: 90.2% against about 72%. On long, realistic workflows it still fails more often than not: the best official run completes 44.3%.

![Computer-use scores, checked 3 December 2026. Short tasks on OSWorld: the best model at launch in April 2024 scored 12%, people about 72%, and the top verified entry in 2026 90%. Long workflows on OSWorld 2.0: the June 2026 paper's best agent completed 20.6% (54.8% partial score); the best official run on 1 December 2026 completed 44.3% (77.7% partial).](diagrams/ls20_s4_osworld.svg)

*Short tasks are solved; long workflows are not. Always ask which OSWorld and which metric.*

- **Three OSWorlds:** OSWorld (April 2024, 369 tasks), OSWorld-Verified (July 2025, the same tasks repaired) and **OSWorld 2.0** (June 2026, 108 long workflows of about 318 tool calls each).
- **Short tasks are saturated:** the top verified entry, an agent framework, scores 90.2%; the best plain model, Claude Fable 5, 86.0%.
- **Long workflows are not:** the best official run (Claude Opus 5 at max effort, 500 steps, updated 1 December 2026) completes 44.3% of tasks, with a 77.7% **partial score** (credit for finished sub-steps). Agents lose track of constraints, guess instead of asking, and skip checking their work ([Ch 18 §1.3](#content/18_ai_agents)).
- **Rule of thumb:** an API first, the accessibility tree next, pixels last ([Ch 18 §8.1](#content/18_ai_agents)).

**Example:** The IT-help team wants to automate laptop refunds: a 40-minute workflow across three legacy portals. At 44% completion, more than half would need a person, so keep it manual. Automate the short warranty lookup in one portal instead, with a confirmation before anything is submitted; a 25-step portal task costs about USD 0.35 ([Ch 18 §8.2](#content/18_ai_agents)).

> **Gotcha:** A partial score is not a completion rate. A start-up quoting "77% on OSWorld 2.0" matches the best run's partial score; its completion rate is 44%. Ask which OSWorld, which metric, which task release, how many steps, and whether the run is official.

---

## 5 · Multimodal and On-Device AI

Models now make pictures, video and speech, and small ones run on phones and laptops with no network. Both markets change every few months, so date every name and build behind your own interface.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 5.1 | Image and video generation | what generators make, and how to plan for churn | Core |
| 5.2 | Voice agents | from a three-model chain to one live model | Core |
| 5.3 | Models on the device | what fits a phone, and when the edge beats the cloud | Core |

**How they connect:** 5.1 and 5.2 are models that make media; in voice, speed decides everything. 5.3 moves the model off the cloud and onto the device.

### 5.1 Image and video generation

**In short:** **Generation models** turn a description into an image, or a short video clip with sound. They are separate products from the chat models that *read* images and video ([Ch 17 §6.6](#content/17_llm)), and they get renamed, repriced or shut down within a year.

![A 2026 timeline of churn. Shut down: the Sora app (26 April), Project Mariner (4 May), the Sora API (24 September, after six months' notice), Veo 3.1's Gemini API preview (22 October) and Jules (31 December). Renamed or moved: Windsurf to Devin Desktop, Cursor to Grok Build, Gemini Omni 1.1 to 1.2 (four weeks' notice) and Gemini 4 Argon to Carbon (14 days' notice).](diagrams/ls20_s5_churn.svg)

*One year of churn. Notice periods ran from two weeks to six months.*

| Modality | Products, checked 4 December 2026 |
|---|---|
| Image | GPT-Image-2.6 (OpenAI); Nano Banana 2.1 (Google); FLUX.2 (Black Forest Labs; its 4B models are Apache 2.0) |
| Video | Gemini Omni 1.2 Flash (up to 15 s with audio, editing by conversation) and Veo 3.1 (4–8 s clips at up to 4K), both Google |

- **Read vs make:** Gemini 4 *understands* a video; Veo *makes* one. They are different products, with different prices and failure modes.
- **Provenance:** OpenAI adds SynthID watermarks to supported GPT-Live audio (since 31 July 2026); China requires AI-content labels, and the EU machine-readable marking (see §7.1).

**Example:** Your product makes training videos with one vendor's model, and the vendor announces a shutdown in six months. Four things should already be in place: your own interface over two vendors; stored prompts, seeds and reference images, so you can regenerate; an eval set of 50–100 prompts with pass criteria, to re-qualify a replacement in days; and alerts on deprecation pages.

> **Gotcha:** Quoting a generation product without a date. Sora, Veo 3.1's Gemini API preview and Gemini Omni 1.1 all changed in 2026 alone.

### 5.2 Voice agents

**In short:** Live voice moved from a chain of three models to one model that listens and speaks at once. That cut the delay from seconds to a few hundred milliseconds, which is what makes a phone agent usable.

![Top: the old chain of speech-to-text, an LLM and text-to-speech took 2.8 to 5.4 seconds and lost the caller's tone. Bottom: one full-duplex voice model listens while it speaks and replies in about 320 ms (GPT-4o, 2024), handing hard questions to a reasoning model in the background.](diagrams/ls20_s5_voice.svg)

*The chain loses the caller's tone at the text step; one end-to-end model keeps it.*

**How it works:** The old chain ran speech-to-text, then an LLM, then text-to-speech. In ChatGPT's first voice mode it took 2.8–5.4 s on average, and tone was lost at the text step. One end-to-end model hears tone, can be interrupted, and answers in a few hundred milliseconds. GPT-4o averaged 320 ms in 2024.

- **Full duplex:** the model listens while it speaks, so users can interrupt and it can say "mhm".
- **Fast front, slow back:** a quick voice model keeps talking while a reasoning model works on hard questions in the background. GPT-Live-1 works this way.
- **Products:** GPT-Live-1 (OpenAI API since 10 September 2026, USD 0.05 a minute for the voice layer); Gemini 4 Live (70 languages, barge-in, tool use).

**Example:** The IT-help assistant adds a phone line. Chat costs USD 34 a day. Voice bills per minute: 200 calls × 4 minutes × USD 0.05 = USD 40 a day for the voice layer alone. So cap call length, not just tokens.

> **Gotcha:** Pricing only the voice layer. The reasoning model behind it bills tokens too.

### 5.3 Models on the device

**In short:** Phones and laptops now run language models of about 2–4 billion active parameters on their AI chip, with no network. Run on the device for privacy, real-time response, offline use and zero cost per call; send the hard cases to the cloud.

![A request goes first to an on-device model of about 2 to 4 billion parameters at 4 bits, on the NPU. If it is confident, it answers on the device: private, offline and free per call. If not, a cloud model answers, for cents and a network trip. Apple and Android both work this way.](diagrams/ls20_s5_local_first.svg)

*Most requests never leave the device; only the hard tail pays for a cloud model.*

**How it works:** Weight memory = parameters × bits ÷ 8, so a 3B model at 4 bits needs about 1.5 GB. The **NPU** (neural processing unit, the device's AI chip) runs it at low power. Quantisation: [Ch 17c §4.1](#content/17c_llm_systems).

| Platform | On-device model, December 2026 |
|---|---|
| Android | Gemini Nano, through the AICore service and the ML Kit GenAI APIs; Nano 4 is built on Gemma 4 |
| Apple | Apple Foundation Models (AFM) 3 Core and Core Advanced (June 2026); bigger requests go to Private Cloud Compute |
| Windows | Phi Silica on Copilot+ PC NPUs |
| Open weights | Gemma 4 E2B and E4B, Llama 3.2 1B and 3B |

- **Small language models (SLMs, about 1–8B):** on a narrow job (classify, extract, route) a fine-tuned 3B model often matches a frontier model.
- **Sparse on the device:** AFM 3 Core Advanced keeps its 20B parameters in flash and loads only the 1–4B a request needs.
- **Edge wins** for private data, real-time features, offline use and billions of calls; the **cloud** for frontier reasoning, long context, live data and media generation.

**Example:** A phone has about 4 GB free. A 7B dense model at 4 bits needs 7 × 4 ÷ 8 = 3.5 GB for its weights alone, leaving almost nothing for the KV cache or other apps: it barely fits. AFM 3 Core (3B, about 1.5 GB) and Gemma 4 E2B (under 1.5 GB) fit easily.

> **Gotcha:** The 4-bit loss depends on the task: long reasoning and maths degrade first. Measure it on your own eval before you ship.

---

## 6 · Cost, Context and Benchmarks

Three numbers move every month: the price of a capability, the size of the context window and the top benchmark scores. Learn which way each moves, and quote any figure with its date.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 6.1 | Prices fall, bills rise | why cheaper tokens don't mean a smaller bill | Core |
| 6.2 | Context windows | about 1M tokens, price thresholds, and why RAG still wins | Core |
| 6.3 | Benchmarks that still mean something | saturated, broken and current tests | Core |

**How they connect:** 6.1 is the price of a token. 6.2 is how many tokens one call can hold, and what that costs. 6.3 is how to tell whether a dearer model is really better.

### 6.1 Prices fall, bills rise

**In short:** The price of a *fixed* level of capability falls about 13× a year. The price of the *best* model barely moves, and each feature now uses far more tokens. So bills often rise while prices fall.

![The IT-help assistant's cost per day on a mid tier at USD 2 in and 10 out. Chat today: USD 34. The same assistant as an agent making 8 calls of 12,000 tokens in and 300 out: USD 432, 12.7 times more. A year later, at 47% cheaper each quarter: chat USD 2.68, agent USD 34.](diagrams/ls20_s6_cost_paradox.svg)

*A year of price decline turns USD 34 into USD 2.68; one agent redesign turns it into USD 432. Do both and you are back at USD 34.*

**How it works:** Epoch AI (22 September 2026) tracked the price of reaching a fixed benchmark score. It falls about 47% a quarter, so each quarter costs 0.53 of the last. Four quarters compound: $(1 / 0.53)^4 \approx 12.7$, about 13× a year.

- **The top price stays high:** frontier tiers still list at USD 4–8 per million input tokens and USD 20–40 output.
- **Tokens per task grow faster:** thinking tokens (§2.2), long contexts (see §6.2) and agents that make many calls per task ([Ch 18 §7.1](#content/18_ai_agents)).
- **Rule of thumb:** design for cheaper tokens, budget for many more of them, and pull the levers you control today: a cheaper tier, cached input (5–10% of the input price) and batch (half price).

**Example:** The figure's agent makes 8 calls per question, each with 12,000 tokens in and 300 out: 2,000 × 8 × (12,000 × 2 + 300 × 10) ÷ 1,000,000 = USD 432 a day on the mid tier. That is 12.7× the chat, exactly one year of decline.

> **Gotcha:** "Prices fall 10× a year, so our bill will too." The studies track the cheapest model that reaches a score, not your workload.

### 6.2 Context windows

**In short:** Frontier APIs hold about a million tokens, and many charge more past a threshold. A big window lets you send a whole contract or code base at once. It doesn't make the model read every page well, and it doesn't replace retrieval for repeated questions ([Ch 17b §3.1](#content/17b_llm_applications)).

![Input cost of one 400,000-token prompt. GPT-6.2 Sol and Grok 4.7: USD 1.60, because their rates double past 272K and 200K tokens. Claude Sonnet 5.5: USD 0.80, flat. Gemini 4 Hydrogen: USD 0.60, flat. Claude Haiku 5.5: USD 0.20, its rate rising to 0.50 above 100K. The dearest costs 8 times the cheapest.](diagrams/ls20_s6_context_cost.svg)

*The same 400,000 tokens cost 8× more on one model than another, mostly because of thresholds.*

- **About 1M is standard:** GPT-6.2 (1.05M), every current Claude model, Gemini 4 and DeepSeek V4 (1M each). Grok 4.7 has 256K standard and 500K long.
- **Thresholds reprice the whole request:** above 272K tokens OpenAI doubles the input rate; the Grok API doubles from 200K; Claude Haiku 5.5 rises above 100K. Claude Sonnet, Opus and Fable and Gemini 4 stay flat.
- **Window is not max input:** GPT-6.2 Astra's 1.05M includes room for 128K of output, so input stops at 922K.
- **Advertised is not effective:** Llama 4 Scout advertises 10M but was trained at 256K. Facts in the middle of a long prompt degrade well before the limit ([Ch 17 §6.4](#content/17_llm)).

**Example:** All 1,200 help-desk articles now fit in one window, but sending them with every question costs over 150× more than retrieval. Facts in the middle are recalled worst, and RAG is fresher and cites its sources. Use long context for one-off whole-document jobs, and RAG for repeated questions.

> **Gotcha:** Testing at 10K tokens and shipping at 500K. Test at the length you will really use.

### 6.3 Benchmarks that still mean something

**In short:** Many famous benchmarks are **saturated** (every top model scores 90%+), **contaminated** (the answers leaked into training data) or **broken** (some tests are wrong). A handful still separate the frontier. How to read a score and its error bar: [Ch 17b §11.4](#content/17b_llm_applications).

![Benchmarks in three columns, December 2026. Saturated: MMLU, HumanEval and GSM8K, GPQA Diamond at 96.8%, ARC-AGI-2 at 95.8%, FrontierMath Tiers 1 to 3 at 95%. Retired or contested: SWE-bench Verified and SWE-bench Pro. Current: Terminal-Bench 4.1, OSWorld 2.0, ARC-AGI-3, Humanity's Last Exam, Arena text and the Artificial Analysis index.](diagrams/ls20_s6_benchmarks.svg)

*Only the right-hand column still tells frontier models apart.*

| Benchmark | Status | Top published score (date) |
|---|---|---|
| GPQA Diamond (198 PhD-level science questions) | saturated | 96.8%, shared by GPT-6.2 Astra and the fast Gemini 4 Hydrogen (November 2026) |
| ARC-AGI-2 (abstract visual puzzles) | saturated | 95.8%, GPT-6.2 Astra (17 November 2026) |
| FrontierMath, Tiers 1–3 (295 unpublished research maths problems) | nearly saturated | 95%, Claude Fable 5.2 (9 November 2026) |
| Terminal-Bench 4.1 (66 hard command-line tasks) | current | 71.2%, Copilot Fusion; best single models 65.8% (17 November 2026) |
| ARC-AGI-3 (interactive game worlds) | current | 81.2%, Claude Fable 5.2, Standard harness (9 November 2026) |
| Arena text (crowd votes between two answers) | current; measures preference | 1527, Gemini 4 Carbon (22 November 2026) |

- **Saturated means no signal:** when a fast mid tier ties the flagship on GPQA Diamond, the test no longer separates them.
- **The harness changes the score:** on ARC-AGI-3, GPT-6.2 Astra at max effort scores 70.3% in the Standard harness and 100% with its provider's adapter.
- **Benchmarks get fixed:** Epoch corrected errors in 42% of FrontierMath problems in June 2026, so scores from different versions don't compare. Arena measures preference, which rewards style and length.

**Example:** Is Copilot Fusion really ahead? 71.2% against 65.8% is 5.4 points, about 3.6 of the 66 tasks, and the 95% intervals (about ±3 points) only just overlap: a real but small lead. Two models at 65.8% ± 3.1 and 63.9% ± 3.0 overlap well: a tie. On a different set of 66 tasks, sampling noise alone is about ±11 points, so test on your own tasks.

> **Gotcha:** Citing MMLU, HumanEval, GPQA or SWE-bench Verified as a quality signal in 2026. Name a current benchmark with its version, harness, source and date, then your own eval.

---

## 7 · Regulation and Responsible AI

Parts of AI safety are now law, with dates and fines. The EU sets the strictest rules; elsewhere, executive orders, state laws, testing institutes and company principles fill the gap.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 7.1 | The EU AI Act | risk tiers, the dates after the AI Omnibus, the fines | Core |
| 7.2 | Rules outside the EU | the US, its states, the UK and China, and whom each binds | Core |
| 7.3 | Principles and responsible AI | company principles, alignment, and your own app's duties | Core |

**How they connect:** 7.1 is the one detailed law. 7.2 is the patchwork elsewhere. 7.3 is what shapes a model before any law applies, and what is still your job.

### 7.1 The EU AI Act

**In short:** The **EU AI Act** sorts AI by risk. A few uses are banned; **high-risk** uses need risk management and human oversight; chatbots and deepfakes must say what they are; and makers of **general-purpose AI (GPAI)** models must document them. It switches on in stages, and the 2026 **AI Omnibus** pushed the high-risk dates back.

![EU AI Act dates after the AI Omnibus. Already applying: bans from 2 February 2025, general-purpose AI duties from 2 August 2025, transparency and fines from 2 August 2026, and new deepfake and abuse-material bans from 2 December 2026. Still to come: older general-purpose models on 2 August 2027, high-risk uses in Annex III on 2 December 2027, high-risk AI in products on 2 August 2028. Fines reach EUR 35M or 7% of turnover.](diagrams/ls20_s7_eu_timeline.svg)

*The dates as amended by the AI Omnibus. Everything left of the "today" line already applies.*

- **Banned since 2 February 2025:** social scoring, untargeted scraping of face images, emotion recognition at work or school, and most real-time remote biometric identification in public by police. Since 2 December 2026, also AI that makes non-consensual sexual deepfakes or child sexual abuse material.
- **GPAI providers, since 2 August 2025:** technical documentation, a public summary of training content and a copyright policy. Models presumed to carry **systemic risk** (trained with more than 10²⁵ FLOPs) also need evaluations, incident reporting and cybersecurity.
- **Transparency, since 2 August 2026:** tell people they are talking to an AI, label deepfakes, and mark generated content in a machine-readable way.
- **High-risk:** hiring, credit, education and law enforcement (Annex III) from 2 December 2027; AI inside regulated products such as medical devices (Annex I) from 2 August 2028.
- **Fines and reach:** up to EUR 35M or 7% of worldwide turnover for a banned practice, whichever is higher; up to EUR 15M or 3% for GPAI breaches. Providers abroad are covered if their output is used in the EU.

**Example:** One company, four AI features:

| Feature | Tier | Main duty | Applies from |
|---|---|---|---|
| IT-help assistant answers staff questions | transparency | tell users it is an AI | 2 August 2026 |
| A generated safety-training video | transparency | label it as AI-made, machine-readable | 2 August 2026 |
| The same model ranks job applicants' CVs | high-risk (Annex III) | risk management, logging, human oversight, registration | 2 December 2027 |
| Emotion detection on staff webcams | banned | don't build it | 2 February 2025 |

Most LLM features land in "transparency", until they start deciding things about people.

> **Gotcha:** "High-risk rules apply from August 2026" is the pre-Omnibus date. The fine is a share of *worldwide* turnover: 7% of EUR 100B is EUR 7B.

### 7.2 Rules outside the EU

**In short:** Outside the EU there is no single AI law. The US runs on an executive order and state laws, the UK on voluntary testing before release, and China on filing and labelling. For each rule, ask: does it bind the model maker, or you?

![Rules that bind the model maker: EU general-purpose AI duties, California SB 53 for developers above 10²⁶ operations, and voluntary UK pre-release tests. Rules that bind you, the app builder: EU transparency, EU high-risk uses from 2 December 2027, and Colorado SB 26-189 from 1 January 2027. Below: the US has no federal AI statute; China requires filing and labels.](diagrams/ls20_s7_who_binds.svg)

*Most rules bind one side. Know which side you are on.*

| Where | Status, December 2026 |
|---|---|
| US, federal | No general AI statute. Executive Order 14365 (11 December 2025) seeks to pre-empt state AI laws but binds only federal agencies; no state law had been struck down under it as of November 2026 |
| California | SB 53, since 1 January 2026: developers training above 10²⁶ operations publish transparency reports and report critical safety incidents within 15 days; the largest (over USD 500M revenue) also publish a safety framework |
| Colorado | SB 26-189, from 1 January 2027: notice before automated consequential decisions, an explanation of adverse outcomes within 30 days, and a path to human review |
| UK | the AI Security Institute tests frontier models before release, with the labs' cooperation |
| China | generative AI services file with the Cyberspace Administration of China; AI content carries visible and metadata labels since 1 September 2025 |

**Example:** A company pre-screens job applicants with a frontier model in Berlin and in Denver. The EU AI Act makes this high-risk from 2 December 2027. Colorado's SB 26-189 binds the company as a deployer from 1 January 2027. California's SB 53 binds the model's developer, not the company, which just asks the vendor for its transparency report.

> **Gotcha:** Saying the US has "an AI Act", or that Executive Order 14365 has already overridden state laws.

### 7.3 Principles and responsible AI

**In short:** Company principles and alignment training shape a model before any law does. Your app still needs its own checks.

- **Google's AI Principles:** the 2018 list had seven aims, plus pledges not to build AI for weapons or for surveillance that breaks accepted norms. The February 2025 rewrite removed the pledges: pursue AI where the likely benefits substantially exceed the foreseeable risks, consistent with international law and human rights.
- **Alignment comes first:** RLHF, Constitutional AI, DPO, RLAIF and RLVR train a model's behaviour before you deploy it, and red-teaming attacks it before release ([Ch 17 §5.5](#content/17_llm), [§5.6](#content/17_llm), [§8.1](#content/17_llm)). Most labs also publish frontier-safety frameworks.
- **Responsible AI in your app:** privacy, bias tests, transparency (citations, "this is an AI") and a person approving consequential actions ([Ch 17b §9.4](#content/17b_llm_applications)).
- **Rule of thumb:** design to the strictest market you sell into, and keep the paper trail: the model or system card, the eval report and the logs.

> **Gotcha:** Quoting Google's 2018 principles as current. Say "revised in February 2025", and treat the vendor's alignment training as no substitute for your own guardrails ([Ch 17b §9.3](#content/17b_llm_applications)).

---

## 8 · Google's AI Stack

Google builds all three layers of an AI system: the models, the platform for agents, and the chips underneath. Interviewers at Google expect you to name each layer. Deep dive: [Ch 30](#content/30_google_ml_ecosystem).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 8.1 | Models and platform | the Gemini 4 family and Gemini Enterprise Agent Platform | Core |
| 8.2 | TPUs | Ironwood, and how to read its numbers | Core |

**How they connect:** 8.1 is what you build with; 8.2 is what it runs on. Name the layer a question is about first.

### 8.1 Models and platform

**In short:** The models are Gemini 4, Gemini Nano, Gemma 4 and media models. The platform is **Gemini Enterprise Agent Platform**, Vertex AI's successor since 22 April 2026, where you build, run and govern agents. "Vertex AI" alone is now an out-of-date answer.

![Google's stack in three layers, December 2026. Models: Gemini 4 Carbon, Neon and Hydrogen, Gemini 3.5 Flash-Lite, Gemini Nano on device, open Gemma 4, and media models. Platform: Gemini Enterprise Agent Platform, Vertex AI's successor since 22 April 2026, to build (ADK, Agent Studio, Model Garden), run (Agent Runtime, Memory Bank), govern (Identity, Registry, Gateway with Model Armor) and measure agents. Chips: TPU7x Ironwood.](diagrams/ls20_s8_google_stack.svg)

*Models, platform, chips: Google owns all three, and most interview questions sit in one of them.*

- **Models:** Gemini 4 Carbon (deep, long work), Neon (interactive coding) and Hydrogen (the fast everyday default) share one request format, window and tool set, so a task can move between them. Gemini Nano is closed and runs on Android; Gemma 4 is open weights.
- **Build:** the open-source **Agent Development Kit (ADK)** ([Ch 19 §3.3](#content/19_ai_frameworks)) or low-code Agent Studio, with 200+ models in Model Garden, Claude included.
- **Run and govern:** **Agent Runtime** (formerly Agent Engine) hosts agents with sessions and Memory Bank. **Agent Identity** gives each agent its own permissions, and **Agent Gateway** with **Model Armor** enforces policy.
- **Rule of thumb:** ADK to build, Agent Runtime to run, Agent Identity and Gateway to govern, the Gemini Enterprise app to reach employees.

**Example:** The IT-help assistant on Google's stack:

| Need | Google piece |
|---|---|
| Answer most questions | Gemini 4 Hydrogen: 14M × 1.50 + 0.6M × 7.50 = USD 25.50 a day at list price; Carbon for hard cases |
| Tools: ticket status, password reset | an ADK agent on Agent Runtime, with sessions and Memory Bank |
| Reset only the caller's own password | Agent Identity and Agent Gateway, deny by default; Model Armor screens inputs and outputs |
| Run the 150-case golden set | Agent Evaluation and Simulation, before every release |

Hydrogen costs USD 1.50 in and 7.50 out, against Carbon's 4 and 20, and it answers faster, so it is the usual production default.

> **Gotcha:** Mixing up Gemini Nano (closed, on the device) with Gemma (open weights you run yourself). Old names also survive, such as the ADK command-line target `agent_engine`.

### 8.2 TPUs

**In short:** A **TPU** is Google's own AI chip. The latest on Google Cloud is TPU7x "Ironwood": 4,614 FP8 TFLOPS and 192 GiB of memory per chip, and 9,216 chips in a pod. TPU 8t (training) and TPU 8i (serving) were announced in April 2026. TPUs against GPUs: [Ch 29](#content/29_gpus_tpus_infrastructure).

![Per-chip TPU specs, November 2026. Peak FP8 TFLOPS: v5p 459, v6e Trillium 918, TPU7x Ironwood 4,614. Memory: 95, 32 and 192 GiB. An Ironwood pod of 9,216 chips gives about 42.5 exaFLOPS at FP8; its BF16 peak is half the FP8 figure.](diagrams/ls20_s8_tpu.svg)

*Per chip, Ironwood has about 10× v5p's FP8 compute and 6× Trillium's memory.*

**How it works:** Pod compute = chips × compute per chip = 9,216 × 4,614 TFLOPS ≈ 42.5 exaFLOPS. **FP8** and **BF16** are 8-bit and 16-bit number formats. Ironwood's BF16 peak is 2,307 TFLOPS, half its FP8 figure.

- **Software:** TPU7x supports JAX and PyTorch, not TensorFlow. JAX sees each chip as two devices, because each chip has two chiplets.
- **Who uses TPUs:** in October 2025 Anthropic announced it would use up to one million TPUs. Apple pre-trained its third-generation foundation models (June 2026) on Cloud TPUs.

> **Gotcha:** Comparing chips at different precisions. Compare Ironwood's FP8 4,614 TFLOPS only with another FP8 peak, and remember that a peak is not what a real workload sustains.

---

## 9 · What Still Wins

Not everything is new. Classical machine learning still runs much of production, and the same mistakes keep coming back. This section is the counterweight to the hype.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 9.1 | Classical ML still wins | where trees and two-tower models beat an LLM | Core |
| 9.2 | Common pitfalls | the usual mistakes about this field, and their fixes | Core |

**How they connect:** 9.1 is the biggest pitfall of all: reaching for an LLM first. 9.2 lists the rest, each pointing back to the topic that fixes it.

### 9.1 Classical ML still wins

**In short:** On tabular data, ranking and forecasting, classical machine learning is faster, cheaper, easier to debug and good enough. Add an LLM only where its extra quality pays for its latency and cost.

![Fraud scoring at 10,000 transactions a second. An LLM call each: 432 billion tokens and USD 43,200 a day for input alone, with hundreds of milliseconds per call. Gradient-boosted trees: 864 million predictions a day on CPUs, well under a millisecond each. In a hybrid, an LLM turns messy text into features for the trees.](diagrams/ls20_s9_classical.svg)

*At 10,000 requests a second, a model call per request is ruled out by cost and latency alone.*

- **Tabular data:** gradient-boosted trees (XGBoost, LightGBM) still beat fine-tuned LLMs on most tabular problems, such as fraud and click-through prediction, at a tiny fraction of the cost ([Ch 27 §6.4](#content/27_practical_ml)).
- **Ranking and forecasting:** two-tower retrieval with nearest-neighbour search, then a learned ranker; LLMs at most rerank the top few ([Ch 28 §28.8](#content/28_semantic_search)). Forecasting stays with statistical models and small networks.
- **Hybrids are common:** an LLM turns messy text into features (a ticket's category, what a merchant description means), and a classical model makes the fast decision. LLMs win on open-ended language, unstructured documents and tasks with no labels.

**Example:** A card network scores 10,000 transactions a second for fraud. Sending each as 500 tokens to the cheapest tier (USD 0.10 per million input tokens) means 10,000 × 500 × 86,400 = 432 billion tokens a day: USD 43,200 a day for input alone, with hundreds of milliseconds per call. Gradient-boosted trees answer in well under a millisecond on CPUs.

> **Gotcha:** Jumping straight to "use a Transformer" without a baseline is a red flag in interviews. Baseline first, measure, then add an LLM only where the gain is worth it.

### 9.2 Common pitfalls

**In short:** The same few mistakes come up again and again. Each row points back to the topic that fixes it.

| Mistake | Why it's wrong | Do this instead |
|---|---|---|
| High reasoning effort for everything | thinking bills as output and adds latency, with no gain on easy tasks | start low; raise effort only where evals show a gain (§2.2) |
| Comparing scores across harnesses or versions | ARC-AGI-3 moves from 70.3% to 100% on the harness alone | compare like with like: model, harness, effort, version (§4.1, §6.3) |
| "Prices fall 13× a year, so our bill will shrink" | tokens per task grow faster | route, cache and batch; budget for more tokens (§6.1) |
| Long context instead of retrieval | costly per question, stale, no citations, weak recall in the middle | long context for one-off documents, RAG for repeated questions (§6.2) |
| Computer use where an API exists | slow, costly per step and fragile; errors compound | call the API; keep computer use for legacy apps, in a sandbox (§4.3) |
| One vendor, no fallback | Sora's API shut in September 2026, Project Mariner in May, Veo 3.1's API preview in October | your own interface over two vendors, plus an eval set to re-qualify (§1.3, §5.1) |

---

## 10 · Staying Current

This snapshot will be out of date within weeks. Two skills outlast it: knowing how scoreboards change, and a habit of testing new models yourself.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 10.1 | How the coding scoreboard changed | SWE-bench Verified, then Pro, then Terminal-Bench | Deeper |
| 10.2 | Keeping up without memorising | a simple habit, and how to talk about it | Deeper |

**How they connect:** 10.1 shows why yesterday's headline number can mislead. 10.2 is the habit that protects you from it.

### 10.1 How the coding scoreboard changed

**In short:** In 2026 the standard coding benchmark changed twice. SWE-bench Verified was retired, its suggested successor was found broken, and Terminal-Bench 4.1 took over.

| When | What happened |
|---|---|
| August 2024 | OpenAI publishes SWE-bench Verified: 500 human-checked GitHub issues |
| 23 February 2026 | OpenAI stops reporting it: of 138 hard tasks it audited, 59.4% had flawed tests, and every frontier model tested could reproduce some original fixes. It recommends SWE-bench Pro |
| 8 July 2026 | OpenAI audits Pro's 731 public tasks, estimates about 30% are broken, and retracts its advice |
| 9 November 2026 | Terminal-Bench 4.1: the 4.0 tasks with hardened checkers |

- **Why scores rose:** better base models, more thinking per step, better harnesses and reinforcement learning on agent runs — but also contamination, broken tests and harness effects. Agent benchmarks in general: [Ch 18b §2.3](#content/18b_agents_in_production).
- **The same pattern elsewhere:** OSWorld became OSWorld-Verified and then OSWorld 2.0 (§4.3), and FrontierMath was corrected (§6.3).

> **Gotcha:** A vendor slide that says "82% on SWE-bench Verified" is quoting a retired benchmark. Ask for a current, independently run score with its harness, effort and date, and try the agent on your own tickets.

### 10.2 Keeping up without memorising

**In short:** Learn the shape of the field, date every number, and re-run your own evals when a new model ships. That habit is also the answer to "how do you keep up with AI?".

- **Weekly:** read the release notes and deprecation pages of the APIs you use.
- **Each release:** re-run your golden set on the new models in your tier.
- **Monthly:** follow one or two leaderboards that publish their method and error bars, and build a small prototype with something new.

**Example:** In an interview, describe the habit, then one recent test with its date and result: "When GPT-6.2 Sol shipped on 17 November, I ran our 150-case golden set on it and compared it with our current model at the same price. Here is what we kept, and why."

> **Gotcha:** Answering "I read the news". Name the habit, then one test you ran yourself, with its result.

---

## 11 · Cheat Sheet

Everything worth quoting, on one page: the dated numbers (11.1), the takeaways to remember (11.2) and the whole chapter in one picture (11.3).

### 11.1 Numbers worth knowing

All as of 3 December 2026 unless marked. Say the date when you quote them.

| Thing | Number | Section |
|---|---|---|
| List prices, USD per million tokens (in / out) | top 8 / 40 · mid 2 / 10 · small 0.10 / 0.50 | §1.1 |
| IT-help assistant per day | top USD 136 · mid USD 34 · small USD 1.70 · cascade USD 8.50 | §1.1, §1.3 |
| Effort on ARC-AGI-3 | GPT-6.2 Sol: 8.2% at `low` → 54.9% at `max` | §2.2 |
| Open behind closed | about 4 months (Epoch AI, January–May 2026) | §3.1 |
| Weight memory | parameters × bits ÷ 8: 7B at 4 bits = 3.5 GB; 2.8T at 4 bits ≈ 1.4 TB | §3.2, §5.3 |
| Terminal-Bench 4.1 | router 71.2% · best single models 65.8% | §4.1 |
| OSWorld | Verified 90.2% (people ≈ 72%) · 2.0: 44.3% completed, 77.7% partial | §4.3 |
| Price of a fixed capability | −47% a quarter ≈ 13× cheaper a year | §6.1 |
| Context window | ≈ 1M tokens; OpenAI doubles the input rate above 272K | §6.2 |
| EU AI Act | bans Feb 2025 · GPAI Aug 2025 · transparency Aug 2026 · high-risk Dec 2027 and Aug 2028 · EUR 35M or 7% | §7.1 |
| TPU7x Ironwood | 4,614 FP8 TFLOPS · 192 GiB · 9,216 chips ≈ 42.5 exaFLOPS a pod | §8.2 |

### 11.2 Key takeaways

1. **Choose the tier first.** It moves the bill 80×; the lab barely moves it (§1.1).
2. **"Best" depends on the test, harness, effort and price.** Take the cheapest tier that passes your golden set, and keep a tested second vendor (§1.2, §1.3).
3. **Reasoning is a dial with different scales.** Sweep it and keep the lowest level that passes; a cheaper model thinking harder often wins (§2.1, §2.2).
4. **Open weights trail by months.** Memory follows total parameters, compute follows active ones, and licences differ (§3.1, §3.2).
5. **An agent's score belongs to model + harness + effort + version.** SWE-bench Verified is retired (§4.1).
6. **Computer use solves short tasks, not long workflows.** Call an API first (§4.3).
7. **Media products churn, and live voice needs one full-duplex model.** Wrap both behind your own interface (§5.1, §5.2).
8. **On-device means 2–4B-class models on the NPU.** Go local-first and send the hard tail to the cloud (§5.3).
9. **Capability gets about 13× cheaper a year, but bills still rise.** Route, cache and batch; about 1M tokens is standard, but it doesn't replace retrieval (§6.1, §6.2).
10. **Benchmarks saturate, leak and break.** Quote version, harness, source and date (§6.3).
11. **EU high-risk rules start in December 2027 and August 2028.** Know which rules bind the model maker and which bind you (§7.1, §7.2).
12. **Google's stack is three layers:** Gemini 4 models, Gemini Enterprise Agent Platform, TPU7x Ironwood (§8.1, §8.2).
13. **Classical ML still wins many production jobs.** Baseline first (§9.1).

### 11.3 One-page summary

The whole chapter in one picture: how to pick a model, how to read a number, three points per section, and the facts to quote. Use it for a last look before an interview.

![A one-page summary. Two strips: pick a model by job, tier, effort, your evals and a fallback; read a number with its date, version, harness, effort and source. Ten tiles, one per section, with three points each, from tiers and the effort dial to Google's stack and classical ML; section 10 is marked deeper. A band of dated facts to quote.](diagrams/ls20_summary.svg)

*Sections 1–9 are the core path; section 10 goes deeper. Each tile holds the three points to remember from its section.*

---

**Previous:** [Chapter 19b — Hands-on Lab](#content/19b_hands_on_lab) | **Next:** [LLMs & AI Agents — Quick Revision](#content/20s_deep_learning_llms_recap)

