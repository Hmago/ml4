# Chapter 20 — The 2026 AI Landscape

Which models lead, what do they cost, how far have agents come, and which rules apply? Here is the field as a dated snapshot **as of 3 December 2026**: every table says when and where it was checked, and names and prices change every few weeks, so re-check before you quote a number. The ideas behind the products live in Ch 17–19; here you get the current facts and what they mean for your design.

## How to read this chapter

| Part | Sections | What it gives you | Time |
|---|---|---|---|
| **A — Models and Capabilities** | 1–5 | the frontier line-up and how to pick a model, the reasoning dial by vendor, open-weight models, coding and computer-use agents, multimodal and on-device AI | ≈ 1.75 h |
| **B — Economics, Rules and Google** | 6–8 | how fast AI gets cheaper, context windows, benchmarks that still mean something, the EU AI Act and other rules, Google's AI stack | ≈ 1.25 h |
| **C — Reference** | 9 | what still wins, common pitfalls, review questions, key takeaways | as needed |

Read the snapshot tables for the names and numbers, then the bullets that say what they mean for you: those outlast the digits. If a vendor's page disagrees with a table here, trust the vendor's page. Skip the **Go deeper** and **Recap card** boxes on a first read; use Part C to revise.

### Where this chapter fits

| Chapter | Question it answers | Covers |
|---|---|---|
| [Ch 17 — How LLMs Work](#content/17_llm) | How does it work inside? | tokens, the Transformer, generation, training, reasoning models, model families |
| [Ch 17b — Building with LLMs](#content/17b_llm_applications) | How do I build with it? | calling, prompting, context, RAG, tools, fine-tuning, evals, guardrails |
| [Ch 17c — LLM Systems](#content/17c_llm_systems) | How do I run it at scale? | serving, batching, caching, quantisation, measuring models |
| [Ch 18 — AI Agents and Tool Use](#content/18_ai_agents) | How does an agent work? | the loop, tools, MCP, A2A, patterns, multi-agent, computer use, memory |
| [Ch 18b — Agents in Production](#content/18b_agents_in_production) | How do I run agents safely? | failure modes, agent security, agent evals, human approval, sandboxing |
| [Ch 18c — Agentic Factories](#content/18c_agentic_factories) | How do I run many agents as a production line? | stations, fix loops, human control, test gaming, metrics, scale |
| [Ch 19 — AI Frameworks and SDKs](#content/19_ai_frameworks) | Which tools do I build with? | LangChain and LangGraph, vendor agent SDKs, observability |
| [Ch 19b — Hands-on Lab](#content/19b_hands_on_lab) | How do I design and build it, step by step? | the IT-help assistant in TypeScript, then a PR-review agent and four more agent designs |
| **Ch 20 — The 2026 AI Landscape** (this one) | What is current? | today's models, prices, agents, benchmarks, regulation, Google's stack |

### What you need first

- **[Ch 17](#content/17_llm):** tokens and the context window (Ch 17 §2.2, §4.5), model families and open weights (Ch 17 §6.2), mixture of experts (Ch 17 §7.6) and how reasoning models are trained (Ch 17 §5.6).
- **[Ch 17b](#content/17b_llm_applications):** what a call costs, and how to choose a tier and route between models (Ch 17b §1); how to use reasoning effort in an app (Ch 17b §2.3).
- **[Ch 18](#content/18_ai_agents):** the agent loop (Ch 18 §1) and how computer-use agents work (Ch 18 §7), before the agent snapshots in §4.

### What you'll be able to do

1. Name the December 2026 frontier line-up by lab and tier, with prices, and say which tier fits which job.
2. Compare the reasoning-effort settings of each vendor, and say when more thinking pays for itself.
3. Choose between open-weight and closed models by licence, memory and the quality gap.
4. Read a coding-agent or computer-use score correctly: which version, which harness, which effort, which metric.
5. Say what image, video, voice and on-device models can do now, and when the edge beats the cloud.
6. Explain why the price of a fixed capability keeps falling while bills rise, and how big context windows really are.
7. Cite the EU AI Act timeline and the other rules that apply, and describe Google's 2026 AI stack.
8. Stay current: re-check a snapshot, and re-run your own evals whenever a new model ships.

## Contents

| Section | Topics |
|---|---|
| **Part A — Models and Capabilities** | *≈ 1.75 h* |
| 1 · Frontier Models Today | 1.1 Which frontier models lead in December 2026? · 1.2 How do you pick a model for a job? |
| 2 · Reasoning Models | 2.1 Where does the reasoning dial stand by vendor? |
| 3 · Open Weights | 3.1 Which open-weight models matter, and when do you pick one? |
| 4 · Coding and Computer-Use Agents | 4.1 Where do coding agents stand? · 4.2 How far has computer use come? |
| 5 · Multimodal and On-Device AI | 5.1 What can image, video and voice models do now? · 5.2 What runs on devices, and when is edge better? |
| **Part B — Economics, Rules and Google** | *≈ 1.25 h* |
| 6 · Cost, Context and Benchmarks | 6.1 How fast is AI getting cheaper? · 6.2 How big are context windows now, and does it matter? · 6.3 Which benchmarks still mean something? |
| 7 · Regulation and Responsible AI | 7.1 What does the EU AI Act require, and when? · 7.2 What other rules and principles should you know? |
| 8 · Google's AI Stack | 8.1 What is in Google's 2026 AI stack? |
| **Part C — Reference** | *look things up, revise* |
| 9 · Quick Reference | 9.1 What's not new — and still wins? · 9.2 Pitfalls: what do people get wrong? · 9.3 Review questions: can you answer these? · 9.4 Key takeaways: what must you remember? |

---

# Part A — Models and Capabilities

Which models lead, how they think, which ones you can download and how far agents have come: each as a dated snapshot, with what it means for your design.

## 1 · Frontier Models Today

Three labs sell most frontier tokens, each in three price tiers, and the leaders swap places every few weeks. Learn the shape and the prices; look up the names when you need them.

### 1.1 Which frontier models lead in December 2026?

**In short:** OpenAI, Anthropic and Google each sell a top, a mid and a small tier, at near-identical prices per tier. As of 3 December 2026 the newest flagships are **GPT-6.2 Astra** (17 November), **Claude Fable 5.2** (9 November) and **Gemini 4 Carbon** (open to all since 10 November). No single model leads every benchmark.

![A three-by-three grid of closed frontier models as of 3 December 2026, prices in USD per million tokens, input then output. Top tier: GPT-6.2 Astra 8 and 40; Claude Fable 5.2 8 and 40, and Claude Opus 5.5 4 and 20; Gemini 4 Carbon 4 and 20. Mid tier: GPT-6.2 Sol 2 and 10; Claude Sonnet 5.5 2 and 10; Gemini 4 Neon 3 and 15, and Gemini 4 Hydrogen 1.50 and 7.50. Small tier: GPT-6 Luna 0.10 and 0.50; Claude Haiku 5.5 0.10 and 0.50; Gemini 3.5 Flash-Lite 0.30 and 2.50. Gemini 4 Argon is deprecated and routes to Carbon from 15 December. The IT-help assistant's cost per day: top USD 136, mid USD 34, small USD 1.70; top is 80 times small within a lab, and the labs' mid tiers are within 2 times.](diagrams/ls20_s1_lineup.svg)

*Three labs, three tiers. The tier moves the bill 80×; the lab moves it far less.*

- **Three tiers per lab:** top for the hardest work, mid as the everyday default, small for high-volume simple jobs. What each tier is for: [Ch 17b §1.3](#content/17b_llm_applications).
- **New in November:** GPT-6.2 Astra and Sol replaced GPT-6 Astra and GPT-6.1 Sol; Gemini 4 Hydrogen (12 November) and Neon (18 November) filled Google's mid tier.
- **Gemini 4 Argon is deprecated:** from 15 December its API calls route to Carbon, at Carbon's price.
- **Price spread is inside each lab:** GPT-6.2 Astra costs 80× GPT-6 Luna per token, while the three labs' mid tiers are within 2× of each other.
- **Context has converged:** about 1M tokens on every model in the figure. SpaceXSI's Grok 4.7 (USD 2 in, 6 out) stops at 500K.
- **Releases are staged:** models strong at cyber-attack reach vetted defenders first. Gemini 4 Carbon did (28 October) before going public; Claude Mythos 5.2, the same model as Fable 5.2, and OpenAI's GPT-6 Cyber stay restricted.
- **Why it matters:** the tier you pick sets most of the bill; the lab mostly sets the ecosystem, the cloud and the data terms.
- **Rule of thumb:** choose the tier first, then test the labs' models in that tier on your own evals.

**Example —** the IT-help assistant (2,000 questions a day, 7,000 tokens in and 300 out, [Ch 17b §1.2](#content/17b_llm_applications)) on each tier:

| Tier (models) | Per question | Per day | Per month (30 days) |
|---|---|---|---|
| Top (GPT-6.2 Astra, Claude Fable 5.2) | 0.056 + 0.012 = USD 0.068 | USD 136 | USD 4,080 |
| Mid (GPT-6.2 Sol, Claude Sonnet 5.5) | 0.014 + 0.003 = USD 0.017 | USD 34 | USD 1,020 |
| Small (GPT-6 Luna, Claude Haiku 5.5) | 0.0007 + 0.00015 = USD 0.00085 | USD 1.70 | USD 51 |

Who leads depends on the test, as of 3 December 2026:

| Leaderboard (what it measures) | Leader | Next |
|---|---|---|
| Artificial Analysis Intelligence Index (a blend of benchmarks) | Claude Fable 5.2, 65 | GPT-6.2 Astra and Gemini 4 Neon, 62 |
| ARC-AGI-3, Standard harness (unfamiliar interactive games, learned on the fly) | Claude Fable 5.2, 81.2% | GPT-6.2 Astra, 70.3% |
| Terminal-Bench 4.1, single models (coding agents, §4.1) | Claude Opus 5.5 and Fable 5.2, 65.8% | Gemini 4 Carbon, 64.5% |
| Arena text (crowd votes on chat answers) | Gemini 4 Carbon | — |

> **Gotchas**
> - Old prices linger in slides: GPT-6 Astra's USD 10 in, 50 out and Argon's launch price of USD 2 in, 10 out are both gone.
> - Argon "still works" until 15 December, then automatically becomes Carbon, which may think longer: re-check effort, output caps and timeouts.
> - Long prompts cost more: OpenAI doubles the input price above 272K tokens, Grok 4.7 above 200K, and Haiku 5.5's 0.10 holds only up to 100K.
> - A lead of one to three points is usually inside the error bars (§6.3).
> - Mythos 5.2 is not a stronger tier: it is the same model as Fable 5.2, offered to verified organisations with fewer cyber and biology safeguards.

> **30-second answer:** "In December 2026 the flagships are GPT-6.2 Astra, Claude Fable 5.2 and Gemini 4 Carbon. Each lab adds a mid tier near USD 2 in, 10 out and a small tier near 0.10 in, 0.50 out. No model wins everything, so I pick the tier, then test on my evals."

<details>
<summary><strong>Go deeper</strong> — every model with its API name, date and context · where the numbers come from</summary>

**The closed line-up, checked 3 December 2026** (USD per million tokens, standard tier, short prompts; the same prices as [Ch 17b §12.1](#content/17b_llm_applications), which adds cached-input prices and API field names):

| Lab | Model · API name | Released | Context | Input | Output |
|---|---|---|---|---|---|
| OpenAI | GPT-6.2 Astra · `gpt-6.2-astra` | 17 Nov 2026 | 1,050,000 | 8 | 40 |
| OpenAI | GPT-6.2 Sol · `gpt-6.2-sol` | 17 Nov 2026 | 1,050,000 | 2 | 10 |
| OpenAI | GPT-6.1 Terra · `gpt-6.1-terra` | 26 Oct 2026 | 1,050,000 | 1 | 5 |
| OpenAI | GPT-6 Luna · `gpt-6-luna` | 22 Sep 2026 | 1,050,000 | 0.10 | 0.50 |
| Anthropic | Claude Fable 5.2 · `claude-fable-5-2` | 9 Nov 2026 | 1M | 8 | 40 |
| Anthropic | Claude Opus 5.5 · `claude-opus-5-5` | 22 Sep 2026 | 1M | 4 | 20 |
| Anthropic | Claude Sonnet 5.5 · `claude-sonnet-5-5` | 28 Sep 2026 | 1M | 2 | 10 |
| Anthropic | Claude Haiku 5.5 · `claude-haiku-5-5` | 7 Oct 2026 | 1M | 0.10 | 0.50 |
| Google | Gemini 4 Carbon · `gemini-4-carbon` | 10 Nov 2026 (for all) | 1M | 4 | 20 |
| Google | Gemini 4 Neon · `gemini-4-neon` | 18 Nov 2026 | 1M | 3 | 15 |
| Google | Gemini 4 Hydrogen · `gemini-4-hydrogen` | 12 Nov 2026 | 1M | 1.50 | 7.50 |
| Google | Gemini 3.5 Flash-Lite · `gemini-3.5-flash-lite` | 21 Jul 2026 | 1M | 0.30 | 2.50 |
| SpaceXSI | Grok 4.7 · `grok-4.7` | 21 Sep 2026 | 500,000 | 2 | 6 |

- **Starting points the vendors suggest:** OpenAI, GPT-6.2 Astra (Sol to balance cost); Anthropic, Claude Opus 5.5 (Fable 5.2 for the most demanding work); Google calls Gemini 4 Hydrogen its everyday model and Carbon its strongest reasoning model.
- **Fable and Mythos:** the same underlying model. Fable carries strong cyber and biology safeguards and is open to all; verified security and life-science organisations can apply for Mythos. Both offer an optional fast mode (up to 2.5× faster) at USD 16 in, 80 out.
- **Gemini 4 Carbon's and Argon's shared launch price** (USD 2 in, 10 out) ended on 30 November; both now cost USD 4 in, 20 out. Google warns that Carbon "can spend more thinking tokens" than Argon on complex tasks.
- **Batch processing** costs half at OpenAI, Anthropic and Google; Grok's batch discount is 20%.
- **Also on the market:** Meta's Muse models through its own API, Alibaba's Qwen-Max tiers through Qwen Cloud, and open-weight models from several labs (§3.1).

**Sources:** the OpenAI, Anthropic, Google and SpaceXSI model and pricing pages; the Gemini API release notes (Carbon 10 November, Hydrogen 12 November, Neon 18 November, Argon's deprecation 1 December); artificialanalysis.ai, arcprize.org and tbench.ai leaderboards; Arena's text ranking as reported by leaderboard trackers. All checked 3 December 2026.

</details>

### 1.2 How do you pick a model for a job?

**In short:** Start from the job, not the leaderboard. Ask whether the data may leave your network, how hard the task is and how often it runs; then take the cheapest tier that passes **your own evals**. The method is in [Ch 17b §1.3](#content/17b_llm_applications); here are December 2026's names for each branch.

```mermaid
flowchart TD
  J["A new job"] --> Q1{"Must data stay<br/>in-house or on device?"}
  Q1 -->|"yes"| O["Open weights, self-hosted,<br/>or on-device (§3.1, §5.2)"]
  Q1 -->|"no"| Q2{"Simple task<br/>at high volume?"}
  Q2 -->|"yes"| S["Small tier,<br/>low effort"]
  Q2 -->|"no"| Q3{"Hard reasoning or<br/>long agentic work?"}
  Q3 -->|"yes"| T["Top tier,<br/>effort raised"]
  Q3 -->|"no"| M["Mid tier, low effort:<br/>the default"]
```

*Three questions pick the tier. Your evals pick the model inside it.*

| Job | First choice, as of December 2026 | Why |
|---|---|---|
| Chat, RAG answers, everyday tool use | mid tier at low effort: GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 4 Hydrogen | good enough for most features at USD 2 in, 10 out or less |
| Classify, extract, route at high volume | small tier: GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite | 0.10–0.30 in; fast |
| Multi-file code, long agentic tasks | Claude Opus 5.5, GPT-6.2 Sol or Astra, Gemini 4 Carbon, inside an agent harness | the harness matters as much as the model (§4.1) |
| The hardest reasoning and research | top tier, effort raised: GPT-6.2 Astra, Claude Fable 5.2, Gemini 4 Carbon | pay only where a wrong answer costs more than the tokens |
| Data must stay in-house, or huge volume | self-hosted open weights: Qwen3.8, DeepSeek V4, gpt-oss, Gemma 4 | GPU cost instead of token cost (§3.1) |
| On a phone, offline | on-device: Gemini Nano, Gemma 4 E2B or E4B | latency, privacy, no network (§5.2) |
| A whole set of long documents | retrieve first; a 1M-token model only when everything must be read | long prompts cost more and recall drops ([Ch 17b §3.1](#content/17b_llm_applications), §6.2) |
| An app with no API | a computer-use tool in a sandbox | slow and costly; call an API if one exists (§4.2) |
| Real-time voice, images, video | a speech-to-speech or media model | products change fast; keep them behind your own interface (§5.1) |

- **The default:** prototype on a mid tier at low or medium effort. Move work down a tier where evals pass and up where they fail.
- **Route, don't pick one:** a small model for easy requests and a bigger one for the rest beats any single model on cost. GitHub's Copilot Fusion now does this inside a product (§4.1).
- **Keep a second vendor** behind your own interface: Google gave 14 days' notice before Argon's calls moved to Carbon, and Jules, Google's coding agent, closes on 31 December 2026.
- **When a new model ships,** run your golden set on it, re-tune the prompts, and compare **cost per correct answer**, not price per token.
- **Why it matters:** a wrong pick costs either quality (too small) or up to 80× the bill (too big).
- **Rule of thumb:** the cheapest tier that passes your evals, with a tested fallback.

**Example —** the IT-help assistant may send data to a cloud API and gets 2,000 questions a day. A mid tier costs USD 34 a day. A cascade sends every question to Claude Haiku 5.5 first (USD 0.00085) and the 20% that fail the check on to Sonnet 5.5: 0.00085 + 0.20 × 0.017 = USD 0.00425 a question, **USD 8.50 a day**, 75% less, if the evals hold. Self-hosting loses here: 2,000 questions leave a GPU idle most of the day.

> **Gotchas**
> - Picking by leaderboard rank: your help-desk articles are on no leaderboard.
> - One vendor, no fallback: deprecations now arrive with two weeks' notice.
> - Price per token is not cost per task: a model that thinks longer or needs retries can cost more overall.
> - The top tier everywhere "to be safe" multiplies the bill 4× to 80× for little gain on easy questions.
> - Self-hosting at low volume: GPUs bill by the hour, busy or idle (§3.1).

> **30-second answer:** "I start from the job: can the data leave, how hard is it, how often? Most features fit a mid tier at low effort; easy bulk work goes small, the hardest goes top. I take the cheapest that passes my evals, keep a second vendor, and re-test new models."

<details>
<summary><strong>Go deeper</strong> — how to keep up with new models · what to say in an interview</summary>

**A habit that keeps you current** (the "how do you keep up with AI?" question):

| Habit | How often | Why |
|---|---|---|
| Read the release notes and deprecation pages of the APIs you use | weekly | models are added, re-priced and retired at short notice |
| Re-run your golden set on each new model in your tier | per release | public scores rarely predict your task |
| Follow one or two leaderboards that publish their method and intervals | monthly | trends, not decimals |
| Build a small prototype with something new | monthly | first-hand limits beat headlines |
| Share a one-page write-up with your team | per experiment | others reuse what you learned |

**In an interview,** describe the habit, then give one concrete recent example of your own, with its date and result. A template: "When GPT-6.2 Sol shipped on 17 November, I ran our 150-case golden set on it and compared it with our current model at the same price; here is what we kept, and why." Name the result, not just the model.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Your service calls <code>gemini-4-argon</code>. What happens on 15 December 2026, and what do you check before then?</strong></summary>

Its API calls start routing to Gemini 4 Carbon, billed at Carbon's rate (USD 4 in, 20 out, the same as Argon's price since 1 December). Carbon can think longer on hard requests, so check the thinking level, the output cap and client timeouts, and re-run your golden set. Better still, switch the model name yourself on a day you choose.

</details>

<details>
<summary><strong>Q2 · A manager wants the IT-help assistant on Claude Fable 5.2 instead of Sonnet 5.5 "for quality". What does it cost, and what do you ask?</strong></summary>

At 7,000 tokens in and 300 out, the cost per question rises from USD 0.017 to USD 0.068: USD 34 to USD 136 a day, about USD 4,080 a month instead of 1,020. Ask which golden-set cases fail on Sonnet today; if only the hard 20% do, route those to a top model and keep the rest on the mid tier.

</details>

<details>
<summary><strong>Q3 · A colleague says "GPT-6.2 Astra is the best model". How do you answer?</strong></summary>

Best at what, measured how? As of 3 December 2026 Claude Fable 5.2 leads the Artificial Analysis index and ARC-AGI-3 with the Standard harness, Gemini 4 Carbon leads Arena's text ranking, and a router leads Terminal-Bench. "Best" depends on the task, the harness, the effort and the price, so test on your own evals.

</details>

<details>
<summary><strong>Q4 · Your evals say one model is clearly best. Why keep a second vendor wired in?</strong></summary>

Models are deprecated, re-priced and rate-limited at short notice, and outages happen. With your own interface, a second model that already passes the golden set, and a switch you have tested, a vendor change takes hours, not weeks.

</details>

## 2 · Reasoning Models

Every flagship now thinks before it answers, and you choose how hard with an effort setting. How reasoning models are trained is in [Ch 17 §5.6](#content/17_llm), why thinking longer helps in [Ch 17 §10.1](#content/17_llm) and how to use effort in an app in [Ch 17b §2.3](#content/17b_llm_applications); here is each vendor's dial.

### 2.1 Where does the reasoning dial stand by vendor?

**In short:** OpenAI, Anthropic, Google and SpaceXSI all sell the same idea, a dial from "think a little" to "think a lot", under different names, levels and defaults. Thinking tokens are billed as output, so every step up the dial is paid at the model's output price.

![Grouped bar chart of ARC-AGI-3 scores with the Standard harness, checked 3 December 2026, for GPT-6.2 Sol (USD 2 in, 10 out) and GPT-6.2 Astra (USD 8 in, 40 out) at five reasoning efforts. Sol: low 8.2%, medium 22.1%, high 31.1%, xhigh 40.1%, max 54.9%. Astra: low 38.7%, medium 44.0%, high 58.0%, xhigh 56.5%, max 70.3%. Notes: Sol at max beats Astra at low and medium at a quarter of the token price; Astra scores lower at xhigh than at high; effort alone moves Sol from 8% to 55%.](diagrams/ls20_s2_effort_sweep.svg)

*Same family, five settings: effort moves the score as much as the model does.*

**The dial by vendor, as of 3 December 2026:**

| Vendor (API) | Where you set it | Levels | Default |
|---|---|---|---|
| OpenAI (Responses API) | `reasoning.effort` | `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`, by model. GPT-6.2 Astra and Sol: `low` to `max` only; GPT-6.1 Terra and GPT-6 Luna also `none` | `medium` on GPT-6 Luna; for GPT-6.2 OpenAI says start at `medium` |
| Anthropic (Messages API) | `output_config.effort`; thinking is adaptive, always on for Fable 5.2 and Opus 5.5 | `low`, `medium`, `high`, `xhigh`, `max` | `high`; `medium` on Opus 5.5 and Haiku 5.5 |
| Google (Gemini API) | `thinking_level` | Gemini 4 Neon and Hydrogen: `low` to `xhigh`; Gemini 4 Carbon: `low` to `high`; Gemini 3.5 Flash-Lite adds `minimal` | `high` on Neon and Hydrogen; `medium` on Carbon; `minimal` on 3.5 Flash-Lite |
| SpaceXSI (Grok API) | reasoning effort on Grok 4.7 | `low`, `medium`, `high`, `xhigh` | `high` |

- **Same idea, different scales:** the levels don't line up across vendors. `high` is Gemini 4 Carbon's maximum, Claude's default and OpenAI's middle.
- **Thinking can't always be switched off:** GPT-6.2 rejects `none`, Gemini 4 has no `minimal`, and thinking is always on for Claude Fable 5.2 and Opus 5.5. For near-zero thinking, use GPT-6 Luna, GPT-6.1 Terra or Gemini 3.5 Flash-Lite.
- **Effort is a signal, not a budget:** at any level the model spends less on easy prompts and more on hard ones; the output cap still limits thinking plus answer.
- **New dials keep arriving:** OpenAI's `reasoning.mode` set to `pro` (GPT-5.6 and later) makes the model do more work per answer, billed as extra tokens at the normal rates.
- **Why it matters:** effort moves quality and cost as much as the choice of model: GPT-6.2 Sol scores 8.2% at low effort and 54.9% at max.
- **Rule of thumb:** sweep every level on your own evals with a large output cap, then keep the lowest that meets your bar (Google's own advice).

**Example —** a hard IT-help question, "VPN error 809 after the update", with 7,000 tokens in, 8,000 thinking tokens and a 300-token answer (8,300 output tokens):

| Model (USD per million, in / out) | Input | Output | Total |
|---|---|---|---|
| GPT-6 Luna (0.10 / 0.50) | 0.0007 | 0.00415 | USD 0.0049 |
| GPT-6.2 Sol (2 / 10) | 0.014 | 0.083 | USD 0.097 |
| Gemini 4 Carbon (4 / 20) | 0.028 | 0.166 | USD 0.194 |
| GPT-6.2 Astra (8 / 40) | 0.056 | 0.332 | USD 0.388 |

Thinking is 86% of Sol's bill here (0.083 of 0.097). At high effort the output price dominates, so try a cheaper model at a higher setting before a dearer one at a lower setting.

> **Gotchas**
> - Comparing "high" across vendors: one vendor's high is another's medium or maximum. Compare at matched cost, or sweep both.
> - Trusting defaults: Claude and Gemini 4 Neon and Hydrogen default to `high`, which spends more tokens than you may expect.
> - More is not always better: GPT-6.2 Astra scored lower at `xhigh` (56.5%) than at `high` (58.0%) on ARC-AGI-3.
> - A model swap changes thinking: calls moved from Gemini 4 Argon to Carbon may think longer at the same setting.
> - A score without its effort level is half a fact: leaderboards now list it per row (§4.1).

> **30-second answer:** "Every flagship has an effort dial: reasoning.effort at OpenAI, output_config.effort at Anthropic, thinking_level at Google. Levels and defaults differ; some can't switch thinking off. Thinking bills as output, so I sweep the levels on my evals and keep the lowest that passes; a cheaper model at higher effort often wins."

<details>
<summary><strong>Go deeper</strong> — the two models compared per level · where the numbers come from</summary>

**Cheaper model, higher effort.** On ARC-AGI-3 with the Standard harness, GPT-6.2 Sol at `max` (54.9%) beats GPT-6.2 Astra at `low` (38.7%) and `medium` (44.0%), at a quarter of the price per token. Sol at `max` may think much longer than Astra at `medium`, so compare **cost per solved task** on your own evals, not price per token. ARC Prize notes that Sol's coverage is partial: 8 of its ARC-AGI-3 games were still incomplete.

**What the levels mean, in the vendors' words:**

| Level | OpenAI suggests it for | Anthropic suggests it for |
|---|---|---|
| `low` | tool use, planning, chat, execution-oriented coding | simple tasks and sub-agents that need speed and low cost |
| `medium` | the default for most work, including agentic coding | agentic tasks that balance speed, cost and quality |
| `high` | hard debugging, deep planning | complex reasoning and difficult coding |
| `xhigh` | long research and review runs, only where evals show a gain | long agentic and coding runs, over 30 minutes |
| `max` | the hardest tasks, if `xhigh` falls short | the deepest reasoning; slower and costlier for a small gain |

**Sources:** OpenAI's reasoning guide, model pages and "Using GPT-6.2" guide; Anthropic's effort and models-overview pages; Google's Gemini thinking guide and release notes; SpaceXSI's Grok 4.7 model page; arcprize.org results for GPT-6.2 Sol and Astra. All checked 3 December 2026. Serving reasoning models at scale (long hidden decode, thinking budgets): [Ch 17c §5.2](#content/17c_llm_systems). Whether the visible reasoning is honest: [Ch 17 §9.6](#content/17_llm).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic "The Reasoning Dial": hidden thinking tokens buy accuracy and are billed as output. A normal call versus a call with 8,000 hidden thinking tokens before a 300-token answer; a low-to-max effort knob with the parameter names reasoning (OpenAI), output_config (Anthropic) and thinking_level (Gemini); the formula cost = input × p_in + (thinking + answer) × p_out; worked numbers at USD 2 in and 10 out where a reasoning call costs 21 times a normal one but wins on hard maths once a wrong answer's fixing cost is counted (0.184 vs 0.354 USD) and loses on easy lookups (0.104 vs 0.029 USD); turn it up for maths, planning and hard code, keep it low for lookups, creative writing, real-time voice and bulk classification; trap: the visible reasoning is a summary, not a guaranteed honest explanation.](diagrams/land20_info_reasoning_dial_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · For a latency-critical classifier you set <code>reasoning.effort</code> to <code>none</code> on GPT-6.2 Sol. What happens, and what do you do instead?</strong></summary>

The API rejects the request: GPT-6.2 Astra and Sol don't accept `none`. Use `low` on GPT-6.2 Sol, or move the classifier to GPT-6 Luna or GPT-6.1 Terra, which accept `none` and are cheaper anyway.

</details>

<details>
<summary><strong>Q2 · Your bill on Gemini 4 Hydrogen is higher than you budgeted. What is the likely cause?</strong></summary>

Hydrogen thinks at `high` by default, and thinking is billed as output at USD 7.50 per million tokens. Sweep `low`, `medium` and `high` on your golden set and keep the lowest level that holds quality; set a large enough output cap so answers aren't cut off.

</details>

<details>
<summary><strong>Q3 · On ARC-AGI-3, GPT-6.2 Sol at max scores 54.9% and GPT-6.2 Astra at medium 44.0%. Which do you choose?</strong></summary>

Neither from the table alone. Sol is a quarter of the price per token but at `max` it may think far longer, so compare the cost per solved task, and the latency, on your own evals. The lesson is to test a cheaper model at higher effort before paying for a bigger one.

</details>

<details>
<summary><strong>Q4 · Why is "Claude at high versus Gemini 4 Carbon at high" not a fair comparison?</strong></summary>

The scales differ: `high` is Claude's default, with `xhigh` and `max` above it, but it is Carbon's highest setting. Compare the two at matched cost or latency, or sweep both dials and compare their best points.

</details>

## 3 · Open Weights

Open-weight models can be downloaded and run on your own hardware. As of December 2026 the best of them trail the closed frontier by months, not years, and most of the strongest come from Chinese labs.

### 3.1 Which open-weight models matter, and when do you pick one?

**In short:** The leading open-weight models are huge mixture-of-experts (MoE) models from Moonshot, Alibaba, DeepSeek, Z.ai, Meta and Mistral, plus smaller permissive ones such as gpt-oss, Gemma 4 and Qwen3.8-27B. Pick open weights for privacy, very high volume or deep customisation; pick a closed API for the newest capability and zero operations.

**Snapshot — notable open-weight models, checked 3 December 2026 on their Hugging Face model cards:**

| Model (lab) | Released | Total / active parameters | Context | Licence |
|---|---|---|---|---|
| Kimi K3.1 Pro (Moonshot AI) | Oct 2026 | 2.8T / 104B, shipped in 4-bit | 1M | custom |
| Qwen3.8-2.4T-A95B (Alibaba) | Aug 2026 | 2.4T / 95B | 262K, up to ≈ 1M | custom (Qwen3.8-Max licence) |
| Qwen3.8-27B (Alibaba) | Aug 2026 | 27B dense | 262K, up to 1M | Apache 2.0 |
| DeepSeek V4-Pro / V4-Flash | Apr 2026 | 1.6T / 49B; 284B / 13B | 1M | MIT |
| DeepSeek V4.1 Flash | Sep 2026 | 552B backbone; 8B active in prefill, 16B in decode | 1M | MIT |
| GLM-5.3 (Z.ai) | Aug 2026 | ≈ 750B MoE | 1M in Z.ai's tests | custom |
| Muse Spark Open (Meta) | 15 Oct 2026 | 816B / 42B, text, image, audio and video in | 1M | custom (Muse Model License) |
| Mistral Large 4 (Mistral AI) | Oct 2026 | 1T / 49B (52B with embeddings) | 1M | modified MIT; selling it as a hosted service needs a commercial licence |
| gpt-oss-120b / 20b (OpenAI) | Aug 2025 | 117B / 5.1B; 21B / 3.6B | 131K | Apache 2.0 |
| Gemma 4 (Google) | Apr 2026 | five sizes, E2B to 31B dense, incl. a 26B MoE | 128K–256K | Apache 2.0 |

- **The gap is months:** Epoch AI found the best open models trailed the best closed ones by about **4 months** on average (January–May 2026), and warned the gap may be understated because open models do worse on private tests.
- **On today's leaderboards:** Kimi K3.1 Pro is 6 points behind the best single model on Terminal-Bench 4.1 (59.7% vs 65.8%, §4.1), but 18 behind on the Artificial Analysis index (47 vs 65).
- **MoE saves compute, not memory:** you store every parameter but compute with the active ones ([Ch 17 §6.2](#content/17_llm), [Ch 17 §7.6](#content/17_llm)).
- **Open weights is not open source:** the training data and code are almost never published.
- **Why it matters:** with open weights your data never leaves your network and there is no per-token bill, but you pay for the GPUs, the operations and a licence review.
- **Rule of thumb:** check the licence, then the memory, then run your own evals.

**Example —** IT-help with a new rule: "help-desk data must not leave our network".

| Option | Memory for the weights | Hardware | Verdict |
|---|---|---|---|
| Mid-tier API (GPT-6.2 Sol) | — | none | USD 34 a day, but breaks the rule |
| Qwen3.8-27B at 16-bit | 27.8B × 2 bytes ≈ 56 GB | one 80 GB GPU, ≈ 24 GB left for the KV cache | fits, Apache 2.0: run the 150-case golden set first |
| Kimi K3.1 Pro at its native 4-bit | 2.8T × 0.5 bytes ≈ 1.4 TB | at least 18 × 80 GB GPUs before the cache | far too big for 2,000 questions a day |

> **Gotchas**
> - Same family, different licences: Qwen3.8-27B is Apache 2.0, but the 2.4T flagship has its own licence.
> - "Open" can still restrict use: selling Mistral Large 4 as a hosted service needs a commercial licence, and Llama 4's licence adds conditions for very large companies.
> - The model card's scores are the lab's own runs, with its own harness: check an independent leaderboard (§4.1).
> - Released weights can't be recalled; labs add safety post-training before release (Meta did for Muse Spark Open), but your own guardrails still apply ([Ch 17b §11.3](#content/17b_llm_applications)).
> - Self-hosting at low volume: the GPU bills by the hour, busy or idle.

> **30-second answer:** "As of December 2026 the best open-weight models, Kimi K3.1 Pro, Qwen3.8, DeepSeek V4, GLM-5.3, Muse Spark Open, Mistral Large 4, are giant MoEs about four months behind the closed frontier. I pick them for privacy, volume or fine-tuning; I check the licence, then the memory, then my evals."

<details>
<summary><strong>Go deeper</strong> — when open weights win · more open models · sizing the hardware</summary>

**When each side wins:**

| Pick open weights when… | Pick a closed API when… |
|---|---|
| data must stay in your network or country (health, finance, defence, sovereign cloud) | you need the newest reasoning and the most reliable agents |
| volume is huge and steady, so busy GPUs beat a per-token bill | traffic is low or spiky, so a GPU would sit idle |
| you need to fine-tune deeply, distil, or inspect the model | you want zero operations and managed safety filters |
| you must run offline or at the edge (§5.2) | you need image, voice or video output from one vendor (§5.1) |

A middle route: many clouds host open and closed models with regional processing and no-training terms ([Ch 17b §1.3](#content/17b_llm_applications)), which often satisfies "data must not leave" without running GPUs yourself.

**Other open models:** Meta's Llama 4 Scout and Maverick (April 2025) are still its latest *Llama*; Meta's newer open model is Muse Spark Open. Thinking Machines released Inkling 2 Mini and Small under Apache 2.0 in November 2026. Kimi K3 (July 2026) is the base of K3.1 Pro.

**Sizing the hardware:** weights need about total parameters × bytes per weight, plus room for the KV cache. How many GPUs, and which ones: [Ch 17c §3.2](#content/17c_llm_systems); quantisation: [Ch 17c §4.1](#content/17c_llm_systems).

**Sources:** the Hugging Face model cards and API metadata for each model; Epoch AI, "Open models lag state-of-the-art closed models by 4 months" (29 May 2026); tbench.ai and artificialanalysis.ai. All checked 3 December 2026.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic "The Open-Weight Race", as of November 2026: memory follows total parameters and compute follows active ones. Paired bars for 4-bit weights on 80 GB GPUs: Kimi K3 (2.8T total, 104B active) 1,400 GB on 18 GPUs and 208 GFLOP per token; DeepSeek V4-Pro (1.6T, 49B) 800 GB on 10 GPUs and 98 GFLOP; Qwen3.5 (397B, 17B) 198.5 GB on 3 GPUs and 34 GFLOP; dense Gemma 4 31B 15.5 GB on 1 GPU and 62 GFLOP, so Qwen needs 13 times Gemma's memory but 0.55 times its compute. A licence table: MIT for DeepSeek V4 and V4.1; Apache 2.0 for Qwen 3.5, gpt-oss and Gemma 4; custom for Kimi K3, Mistral Large 4 and Muse Spark Open. Open trails closed by about 4 months (Epoch AI, May 2026). Pick open weights for privacy, bulk inference and deep fine-tuning; pick closed for top agent reliability and zero operations. Trap: open weights are not open source.](diagrams/land20_info_open_weight_race_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · Legal approves "Qwen3.8" because "Qwen is Apache 2.0". What do you check?</strong></summary>

Which Qwen3.8 model. Qwen3.8-27B is Apache 2.0, but the 2.4T-A95B flagship ships under its own Qwen3.8-Max licence. Read the licence on each model card you deploy, not the family's reputation.

</details>

<details>
<summary><strong>Q2 · Kimi K3.1 Pro activates only 104B parameters per token. Why does it still need at least 18 GPUs of 80 GB?</strong></summary>

Memory follows the total, not the active count: all 2.8T parameters must be loaded, about 1.4 TB at 4 bits, which is 17.5 GPUs' worth before any KV cache. The 104B active parameters set the compute per token, not the memory.

</details>

<details>
<summary><strong>Q3 · A colleague says "it's open source, so we can do anything with it". How do you reply?</strong></summary>

It is open weights: you can download and run it, but the training data and code are usually not public, and the licence sets the terms. Custom licences can restrict use: Mistral Large 4's, for example, requires a commercial licence to sell it as a hosted service.

</details>

<details>
<summary><strong>Q4 · The IT-help data must stay in the EU, not necessarily on your own servers. Do you need open weights?</strong></summary>

Not necessarily. Cloud platforms offer closed and open models with regional processing and no training on your data, which may satisfy the rule with no GPUs to run. Self-host only if the rule says "our network", the volume keeps GPUs busy, or you need to fine-tune deeply.

</details>

## 4 · Coding and Computer-Use Agents

Coding agents are the biggest commercial use of agents in 2026, and computer-use agents now beat people on short desktop tasks. How agents work is in [Ch 18](#content/18_ai_agents); here are the products and the scores, and how to read them.

### 4.1 Where do coding agents stand?

**In short:** A coding agent is a model inside a **harness** (its tools, prompts and loop; [Ch 18 §1.4](#content/18_ai_agents)) that edits a repo, runs the tests and tries again, so a score belongs to the pair. As of 3 December 2026 the best single models tie on Terminal-Bench 4.1, a router over several models tops the board, and SWE-bench numbers are no longer trusted.

![Horizontal bar chart of the Terminal-Bench 4.1 leaderboard on tbench.ai, checked 3 December 2026: each bar is a model in its agent harness at its highest tested effort, with a 95% interval and the cost of the leaderboard run. Copilot Fusion, a router, in GitHub Copilot 71.2% (USD 2.0 thousand); Claude Opus 5.5 in Claude Code 65.8% (USD 4.7 thousand); Claude Fable 5.2 in Claude Code 65.8% (USD 16.5 thousand); Gemini 4 Carbon in Antigravity CLI 64.5% (USD 1.4 thousand); Claude Sonnet 5.5 in Claude Code 63.9% (USD 7.3 thousand); GPT-6.2 Astra in Codex 62.1% (USD 1.4 thousand); GPT-6.2 Sol in Codex 61.5% (USD 0.3 thousand); Kimi K3.1 Pro, open weights, in Claude Code 59.7% (USD 1.1 thousand); Grok 4.7 in Grok Build 38.8% (USD 3.7 thousand). Ranks two to seven overlap, a statistical tie; Fable 5.2 matches Opus 5.5 at 3.5 times the cost.](diagrams/ls20_s4_terminal_bench.svg)

*A router tops the board; the best single models tie; the same score can cost 3.5× more.*

- **Score = model + harness + effort + task set:** change one and the number moves. On ARC-AGI-3, GPT-6.2 Astra at high effort scores 58.0% in the Standard harness and 99.8% in one that keeps its reasoning between steps.
- **Terminal-Bench 4.1** (9 November 2026) is what vendors quote now: real terminal tasks, with verifiers hardened against reward hacking.
- **A router tops the board:** GitHub's **Copilot Fusion** picks models per step; it can have one draft and others critique. At 71.2% it is 5.4 points above the best single model, though the two 95% intervals just touch.
- **SWE-bench is no longer the yardstick:** OpenAI dropped SWE-bench Verified in February 2026 (flawed tests, memorised fixes) for SWE-bench Pro, then in July found about 30% of Pro's tasks broken and withdrew that advice.
- **Why it matters:** the harness and effort can move a score more than switching models, and the run cost differs more than the score.
- **Rule of thumb:** quote model, harness, effort, benchmark version and date, or don't quote.

**Example —** your team picks a coding agent. Six single models sit inside each other's intervals, so the leaderboard can't choose for you. Run a two-week bake-off on 50 of your own closed tickets with three tied entries that span the price range: GPT-6.2 Sol (USD 0.3k for its leaderboard run), Gemini 4 Carbon (USD 1.4k) and Claude Opus 5.5 (USD 4.7k). Measure merged pull requests, review rework and cost per merged change.

> **Gotchas**
> - Mixing sources: Moonshot's card reports 65.7% on Terminal-Bench 4.0 for Kimi K3.1 Pro; the official 4.1 board lists 59.7%. Quote the leaderboard.
> - Cheaper per token is not cheaper per task: Sonnet 5.5's run used 19.4B tokens to Opus 5.5's 8.0B, and cost more.
> - Citing SWE-bench Verified scores as current.
> - Measuring an agent by lines of code: track cycle time, rework, defects and adoption instead.
> - Pull-request text and linked issues are untrusted input to the agent ([Ch 18b §1.2](#content/18b_agents_in_production)).

Companies now run these agents as **factories**, from issue to merged PR; who runs them and their published numbers are in [Ch 18c §4.3](#content/18c_agentic_factories).

> **30-second answer:** "A coding agent is a model in a harness, so scores belong to the pair. In December 2026, Claude Opus 5.5 and Fable 5.2 tie at 65.8% on Terminal-Bench 4.1, a Copilot router tops it at 71.2%, and SWE-bench Verified is retired. I'd test the top few on our tickets."

<details>
<summary><strong>Go deeper</strong> — the tools · how the scoreboard changed · why scores rose · measuring impact</summary>

**The tools, as of December 2026.** They come in two shapes: **interactive** (in your editor or terminal, you watch) and **delegated** (a cloud agent works on a ticket and opens a pull request you review). Both keep a person reviewing the change.

| Tool (maker) | Form | Note |
|---|---|---|
| Claude Code (Anthropic) | terminal agent; also desktop, IDE, web, Slack and GitHub | the harness behind the top single-model rows |
| Codex (OpenAI) | CLI, IDE extension and cloud tasks; part of the ChatGPT desktop app since July 2026 | GPT-6.2-native |
| GitHub Copilot | IDE, Copilot CLI, the Copilot app and a cloud agent that opens pull requests | models from several vendors; the Copilot Fusion router |
| Grok Build (SpaceXSI; was Cursor) | desktop app (the former Cursor IDE) and a terminal app | SpaceX bought Cursor in August; renamed 30 November 2026; tag `@Build` instead of `@Cursor` from 7 December |
| Antigravity 2.0 and Antigravity CLI (Google) | agent-first IDE and terminal agent | replaced Gemini CLI on individual plans (18 June 2026); the Jules cloud agent closes on 31 December 2026 |
| Devin and Devin Desktop (Cognition) | cloud agent for delegated tickets, and an IDE | Windsurf was renamed Devin Desktop on 2 June 2026 |

**How the scoreboard changed:**

| When | What happened |
|---|---|
| Aug 2024 | OpenAI publishes SWE-bench Verified: 500 human-checked GitHub issues |
| 23 Feb 2026 | OpenAI stops reporting it: in 138 hard tasks it audited, 59.4% had flawed tests, and every frontier model tested could reproduce some original fixes. Top scores had crept from 74.9% to 80.9% in six months. It recommends SWE-bench Pro |
| 8 Jul 2026 | OpenAI audits Pro's 731 public tasks (top scores up from 23.3% to 80.3% in eight months), estimates about 30% broken, and retracts its advice. Scale AI's benchmark is not withdrawn |
| 9 Nov 2026 | Terminal-Bench 4.1: the 4.0 tasks with hardened verifiers; regrading moved scores only within their old intervals |

**Why scores rose, and why to be careful.** Better base models, more thinking per step, better harnesses (file tools, test runners, memory) and reinforcement learning on agent runs all pushed scores up. Contamination, broken tests and harness effects pushed reported numbers up further. Agent benchmarks in general: [Ch 18b §2.3](#content/18b_agents_in_production); benchmark status: §6.3.

**Measuring impact in your team:** a pilot with a control group; track pull-request cycle time, the share of agent changes merged without rework, defects and rollbacks traced to agent changes, cost per merged change, and adoption. A PR-review agent, built and evaluated step by step: [Ch 19b §10](#content/19b_hands_on_lab).

**Sources:** tbench.ai leaderboard and Terminal-Bench 4.1 notes; OpenAI, "Why SWE-bench Verified no longer measures frontier coding capabilities" (23 Feb 2026) and "Separating signal from noise in coding evaluations" (8 Jul 2026); arcprize.org; GitHub's Copilot Fusion docs; grok.com news (30 Nov 2026); Google's Developers Blog and Jules changelog; Devin docs. All checked 3 December 2026.

</details>

### 4.2 How far has computer use come?

**In short:** On short desktop tasks, agents now beat people: the top verified score on OSWorld-Verified is 90.2%, against about 72% for humans. On long, realistic workflows they still fail more often than not: the best official run on OSWorld 2.0 completes 44.3% of tasks. How the loop works and how to secure it: [Ch 18 §7](#content/18_ai_agents).

![Two bar charts, as of 3 December 2026. Short desktop tasks on OSWorld (369 tasks, about 30 tool calls each): best model at launch in April 2024 12%, people about 72%, top verified entry on OSWorld-Verified 90%. Long workflows on OSWorld 2.0 (108 tasks, a median 1.6 hours for a person, about 318 tool calls): in the June 2026 paper the best agent completed 20.6% (54.8% partial score); on the leaderboard updated 1 December 2026 the best official run completed 44.3% (77.7% partial). Note: ask which OSWorld, which metric, which task release, how many steps, and whether the run is official.](diagrams/ls20_s4_osworld.svg)

*Short tasks are solved; long workflows are not. Always ask which OSWorld and which metric.*

- **Three OSWorlds:** OSWorld (2024, 369 tasks), OSWorld-Verified (July 2025, the same tasks repaired) and **OSWorld 2.0** (June 2026, 108 long workflows that take a person a median 1.6 hours).
- **Short tasks are saturated:** the top verified entry is an agent framework at 90.2%; the best plain model, Claude Fable 5, scores 86.0%. Self-reported runs claim up to 93.5%.
- **Long workflows are not:** the OSWorld 2.0 paper's best agent completed 20.6%. The leaderboard's best official run (Claude Opus 5 at max effort, 500 steps, updated 1 December 2026) completes 44.3%, with a 77.7% partial score.
- **Why long tasks fail:** agents lose track of constraints, miss information that arrives mid-task, guess instead of asking, and skip checking their work (the OSWorld 2.0 authors). Small per-step errors compound ([Ch 18 §1.3](#content/18_ai_agents)).
- **Why it matters:** computer use is ready for short, supervised, low-risk tasks, not for hour-long workflows nobody watches.
- **Rule of thumb:** an API first, the accessibility tree next, pixels last ([Ch 18 §7.1](#content/18_ai_agents)).

**Where computer use runs, as of December 2026:**

| Form | Examples | Who controls the machine |
|---|---|---|
| An API tool; your code runs the loop | Anthropic's computer-use toolset, OpenAI's computer-use tool in the Responses API, Gemini's Computer Use tool (browser, mobile and desktop) | you: your VM, logs and network rules |
| An agent in an assistant app | ChatGPT Work (its own cloud computer, or your desktop); Gemini Agent, which took over Project Mariner (shut 4 May 2026) | the vendor's cloud machine, or your desktop |
| An agent in your own browser | Claude in Chrome (generally available 26 August 2026; acts without step-by-step approval, behind a safety classifier); Chrome's auto browse | your signed-in sessions: the highest injection risk |
| Inside coding agents | Grok Build agents drive desktop apps, locally or on cloud VMs (30 November 2026) | a developer's machine or a cloud VM |
| Specialised open models | Holo3-35B-A3B (H Company), 82.6% on OSWorld-Verified | self-hosted |

**Example —** the IT-help team wants to automate laptop refunds: a 40-minute workflow across three legacy portals. At a best long-workflow completion rate of 44%, more than half would need a person, so keep it manual. Automate the short warranty lookup in one portal instead, with a confirmation before anything is submitted: a 25-step portal task costs about USD 0.35 ([Ch 18 §7.2](#content/18_ai_agents)).

> **Gotchas**
> - Quoting a partial score as a completion rate: the best run's 77.7% partial score is a 44.3% completion rate.
> - Comparing task releases: Claude Opus 5 at max completed 31.4% on OSWorld 2.0's August release and 44.3% on release 2.1.
> - Trusting self-reports: 93.5% is self-reported; the top verified entry is 90.2%.
> - Extrapolating: Claude Opus 5.5, GPT-6.2 and Gemini 4 have no official OSWorld 2.0 run yet.
> - A browser agent in your everyday profile can reach every account you are signed in to ([Ch 18b §1.2](#content/18b_agents_in_production)).

> **30-second answer:** "Computer-use agents beat people on short desktop tasks, about 90% on OSWorld-Verified against 72% for humans. On long workflows the best official OSWorld 2.0 run completes 44%. I use it for short, supervised, sandboxed tasks, call an API when one exists, and ask which OSWorld and which metric."

<details>
<summary><strong>Go deeper</strong> — the three OSWorlds in numbers · where the numbers come from</summary>

| Version | Tasks | Human baseline | Best result, checked 3 December 2026 |
|---|---|---|---|
| OSWorld (April 2024) | 369 desktop tasks across Ubuntu, Windows and macOS apps | 72.4% | 12.2% at launch |
| OSWorld-Verified (July 2025) | the same tasks with broken ones repaired | about 72% | 90.2% verified (an agent framework, July 2026); 86.0% for a plain model (Claude Fable 5, August 2026); 93.5% self-reported (an agent framework on Claude Opus 5) |
| OSWorld 2.0 (June 2026) | 108 long workflows; about 318 tool calls each, against about 30 in the original | — | paper: 20.6% completed, 54.8% partial (Claude Opus 4.8, 500 steps). Leaderboard, release 2.1: 44.3% completed, 77.7% partial (Claude Opus 5, max effort, official); 44.4% self-reported by NVIDIA's open computer agent on Claude Opus 5.5 |

- **Effort matters here too:** on OSWorld 2.0 release 2.1, Claude Opus 5 completed 33.0% at medium effort and 44.3% at max.
- **Safety tools from vendors:** Gemini's Computer Use tool can scan screenshots for hidden instructions on request; Claude in Chrome checks each action with a classifier. Both are extra layers, not guarantees ([Ch 18 §7.2](#content/18_ai_agents)).
- **Cost and speed per step**, and how to cut them: [Ch 18 §7.2](#content/18_ai_agents).

**Sources:** OSWorld and OSWorld-Verified results sheets (os-world.github.io); the OSWorld 2.0 site, paper and official results file (updated 1 December 2026); Anthropic, OpenAI and Google computer-use docs; Anthropic's Claude in Chrome announcement (26 Aug 2026); Google's Project Mariner notice; OpenAI's ChatGPT Work announcement (9 Jul 2026); grok.com news (30 Nov 2026). All checked 3 December 2026.

</details>

### Check yourself

<details>
<summary><strong>Q1 · A vendor's slide says its agent "solves 82% of SWE-bench Verified". What do you say?</strong></summary>

That benchmark is retired: OpenAI stopped reporting it in February 2026 because many tests are flawed and models have seen the fixes. Ask for a current, independently run score with its harness, effort and date (Terminal-Bench 4.1, say), and run the agent on your own tickets.

</details>

<details>
<summary><strong>Q2 · Claude Opus 5.5 scores 65.8% ± 3.1 and Claude Sonnet 5.5 63.9% ± 3.0 on Terminal-Bench 4.1. Which is better for your team?</strong></summary>

The intervals overlap, so the leaderboard can't tell. Sonnet is half the price per token, but its leaderboard run used 19.4B tokens to Opus's 8.0B and cost more (USD 7.3k against 4.7k). Compare cost per merged change on your own tickets.

</details>

<details>
<summary><strong>Q3 · A start-up claims "77% on OSWorld 2.0". Which four questions do you ask?</strong></summary>

Completion rate or partial score? Which task release? How many steps? Official run or self-reported? A 77% partial score matches the best official run, whose completion rate is 44%.

</details>

<details>
<summary><strong>Q4 · Why can Copilot Fusion score above every single model on Terminal-Bench?</strong></summary>

It is a system, not a model: it routes each step to a suitable model and can have one model draft while others critique, like the cascades in [Ch 17b §1.3](#content/17b_llm_applications). Its score belongs to the router, its models and its harness together.

</details>

## 5 · Multimodal and On-Device AI

Models now make pictures, video and speech, and small ones run on phones and laptops with no network. Both markets change every few months, so learn the shapes, date every name and build behind your own interface.

### 5.1 What can image, video and voice models do now?

**In short:** **Generation models** turn a description into an image, a short video clip with sound, or live speech. They are separate products from the chat models that *read* images and video ([Ch 17 §7.7](#content/17_llm)), and they get renamed, repriced or shut down within a year, so put them behind an interface you can re-point.

```mermaid
flowchart TD
  A[Speech in] --> B[Speech to text] --> C[LLM] --> D[Text to speech] --> E[Reply]
  F[Speech in] --> G[One voice model] --> H[Reply]
```

*Top: the old chain of three models took 2.8–5.4 s on average in ChatGPT's first voice mode and lost the tone of voice. Bottom: one end-to-end model hears tone, can be interrupted and answers in a few hundred milliseconds (GPT-4o averaged 320 ms in 2024).*

- **Read vs make:** a multimodal chat model such as Gemini 4 *understands* a screenshot or a video; a generator such as Veo *makes* one. Different products, prices and failure modes.
- **Images:** text to picture, plus editing by instruction that changes one part and keeps the rest (the same character, product or logo across edits). Open weights (FLUX.2) when you must self-host or fine-tune with LoRA.
- **Video:** clips of seconds, not minutes, now with native sound; longer scenes are built by extending a clip. Conversational editing ("make it dusk") is the 2026 feature.
- **Voice:** a **full-duplex** model listens and speaks at the same time, so users can interrupt and it can say "mhm". The new pattern is a fast voice front end that hands hard questions to a reasoning model in the background (GPT-Live-1 works this way).
- **Why it matters:** latency decides whether a voice agent feels human; vendor churn decides whether your feature survives. OpenAI's Sora API shut on 24 September 2026, about a year after Sora 2 launched.
- **Rule of thumb:** a hosted API for quality and safety filters, open weights for control, and always your own interface over two vendors, with prompts and seeds stored so you can regenerate.

**Example —** the IT-help assistant adds a phone line. Voice is billed per minute, chat per token, so cap call length, not just tokens:

| Channel | Volume per day | Unit price (December 2026) | Cost per day |
|---|---|---|---|
| Chat (text) | 2,000 questions | USD 0.017 a question ([Ch 17b §1.2](#content/17b_llm_applications)) | USD 34 |
| Phone, voice layer only | 200 calls × 4 min = 800 min | USD 0.05 a minute (GPT-Live-1) | USD 40, plus the reasoning model's tokens |

**Snapshot — generation products, as of December 2026** (checked 4 December 2026):

| Modality | Products | Notes |
|---|---|---|
| Image | GPT-Image-2.6 Flare and Sunburst (OpenAI, 4 November 2026); Nano Banana 2.1 (`gemini-nano-banana-2.1`, Google); FLUX.2 (Black Forest Labs) | FLUX.2 [dev] is 32B, non-commercial licence; the 4B [klein] models are Apache 2.0 |
| Video | Gemini Omni 1.2 Flash (`gemini-omni-1.2-flash`); Veo 3.1 (Google) | Omni: up to 15 s with audio, conversational editing; 1.1 requests route to 1.2 from 3 December 2026. Veo 3.1: 4–8 s clips at up to 4K, generally available on Gemini Enterprise Agent Platform; its Gemini API preview shut on 22 October 2026 |
| Video, closed | Sora (OpenAI) | Discontinued: the app on 26 April 2026, the API on 24 September 2026 |
| Voice | GPT-Live-1 (OpenAI API since 10 September 2026); Gemini 4 Live (`gemini-4-live`); ElevenLabs | GPT-Live-1: full duplex, USD 0.05 a minute for the voice layer. Gemini 4 Live: 70 languages, barge-in, tool use |

> **Gotchas**
> - Quoting a generation product without a date: Sora, Veo 3.1's API preview and Omni 1.1 all changed in 2026 alone.
> - Confusing a generator with a reader: Veo makes video; Gemini 4 reads it. Different system designs.
> - Chaining speech-to-text, an LLM and text-to-speech for a live agent: seconds of lag, and the tone of voice is lost at the text step.
> - Pricing only the voice layer: the reasoning model behind it bills tokens too.
> - Shipping generated media unlabelled: EU deepfake labelling and machine-readable marking apply (§7.1).

> **30-second answer:** "Generation models make images, short video clips with sound, and live speech; they are separate from the models that read media. Voice moved from a three-model chain taking seconds to one full-duplex model answering in a few hundred milliseconds. These products churn — Sora's API shut in 2026 — so I wrap them behind my own interface over two vendors."

<details>
<summary><strong>Go deeper</strong> — the vendor-risk plan · provenance · media tokens</summary>

**"Our product depends on a video model. What is your risk plan?"** Name the Sora shutdown, then four moves:

| Move | Why |
|---|---|
| Your own interface over two vendors | switching becomes a config change, not a rewrite |
| Store prompts, seeds and reference images | you can regenerate assets on the new model |
| An eval set of 50–100 prompts with pass criteria | re-qualify a replacement in days, not weeks |
| Watch deprecation pages and set alerts | Google gave four weeks for Omni 1.1 → 1.2; OpenAI gave six months for Sora's API |

**Provenance.** Vendors now watermark what they generate: since 31 July 2026 OpenAI adds SynthID watermarks to supported GPT-Live audio and offers an API to check them. China has required visible and metadata labels on AI-generated content since 1 September 2025 (§7.2).

**Media tokens.** When a model *reads* media, every frame costs tokens: the Gemini API counts 263 tokens per second of video, so an hour of video nearly fills a 1M-token window ([Ch 17 §7.7](#content/17_llm)). Sample fewer frames and crop before you send.

</details>

### 5.2 What runs on devices, and when is edge better?

**In short:** Phones and laptops now run language models of about 2–4 billion active parameters on their AI chip, with no network. Run on the device for privacy, real-time response, offline use and zero cost per call; send the hard cases to a cloud model.

```mermaid
flowchart TD
  R[Request] --> D[On-device model]
  D --> Q{Confident?}
  Q -- yes --> A[Answer on device]
  Q -- no --> C[Cloud model]
  C --> B[Answer]
```

*Local-first: most requests never leave the device, and only the hard tail pays for a cloud model. Apple (device, then Private Cloud Compute) and Android (Gemini Nano, then cloud Gemini) both work this way.*

- **What makes it fit:** fewer bits per weight and models built small. Weight memory = parameters × bits ÷ 8, so a 3B model at 4 bits needs about 1.5 GB. How quantisation works and what it costs in quality: [Ch 17c §4.1](#content/17c_llm_systems).
- **The NPU** (neural processing unit, the phone's or laptop's AI chip) runs the model at low power; on the CPU the same model is slower and drains the battery.
- **Small language models (SLMs, about 1–8B):** narrow but cheap. On a well-scoped job (classify, extract, route, summarise a known format) a fine-tuned 3B model often matches a frontier model.
- **Sparse on the device:** Apple's AFM 3 Core Advanced keeps its 20B parameters in flash storage and loads only the 1–4B a request needs into memory. What counts is what must sit in memory, not the total.
- **Edge wins:** private data (health, finance, messages), real-time features (autocomplete, dictation), offline use, billions of calls.
- **Cloud wins:** frontier reasoning, long context, live data, media generation.
- **Why it matters:** an on-device answer costs you nothing per call and never leaves the phone, a privacy argument and a cost argument at once.
- **Rule of thumb:** go local-first when the task is narrow and private, and measure the 4-bit quality drop on your own eval before you ship.

**Example —** which models fit a phone with about 4 GB of memory to spare? Weights only, at 4 bits:

| Model | Held in memory | Weights | Fits? |
|---|---|---|---|
| AFM 3 Core (Apple) | 3B, dense | ≈ 1.5 GB | yes |
| Gemma 4 E2B (Google, open) | small "effective 2B" model, 2- and 4-bit weights | under 1.5 GB in LiteRT-LM | yes |
| A 7B dense model | 7B | 3.5 GB | barely: no room left for the KV cache or other apps |
| AFM 3 Core Advanced (Apple) | 1–4B active of 20B; the rest stays in flash | small slice in memory | yes, on Apple's newest chips |
| Gemma 4 31B | 31B, dense | 15.5 GB | no: a laptop or workstation |

**Snapshot — what ships on devices, as of December 2026:**

| Platform | On-device model | How apps reach it |
|---|---|---|
| Android | Gemini Nano, run by the AICore system service; Nano 4 is built on Gemma 4, and Pixel 11's Tensor G6 runs the latest Nano | ML Kit GenAI APIs (Prompt API) |
| Apple | Apple Foundation Models, 3rd generation (June 2026, built with Google): AFM 3 Core and AFM 3 Core Advanced (natively multimodal) | Foundation Models framework; bigger requests go to Private Cloud Compute (a 32K-token server model with reasoning) |
| Windows | Phi Silica on Copilot+ PC NPUs (a GPU version downloads on demand) | Windows AI APIs; LoRA adapters; speculative decoding on the NPU |
| Open weights | Gemma 4 E2B and E4B (text, image and audio in), Llama 3.2 1B and 3B | llama.cpp (GGUF), MLX on Apple silicon, LiteRT-LM on Android, web and small boards |

> **Gotchas**
> - A phone's "8 GB" is not 8 GB for your model: the OS, other apps and the KV cache share it.
> - 4-bit loss depends on the task: long reasoning and maths degrade first.
> - Quoting a sparse model's total parameters as its memory need, or its active parameters as its storage need.
> - Not every phone has a capable NPU: plan a cloud fallback or a feature flag for older devices.
> - "On-device" isn't private if you log the prompts to your own server.

> **30-second answer:** "Phones and laptops run 2–4B-class models — Gemini Nano, Apple's AFM 3 Core, Phi Silica — at 4 bits on the NPU. I go local-first for private, real-time or offline tasks and narrow jobs where a small fine-tuned model is enough, escalate the hard tail to the cloud, and measure the quantisation loss on my own eval."

<details>
<summary><strong>Go deeper</strong> — edge or cloud, side by side · the SLM argument</summary>

| | Frontier model in the cloud | SLM on the device (1–8B) |
|---|---|---|
| Where it runs | data-centre GPUs or TPUs | phone, laptop, edge board, CPU |
| Cost per call | cents | nothing after deployment |
| Latency | a network round trip | local, no network |
| Privacy | data leaves the device | data stays on it |
| Breadth | general | narrow, and often better on that narrow task after fine-tuning |

**Why a small model can match a big one.** On a narrow task you don't pay for general skill you never use. It is the same argument as distillation ([Ch 17c §4.4](#content/17c_llm_systems)), applied when you choose the model. The local-first cascade is usually a bigger cost win than any single serving optimisation: most traffic never reaches your bill.

**Small-board numbers** (Google, April 2026): Gemma 4 E2B on a Raspberry Pi 5's CPU prefills 133 and decodes 7.6 tokens a second; on a Qualcomm Dragonwing IQ8's NPU, 3,700 and 31. The NPU is what makes edge AI usable.

</details>

### Check yourself

<details>
<summary><strong>Q1 · A product manager wants a live phone agent built as speech-to-text, then your LLM, then text-to-speech. What do you say?</strong></summary>

It works for voicemail-style replies, not live calls: the chain added seconds of lag (2.8–5.4 s on average in ChatGPT's first voice mode) and loses the caller's tone. Use one full-duplex voice model that hears tone and handles interruptions, and let it hand hard questions to a reasoning model in the background. Budget both the per-minute voice layer and the reasoning model's tokens (§5.1).

</details>

<details>
<summary><strong>Q2 · Your app generates training videos with one vendor's model. The vendor announces a shutdown in six months. What should already be in place?</strong></summary>

Your own interface over two vendors, stored prompts, seeds and reference images, and an eval set of prompts with pass criteria, so you can re-qualify a replacement in days. Sora's API went this way in September 2026, six months after notice (§5.1).

</details>

<details>
<summary><strong>Q3 · Will a 7B dense model at 4 bits run well on a phone with 4 GB of memory free?</strong></summary>

Barely. The weights alone take 7 × 4 ÷ 8 = 3.5 GB, leaving almost nothing for the KV cache or other apps. Choose a 2–4B model built for devices (Gemini Nano, AFM 3 Core, Gemma 4 E2B), or a sparse design that keeps most weights in flash (§5.2).

</details>

<details>
<summary><strong>Q4 · When is on-device the right call, and when is it wrong?</strong></summary>

Right for private data, real-time features, offline use and very high volume on narrow tasks, where a small fine-tuned model is enough and each call costs nothing. Wrong for frontier reasoning, long context, live data or media generation. The usual answer is both: local first, cloud for the hard tail (§5.2).

</details>

---

# Part B — Economics, Rules and Google

What AI costs and how fast that changes, how much a model can read, which scores to trust, the rules you must follow, and the stack Google builds.

## 6 · Cost, Context and Benchmarks

Three numbers move every month: the price of a capability, the size of the context window and the top benchmark scores. Learn which way each one moves and why, and quote any figure with its date.

### 6.1 How fast is AI getting cheaper?

**In short:** The price of a *fixed* level of capability falls about 13× a year. The price of the *best* model barely moves, and each feature now uses far more tokens, so bills often rise while prices fall.

![Four horizontal bars of cost per day for the IT-help assistant at USD 2 in and USD 10 out per million tokens: chat today USD 34; the same assistant as an agent making 8 calls of 12,000 input and 300 output tokens per question, USD 432; the chat a year later, USD 2.68; the agent a year later, USD 34. Notes: a fixed capability gets 47% cheaper every quarter, so 12.7 times cheaper a year (Epoch AI, September 2026), and GPT-3-level text fell from USD 60 to 0.06 per million tokens between 2021 and 2024 (a16z). The agent costs 2,000 × 8 × (12,000 × 2 + 300 × 10) ÷ 1,000,000 = USD 432 a day, 12.7 times the chat: a whole year of price decline spent on one redesign.](diagrams/ls20_s6_cost_paradox.svg)

*A year of price decline turns USD 34 into USD 2.68; one agent redesign turns it into USD 432. Do both and you are back at USD 34.*

- **Fixed capability, falling price:** GPT-3-level quality went from USD 60 to USD 0.06 per million tokens in three years, about 10× a year (a16z, "LLMflation", November 2024).
- **The 2026 measure:** Epoch AI (22 September 2026) finds the price of reaching a fixed benchmark score falls about 47% a quarter. Four quarters compound: $(1 / 0.53)^4 \approx 12.7$, so about 13× a year.
- **Fastest at the frontier:** just after a level becomes state of the art its price falls about 75× a year; two years later, about 4.7× a year.
- **The top price stays high:** frontier tiers still list at USD 4–8 per million input tokens and USD 20–40 output (December 2026, [Ch 17b §12.1](#content/17b_llm_applications)).
- **Tokens per task grow faster:** thinking tokens billed as output (§2.1), long contexts (§6.2), agents making many calls per task.
- **Why it matters:** designs too costly in 2023 (agent loops, rerankers, multi-agent review) are routine now, and tomorrow's will be too. But one redesign can spend a year of decline.
- **Rule of thumb:** design for cheaper tokens, budget for many more of them, and pull the levers you control first: a cheaper tier, caching, batch.

**Example —** the IT-help assistant: 2,000 questions a day, 7,000 tokens in and 300 out per question. On today's list prices:

| Tier, December 2026 (USD per million, in / out) | Input per day | Output per day | Total per day |
|---|---|---|---|
| Small: GPT-6 Luna or Claude Haiku 5.5 (0.10 / 0.50) | 14M × 0.10 = 1.40 | 0.6M × 0.50 = 0.30 | USD 1.70 |
| Mid: GPT-6.2 Sol or Claude Sonnet 5.5 (2 / 10) | 28 | 6 | USD 34 |
| Frontier: GPT-6.2 Astra or Claude Fable 5.2 (8 / 40) | 112 | 24 | USD 136 |

The frontier tier costs 80× the small one. Rebuild the mid-tier chat as an agent making 8 calls of about 12,000 input and 300 output tokens per question, and the day costs USD 432: 12.7×, exactly one year of decline.

> **Gotchas**
> - "Prices fall 10× a year, so our bill will too." The price per token for the same quality falls; your tokens per task rise.
> - The studies track the cheapest model that reaches a score, not your workload, and Epoch warns against reading them as exact. Switching models still costs eval work.
> - Comparing list prices and ignoring effort: at high effort a reasoning model can emit many times the output tokens.
> - Waiting for prices to fall instead of using batch (half price), cached input (5–10% of the input price) and a cheaper tier today.

> **30-second answer:** "A fixed capability gets about 13× cheaper a year — Epoch measured 47% a quarter — but frontier models still cost USD 4–8 per million input tokens, and features use far more tokens. Turning IT-help's chat into an 8-call agent costs 12.7× more, a whole year of decline. So I route easy traffic down, cache and batch."

<details>
<summary><strong>Go deeper</strong> — the three studies · the formula</summary>

| Study | What was held fixed | Price drop |
|---|---|---|
| a16z, "LLMflation" (November 2024) | GPT-3-level quality (MMLU 42): GPT-3 in November 2021 vs Llama 3.2 3B in November 2024 | USD 60 → 0.06 per million tokens: about 1,000× in 3 years |
| a16z, same post | GPT-4-level quality (MMLU 83), March 2023 → November 2024 | about 62× |
| Epoch AI, "The plunging price of thought" (22 September 2026) | fixed scores on five maths, science and game benchmarks, 2023–2026 | about 47% a quarter ≈ 13× a year; slower on game puzzles (7–10× a year), faster on maths (16–19× a year) |

**The formula.** Price after t years = price today × 0.53^(4t). After three years that is about 1 ÷ 2,000 of today's price, against a16z's 1,000× in three years. Treat both as trends, not forecasts for your workload.

**Why the bill still grows.** Reasoning models bill thinking as output ([Ch 17b §2.3](#content/17b_llm_applications)), and agents re-send a growing context on every call. The agent cost formula lives in [Ch 18 §6.1](#content/18_ai_agents); the cost levers in [Ch 17b §1.2](#content/17b_llm_applications) and [§3.2](#content/17b_llm_applications).

</details>

### 6.2 How big are context windows now, and does it matter?

**In short:** Frontier APIs hold about a million tokens, and many charge more past a threshold. A big window lets you send a whole contract or code base once; it doesn't make the model read every page well, and it doesn't replace retrieval for repeated questions ([Ch 17b §3.1](#content/17b_llm_applications)).

- **One budget:** system prompt, history, documents, tool results and the answer all share the window ([Ch 17 §4.5](#content/17_llm)).
- **About 1M is standard:** OpenAI's GPT-6.2 (1.05M), every current Claude model (1M), Gemini 4 (1M) and DeepSeek V4 (1M). Grok 4.7 has 256K standard and 500K long.
- **Thresholds change the price:** OpenAI doubles the input rate above 272K tokens and the Grok API from 200K; Claude Haiku 5.5 rises above 100K; Claude Sonnet, Opus and Fable and Gemini 4 stay flat.
- **Window is not max input:** GPT-6.2 Astra's 1.05M includes room for 128K of output, so input stops at 922K.
- **Advertised is not effective:** Llama 4 Scout advertises 10M but was trained at 256K. Facts in the middle of a long prompt, and questions that link several facts, degrade well before the limit ([Ch 17 §7.5](#content/17_llm)).
- **Long output too:** Gemini 4 can write up to 1M tokens in one reply; Claude and GPT-6.2 cap a reply at 128K.
- **Why it matters:** the window decides what you *can* send; price, latency and recall decide what you *should*.
- **Rule of thumb:** long context for one-off whole-document jobs; RAG for repeated questions over a large or changing corpus. Test at the length you will really use.

**Example —** one review of a 400,000-token code base. The same tokens cost 8× more on one model than another, mostly because of thresholds:

| Model (December 2026) | Window | Input rate at 400K (USD per million) | Input cost per call |
|---|---|---|---|
| GPT-6.2 Sol | 1.05M | 2, doubled above 272K → 4 | USD 1.60 |
| Grok 4.7 | 500K | 2, doubled from 200K on the API → 4 | USD 1.60 |
| Claude Sonnet 5.5 | 1M | 2, flat | USD 0.80 |
| Gemini 4 Hydrogen | 1M | 1.50, flat | USD 0.60 |
| Claude Haiku 5.5 | 1M | 0.10, rising to 0.50 above 100K | USD 0.20 |

Ask 50 questions about that code base and you resend it 50 times: cache the prefix ([Ch 17b §3.2](#content/17b_llm_applications)) or retrieve the relevant files.

> **Gotchas**
> - "It fits, so drop RAG": sending all 1,200 help-desk articles with every question costs over 150× more than retrieval ([Ch 17b §3.1](#content/17b_llm_applications)).
> - Missing the surcharge threshold: on OpenAI one token past 272K reprices the whole request.
> - Testing at 10K tokens and shipping at 500K.
> - Burying the key instruction in the middle of a huge prompt; put it at the start and repeat it before the question.

> **30-second answer:** "Frontier windows are about a million tokens — GPT-6.2, Claude, Gemini 4, DeepSeek V4 — with surcharges past thresholds such as OpenAI's 272K. A big window suits one-off whole-document work; for repeated questions RAG is cheaper, fresher and cites its sources. Effective length is shorter than advertised, so I test at real length."

<details>
<summary><strong>Go deeper</strong> — how windows grew · the snapshot with sources</summary>

**How windows grew:** 4K tokens (ChatGPT, 2022) → 8K–32K (GPT-4, 2023) → 100K–200K (Claude 2 and 2.1, 2023) → 1M (Gemini 1.5 Pro, 2024; 2M later that year) → 10M advertised (Llama 4 Scout, 2025) → about 1M standard on frontier APIs (2026).

| Model, as of December 2026 | Window | Price notes |
|---|---|---|
| GPT-6.2 Astra and Sol | 1,050,000 (Astra: up to 922,000 in, 128,000 out) | above 272K input: input and cache rates double, output × 1.5, for the whole request |
| Claude Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 | 1M in, 128K out | flat, except Haiku 5.5: USD 0.50 in and 2.50 out above 100K |
| Gemini 4 Carbon, Neon, Hydrogen | 1M, shared by input and output | flat |
| Gemini 3.5 Flash-Lite | 1M in, 64K out | flat |
| Grok 4.7 | 256K standard, 500K long | 2× from 200K (API) |
| DeepSeek V4 Pro and Flash (open, MIT) | 1M | your own GPUs |
| Llama 4 Scout (open) | 10M advertised; trained at 256K | your own GPUs |

*Sources: OpenAI, Anthropic, Google Gemini API, SpaceXSI and DeepSeek model pages and pricing pages; checked 4 December 2026.*

</details>

### 6.3 Which benchmarks still mean something?

**In short:** Many famous benchmarks are **saturated** (every top model scores 90%+), **contaminated** (the answers leaked into training data) or **broken** (some tests are wrong). A handful still separate the frontier. Quote one with its version, harness, source and date, then run your own eval. How to read a score and its error bar: [Ch 17c §6.4](#content/17c_llm_systems).

**Snapshot — the benchmark map, as of December 2026** (checked 4 December 2026):

| Benchmark | Tests | Status | Top published score (source, date) |
|---|---|---|---|
| MMLU, HumanEval, GSM8K | school-level knowledge, short functions, grade-school maths | saturated | above 90% for years |
| GPQA Diamond | 198 PhD-level science questions | saturated | 96.8%, shared by GPT-6.2 Astra and the fast Gemini 4 Hydrogen (Epoch AI hub, November 2026) |
| ARC-AGI-2 | abstract visual puzzles | saturated | 95.8% GPT-6.2 Astra (ARC Prize, 17 November 2026) |
| FrontierMath, Tiers 1–3 | 295 unpublished research-level maths problems | nearly saturated | 95% Claude Fable 5.2 (Epoch AI, 9 November 2026) |
| SWE-bench Verified · SWE-bench Pro | real GitHub fixes | retired · contested (§4.1) | no longer meaningful |
| Terminal-Bench 4.1 | 66 hard command-line tasks, model + harness | current | 71.2% GitHub Copilot Fusion Max, a router over several models; best single models 65.8%, Claude Opus 5.5 and Fable 5.2 (17 November 2026) |
| OSWorld 2.0 | 108 long desktop workflows | current (§4.2) | low completion rates; vendors quote partial credit |
| Humanity's Last Exam | about 2,500 expert questions | current, nearing its noise ceiling | successor HLE-Diamond released 22 September 2026 |
| ARC-AGI-3 | interactive game worlds | current | 81.2% Claude Fable 5.2, standard harness (ARC Prize, 9 November 2026) |
| Arena (text) | crowd votes between two anonymous answers | current: measures preference | 1527 Gemini 4 Carbon, 7 points ahead of Gemini 4 Argon (arena.ai, 22 November 2026) |
| Artificial Analysis Intelligence Index v5.0.2 | nine evaluations run independently | current | 65 Claude Fable 5.2 at max effort; 62 GPT-6.2 Astra at max effort (Artificial Analysis, December 2026) |

- **Saturated means no signal:** when a fast mid tier ties the flagship on GPQA Diamond, the test no longer separates them.
- **Harness changes the score:** on ARC-AGI-3 GPT-6.2 Astra at max effort scores 70.3% in the standard harness and 100% with its provider's adapter. On Terminal-Bench a router beats every single model.
- **Benchmarks get fixed:** Epoch corrected errors in 42% of FrontierMath problems in June 2026; Terminal-Bench 4.1 hardened 4.0's verifiers. Scores from different versions don't compare.
- **Preference is not correctness:** Arena measures which answer people like, which rewards style and length.
- **Composite indexes** average several independent evals: steadier than one test, but the mix changes with each version.
- **Why it matters:** "MMLU says…" is a yellow flag in an interview; a dated, versioned, current benchmark plus your own eval is the strong answer.
- **Rule of thumb:** when a model launches, re-run your own golden set before you believe any leaderboard.

**Example —** is Copilot Fusion really ahead on Terminal-Bench 4.1? 71.2% vs 65.8% is 5.4 points, about 3.6 of the 66 tasks. The leaderboard's 95% intervals (about ±3 points, from repeated runs) only just overlap, so the lead is real but small. And on a different set of 66 tasks, sampling noise alone is about ±11 points, so don't expect the gap to carry over to your own tasks ([Ch 17c §6.4](#content/17c_llm_systems)).

> **Gotchas**
> - Citing MMLU, HumanEval, GPQA or SWE-bench Verified as a quality signal in 2026.
> - Comparing scores across versions: Terminal-Bench 4.0 vs 4.1, OSWorld-Verified vs OSWorld 2.0.
> - Treating a vendor's launch table like an independent run, or a score without its effort level and harness.
> - Ranking models whose gap sits inside the error bar.

> **30-second answer:** "Saturated tests — MMLU, GPQA, ARC-AGI-2 — no longer separate models, and SWE-bench Verified was retired. Current ones include Terminal-Bench 4.1, ARC-AGI-3, Humanity's Last Exam, Arena and the Artificial Analysis index. I quote version, harness, source and date, and then test on my own eval."

### Check yourself

<details>
<summary><strong>Q1 · Token prices for a fixed capability fall about 13× a year, yet your AI bill doubled. How?</strong></summary>

Price per token for the *same* quality fell, but you used far more tokens: reasoning models bill thinking as output, contexts got longer, and features became agents making many calls. Rebuilding IT-help's USD 34-a-day chat as an 8-call agent costs USD 432 a day, 12.7×, a whole year of decline. Route easy traffic to cheaper tiers, cache and batch (§6.1).

</details>

<details>
<summary><strong>Q2 · A 600,000-token document fits a 1M window. Why might one call still cost far more than you expect, or fail?</strong></summary>

Thresholds: past 272K tokens OpenAI doubles the input rate for the whole request, and Grok 4.7's standard window is only 256K (500K long), so the document doesn't fit at all there. Some models cap input below the window (GPT-6.2 Astra: 922K of 1.05M). And recall in the middle of a long prompt is weaker than the window suggests (§6.2).

</details>

<details>
<summary><strong>Q3 · A candidate says "Model X scores 97% on GPQA Diamond, so it's the best for science". What is wrong?</strong></summary>

GPQA Diamond is saturated: the top score is shared by a flagship and a fast mid tier, so it no longer separates models. Cite a current benchmark with its version, harness, source and date, such as FrontierMath or Humanity's Last Exam, and then measure on your own science tasks (§6.3).

</details>

<details>
<summary><strong>Q4 · The same model scores 70.3% and 100% on ARC-AGI-3. Which is right?</strong></summary>

Both: the first is the standard harness, the second the provider's own adapter. Agent scores belong to model + harness + effort, so compare only like with like, and design your own harness carefully, because it can move results as much as the model (§6.3, §4.1).

</details>

## 7 · Regulation and Responsible AI

Parts of AI safety are now law, with dates and fines. The EU sets the strictest rules; elsewhere a mix of executive orders, state laws, testing institutes and company principles fills the gap.

### 7.1 What does the EU AI Act require, and when?

**In short:** The **EU AI Act** sorts AI by risk: a few uses are banned, **high-risk** uses need risk management and human oversight, chatbots and deepfakes must say what they are, and makers of **general-purpose AI (GPAI)** models must document them. It switches on in stages, and the 2026 **AI Omnibus** pushed the high-risk dates back.

![Infographic "The EU AI Act timeline", as of November 2026: rules by risk, switched on in stages, high-risk delayed by the 2026 AI Omnibus (in force 27 July 2026). A timeline: 2 February 2025 bans apply; 2 August 2025 GPAI duties; 2 August 2026 general application and GPAI fines; 2 December 2026 content marking for older systems; 2 August 2027 GPAI models placed on the market before August 2025; 2 December 2027 high-risk rules for Annex III; 2 August 2028 high-risk AI in products. The top fine is the larger of EUR 35M or 7% of worldwide turnover: EUR 7B for a company with EUR 100B turnover. GPAI duties: technical documentation, a public summary of training content, a copyright policy; above 10^25 FLOPs also evaluations, incident reporting and cybersecurity. Elsewhere: US federal has no AI statute and Executive Order 14365 seeks pre-emption; California SB 53 in force since 1 January 2026; the UK AI Security Institute tests frontier models; China requires CAC filing and AI labels since 1 September 2025. Trap: saying high-risk rules apply from August 2026, the pre-Omnibus date.](diagrams/land20_info_eu_ai_act_regulation_ai.png)

*The dates as amended by the AI Omnibus. Drawn in November 2026: the 2 December 2026 step has since taken effect, and it also brought two new bans.*

- **Banned since 2 February 2025:** social scoring, untargeted scraping of face images, emotion recognition at work or school, and most real-time remote biometric identification in public by police. Since 2 December 2026, also AI that makes non-consensual sexual deepfakes or child sexual abuse material.
- **GPAI providers, since 2 August 2025:** technical documentation, a public summary of training content and a copyright policy. Models presumed to carry **systemic risk** (trained with more than 10²⁵ FLOPs) also need evaluations, incident reporting and cybersecurity.
- **Transparency, since 2 August 2026:** tell people they are talking to an AI, label deepfakes and mark generated content in a machine-readable way. Systems already on the market had until 2 December 2026 to add the marking.
- **High-risk** (hiring, credit, education, law enforcement: Annex III) applies from 2 December 2027; AI inside regulated products (machinery, toys, medical devices: Annex I) from 2 August 2028.
- **Fines:** for a banned practice, up to EUR 35M or 7% of worldwide turnover, whichever is higher; for GPAI breaches, up to EUR 15M or 3%.
- **Who it covers:** anyone placing AI on the EU market, and providers abroad whose system's output is used in the EU.
- **Why it matters:** the percentage bites big companies: 7% of EUR 100B turnover is EUR 7B.
- **Rule of thumb:** classify each use case first. Most LLM features land in "transparency", until they start deciding things about people.

**Example —** one company, four AI features:

| Feature | Tier | Main duty | Applies from |
|---|---|---|---|
| IT-help assistant answers staff questions | transparency | tell users it is an AI | 2 August 2026 |
| A generated safety-training video | transparency | label it as AI-made, machine-readable marking | 2 August 2026 |
| The same model ranks job applicants' CVs | high-risk (Annex III, employment) | risk management, logging, human oversight, registration | 2 December 2027 |
| Emotion detection on staff webcams | banned (workplace emotion recognition) | don't build it | 2 February 2025 |

> **Gotchas**
> - "High-risk rules apply from August 2026" is the pre-Omnibus date.
> - The fine is a share of *worldwide* turnover, not EU revenue.
> - Provider and deployer duties differ: building a model and using one in your product are different roles.
> - Open-weight models get lighter documentation duties, unless they carry systemic risk.
> - "We're not in the EU" doesn't help if the output is used there.

> **30-second answer:** "The EU AI Act sorts AI by risk. Bans have applied since February 2025 and general-purpose model duties since August 2025: documentation, a training-data summary, a copyright policy, plus evaluations above 10²⁵ FLOPs. Transparency rules apply from August 2026. The 2026 AI Omnibus moved high-risk rules to December 2027 and August 2028. Top fines: EUR 35M or 7% of turnover."

<details>
<summary><strong>Go deeper</strong> — the full timeline · what the Omnibus changed</summary>

| Date | What applies |
|---|---|
| 1 August 2024 | the Act enters into force (Regulation (EU) 2024/1689) |
| 2 February 2025 | definitions, AI literacy and the bans |
| 2 August 2025 | GPAI provider duties; national authorities and the EU AI Board in place. A voluntary GPAI Code of Practice (July 2025) shows one way to comply |
| 2 August 2026 | most rules, including transparency (Article 50); enforcement starts, including the Commission's power to fine GPAI providers |
| 2 December 2026 | bans on AI generating non-consensual sexual deepfakes and child sexual abuse material; deadline for marking content from systems already on the market |
| 2 August 2027 | GPAI models placed on the market before 2 August 2025 must comply; each member state runs at least one regulatory sandbox |
| 2 December 2027 | high-risk systems in Annex III |
| 2 August 2028 | high-risk AI in products covered by Annex I |

**The AI Omnibus** (Regulation (EU) 2026/1744 of 8 July 2026, in force 27 July 2026) also extended small-company relief to small mid-caps, created an EU-level sandbox, allowed processing sensitive personal data to detect and correct bias, simplified AI-literacy and registration duties, and gave the EU AI Office more oversight of systems built on general-purpose models inside large platforms.

*Sources: the European Commission's AI Act Service Desk timeline and "AI Omnibus enters into force" notice; the Council press release of 29 June 2026; checked 4 December 2026.*

</details>

### 7.2 What other rules and principles should you know?

**In short:** Outside the EU there is no single AI law. The US runs on an executive order and state laws, the UK on voluntary pre-release testing, and China on filing and labelling. Company principles and alignment training shape models before any law does.

**Snapshot — other rules, as of December 2026:**

| Where | Status |
|---|---|
| US, federal | No general AI statute. Executive Order 14365 (11 December 2025) seeks a national framework that pre-empts state AI laws, but it binds federal agencies, not states or companies; its March 2026 proposal to Congress has not become law, and no state AI law had been struck down under it as of November 2026 |
| California | SB 53, the frontier-AI transparency law, since 1 January 2026: developers training above 10²⁶ operations publish transparency reports and report critical safety incidents within 15 days; large ones (over USD 500M revenue) also publish a frontier-AI safety framework. Whistle-blowers are protected; fines reach USD 1M per violation |
| Colorado | repealed its 2024 AI Act before it took effect; SB 26-189 (signed 14 May 2026) requires notice before automated consequential decisions, an explanation of adverse outcomes within 30 days and a path to human review, from 1 January 2027 |
| UK | the AI Security Institute (renamed from AI Safety Institute in February 2025) tests frontier models before release, with the labs' cooperation |
| China | generative AI services file with the Cyberspace Administration of China; visible and metadata labels on AI-generated content since 1 September 2025 |
| Industry | the Frontier Model Forum (2023: Anthropic, Google, Microsoft, OpenAI; Amazon and Meta joined in 2024) shares safety practice; most labs publish their own frontier-safety frameworks |

- **Google's AI Principles:** the 2018 list (seven aims, plus pledges not to build AI for weapons or for surveillance that breaks accepted norms) was rewritten in February 2025. The pledges were removed; the current framing is to pursue AI where the likely benefits substantially exceed the foreseeable risks, consistent with international law and human rights.
- **Alignment comes first:** RLHF, Constitutional AI, DPO, RLAIF and RLVR train a model's behaviour before you deploy it; red-teaming tests it ([Ch 17 §5.5](#content/17_llm), [§5.6](#content/17_llm) and [§9](#content/17_llm)).
- **Responsible AI in your app:** privacy, bias tests, transparency (citations, "this is an AI") and a human approving consequential actions ([Ch 17b §11.4](#content/17b_llm_applications)).
- **Why it matters:** an interviewer expects you to know which rule binds the model maker and which binds you.
- **Rule of thumb:** design to the strictest market you sell into, and keep the paper trail: model or system card, eval report, logs.

**Example —** "We pre-screen job applicants with a frontier model, in Berlin and in Denver. What applies?"

| Rule | Who it binds | What you must do | From |
|---|---|---|---|
| EU AI Act, Annex III (employment) | you, as provider or deployer | risk management, logging, human oversight, registration | 2 December 2027 |
| Colorado SB 26-189 | you, as deployer | notice before use, explain rejections within 30 days, human review where reasonable | 1 January 2027 |
| California SB 53 | the model's developer, not you | nothing directly; ask the vendor for its transparency report | already applies |

> **Gotchas**
> - Quoting Google's 2018 principles as current: say "revised in February 2025".
> - Saying the US has "an AI Act", or that Executive Order 14365 has already overridden state laws.
> - Reading SB 53 as a duty on app builders: it targets frontier-model developers.
> - Treating the vendor's alignment training as your guardrail: your app still needs its own checks ([Ch 17b §11.3](#content/17b_llm_applications)).

> **30-second answer:** "The US has no federal AI law: Executive Order 14365 pushes for pre-emption, but state laws such as California's SB 53 for frontier developers and Colorado's automated-decision law still apply. The UK tests models through its AI Security Institute; China requires filing and labels. Google revised its AI Principles in 2025 to a benefits-versus-risks test."

<details>
<summary><strong>Go deeper</strong> — alignment techniques in one line each · Google's 2018 list</summary>

| Technique | How it works |
|---|---|
| RLHF | people rank answers → train a reward model → fine-tune the LLM to maximise that reward (PPO) |
| Constitutional AI | the model critiques and revises its own answers against written principles, with little per-example human labelling |
| DPO | skips the reward model and trains directly on (preferred, rejected) answer pairs |
| RLAIF | AI-generated preference labels replace human ones, for scale |
| RLVR / GRPO | the reward comes from a program that checks the answer (unit tests, a maths checker): how reasoning models are trained |
| Red-teaming | people and tools attack the model before release |

Each is taught step by step in [Ch 17 §5.5–5.6 and §9](#content/17_llm).

**Google's 2018 AI Principles** (historical): be socially beneficial; avoid creating or reinforcing unfair bias; be built and tested for safety; be accountable to people; incorporate privacy design principles; uphold high standards of scientific excellence; be made available for uses that accord with these principles.

</details>

### Check yourself

<details>
<summary><strong>Q1 · A colleague says "the EU's high-risk rules start in August 2026, so our CV-screening feature must comply now". Correct them.</strong></summary>

That was the original date. The 2026 AI Omnibus moved Annex III high-risk rules, which include hiring, to 2 December 2027 (and high-risk AI inside products to 2 August 2028). What does apply already: the bans, GPAI duties for model providers, and transparency duties since 2 August 2026 (§7.1).

</details>

<details>
<summary><strong>Q2 · What does a general-purpose model provider owe under the EU AI Act, and what extra applies above 10²⁵ FLOPs?</strong></summary>

Since 2 August 2025: technical documentation, a public summary of training content and a copyright policy. Models presumed to carry systemic risk, trained with more than 10²⁵ FLOPs, also need evaluations, serious-incident reporting and cybersecurity. Fines for GPAI breaches reach EUR 15M or 3% of worldwide turnover (§7.1).

</details>

<details>
<summary><strong>Q3 · Does California's SB 53 apply to a start-up that builds a chatbot on a vendor's frontier model?</strong></summary>

Not directly: SB 53 binds frontier developers, meaning those who train models above 10²⁶ operations, with the heaviest duties on those with over USD 500M revenue. The start-up should ask its vendor for the transparency report, and check rules that do bind deployers, such as Colorado's automated-decision law or the EU AI Act (§7.2).

</details>

<details>
<summary><strong>Q4 · An interviewer asks you to recite Google's AI Principles. What do you say?</strong></summary>

Say that the 2018 list of seven aims, with explicit pledges against weapons and surveillance, was revised in February 2025: the pledges were removed and the framing became pursuing AI where likely benefits substantially exceed foreseeable risks, consistent with international law and human rights. Quote 2018 as history (§7.2).

</details>

## 8 · Google's AI Stack

Google is the one company that builds all three layers of an AI system: the models, the platform you build and run agents on, and the chips underneath. Interviewers at Google expect you to name each layer and its parts.

### 8.1 What is in Google's 2026 AI stack?

**In short:** Three layers: **models** (Gemini 4, Gemini Nano, Gemma 4, media models), a **platform** to build, run and govern agents (Gemini Enterprise Agent Platform, Vertex AI's successor since 22 April 2026), and **chips** (TPU7x "Ironwood"). Name the layer first. Deep dive: [Ch 30](#content/30_google_ml_ecosystem).

![Google's AI stack in three layers, December 2026. Layer 1, models: Gemini 4 Carbon, Neon and Hydrogen, from deepest reasoning to fastest; Gemini 3.5 Flash-Lite, the cheapest; Gemini Nano on device; Gemma 4 open weights; media models Nano Banana for images, Omni and Veo for video, Gemini 4 Live for voice and Lyria for music. Layer 2, the platform: Gemini Enterprise Agent Platform, formerly Vertex AI, since 22 April 2026, in four blocks: Build (ADK, Agent Studio, Model Garden with over 200 models), Run (Agent Runtime with sessions, Memory Bank and Agent Sandbox), Govern (Agent Identity, Registry, Gateway with Model Armor), Measure (Evaluation, Simulation, Observability); employees use the agents in the Gemini Enterprise app, and A2A and MCP are supported. Layer 3, chips: TPU7x Ironwood with 4,614 FP8 TFLOPS per chip, 192 GiB of HBM at 7.38 TB/s, and 9,216 chips a pod for about 42.5 exaFLOPS; TPU 8t for training and TPU 8i for serving were announced in April 2026.](diagrams/ls20_s8_google_stack.svg)

*Models, platform, chips: Google owns all three, and most interview questions sit in one of them.*

- **Models:** Gemini 4 Carbon (deep, long work), Neon (interactive coding) and Hydrogen (fast default) share one request format, window and tool set, so you can plan on Carbon and hand the edits to Hydrogen. Flash-Lite does bulk work; Nano runs on Android; Gemma 4 is open (Apache 2.0).
- **Build:** the **Agent Development Kit (ADK)**, open source and code-first ([Ch 19 §4.3](#content/19_ai_frameworks)), or low-code **Agent Studio**, which exports to ADK. **Model Garden** offers 200+ models, Claude included.
- **Run:** **Agent Runtime** (formerly Agent Engine) hosts agents that keep state for days, with **Memory Bank** for long-term memory and **Agent Sandbox** for model-written code.
- **Govern and measure:** **Agent Identity** gives each agent its own permissions; **Agent Registry** lists agents, tools and MCP servers; **Agent Gateway** with **Model Armor** enforces policy. Evaluation, Simulation and Observability test and trace agents.
- **Chips:** TPU7x Ironwood, the latest TPU on Google Cloud: 4,614 FP8 TFLOPS and 192 GiB per chip. TPU 8t and 8i were announced in April 2026. TPUs against GPUs: [Ch 29](#content/29_gpus_tpus_infrastructure).
- **Why it matters:** "how would you build this on Google Cloud?" is a standard design question, and "Vertex AI" alone is now an out-of-date answer.
- **Rule of thumb:** ADK to build, Agent Runtime to run, Agent Identity and Gateway to govern, the Gemini Enterprise app to reach employees.

**Example —** the IT-help assistant on Google's stack:

| Need | Google piece | Detail |
|---|---|---|
| Answer most questions | Gemini 4 Hydrogen | 14M × 1.50 + 0.6M × 7.50 = USD 25.50 a day at list price |
| Hard cases | Gemini 4 Carbon | escalate when Hydrogen isn't confident ([Ch 17b §1.3](#content/17b_llm_applications)) |
| Tools: ticket status, password reset | ADK agent, deployed to Agent Runtime | sessions and Memory Bank keep the conversation |
| Only reset the caller's own password | Agent Identity, Agent Gateway | the agent's own identity, deny by default |
| Block injected instructions in articles | Model Armor | screens inputs and outputs ([Ch 17b §11.3](#content/17b_llm_applications)) |
| Run the 150-case golden set | Agent Evaluation, Simulation | before every release |

**Snapshot — TPUs per chip, as of December 2026** (Google Cloud TPU7x documentation, updated 18 November 2026):

| Spec | TPU v5p | TPU v6e (Trillium) | TPU7x (Ironwood) |
|---|---|---|---|
| Peak FP8 TFLOPS | 459 | 918 | 4,614 |
| Peak BF16 TFLOPS | 459 | 918 | 2,307 |
| HBM | 95 GiB | 32 GiB | 192 GiB |
| HBM bandwidth | 2.77 TB/s | 1.64 TB/s | 7.38 TB/s |
| Chips per pod | 8,960 | 256 | 9,216 |

*Pod compute = chips × compute per chip = 9,216 × 4,614 TFLOPS ≈ 42.5 exaFLOPS (FP8): about 10× v5p's FP8 per chip and 6× Trillium's memory.*

> **Gotchas**
> - Saying only "Vertex AI": it ships as Gemini Enterprise Agent Platform. Old names survive in places, such as the ADK command-line target `agent_engine`.
> - Quoting Gemini 4 Argon as current: it is deprecated, and its requests route to Carbon from 15 December 2026.
> - Comparing chips at different precisions: Ironwood's 4,614 TFLOPS is FP8; its BF16 peak is half that. Peak is not delivered throughput.
> - Mixing up Gemini Nano (closed, on device) and Gemma (open weights you run yourself).
> - Assuming TensorFlow on Ironwood: TPU7x supports JAX and PyTorch, not TensorFlow.

> **30-second answer:** "Google owns three layers. Models: Gemini 4 Carbon, Neon and Hydrogen, plus Flash-Lite, Nano, Gemma 4 and media models. Platform: Gemini Enterprise Agent Platform, Vertex AI's successor since April 2026 — ADK to build, Agent Runtime to run, Agent Identity and Gateway to govern. Chips: TPU7x Ironwood, 9,216 chips a pod, about 42.5 exaFLOPS FP8."

<details>
<summary><strong>Go deeper</strong> — Ironwood's design · who uses TPUs · Google papers to know</summary>

**Ironwood's design.** Each TPU7x chip has two chiplets, each with one TensorCore, two SparseCores and 96 GiB of HBM, joined by a fast die-to-die link; JAX sees each chip as two devices. Chips link in 4 × 4 × 4 cubes; a full pod is 144 cubes. Design for TPUs, and how they differ from GPUs, is in [Ch 29](#content/29_gpus_tpus_infrastructure).

**Who uses TPUs.** In October 2025 Anthropic announced it would use up to one million TPUs, bringing well over a gigawatt of capacity online in 2026. Apple pre-trained its third-generation foundation models (June 2026) on Cloud TPUs.

**Google papers interviewers like:**

| Paper | Year | Idea |
|---|---|---|
| Attention Is All You Need | 2017 | the Transformer |
| BERT | 2018 | bidirectional pre-training |
| T5 | 2019 | every task as text-to-text |
| Switch Transformer | 2021 | sparse mixture of experts at trillion-parameter scale |
| Chain-of-Thought Prompting | 2022 | step-by-step reasoning from prompting alone |
| Chinchilla (DeepMind) | 2022 | the compute-optimal ratio of data to parameters |
| Gemini technical reports | 2023– | native multimodality, long context, sparse MoE |

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic "Google's AI Engineer Stack: Vertex AI is now Gemini Enterprise Agent Platform", as of November 2026: the names changed at Google Cloud Next, 22 April 2026. Four platform layers: Model Garden (Gemini, Gemma, Claude, 200+ models); Build (ADK in Python, TypeScript, Go and Java; low-code Agent Studio); Run (Agent Runtime, formerly Agent Engine, with sessions, Memory Bank and long-running agents); Govern and Measure (Agent Identity, Registry, Gateway, Agent Evaluation, Observability), plus the classic MLOps services Pipelines, Feature Store and Model Registry. An ADK agent is name + model + instruction + tools, deployed with adk deploy agent_engine. Pick by question: multi-agent on Google Cloud, ADK and Agent Runtime; an AI feature inside an app, Genkit; a neutral multi-cloud framework, LangChain or LangGraph; low-code, Agent Studio. Trap: old names live on — the CLI says agent_engine and the API resource is ReasoningEngine.](diagrams/fw19_info_google_agent_platform_ai.png)

*Snapshot from November 2026. The platform layers still hold; for a new agent, start from Gemini 4 Hydrogen rather than the model named in the card's example.*

</details>

### Check yourself

<details>
<summary><strong>Q1 · "How would you build and run a multi-agent help-desk system on Google Cloud?" Which pieces do you name?</strong></summary>

Gemini 4 Hydrogen for most turns and Carbon for hard ones; ADK (or Agent Studio) to build the agents; Agent Runtime with sessions and Memory Bank to run them; Agent Identity, Registry and Gateway with Model Armor to govern them; Agent Evaluation and Observability to test and trace them; A2A between agents and MCP to tools (§8.1).

</details>

<details>
<summary><strong>Q2 · How do you get Ironwood's 42.5 exaFLOPS, and why shouldn't you compare it directly with a BF16 number?</strong></summary>

Pod compute = chips × compute per chip = 9,216 × 4,614 TFLOPS ≈ 42.5 exaFLOPS, at FP8. Ironwood's BF16 peak is 2,307 TFLOPS a chip, half the FP8 figure, so compare chips at the same precision, and remember that peak numbers are not what a real workload sustains (§8.1).

</details>

<details>
<summary><strong>Q3 · What is the difference between Gemini Nano and Gemma 4?</strong></summary>

Gemini Nano is Google's closed on-device model, shipped inside Android through AICore and reached through the ML Kit GenAI APIs. Gemma 4 is a family of open-weight models (Apache 2.0) that you download, fine-tune and run anywhere; Gemini Nano 4 is built on Gemma 4's architecture (§8.1, §5.2).

</details>

---

# Part C — Reference

The counterweight to the hype, the common mistakes, practice questions and the points to remember.

## 9 · Quick Reference

Everything to revise from before an interview. Names and numbers are dated December 2026; the shapes behind them last much longer.

### 9.1 What's not new — and still wins?

**In short:** Many production systems still run classical machine learning, because on tabular data, ranking and forecasting it is faster, cheaper, easier to debug and good enough. Add an LLM only where its extra quality pays for its latency and cost.

![Table "What is not new, and still wins": click-through-rate prediction at web scale, gradient-boosted trees (XGBoost, LightGBM); tabular fraud detection, XGBoost plus feature engineering; recommender candidate generation, two-tower retrieval plus approximate nearest-neighbour search; time-series forecasting, Prophet, classical statsmodels or lightweight transformers; search ranking, LambdaMART plus neural rerankers, not LLMs. Quote: start with the simplest classical approach that solves the problem, measure baseline quality, and only add an LLM where the marginal quality justifies the latency and cost.](diagrams/land20x_classicalml_ai.png)

*Five jobs where a classical model is still the production default.*

- **Tabular data:** gradient-boosted trees still beat fine-tuned LLMs on most tabular problems, at a tiny fraction of the cost ([Ch 27 §6.4](#content/27_practical_ml)).
- **Ranking and recommendation:** two-tower retrieval with nearest-neighbour search, then a learned ranker; LLMs at most rerank the top few ([Ch 28 §28.8](#content/28_semantic_search)).
- **Forecasting:** statistical models and small, purpose-built networks are cheap, explainable and easy to monitor.
- **Where LLMs win:** open-ended language, unstructured documents, tasks with no labelled data, and as a fallback for the long tail.
- **Hybrids are common:** an LLM turns messy text into features (a ticket's category, a merchant description's meaning) and a classical model makes the fast decision on them.
- **Why it matters:** latency budgets of milliseconds and volumes of thousands of requests a second rule out a model call per request.
- **Rule of thumb:** baseline first, measure, then add an LLM only where the gain is worth the latency and cost.

**Example —** a card network scores 10,000 transactions a second for fraud. Sending each as 500 tokens to the cheapest tier (USD 0.10 per million input tokens):

| Approach | Work per day | Cost per day | Latency |
|---|---|---|---|
| LLM per transaction | 10,000 × 500 × 86,400 = 432 billion tokens | 432,000 × 0.10 = USD 43,200, input alone | hundreds of milliseconds |
| Gradient-boosted trees | 864 million predictions on CPUs | a small CPU bill | well under a millisecond |

> **Gotchas**
> - Jumping straight to "use a Transformer" without a baseline is a red flag in interviews.
> - Using an LLM where a lookup table or a rule would do.
> - Forgetting that an LLM adds a vendor, a latency tail and a new failure mode to every request.

> **30-second answer:** "I start with the simplest approach that solves the problem — often gradient-boosted trees or a two-tower retriever — measure the baseline, and add an LLM only where the extra quality justifies its latency and cost, for example for messy text or the long tail."

### 9.2 Pitfalls: what do people get wrong?

Fourteen common mistakes, each with the fix and the section that teaches it.

| Mistake | Why it's wrong | Do this instead |
|---|---|---|
| High reasoning effort for everything | thinking tokens bill as output and add latency, with no gain on easy tasks | start low, raise the effort only on slices where evals show a gain (§2.1) |
| Citing MMLU, HumanEval, GPQA or SWE-bench Verified | saturated or retired: they no longer separate models | cite a current benchmark with version, harness, source and date (§6.3) |
| Memorising leaderboard digits | they change monthly, and gaps at the top sit inside the error bars | learn the shape of the field; re-run your own eval (§6.3) |
| Comparing scores from different harnesses or versions | ARC-AGI-3 (GPT-6.2 Astra, max effort) moves from 70.3% to 100% on the harness alone | compare like with like: model, harness, effort, version (§4.1, §6.3) |
| "Prices fall 13× a year, so our bill will shrink" | tokens per task grow faster: reasoning, long context, agents | route to cheap tiers, cache, batch; budget for more tokens (§6.1) |
| Long context instead of retrieval | costly per question, stale, no citations, weak recall in the middle | long context for one-off documents, RAG for repeated questions (§6.2) |
| Quoting the pre-Omnibus EU dates | high-risk rules moved to 2 December 2027 and 2 August 2028 | quote the amended timeline, with its date (§7.1) |
| Google's 2018 AI Principles as current | revised in February 2025; the weapons and surveillance pledges were removed | cite the 2025 benefits-versus-risks framing (§7.2) |
| Computer use where an API exists | slow, costly per step, fragile, and errors compound | call the API; keep computer use for legacy apps, sandboxed (§4.2) |
| Skipping classical ML | trees and two-tower models win on tabular data and ranking | baseline first (§9.1) |
| Ignoring open weights | at high volume, self-hosted open models can be far cheaper | price both on your own traffic, and check the licence (§3.1) |
| Confusing video generation with video understanding | Veo makes clips; Gemini 4 reads them | different products, different designs (§5.1) |
| One vendor, no fallback | Sora's API shut in September 2026, Project Mariner in May 2026, Veo 3.1's API preview in October 2026 | your own interface over two vendors, plus an eval set to re-qualify (§5.1) |
| Saying only "Vertex AI" | it ships as Gemini Enterprise Agent Platform since April 2026 | name the layer and the current product (§8.1) |

### 9.3 Review questions: can you answer these?

Answer each one in your head before you open it. R1–R9 cover Part A, R10–R24 Part B and the reference.

**Part A — models and capabilities**

<details>
<summary><strong>R1 · Walk me through the frontier line-up as of December 2026.</strong></summary>

Three closed labs, each with tiers. OpenAI: GPT-6.2 Astra (USD 8 in, 40 out per million tokens), GPT-6.2 Sol (2 / 10) and GPT-6 Luna (0.10 / 0.50). Anthropic: Claude Fable 5.2 (8 / 40), Opus 5.5 (4 / 20, its suggested starting model), Sonnet 5.5 and Haiku 5.5. Google: Gemini 4 Carbon (4 / 20), Neon, Hydrogen and Gemini 3.5 Flash-Lite. Plus SpaceXSI's Grok 4.7. Nearly all have about 1M-token windows and an effort dial, and the leader depends on the test: Gemini 4 Carbon tops Arena text, Claude Fable 5.2 the Artificial Analysis index and ARC-AGI-3. So choose on price, latency, ecosystem and your own eval (§1.1, §6.3).

</details>

<details>
<summary><strong>R2 · How do you pick a model for a job?</strong></summary>

Branch on the task. Real-time mobile features: an on-device model (Gemini Nano, Apple's Foundation Models, Gemma 4 E2B). High-volume classification: the cheapest tier or self-hosted open weights. Multi-file code: a top coding model inside an agent harness. Hard science: a top tier with the effort raised. Voice: a full-duplex voice model. Privacy or sovereignty: open weights you host. Default to a fast mid tier at low effort, and move up only where evals show the cheaper choice falls short (§1.2).

</details>

<details>
<summary><strong>R3 · Name three places where high reasoning effort is the wrong choice.</strong></summary>

Simple lookups and FAQ answers, high-volume classification, and real-time voice; often creative writing too. Thinking tokens are billed as output and add seconds of latency, and on easy tasks they buy no accuracy. Keep effort low by default and raise it only for the slices where your evals show a gain (§2.1; [Ch 17b §2.3](#content/17b_llm_applications)).

</details>

<details>
<summary><strong>R4 · When does spending more compute at answer time beat a bigger model?</strong></summary>

On hard, checkable, multi-step work such as maths, code and planning: letting a model think longer can beat a much larger model, with diminishing returns as the budget grows. Every 2026 flagship exposes this as an effort setting. On simple questions the extra tokens only add cost and latency (§2.1; [Ch 17 §10.1](#content/17_llm)).

</details>

<details>
<summary><strong>R5 · A 397B-total, 17B-active mixture-of-experts model against a 31B dense model: which needs more memory, and which does more compute per token?</strong></summary>

Memory follows *total* parameters: at 4 bits, 397 × 4 ÷ 8 ≈ 198.5 GB against 15.5 GB, about 13× more for the MoE. Compute per token follows *active* parameters: 17B against 31B, so the MoE does about 0.55× the work. It is cheap per token but expensive to host (§3.1; [Ch 17 §7.6](#content/17_llm)).

</details>

<details>
<summary><strong>R6 · When do you choose an open-weight model over a closed API?</strong></summary>

For privacy and data sovereignty, very high volume where token cost dominates, deep fine-tuning or distillation, and reproducible research, after checking the licence (DeepSeek V4 is MIT; Gemma 4 and gpt-oss are Apache 2.0; others have custom terms). Choose a closed API for zero operations, the newest frontier reasoning and quick model swaps. Many stacks blend both: open weights for routine traffic, an API for the hard tail (§3.1).

</details>

<details>
<summary><strong>R7 · Why did OpenAI stop reporting SWE-bench Verified, and what happened to SWE-bench Pro?</strong></summary>

In February 2026 OpenAI found that many audited Verified tasks had tests that reject correct fixes, and that frontier models could reproduce the reference patches, so rising scores reflected exposure rather than skill. It recommended SWE-bench Pro instead, then on 8 July 2026 estimated that about 30% of Pro's tasks were broken and retracted that advice. Coding-agent claims now cite Terminal-Bench-style tasks, read with their error bars (§4.1).

</details>

<details>
<summary><strong>R8 · An interviewer asks which model is best at coding. You don't remember the latest scores. What do you say?</strong></summary>

That coding results belong to model × harness × effort, not the model alone. Name a current benchmark and its shape: on Terminal-Bench 4.1 (66 tasks) a router over several models led at 71.2% in November 2026, the best single models at about 66%, and the leaderboard's error bars (about ±3 points) barely overlap, so the lead is small. Then say how you would test candidates on your own repository and tasks (§4.1, §6.3).

</details>

<details>
<summary><strong>R9 · A teammate proposes a computer-use agent to handle customer login. Critique it.</strong></summary>

Login already has an API or single sign-on, so use it. Computer use is slow, costs tokens on every screenshot, breaks when the page changes, and its errors compound: 99% per step gives about 74% over 30 steps. A login flow is also high-risk: credentials on screen and pages that can carry injected instructions. Keep computer use for legacy apps with no API, in a sandboxed machine, with approval for risky steps (§4.2; [Ch 18 §7](#content/18_ai_agents)).

</details>

**Part B — economics, rules and Google**

<details>
<summary><strong>R10 · How has voice AI changed, and why does it matter for a phone agent?</strong></summary>

Early assistants chained speech-to-text, an LLM and text-to-speech: seconds of lag, and the tone of voice was lost. Current voice models are one full-duplex model that listens while it speaks, handles interruptions and answers in a few hundred milliseconds, often handing hard questions to a reasoning model in the background. That is what makes phone agents usable; price both the per-minute voice layer and the reasoning tokens (§5.1).

</details>

<details>
<summary><strong>R11 · How does 4-bit quantisation get a 7B model onto a phone, and what do phones actually ship?</strong></summary>

Weight memory = parameters × bits ÷ 8: 7 × 32 ÷ 8 = 28 GB at FP32 but 7 × 4 ÷ 8 = 3.5 GB at 4 bits, 8× smaller, and the NPU runs it. In practice phones ship smaller models: Apple's AFM 3 Core is 3B, Gemini Nano runs through Android's AICore, Phi Silica on Copilot+ PCs. The winning pattern is local-first with a cloud fallback (§5.2; [Ch 17c §4.1](#content/17c_llm_systems)).

</details>

<details>
<summary><strong>R12 · Design a Google Photos feature that answers natural-language questions about a user's library.</strong></summary>

Embed photos with a vision-language encoder into a vector index; embed the question into the same space and retrieve the top matches, filtered to what this user may see (hidden photos excluded). Send the retrieved photos and the question to a multimodal Gemini 4 model, Hydrogen by default and Carbon for hard questions. Answer simple searches with Gemini Nano on the device for privacy and speed. Measure retrieval recall, answer accuracy, p95 latency and satisfaction (§5.2, §8.1).

</details>

<details>
<summary><strong>R13 · The price of a fixed capability falls about 13× a year, but your bill went up. Resolve the paradox.</strong></summary>

The price per token for the *same* quality fell, but tokens per task grew faster: reasoning models bill thinking as output, contexts grew, and features became agents making many calls. IT-help's chat costs USD 34 a day; as an 8-call agent it costs USD 432, 12.7×, exactly a year of decline. Route easy traffic to cheap tiers, cache and batch (§6.1).

</details>

<details>
<summary><strong>R14 · If capability keeps getting cheaper, what changes in system design?</strong></summary>

Patterns that were too expensive become routine: agent loops with dozens of calls, hybrid retrieval with a cross-encoder reranker, multi-agent review, long thinking on hard cases. Design for more calls and more context per task, but keep routing easy traffic to cheap tiers, because the best model's price has not fallen the same way (§6.1).

</details>

<details>
<summary><strong>R15 · Llama 4 Scout advertises a 10M-token context. What does that unlock, and what doesn't it solve?</strong></summary>

It lets you send very large inputs in one call: a huge code base or document set. It doesn't solve cost (every token is paid on every call), latency, freshness, per-user permissions or recall: Scout was trained at 256K, and accuracy drops for facts in the middle long before the limit. Test at the length you'll use, and keep RAG for repeated questions (§6.2; [Ch 17b §3.1](#content/17b_llm_applications)).

</details>

<details>
<summary><strong>R16 · What's wrong with citing MMLU or HumanEval in 2026, and what do you cite instead?</strong></summary>

They are saturated: top models have scored above 90% for years, so they no longer separate models, and GPQA Diamond and ARC-AGI-2 have joined them. Cite a current benchmark with version, harness, source and date — Terminal-Bench 4.1, ARC-AGI-3, Humanity's Last Exam, Arena or the Artificial Analysis index — and then say what your own eval would measure (§6.3).

</details>

<details>
<summary><strong>R17 · On ARC-AGI-3, GPT-6.2 Astra at max effort scores 70.3% in the standard harness and 100% with its provider's adapter. What does that tell you?</strong></summary>

For agents the harness — tools, prompts, memory, retries — moves the score as much as the model. When reading leaderboards, compare only results with the same harness and effort. When building, invest in your own harness and evaluate the whole system, not just the model (§6.3, §4.1).

</details>

<details>
<summary><strong>R18 · Name three obligations a foundation-model provider has under the EU AI Act, their dates, and what the 2026 AI Omnibus changed.</strong></summary>

Since 2 August 2025: technical documentation, a public summary of training content and a copyright policy, plus evaluations, incident reporting and cybersecurity above 10²⁵ training FLOPs. Since 2 August 2026 the Commission can fine GPAI providers (up to EUR 15M or 3%), and models on the market before August 2025 must comply by 2 August 2027. The Omnibus moved high-risk rules to 2 December 2027 (Annex III) and 2 August 2028 (products) and added bans on non-consensual sexual deepfakes and child abuse material from 2 December 2026 (§7.1).

</details>

<details>
<summary><strong>R19 · Your company sells an AI hiring tool in the EU, California and Colorado. What applies?</strong></summary>

In the EU, hiring is high-risk under Annex III from 2 December 2027: risk management, logging, human oversight and registration; transparency duties already apply. In Colorado, SB 26-189 from 1 January 2027: notice before use, an explanation of rejections within 30 days and a path to human review. California's SB 53 binds the frontier-model developer, not you: ask your vendor for its transparency report (§7.1, §7.2).

</details>

<details>
<summary><strong>R20 · Walk through RLHF, Constitutional AI, DPO, RLAIF and RLVR. What did each fix?</strong></summary>

RLHF trains a reward model from human rankings and optimises against it with PPO: effective but costly and unstable. Constitutional AI replaces much of the human harm labelling with written principles the model critiques itself against. DPO drops the reward model and the RL loop, training directly on preferred and rejected pairs. RLAIF uses AI labels for scale. RLVR rewards answers a program can check, such as tests or maths, which is how reasoning models are trained (§7.2; [Ch 17 §5.5](#content/17_llm) and [§9](#content/17_llm)).

</details>

<details>
<summary><strong>R21 · Describe Google's AI stack in three layers.</strong></summary>

Models: Gemini 4 Carbon, Neon and Hydrogen, Gemini 3.5 Flash-Lite, Gemini Nano on device, Gemma 4 open weights, and media models (Nano Banana, Omni, Veo, Gemini 4 Live, Lyria). Platform: Gemini Enterprise Agent Platform, Vertex AI's successor since April 2026 — ADK and Agent Studio to build, Agent Runtime with Memory Bank to run, Agent Identity, Registry and Gateway to govern, Evaluation and Observability to measure. Chips: TPU7x Ironwood, 9,216 chips a pod, about 42.5 exaFLOPS at FP8 (§8.1).

</details>

<details>
<summary><strong>R22 · Why is "use Gemini 4 Hydrogen" usually a better production answer than "use Gemini 4 Carbon"?</strong></summary>

Hydrogen costs USD 1.50 in and 7.50 out per million tokens against Carbon's 4 and 20, and answers faster; most production traffic is routine. The models share one request format, window and tools, so you can send the hard cases to Carbon and keep the rest on Hydrogen. Let evals, not instinct, decide where each slice goes (§8.1; [Ch 17b §1.3](#content/17b_llm_applications)).

</details>

<details>
<summary><strong>R23 · How do you keep up with AI without memorising leaderboards?</strong></summary>

With habits: read release notes from the main labs and frameworks, a few papers or newsletters a week, re-run new models on your own golden set before trusting public scores, build small prototypes and write up what you learn. Memorise the shape of the field and date every number. In an interview, give one recent thing you tried and what you found (§6.3).

</details>

<details>
<summary><strong>R24 · When would you not use an LLM at all?</strong></summary>

When a classical model or a rule solves the problem: tabular prediction such as fraud or click-through rate (gradient-boosted trees), candidate retrieval (two-tower models), forecasting, or anything with a millisecond budget at thousands of requests a second. Scoring 10,000 transactions a second with even the cheapest LLM would cost about USD 43,200 a day in input tokens alone (§9.1).

</details>

### 9.4 Key takeaways: what must you remember?

- **The frontier is plural and tiered.** OpenAI, Anthropic and Google each sell a top, a mid and a cheap tier with about 1M-token windows; the leader changes with the benchmark, so pick on price, latency and your own eval (§1).
- **Reasoning is a dial, not a product.** Thinking tokens bill as output: raise the effort only where a wrong answer is expensive (§2).
- **Open weights trail by months, not years.** Memory follows total parameters, compute follows active ones, and licences differ (§3).
- **Agents = model × harness × effort.** SWE-bench Verified is retired and Pro contested; computer use works on short tasks and struggles on long ones (§4).
- **Generation products are short-lived.** Sora's API shut in 2026; wrap image, video and voice models behind your own interface over two vendors (§5.1).
- **On-device AI runs 2–4B-class models on the NPU.** Go local-first and send the hard tail to the cloud (§5.2).
- **Capability gets about 13× cheaper a year, but bills still rise.** Agents and reasoning multiply tokens; route, cache and batch (§6.1).
- **About 1M tokens is standard, but long context doesn't replace retrieval.** Watch price thresholds and test at real length (§6.2).
- **Benchmarks saturate, leak and break.** Give version, harness, source and date, then run your own eval (§6.3).
- **EU AI Act:** bans since 2025, GPAI duties since August 2025, transparency since August 2026, high-risk from December 2027 and August 2028 after the AI Omnibus (§7.1).
- **Outside the EU it's a patchwork:** a US executive order and state laws, UK testing, Chinese labels; Google's principles were revised in 2025 (§7.2).
- **Google's stack:** Gemini 4 models, Gemini Enterprise Agent Platform (Vertex AI's successor) and TPU7x Ironwood (§8).
- **Classical ML still wins many production jobs.** Baseline first; add an LLM where it earns its latency and cost (§9.1).

---

**Previous:** [Chapter 19b — Hands-on Lab](#content/19b_hands_on_lab) | **Next:** [Deep Learning & LLMs — Quick Revision](#content/20s_deep_learning_llms_recap)
