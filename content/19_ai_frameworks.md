# Chapter 19 — AI Frameworks and SDKs

You can build an agent with a model API and a hundred lines of your own loop. Frameworks and SDKs exist so you stop rewriting tool dispatch, state, retries, approvals and tracing on every project — but each one also adds code you must learn, debug and upgrade. Here are the ones that matter in December 2026: what each is for, the shape of its API, and how to choose, with the IT-help assistant as the running example.

![Chapter 19 map: the IT-help agent's stack, read from the bottom up. A badge on each box names the section that covers it; solid boxes are what the agent uses, dashed boxes are not needed yet. Left rail, Choose (§1): start with one raw SDK call and climb a rung only when evals or a hard need demand it. Model API (§1, §6): the openai SDK calling gpt-6.2-sol, or gpt-6-luna in the lab; open-weight models and fine-tuning come from Hugging Face. Framework (§2 to §4): LangChain create_agent with middleware (§2.1), or LlamaIndex, DSPy and Pydantic AI (§3), the OpenAI Agents SDK (§4.1), Google ADK (§4.3), Microsoft Agent Framework (§4.4) and TypeScript frameworks (§4.6). Runtime (§2.2): LangGraph under create_agent with a Postgres checkpointer, so a password reset pauses for hd-ravi and resumes on the same thread. Harness, dashed (§2.3, §4.2): not needed for a narrow task; Deep Agents and the Claude Agent SDK suit long, open-ended work. Managed platform, dashed (§4.3, §4.4, §8.1): not yet, as the agent runs as its own FastAPI service; options include Google Agent Runtime, Foundry Agent Service and Bedrock AgentCore. Right rail: multi-agent, dashed (§5), not needed; tools over MCP (§4.5): search_articles, get_service_status, check_ticket_status and start_password_reset; the decision guide (§8.1): pick by job, check lock-in, run a bake-off. Bottom band, around every layer (§7): LangSmith traces every model and tool call with OpenTelemetry, and the 150-case golden set gates CI with pass^3. Footer: build it in Ch 19b.](diagrams/fw19_map.svg)

*Read from the bottom: the IT-help agent needs only the solid layers, and each badge names the section.*

## How to read this chapter

| Part | Sections | What it gives you | Time |
|---|---|---|---|
| **A — Frameworks** | 1–4 | the landscape and how to choose; LangChain and LangGraph; LlamaIndex, DSPy and Pydantic AI; the vendor agent SDKs | ≈ 2.5 h |
| **B — Ecosystem and Tooling** | 5–7 | multi-agent frameworks, Hugging Face, tracing and evaluation tools | ≈ 0.75 h |
| **C — Reference** | 8 | how to choose and avoid lock-in, review questions, key takeaways | as needed |

Read §1 and §2 first, then the sections your stack needs. Skip the **Go deeper** and **Recap card** boxes on a first read; use Part C to revise. Runnable builds live in the lab, [Ch 19b](#content/19b_hands_on_lab); this chapter shows only short snippets where the shape of an API is the lesson.

Versions and API names were checked on 4 December 2026 against PyPI and the official docs. Frameworks change every month, so trust the decision rules more than the version numbers. Snippets are in Python; Ch 19b builds the same agent in TypeScript, and the two languages' packages have separate version numbers.

### Where this chapter fits

| Chapter | Question it answers | Covers |
|---|---|---|
| [Ch 17 — How LLMs Work](#content/17_llm) | How does it work inside? | tokens, the Transformer, generation, training |
| [Ch 17b — Building with LLMs](#content/17b_llm_applications) | How do I build a feature with it? | calling, prompting, context, RAG, tools, evals, guardrails |
| [Ch 17c — LLM Systems](#content/17c_llm_systems) | How do I serve it at scale? | batching, the KV cache in production, quantisation, serving engines |
| [Ch 18 — AI Agents](#content/18_ai_agents) | How does an agent work? | the agent loop, tools, MCP, A2A, patterns, memory |
| [Ch 18b — Agents in Production](#content/18b_agents_in_production) | How do I run an agent safely? | failure modes, agent evals, human approval, sandboxing |
| [Ch 18c — Agentic Factories](#content/18c_agentic_factories) | How do I run many agents as a production line? | stations, fix loops, human control, test gaming, metrics, scale |
| **Ch 19 — AI Frameworks and SDKs** (this one) | Which tools do I build it with? | LangChain and LangGraph, LlamaIndex, DSPy, Pydantic AI, vendor SDKs, tracing tools |
| [Ch 19b — Hands-on Lab](#content/19b_hands_on_lab) | How do I design and build it, step by step? | the IT-help assistant in TypeScript, then a PR-review agent and four more agent designs |
| [Ch 20 — The 2026 AI Landscape](#content/20_2026_landscape) | What is current? | today's models, prices, benchmarks, regulation |

Topics that Ch 19 once also taught now have one home each: prompting, structured output, RAG, evals, model access, OWASP and cost in [Ch 17b](#content/17b_llm_applications); vector search in [Ch 28](#content/28_semantic_search); serving engines in [Ch 17c §5.1](#content/17c_llm_systems); the Google stack in [Ch 20 §8.1](#content/20_2026_landscape) and [Ch 30](#content/30_google_ml_ecosystem); MLOps in [Ch 27](#content/27_practical_ml); careers in [Ch 03](#content/03_staying_relevant_ai_era).

### What you need first

- **[Ch 17b](#content/17b_llm_applications) §1, §7 and §8:** calling a model API, RAG, tool calling, and when a fixed workflow beats an agent.
- **[Ch 18](#content/18_ai_agents) Part A:** the agent loop, tool design and MCP. Those chapters teach the ideas; this one names the tools that implement them.
- **Python basics:** functions, type hints and decorators, enough to read a 10-line snippet.

### What you'll be able to do

1. Place any agent tool in one of five kinds — raw SDK, framework, runtime, harness, managed platform — and say what each kind saves you.
2. Decide whether a project needs a framework at all, and pick one with a decision table, a lock-in checklist and a bake-off on your evals.
3. Build a LangChain agent with `create_agent` and shape it with middleware: PII redaction, summarisation, call limits, fallbacks and human approval.
4. Explain how LangGraph runs a graph: state and reducers, nodes and edges, checkpoints per thread, `interrupt` and `Command`, `Send`, subgraphs and streaming.
5. Choose between `create_agent`, a hand-drawn LangGraph graph and Deep Agents, and trace any of them with LangSmith.
6. Say when LlamaIndex, DSPy or Pydantic AI fits better than LangChain.
7. Compare the OpenAI Agents SDK, the Claude Agent SDK, Google ADK and Microsoft Agent Framework on loop, tools, handoffs, approvals, tracing and deployment, and know the TypeScript options.
8. Pick tracing and evaluation tools for an LLM app or an agent.

## Contents

| Section | Topics |
|---|---|
| **Part A — Frameworks** | *≈ 2.75 h* |
| 1 · Choosing a Framework | 1.1 What does the 2026 framework landscape look like? · 1.2 Do you need a framework, and which one? |
| 2 · LangChain and LangGraph | 2.1 What does LangChain 1.x give you? · 2.2 How does LangGraph model an agent as a graph? · 2.3 When should you pick LangGraph over `create_agent`? |
| 3 · LlamaIndex, DSPy and Pydantic AI | 3.1 When does LlamaIndex fit, and what are Workflows? · 3.2 What does DSPy do differently? · 3.3 What does Pydantic AI add? |
| 4 · Vendor Agent SDKs | 4.1 How do the OpenAI Agents SDK and Agents API work? · 4.2 How does the Claude Agent SDK work? · 4.3 How does Google ADK work? · 4.4 How does Microsoft Agent Framework work? · 4.5 How do the SDKs compare? · 4.6 Which agent frameworks work in TypeScript? |
| **Part B — Ecosystem and Tooling** | *≈ 0.5 h* |
| 5 · Multi-Agent Frameworks | 5.1 When do CrewAI and similar frameworks fit? |
| 6 · Hugging Face | 6.1 What do you use Hugging Face for? |
| 7 · Observability and Evaluation Tools | 7.1 Which tools trace and evaluate LLM apps and agents? |
| **Part C — Reference** | *look things up, revise* |
| 8 · Quick Reference | 8.1 How do you choose a framework, and avoid lock-in? · 8.2 Review questions: can you answer these? · 8.3 Key takeaways: what must you remember? · 8.4 Glossary: what does each term mean? |

---

# Part A — Frameworks

The libraries and SDKs that run the model → tool → answer loop for you, and how to choose between them.

## 1 · Choosing a Framework

Dozens of libraries promise to build your agent, but they fall into a handful of kinds that do different jobs. Know the kinds first, then decide whether you need one at all.

### 1.1 What does the 2026 framework landscape look like?

**In short:** An LLM app is a stack: UI, API, the agent layer, the model, then data and quality tools. Agent tooling comes in five kinds: a raw model SDK, a **framework** you assemble, a **runtime** that makes runs durable, a **harness** that hands you a ready agent, and a **managed platform** that runs it for you.

Think of dinner: raw ingredients, a meal kit, a slow cooker that finishes while you're out, a ready meal, or a restaurant.

![Five kinds of agent tooling, as stacked bands from the most code you write to the least, with examples as of December 2026. Raw model SDK: you write the loop, tool dispatch, retries and state (openai, anthropic, google-genai). Framework: standard parts plus a basic agent loop, you assemble the agent (open source: LangChain, LlamaIndex, Pydantic AI, DSPy, CrewAI; vendor SDKs: OpenAI Agents SDK, Google ADK, Microsoft Agent Framework, AWS Strands). Runtime: durable runs that save every step, resume, pause for a human and stream (LangGraph, Temporal, Inngest). Harness: a ready agent with planning, files, sub-agents and context control (Deep Agents, Claude Agent SDK, Claude Code, GitHub Copilot CLI). Managed platform: someone else runs it, with scaling, sessions, memory and identity (AWS Bedrock AgentCore, Google Agent Runtime, Foundry Agent Service, LangSmith Deployment, OpenAI Agents API in beta). A side arrow runs from more control to less to build. Note: the kinds stack; create_agent runs on LangGraph, Deep Agents is built on LangChain, and AgentCore and Agent Runtime host any framework.](diagrams/fw19_s1_landscape.svg)

*Five kinds of agent tooling, from the most code you write to the least. The kinds stack rather than compete.*

- **Raw model SDK** (`openai`, `anthropic`, `google-genai`): you write the loop, retries and state yourself, which suits one or two calls.
- **Framework:** you assemble an agent from standard parts and a basic loop, as in LangChain, LlamaIndex, Pydantic AI, DSPy and most vendor agent SDKs (§4).
- **Runtime:** it saves the state after every step, so a run survives a crash, pauses for a person and streams progress, as in LangGraph or Temporal.
- **Harness:** the harness is everything around the model that makes it an agent ([Ch 18 §1.4](#content/18_ai_agents)). Ready-made ones, such as Deep Agents and the Claude Agent SDK, add planning, files and sub-agents.
- **Managed platform:** someone else hosts and scales the agent with sessions, memory and identity, as AWS Bedrock AgentCore, Google Agent Runtime and LangSmith Deployment do.
- **Rule of thumb:** use one tool per layer, and add a runtime only if runs must survive restarts or wait for people.

**Follow one stack.** The IT-help assistant makes one choice per layer:

| Layer | IT-help choice | Why it matters |
|---|---|---|
| UI and API | an intranet chat panel served by FastAPI | other systems call the same service |
| Agent | LangChain `create_agent` with its four tools | a standard loop with ready guardrails (§2.1) |
| Runtime | LangGraph under `create_agent`, with a Postgres checkpointer | a reset can wait for hd-ravi (§2.2) |
| Model | gpt-6.2-sol through the `openai` SDK | ≈ 7,000 input tokens a call ([Ch 17b §1.2](#content/17b_llm_applications)) |
| Data | pgvector over the 1,200 help-desk articles | answers cite real articles ([Ch 17b §7](#content/17b_llm_applications)) |
| Quality | LangSmith traces + the 150-case golden set in CI | evals gate every change ([Ch 17b §10](#content/17b_llm_applications)) |

**Then the company moves to another cloud.** Only the hosting changes, because managed platforms such as Google Agent Runtime and Bedrock AgentCore host agents built with any framework. The threads in Postgres and the tools on an MCP server stay put; §8.1 lists what else to check.

> **Gotchas**
> - **"LangChain" has three meanings:** the framework, the company or the whole family (LangGraph, LangSmith, Deep Agents), so say which one.
> - **Names change faster than kinds:** AutoGen became Microsoft Agent Framework, LangGraph Platform became LangSmith Deployment, and OpenAI retired its Assistants API and Agent Builder in 2026.
> - **Hosted tools tie you to a vendor:** a vendor SDK can call other vendors' models, but its web search, code sandbox and file search often work only with its own.

> **30-second answer:** "I sort agent tooling into five kinds: a raw model SDK, where I write the loop; a framework such as LangChain or a vendor SDK; a runtime such as LangGraph for durable runs; a ready-made harness such as Deep Agents; and a managed platform such as Bedrock AgentCore. I use one per layer, only where evals justify it."

<details>
<summary><strong>Go deeper</strong> — defaults per layer · harnesses in depth · other languages · open source or paid</summary>

**Defaults per layer** (December 2026): Gradio or Streamlit for demos and FastAPI for the service; a hosted model API, or vLLM or SGLang for open weights ([Ch 17c §5.1](#content/17c_llm_systems)); pgvector or a managed vector database ([Ch 28](#content/28_semantic_search)); one tracing tool and one eval tool (§7.1).

**Harnesses in depth.** [Ch 18 §1.4](#content/18_ai_agents) covers what a harness does and when to build or adopt one; [Ch 19b §4](#content/19b_hands_on_lab) builds a thin one.

**Other languages.** TypeScript frameworks are mapped in §4.6. Java has LangChain4j, LangGraph4j and Spring AI; Google ADK also ships for Java, Go and TypeScript, and Microsoft Agent Framework for .NET and Python.

**Open source or paid.** LangChain, LangGraph and Deep Agents are MIT-licensed (PyPI, checked 4 December 2026). LangSmith is a paid platform with a free tier, and self-hosting its Agent Server needs a LangSmith licence. With the vendor SDKs you pay for model calls and hosted tools, not for the library.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic "The AI Framework Stack" (as of Nov 2026): five layers top to bottom, UI (Gradio, Streamlit, Next.js), API (FastAPI), frameworks (LangChain + LangGraph, LlamaIndex + Workflows, Pydantic AI and Instructor, DSPy, multi-agent LangGraph, CrewAI, MS Agent Framework, Google ADK), model and inference (HF transformers, vLLM, Ollama, APIs), and data and quality tools (vector databases, experiment tracking, eval, tracing, MLOps); a restaurant analogy (UI = dining room, API = waiter, frameworks = recipes, model = stove, data and quality tools = pantry and inspectors); a pick-by-question table with one default per layer; and the trap: trying to learn every tool.](diagrams/fw19_info_framework_landscape_ai.png)

</details>

### 1.2 Do you need a framework, and which one?

**In short:** Start with the smallest thing that passes your evals, and climb one rung at a time: a raw SDK call, then `create_agent` or a vendor SDK for a tool loop, then LangGraph when the flow branches, fans out or waits, then a harness only for open-ended work.

Think of a home repair: start with a screwdriver, and rent the power drill only when the screw won't go in.

```mermaid
flowchart TD
  Q1{Tools in a loop?} -- no --> A["Raw SDK + structured output"]
  Q1 -- yes --> Q2{Long, open-ended task?}
  Q2 -- yes --> D["Harness: Deep Agents, Claude Agent SDK"]
  Q2 -- no --> Q3{Fixed steps, branches or parallel workers?}
  Q3 -- yes --> C["Runtime: a LangGraph graph"]
  Q3 -- no --> B["Framework: create_agent or a vendor SDK"]
```

*Three questions pick the rung; your job, your cloud and a bake-off then pick the product (§8.1).*

- **No framework** for one or two calls or a fixed pipeline: the raw SDK plus structured output ([Ch 17b §4.2](#content/17b_llm_applications)) is shorter and easier to debug.
- **A framework** when you need a standard tool loop, several providers behind one interface, and ready guardrails such as call limits and approvals.
- **A runtime** when the flow branches, workers run in parallel, or a run must wait for days and resume exactly.
- **A harness** when the task is long and open-ended, such as research or coding.
- **Rule of thumb:** build the golden set first ([Ch 17b §10.2](#content/17b_llm_applications)), then climb a rung only when evals or a hard requirement demand it.

**Follow one assistant as it grows.** The IT-help assistant climbs only the rungs it needs:

| Version | New need | Pick | Why it matters |
|---|---|---|---|
| v1 | answers from the 1,200 articles, with citations | raw SDK + RAG | with no loop yet, a framework adds only code |
| v2 | `check_ticket_status` and `start_password_reset` | `create_agent` with a call limit and PII redaction (§2.1) | middleware ships the guards a tool loop needs |
| v3 | hd-ravi approves every reset, sometimes hours later | approval middleware + a Postgres checkpointer (§2.2) | the run must pause and survive a restart |
| not needed | planning, files, sub-agents | no harness | the task is narrow and well defined |

**Then someone proposes a harness.** A teammate wants Deep Agents because it plans and spawns sub-agents. On a narrow task, a harness brings tools and autonomy you must then switch off ([Ch 18 §1.4](#content/18_ai_agents)), so run the 150-case golden set on both and keep the lower rung unless the scores say otherwise.

> **Gotchas**
> - **A framework before evals:** teams churn through three frameworks when the problem was the prompt or the retrieval.
> - **Multi-agent by default:** Anthropic measured agents at about 4× the tokens of a chat and multi-agent systems at about 15× (June 2025), so justify every extra agent ([Ch 18 §6.1](#content/18_ai_agents)).
> - **Unpinned versions:** a `-latest` model alias or a framework minor release can change behaviour, so pin both and rerun the golden set before you upgrade.

> **30-second answer:** "I start with no framework: a raw SDK call and a golden set. I add create_agent or a vendor SDK for a tool loop with guardrails, LangGraph when the flow branches, fans out or waits, and a harness only for open-ended work. I climb one rung at a time, only when evals show I must."

<details>
<summary><strong>Go deeper</strong> — more pitfalls · what a framework costs you</summary>

**More pitfalls**

| Pitfall | Fix |
|---|---|
| Prompts as throwaway strings | version them in a registry (LangSmith, Langfuse, MLflow) and eval every change ([Ch 17b §2.4](#content/17b_llm_applications)) |
| RAG without reranking or hybrid search | [Ch 17b §7](#content/17b_llm_applications) |
| New projects on Hugging Face TGI, archived in March 2026 | [Ch 17c §5.1](#content/17c_llm_systems) |
| No monitoring | trace every call; alert on cost, latency and quality (§7.1) |
| Mocking the model in evals | evaluate the real, pinned model; clear cached responses when the prompt or model changes |
| A tracing service your data may not enter | ask "can traces leave our network?" first |

**What a framework costs you:** an abstraction to learn; leaks when you need a provider feature the wrapper doesn't expose yet; upgrade churn (LangChain 1.0 moved the old chains and retrievers to a separate `langchain-classic` package); and deeper stack traces. **What it buys:** a tested loop, many integrations, middleware for limits and approvals, tracing hooks, and code a new teammate recognises.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Sort these into framework, runtime, harness or managed platform: LangGraph, Deep Agents, Temporal, the OpenAI Agents SDK, the Claude Agent SDK, Bedrock AgentCore.</strong></summary>

Runtimes: LangGraph and Temporal, which make runs durable, resumable and pausable. Harnesses: Deep Agents and the Claude Agent SDK, ready agents with planning, files and sub-agents. Framework: the OpenAI Agents SDK, a vendor SDK that gives you parts and a loop to assemble. Managed platform: Bedrock AgentCore, which hosts an agent built with any framework.

</details>

<details>
<summary><strong>Q2 · A teammate wants LangGraph plus CrewAI for a feature that summarises one support ticket per call. What do you say?</strong></summary>

It is one call with no tools and no loop, so the raw SDK with structured output is enough; two frameworks add dependencies and upgrade churn for nothing. Build a small golden set of good summaries first, and add a framework only when a real need appears, such as tools, branches or approvals.

</details>

<details>
<summary><strong>Q3 · Your company runs on AWS, and three teams build agents with three different frameworks. How do you host them all the same way?</strong></summary>

Use a managed platform that runs any framework: Amazon Bedrock AgentCore, which provides a runtime, memory, a tool gateway, identity and observability. Each team keeps its framework (Strands Agents, LangGraph, CrewAI) and gets the same hosting, identity, permissions and tracing.

</details>

<details>
<summary><strong>Q4 · Why build the golden set before you pick a framework?</strong></summary>

Without evals you can't tell whether a failure comes from the prompt, the retrieval or the framework, so teams swap frameworks to fix prompt problems. A golden set measures every change, and later shows whether moving up a rung, say from `create_agent` to a LangGraph graph, actually helps.

</details>

## 2 · LangChain and LangGraph

LangChain gives you a ready agent loop that you shape with middleware; LangGraph is the engine under it, for flows you draw yourself. Deep Agents is a ready-made harness on top, and LangSmith traces all three.

### 2.1 What does LangChain 1.x give you?

**In short:** LangChain 1.x gives you standard parts and `create_agent`, a ready tool-calling loop that runs on LangGraph. You shape that loop with **middleware**: small plug-ins that run before, after or around each model and tool call.

Think of a ready-made conveyor belt: you don't build it, you clip on stations that black out emails, count items or call an inspector.

![LangChain's create_agent loop for the IT-help assistant, with the six middleware hooks. Left, top to bottom: the user writes "I'm locked out — reset my password"; before_agent runs once per run; before_model runs before every model call; the model call is wrapped by wrap_model_call and returns an answer or tool calls; after_model runs after every response; if the reply holds tool calls, the tools (check_ticket_status, start_password_reset) run inside wrap_tool_call and the loop returns to before_model; if not, after_agent runs once and the agent returns the answer, or result["structured_response"] when response_format is set. Right: the IT-help middleware list in order, first is outermost: PIIMiddleware for email (before and after model) turns emails into [REDACTED_EMAIL]; SummarizationMiddleware (before model) summarises history over 6,000 tokens; ModelCallLimitMiddleware (before and after model) stops after 8 model calls; HumanInTheLoopMiddleware (after model) pauses before start_password_reset runs; ModelFallbackMiddleware (wrap model call) repeats a failed call on a backup model; ToolRetryMiddleware (wrap tool call) retries a ticket API timeout with backoff. Note: before hooks run in list order, after hooks in reverse, wrap hooks nest.](diagrams/fw19_s2_middleware.svg)

*One loop, six hooks: each middleware plugs into the hooks it needs, and list order decides who runs first.*

- **One call builds an agent.** `create_agent` takes a model string such as `"openai:gpt-6.2-sol"`, typed Python functions as tools, a system prompt and a list of middleware.
- **Six hooks carry the middleware.** `before_agent` and `after_agent` run once per run, `before_model` and `after_model` at every model call, and `wrap_model_call` and `wrap_tool_call` around each call.
- **Typed output takes one argument.** Pass `response_format=YourSchema` and read `result["structured_response"]` ([Ch 17b §4.2](#content/17b_llm_applications)).
- **Retrieval is just a tool.** Wrap your vector search in a tool, and the agent decides when to search.
- **Rule of thumb:** give every agent a call limit from day one, and add PII redaction and human approval before any write tool goes live.

The IT-help agent keeps its guardrails in one reviewable list (full build: [Ch 19b §4.1](#content/19b_hands_on_lab)):

```python
from langchain.agents import create_agent
from langchain.agents.middleware import (HumanInTheLoopMiddleware,
    ModelCallLimitMiddleware, PIIMiddleware, SummarizationMiddleware)
agent = create_agent(
    model="openai:gpt-6.2-sol",
    tools=[check_ticket_status, start_password_reset],
    system_prompt="Answer IT questions from the help-desk articles.",
    middleware=[  # first in the list = outermost
        PIIMiddleware("email", strategy="redact", apply_to_input=True),
        SummarizationMiddleware(model="openai:gpt-6-luna",
                                trigger=("tokens", 6000)),
        ModelCallLimitMiddleware(run_limit=8),
        HumanInTheLoopMiddleware(interrupt_on={"start_password_reset": True}),
    ],
    checkpointer=checkpointer)  # saves each step; PostgresSaver in production
```

**Follow one request.** Asha (emp-1042) asks the agent to reset her password, and each middleware acts in turn:

| Middleware | Hook | What it does here | Why it matters |
|---|---|---|---|
| `PIIMiddleware("email", …)` | `before_model`, `after_model` | turns emails into `[REDACTED_EMAIL]` | Personal data never reaches the model or a summary |
| `SummarizationMiddleware` | `before_model` | past 6,000 tokens, summarises all but the last 20 messages | A long chat stays inside the context window |
| `ModelCallLimitMiddleware(run_limit=8)` | `before_model`, `after_model` | ends the run after 8 model calls | A confused loop stops early and cheaply |
| `HumanInTheLoopMiddleware` | `after_model` | pauses before `start_password_reset` for hd-ravi | No reset happens without a person |
| `ModelFallbackMiddleware` | `wrap_model_call` | repeats a failed call on a backup model | One provider outage doesn't end the chat |
| `ToolRetryMiddleware` | `wrap_tool_call` | retries a timed-out ticket API twice, with backoff | A short blip never reaches Asha |

**Then the reset waits for a person.** The **checkpointer** (a database that saves the run after every step) keeps the paused run under its `thread_id` (the conversation's id), `emp-1042-chat-7`. When hd-ravi approves, your app resumes that thread with `Command(resume=…)`, which carries his decision in. Without a checkpointer and a `thread_id` nothing can resume, and the paused step re-runs from its start (§2.2).

> **Gotchas**
> - **The default recursion limit won't stop a loop:** `create_agent` allows 9,999 steps, so add a model-call or tool-call limit, or pass a lower `recursion_limit`.
> - **List order is run order:** `before_*` hooks run in list order, `after_*` hooks in reverse and `wrap_*` hooks nest, so list PII redaction before summarisation.
> - **The built-in PII detectors match patterns** such as emails and card numbers, so names and home addresses need a custom detector or a PII service.

> **30-second answer:** "LangChain 1.x is a parts box plus create_agent, a ready tool loop that runs on LangGraph. I shape it with middleware: PII redaction, summarisation, call limits, fallbacks and human approval before risky tools. A checkpointer lets an approval pause and resume."

<details>
<summary><strong>Go deeper</strong> — versions · all built-in middleware · custom middleware · human decisions · 2-step vs agentic RAG · LCEL</summary>

**Versions and legacy code.** `create_agent` replaced LangGraph's `create_react_agent` in LangChain 1.0 (22 October 2025); the current release is 1.5.2. Code from 2024 tutorials (`LLMChain`, `initialize_agent`, `langchain.retrievers`) now lives in `langchain-classic` or is gone. `response_format` falls back to a tool call when the model lacks native structured output.

**Built-in middleware, by job:**

| Job | Middleware |
|---|---|
| Reliability | `ToolErrorMiddleware` (turns a tool exception into a message the model can fix), `ToolRetryMiddleware`, `ModelRetryMiddleware`, `ModelFallbackMiddleware`, model-refusal handling |
| Cost and loops | `ModelCallLimitMiddleware`, `ToolCallLimitMiddleware` (global or per tool; per run or per thread) |
| Context | `SummarizationMiddleware`, context editing (clears old tool results), an LLM tool selector (for 10+ tools), provider-side tool search |
| Safety | `PIIMiddleware` (redact, mask, hash or block), `HumanInTheLoopMiddleware`, `AutoModeMiddleware` (beta since 1.5.0: a decision model blocks risky tool calls) |
| Harness parts | `TodoListMiddleware` (a `write_todos` planning tool), Deep Agents' file-system and sub-agent middleware, a persistent shell tool, model routing |
| Testing and quality | an LLM tool emulator (fake tool results in tests), rubric self-grading |

**Custom middleware.** Use a hook decorator (`@before_model`, `@wrap_tool_call`, …) or subclass `AgentMiddleware`. A node-style hook returns a state update, or `{"jump_to": "end"}` to stop early; a wrap-style hook receives the request and a `handler`, so it can retry, swap the model, cache or short-circuit the call.

**Human decisions.** `HumanInTheLoopMiddleware` accepts `approve`, `edit` (change the arguments first), `reject` (skip the call and tell the model why) and `respond` (answer as the tool, for "ask the user" tools only, never to deny a side effect). `True` allows all four; `{"allowed_decisions": ["approve", "reject"]}` allows only the IT-help policy's two. Resume with `Command(resume={"decisions": [{"type": "approve"}]})`, one decision per paused call. It pauses once per model turn, or per tool call with `interrupt_mode="per_call"`; when to gate an action: [Ch 18b §3](#content/18b_agents_in_production).

**2-step vs agentic RAG.** 2-step RAG retrieves before every answer, with a known number of model calls (FAQ bots, IT-help v1); agentic RAG lets the agent search when and as often as it needs (research across several sources). Design: [Ch 17b §7](#content/17b_llm_applications).

**LCEL chains.** `prompt | model | parser` (from `langchain-core`) still suits fixed pipelines with no tools and no loop; anything with tools should use `create_agent`.

</details>

### 2.2 How does LangGraph model an agent as a graph?

**In short:** You declare a typed **state**, **nodes** that read it and return updates, and **edges** that say what runs next: fixed, conditional or looping back. Compile it with a **checkpointer** and LangGraph saves the state after every step under a `thread_id` (the conversation's id), so a run can stream, pause for a person, survive a crash and resume.

Think of a board game saved after every turn: the state is the board, each node is a turn that moves pieces, the edges are the rules for whose turn comes next, and the checkpointer is the save file.

![LangGraph anatomy on the IT-help assistant. Top: the shared, typed state; messages uses the reducer add_messages, so updates are appended; user_id and approved have no reducer, so updates overwrite. Middle: the graph. START leads to the agent node (an LLM that answers or proposes a tool call). One conditional edge from agent goes to tools on a tool call, to approve on a password reset, or to END with an answer; tools loops back to agent with the result; approve calls interrupt() to wait for a help-desk agent, then goes to tools when approved. Bottom: the checkpointer (PostgresSaver, thread_id "emp-1042-chat-7") saves a checkpoint per step: step 1 agent proposes the reset; step 2 approve calls interrupt() and the run pauses; 40 minutes later the app sends Command(resume=True) on the same thread_id; approve runs again from its start and gets the resume value; step 3 tools runs the reset; step 4 agent replies. Note: the interrupted node runs again from its start on resume, so code before interrupt() must be idempotent; InMemorySaver forgets on restart, so production uses PostgresSaver.](diagrams/fw19_s2_stategraph.svg)

*The IT-help graph: an agent ⇄ tools loop, a conditional route to a human approval, and a checkpoint after every step, which lets the run pause for 40 minutes and resume.*

- **State:** a `TypedDict` (or a dataclass or Pydantic model) that every node shares. A node returns only the keys it changes.
- **Reducers:** each key's reducer decides how an update merges. With no reducer the new value overwrites the old one; `add_messages` appends messages, and `operator.add` joins lists.
- **Nodes and edges:** a node is a plain function, such as an LLM call, a tool or ordinary code. `add_edge` always goes to the same next node, and `add_conditional_edges` calls your routing function to choose.
- **Super-steps:** LangGraph runs in rounds. Nodes in the same round run in parallel, and a checkpoint is written after each round.
- **Checkpointer and store:** use `InMemorySaver` in tests and `PostgresSaver` in production. The same `thread_id` resumes a conversation, and a separate **store** keeps long-term memory across threads.
- **Rule of thumb:** draw the graph on paper first, and give every loop an exit test and a step cap.

Three primitives do the pausing and routing:

| Primitive | What it does | IT-help example |
|---|---|---|
| `interrupt(payload)` | pauses inside a node and hands `payload` to your app | `approve` asks a help-desk agent to confirm the reset |
| `Command(resume=…)` | resumes a paused thread; the value becomes `interrupt()`'s return value | the app passes on the help-desk agent's "yes" |
| `Command(update=…, goto=…)` | updates the state and picks the next node in one return | `approve` routes to `tools`, or back to `agent` if refused |

```python
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END, add_messages

class State(TypedDict):
    messages: Annotated[list, add_messages]   # reducer: append
    user_id: str                              # no reducer: overwrite
    approved: bool
g = StateGraph(State)
g.add_node("agent", call_model)       # returns {"messages": [reply]}
g.add_node("tools", run_tools)
g.add_node("approve", ask_help_desk)  # interrupt(), then tools or agent
g.add_edge(START, "agent")
g.add_conditional_edges("agent", route, ["tools", "approve", END])
g.add_edge("tools", "agent")          # the loop
app = g.compile(checkpointer=checkpointer)   # PostgresSaver in production
```

**Follow one request.** Asha (emp-1042) writes "I'm locked out. Reset my password." on thread `emp-1042-chat-7`:

| Step | Node | What happens | Why it matters |
|---|---|---|---|
| ① | `agent` | Proposes `start_password_reset` for emp-1042; `route` picks `approve` | The decision is saved before anyone waits |
| ② | `approve` | `interrupt()` pauses the run and the app shows hd-ravi an approval card | No process sits idle; the state is in Postgres |
| — | 40 minutes later | hd-ravi approves, and the app sends `Command(resume=True)` on the same thread | Any server can resume it; it needs only the thread id |
| ② again | `approve` | Runs again from its first line; `interrupt()` now returns `True` | Code before `interrupt()` runs twice, so it must be safe to repeat |
| ③ | `tools` | The reset runs once | The side effect happens only after the approval |
| ④ | `agent` | Replies "Done: check your email." | Every checkpoint stays, so the run can be replayed later |

**Then the server restarts while the run waits.** With `PostgresSaver` nothing is lost: the resume loads checkpoint ② from the database. With `InMemorySaver` the paused run is gone, and Asha has to ask again. Step-by-step build: [Ch 19b §6](#content/19b_hands_on_lab).

> **Gotchas**
> - **The paused node runs again from its start** on resume, so an email or ticket update before `interrupt()` happens twice; move side effects after it ([Ch 18b §5.2](#content/18b_agents_in_production)).
> - **The default recursion limit won't stop a loop:** in Python it is 10,007 super-steps (since 1.1.4; LangGraph.js still uses 25), so pass a lower `recursion_limit`.
> - **Two parallel nodes writing one key** with no reducer fail with `INVALID_CONCURRENT_GRAPH_UPDATE`; give fan-out keys a reducer such as `operator.add`.

> **30-second answer:** "LangGraph runs an agent as a graph: typed state with reducers, nodes that return updates, and fixed, conditional or looping edges. A checkpointer saves the state after every step under a thread_id, so a run can stream, pause with interrupt, resume with Command and survive a crash."

<details>
<summary><strong>Go deeper</strong> — more primitives · time travel · short- vs long-term memory · multi-agent graphs · the Functional API · all stream modes · why not a while loop</summary>

Versions as of 4 December 2026: `langgraph` 1.2.25 and `langgraph-checkpoint-postgres` 3.2.1 (PyPI). `create_agent` sets its own recursion limit of 9,999 (§2.1). `SqliteSaver` is a handy local checkpointer between the in-memory and Postgres ones.

**More primitives**

| Primitive | What it does | IT-help example |
|---|---|---|
| `Send(node, input)` | a routing function returns several of these to run parallel workers | a laptop request goes to three approvers at once |
| Subgraph | a compiled graph used as a node | a VPN specialist agent inside the main graph |
| `stream_mode` | `values` (full state), `updates` (changes), `messages` (LLM tokens), `custom` (your own events) | show "Checking your ticket…" while a tool runs |

Don't give one node both a fixed edge and `Command` routing: both paths run.

**Time travel.** `get_state_history(config)` lists every checkpoint of a thread. Invoke from an older `checkpoint_id` to replay a run, or update that state first to fork it: the fastest way to debug "it went wrong at step 6".

**Short-term vs long-term memory.** The checkpointer holds one thread's state: the conversation so far. A store holds memories shared across threads, such as "this employee prefers email", searchable by key or meaning. Memory design: [Ch 18 §8.2](#content/18_ai_agents) and [§8.3](#content/18_ai_agents).

**Multi-agent graphs.** A supervisor node routes work to specialist agents built as subgraphs; a subgraph can hand control back with `Command(goto=…, graph=Command.PARENT)`. Each subgraph checkpoints under its parent's thread. When multi-agent pays off at all: [Ch 18 §6.1](#content/18_ai_agents).

**The Functional API.** The `@entrypoint` and `@task` decorators give ordinary Python control flow the same checkpoints, interrupts and streaming, without drawing a graph. Use it when the flow reads more naturally as code.

**All stream modes** (pass `version="v2"`, LangGraph 1.1 and later, for one chunk shape):

| Mode | Streams |
|---|---|
| `values` | the full state after each step |
| `updates` | only what each node changed |
| `messages` | LLM tokens with metadata, for a typing effect |
| `custom` | your own events, sent from a node with `get_stream_writer()` |
| `checkpoints`, `tasks`, `debug` | checkpoint and task events, for debugging (need a checkpointer) |

**Why not a plain `while` loop?** You would build save and resume, approvals, parallel workers, streaming and retries yourself. For a simple agent a plain loop is fine, and it is the best way to learn what LangGraph does for you ([Ch 19b §4.1](#content/19b_hands_on_lab)).

</details>

### 2.3 When should you pick LangGraph over `create_agent`?

**In short:** Start with `create_agent`: it already runs on LangGraph and covers the standard tool loop and its guardrails. Draw your own LangGraph graph only for control that loop can't express, such as fixed steps, parallel workers or several agents. Use Deep Agents for long, open-ended tasks.

Think of cooking dinner: a meal kit covers most nights, you write your own recipe when the kit can't, and you hire a chef for an open-ended banquet.

![The LangChain family on one page. Three stacked layers, each built on the one below. Top, Deep Agents, a harness: create_deep_agent, with planning, virtual files, sub-agents, summarisation and a sandboxed shell; pick it for long, open-ended research or coding tasks. Middle, LangChain, a framework: create_agent with a model and tools loop plus middleware for limits, PII, approvals and fallbacks; pick it for a standard tool-using agent, and start here. Bottom, LangGraph, a runtime: StateGraph compiled with a checkpointer, giving checkpoints, interrupt and Command, Send fan-out, subgraphs and streams; pick it for fixed steps plus branches, fan-out, multi-agent and long waits. Right, LangSmith, a paid platform with a free tier: tracing of every model and tool call, evals with datasets, judges and CI, versioned prompts, Studio to run and step through a graph, and Deployment (formerly LangGraph Platform), which runs on Agent Server; it works with other frameworks too. Note: the three libraries are MIT-licensed and mix freely; a create_agent agent can be one node of a LangGraph graph.](diagrams/fw19_s2_family.svg)

*Three libraries, each built on the one below, and LangSmith beside them. Start in the middle.*

- **Chain, agent or graph?** A chain runs fixed steps, and an agent lets the model pick each next step. A graph lets you draw the allowed steps while the model decides within them.
- **`create_agent` is enough** for one agent with tools, middleware guardrails and approvals, which covers most assistants, including IT-help v2 and v3.
- **Draw your own graph** for steps the model must not skip, branches, parallel workers, a supervisor over specialist agents, or waits at points you choose. A `create_agent` agent can still be one node in it.
- **Deep Agents is the ready-made harness.** `create_deep_agent` adds virtual files, sub-agents, summarisation, optional to-do planning and, with a sandbox, a shell, for long research or coding jobs.
- **LangSmith traces every model and tool call** once you set `LANGSMITH_TRACING=true` and an API key; it also runs evals and deploys agents.
- **Rule of thumb:** each level down buys control with code, and each level up buys capability with tokens, so move only for a need you can name.

**Follow one set of requirements.** The IT-help team adds four needs, one at a time:

| IT-help requirement | Best fit | Why it matters |
|---|---|---|
| A help-desk agent approves resets, maybe hours later | `create_agent` + `HumanInTheLoopMiddleware` + a Postgres checkpointer | The paused run waits in the database, so approval alone needs no graph |
| Always classify → retrieve → answer → grade, and retry once if the grade is below 0.7 | Your own graph: fixed nodes and one conditional edge | An agent may skip a step; in a graph the order is a rule |
| At most 8 model calls per run | `create_agent` + `ModelCallLimitMiddleware(run_limit=8)` | One line caps every run |
| No raw email reaches the model | `create_agent` + `PIIMiddleware("email", …)` | Redaction runs before every model call without changing the loop |

**Then the needs mix.** Only the fixed flow needs a graph, and its answer node can itself be a `create_agent` agent that keeps the call limit, redaction and approval. If your evals pass without the fixed flow, stay with `create_agent`.

> **Gotchas**
> - **Let `ChatOpenAI` pick the API:** GPT-6 models need the Responses API for tools, and langchain-openai 1.6.3 and later switches by itself, so set `use_responses_api=True` only for Responses-only features such as OpenAI's built-in tools.
> - **Deep Agents isn't free autonomy:** sub-agents multiply tokens, the default file system lives in the run's state, and long runs still need limits, a store and approvals.
> - **Traces hold prompts and employee data,** so decide where LangSmith stores them (cloud, hybrid or self-hosted) and for how long before you turn tracing on.

> **30-second answer:** "I start with create_agent: it runs on LangGraph and already handles the tool loop, call limits, PII redaction and approvals. I draw my own graph for fixed steps, branches, parallel workers or several agents. Deep Agents suits open-ended work, and LangSmith traces and evaluates all three."

<details>
<summary><strong>Go deeper</strong> — versions · production checklist · alternatives · LangSmith</summary>

**Versions** (December 2026): `deepagents` 0.7.44. Code outside LangChain opts in to LangSmith tracing with `@traceable`. Fan-out and subgraph examples: §2.2.

**A production checklist for a LangGraph agent**

- A Postgres checkpointer and a stable `thread_id` per conversation.
- Idempotency keys on tools, for the re-run trap (§2.2) and safe retries ([Ch 18b §5.2](#content/18b_agents_in_production)).
- A `recursion_limit` plus call limits, so a confused agent stops with a reason.
- Streaming to the UI (stream modes: §2.2).
- A trace per run (§7.1) and the golden set as a CI gate ([Ch 17b §10](#content/17b_llm_applications)).
- Pinned versions; read the changelog and rerun the golden set before each upgrade.
- **The honest downsides:** extra layers, state design, API churn and harder debugging.

**Alternatives** to a LangGraph graph: a plain code loop, the OpenAI Agents SDK, Google ADK 2.x (graph-based workflows too), Microsoft Agent Framework (§4), CrewAI Flows (§5.1), LlamaIndex Workflows (§3.1), or a durable-execution engine such as Temporal.

**LangSmith in one table** (December 2026):

| Part | What you get |
|---|---|
| Observability | traces, threads, dashboards, alerts, online evaluators on live traffic |
| Evaluation | datasets, experiments, code and LLM-as-judge evaluators, CI runs |
| Prompts | versioned prompts and a playground |
| Studio | an agent IDE: see the graph, step through a run, edit the state |
| Deployment | Agent Server (assistants, threads, runs, cron jobs, streaming, human review) on LangSmith Cloud, hybrid or self-hosted (Enterprise plan) |

</details>

### Check yourself

<details>
<summary><strong>Q1 · A node sends a confirmation email and then calls `interrupt()` for approval. After the help-desk agent approves, the employee gets two emails. Why, and how do you fix it?</strong></summary>

On resume, LangGraph runs the interrupted node again from its start, so the email code runs a second time. Move the email after the interrupt or into the next node, or make it idempotent with a key, such as the thread id plus the step name.

</details>

<details>
<summary><strong>Q2 · Which middleware gives the IT-help agent (a) at most 8 model calls per run, (b) no raw email addresses sent to the model, and (c) a human check before `start_password_reset`? What else does (c) need?</strong></summary>

(a) `ModelCallLimitMiddleware(run_limit=8)`; (b) `PIIMiddleware("email", strategy="redact", apply_to_input=True)`; (c) `HumanInTheLoopMiddleware(interrupt_on={"start_password_reset": True})`. The pause in (c) needs a checkpointer and a `thread_id`, so the run can resume later: `PostgresSaver` in production.

</details>

<details>
<summary><strong>Q3 · Two parallel branches both write to `results`, and the run fails. What happened, and what is the fix?</strong></summary>

A key with no reducer accepts one write per step, so two writes in the same super-step raise `INVALID_CONCURRENT_GRAPH_UPDATE`. Declare the key with a reducer, `results: Annotated[list, operator.add]`, so both updates are joined into one list.

</details>

<details>
<summary><strong>Q4 · Name two requirements that make you move from `create_agent` to your own LangGraph graph, and one that doesn't.</strong></summary>

Move for fixed steps the model must not skip (classify → retrieve → answer → grade → retry), or for parallel fan-out with `Send` or a supervisor over sub-agents. Human approval alone doesn't: `HumanInTheLoopMiddleware` plus a checkpointer handles it inside `create_agent`.

</details>

## 3 · LlamaIndex, DSPy and Pydantic AI

Three specialist libraries, each best at one job: LlamaIndex gets your documents into a model, DSPy tunes prompts against a metric, and Pydantic AI makes agents typed. None replaces a graph runtime (§2.2) or a vendor SDK (§4) for long-running agents.

### 3.1 When does LlamaIndex fit, and what are Workflows?

**In short:** LlamaIndex is a **data framework**: it loads, parses, chunks, indexes and retrieves your documents, so "answer from our help-desk articles" takes a few lines. **Workflows** is its event-driven runtime for multi-step apps: each step waits for one kind of event and emits the next.

Think of a library's back office: staff catalogue and shelve every book, so the front desk can hand you the right page in seconds.

![Infographic "LlamaIndex & Workflows": the problem (knowledge sits in messy PDFs, Word files and slides); RAG over a folder (PDF, DOCX, PPTX and MD files → SimpleDirectoryReader → VectorStoreIndex, chunk + embed → query engine → answer); a Workflow (start event with the question → @step write → draft event → @step check → stop event with the result); key numbers as of November 2026 (Workflows 1.0 in June 2025, now its own 2.x package; RAG over a folder in 3 lines); a LangChain vs LlamaIndex table; and the trap: trusting the default chunk size, overlap and top-k.](diagrams/fw19_info_llamaindex_workflows_ai.png)

*RAG over a folder in three calls, then a Workflow whose steps each react to one event; the red trap is trusting the defaults.*

- **Readers and parsing:** `SimpleDirectoryReader` loads PDFs, Word files, slides and Markdown from a folder. **LlamaParse**, the company's hosted service, handles scans, tables and 130+ formats.
- **Indexes and query engines:** `VectorStoreIndex` splits documents into chunks (short passages), embeds each as a vector and stores it. A query engine retrieves the closest chunks and answers.
- **Workflows:** each step is an async function whose type hints say which event it takes and which it emits. A loop is simply a step that emits an event an earlier step handles.
- **Why it matters:** ingestion (parsing, chunking, metadata, refresh) is the slow, fiddly part of RAG, and it is LlamaIndex's strength ([Ch 17b §7](#content/17b_llm_applications)).
- **Rule of thumb:** use LlamaIndex for document-heavy retrieval and LangGraph (§2.2) or a vendor SDK (§4) for the agent around it. Many stacks use both.

Here is the Workflow; `rag_answer` and `has_citation` are your own functions:

```python
from workflows import Workflow, step
from workflows.events import Event, StartEvent, StopEvent

class Draft(Event):
    answer: str

class HelpDeskFlow(Workflow):
    @step
    async def write(self, ev: StartEvent) -> Draft:  # run(question=...)
        return Draft(answer=await rag_answer(ev.question))

    @step
    async def check(self, ev: Draft) -> StopEvent:  # runs on each Draft
        verdict = "ok" if has_citation(ev.answer) else "hand_off"
        return StopEvent(result={"answer": ev.answer, "verdict": verdict})
```

**Follow one question.** Asha (emp-1042) asks: "VPN error 809 since this morning's update. How do I fix it?" The articles were indexed ahead of time as ≈ 2,400 chunks of 512 tokens, with 100 tokens of overlap.

| Step | Where it runs | What happens | Why it matters |
|---|---|---|---|
| ① Embed | `write`: the index's embedding model | The question becomes a vector | It must match the articles' embedding model |
| ② Retrieve | `write`: retriever on pgvector, top 5 | KB-0809 comes first; 5 chunks ≈ 2,500 tokens | Five short chunks keep the prompt small |
| ③ Answer | `write`: the query engine | gpt-6.2-sol: "Switch GlobalConnect to SSTP (port 443) [KB-0809]" | The answer names its source |
| ④ Check | `check` | It finds the citation: verdict "ok" | An answer with no source goes to a person |

**Then retrieval misses the fix.** If KB-0809 isn't in the top 5, the answer has no citation, so `check` hands the question to a person. Fix retrieval, not the prompt: tune chunk size, overlap and top-k on recall ([Ch 17b §7.2](#content/17b_llm_applications)).

> **Gotchas**
> - **Defaults are a demo, not a design:** with no embedding model set, `VectorStoreIndex` falls back to OpenAI's old `text-embedding-ada-002`.
> - **The default index lives in memory** and is lost on restart, so store it in a vector store and re-index articles when they change.
> - **One blocking call stalls the whole Workflow,** for example a synchronous HTTP client inside an async step.

> **30-second answer:** "LlamaIndex is the data specialist: readers, parsing, chunking, indexes and query engines that turn documents into a retriever, plus Workflows for event-driven async steps. I use it for document-heavy RAG, set the embedding model and chunking myself, and keep the agent loop in LangGraph or an SDK."

<details>
<summary><strong>Go deeper</strong> — versions · more on Workflows · LangChain vs LlamaIndex · Workflows vs LangGraph · LlamaParse · MCP</summary>

**Versions** (as of December 2026): `llama-index` 0.14.26 (13 November 2026) and `llama-index-workflows` 2.26.1 (21 October 2026), which works on its own. `llama-index` is a starter bundle; in production, install `llama-index-core` plus only the integrations you use, and pin each one. The company now focuses on LlamaParse; the open-source framework stays available.

**More on Workflows.** A run starts with a `StartEvent` and ends when a step returns a `StopEvent`; state lives in a `Context` you can save and resume. The ready-made agents (`FunctionAgent`, the multi-agent `AgentWorkflow`) are Workflows too. If LangGraph runs the agent loop, use LlamaIndex only as a retriever or tool, so one framework owns each job.

**LangChain vs LlamaIndex.**

| Dimension | LangChain (§2.1) | LlamaIndex |
|---|---|---|
| Sweet spot | agents, multi-step apps, broad integrations | document-heavy RAG, knowledge assistants |
| Mental model | an agent loop with middleware, on a LangGraph graph | indexes + query engines + event-driven Workflows |
| Document parsing | functional but basic | strong: many readers, plus hosted LlamaParse |

**Workflows vs LangGraph.** A Workflow is wired by events, and the framework checks the wiring before it runs. LangGraph is wired by an explicit graph over shared state, with checkpointers, `interrupt` and time travel built in (§2.2). Pick Workflows for a document pipeline inside LlamaIndex, and LangGraph when durability and approvals are the core.

**The LlamaParse platform** (as of December 2026) offers Parse (agentic OCR, 130+ formats), Extract (structured data), Index (hosted RAG pipelines), Split (cuts large documents) and Agents (built on Workflows), with or without the framework.

**MCP.** LlamaIndex agents can call tools from MCP servers, and Workflows can be exposed as an MCP server so other agents reuse your retrieval ([Ch 18 §3.1](#content/18_ai_agents)). The lab builds the same pipeline without a framework ([Ch 19b §2](#content/19b_hands_on_lab)).

</details>

### 3.2 What does DSPy do differently?

**In short:** DSPy treats a prompt as **parameters to learn**, not text to hand-write. You write a **signature** (the task's inputs and outputs) and a **metric** (a function that scores an answer); an **optimizer** then writes the prompts, trying candidates on labelled examples and keeping the best.

Think of a chef who tries 20 versions of a recipe on a panel of tasters and keeps the one with the best score.

![Infographic "DSPy: compile your prompts": the problem (hand-tweaked prompts are slow and break when you switch models); the idea in four steps (signature, module such as ChainOfThought, an optimizer scores many prompts, save the winner); the formula best prompt = argmax over p of (1/n) × Σ metric(yᵢ, LLM_p(xᵢ)); the flow email → intent, ChainOfThought, MIPROv2 or GEPA scoring 20 candidates, classifier.json; toy results (first 3 demos: train 0.67, dev 0.75; best of 20: train 0.83, dev 1.00); the 2023 paper's gains over few-shot (over 25% with GPT-3.5, over 65% with Llama-2-13B-chat); and the trap: with tiny data the best prompt may just be the luckiest.](diagrams/fw19_info_dspy_compile_ai.png)

*The four steps of the IT-help router below, drawn on a toy that sorts emails into intents (`classifier.json`) instead of questions into queues (`router.json`).*

- **Signature:** a small class with typed input and output fields and a one-line docstring, such as `question -> queue`. DSPy writes the prompt from it.
- **Module:** a prompting strategy around a signature, such as `Predict` (answer directly) or `ChainOfThought` (reason first). Modules compose into pipelines.
- **Optimizer:** it runs candidate prompts on your training examples, scores each with your metric and keeps the instructions and few-shot examples (worked examples in the prompt) that score best.
- **Why it matters:** quality becomes a number, and switching models means recompiling, not re-tuning prompts by hand.
- **Rule of thumb:** **no eval set, no DSPy.** Build the golden set first ([Ch 17b §10.2](#content/17b_llm_applications)).

Here is the router in code; `train_pairs` holds the 200 training questions and their queues:

```python
from typing import Literal
import dspy
dspy.configure(lm=dspy.LM("openai/gpt-6-luna"))

class Route(dspy.Signature):
    """Route an employee's IT question to the right help-desk queue."""
    question: str = dspy.InputField()
    queue: Literal["vpn", "password", "hardware", "other"] = dspy.OutputField()

trainset = [dspy.Example(question=q, queue=a).with_inputs("question")
            for q, a in train_pairs]
metric = lambda gold, pred, trace=None: gold.queue == pred.queue
opt = dspy.MIPROv2(metric=metric, auto="light")
router = opt.compile(dspy.ChainOfThought(Route), trainset=trainset)
router.save("router.json")
```

**Follow one compile run.** The IT-help team has 250 labelled questions from past tickets: 200 to train on and 50 held out.

| Step | You supply | DSPy does | Why it matters |
|---|---|---|---|
| ① Signature | `question -> queue`, four queues | Builds the prompt's fields and format | A fixed label set stops invented queues |
| ② Module | `ChainOfThought(Route)` | Has the model reason before it picks | Swap strategies without rewriting prompts |
| ③ Optimizer | 200 questions; metric "queue equals label" | `MIPROv2` tries instruction and example sets | About USD 2 and ten minutes (DSPy's docs) |
| ④ Program | `router.save("router.json")` | Stores the winning instruction and examples | Version it like any prompt ([Ch 17b §2.4](#content/17b_llm_applications)) |

**Then the score looks too good.** With tiny data, the winning prompt may just be the luckiest: on 4 dev examples, one lucky prompt can score 1.00. Trust only the score on the 50 held-out questions, and re-check on fresh tickets before you ship.

> **Gotchas**
> - **The optimizer maximises your metric, not your goal:** a weak metric, such as "the answer mentions VPN", yields a prompt that games it.
> - **A compiled program is tuned to one model,** so recompile and re-evaluate when the model changes.
> - **DSPy tunes wording, not knowledge,** so it can't fix bad retrieval or missing facts.

> **30-second answer:** "DSPy turns prompting into optimisation. I declare a signature, pick a module like ChainOfThought, and give it labelled examples and a metric; an optimizer such as MIPROv2 searches instructions and few-shot examples and saves the best program. Without an eval set there's nothing to optimise."

<details>
<summary><strong>Go deeper</strong> — the objective · which optimizer · compiling in miniature · MIPROv2 and GEPA · the gains · when to skip DSPy</summary>

**The objective.** The optimizer keeps the prompt $p$ with the best average metric over $n$ labelled examples: $\text{best} = \arg\max_p \frac{1}{n}\sum_{i} \text{metric}(y_i, \text{LLM}_p(x_i))$. Compiling makes many LLM calls, so set a budget and watch the bill.

**Which optimizer** (DSPy's guidance): about 10 examples, `BootstrapFewShot`; 50 or more, `BootstrapFewShotWithRandomSearch`; 200 or more and a bigger budget, `MIPROv2`. Version as of December 2026: `dspy` 3.5.0 (10 November 2026).

**Compiling in miniature.** In the figure's toy, a fake "model" copies the label of the most similar demo in its prompt. Six labelled emails give C(6, 3) = 20 three-demo prompts; the search scores each on 6 training emails and keeps the best (0.83, against 0.67 for the first three demos). On 4 unseen dev emails the winner scores 1.00 vs 0.75.

**MIPROv2 in three steps.** (1) **Bootstrap:** run the program on training inputs and keep traces that pass the metric as candidate demos. (2) **Propose:** an LM reads the data, your code and the demos and writes candidate instructions. (3) **Search:** Bayesian optimisation tries instruction + demo combinations on mini-batches and keeps the best; `auto="light" / "medium" / "heavy"` sets the budget.

**GEPA** (2025) is a *reflective* optimizer: a second LM reads your program's failed runs, plus any written feedback your metric returns, and rewrites the instructions. Optimizers compose: MIPROv2's output can feed `BootstrapFinetune`, which distils the pipeline into a small model's weights.

**The gains.** The original DSPy paper (2023) reported compiled pipelines beating standard few-shot prompting by over 25% with GPT-3.5 and over 65% with Llama-2-13B-chat, on its benchmarks. Only your own eval set shows what you will gain.

**When DSPy pays off:** you switch models often, or a multi-stage pipeline is tedious to tune by hand. **Skip it** when one clear prompt already passes your golden set.

</details>

### 3.3 What does Pydantic AI add?

**In short:** Pydantic AI is an agent framework from the Pydantic team in which the output, the tool arguments and the dependencies are all **typed**. It validates every reply against your types and sends errors back for a retry, so shape bugs surface in one retry, not in production.

Think of a customs desk: a form with a missing or wrong field is sent back, but nobody checks whether your answers are true.

- **Typed output:** `output_type=` takes a Pydantic model, or a list of them for "answer or escalate". A reply that fails validation goes back with the error ([Ch 17b §4.2](#content/17b_llm_applications)).
- **Typed tools:** a function's type hints and docstring become the tool's schema, and arguments are validated before your code runs. Raising `ModelRetry` in a tool makes the model try again.
- **Dependencies:** `deps_type=` declares what each run injects, such as the caller's id, and tools read it from `RunContext`. The model can't change it, and tests can pass in fakes.
- **Why it matters:** many agent bugs are shape bugs, such as a missing field, a wrong type or an unknown label.
- **Rule of thumb:** pick it when agent output feeds code. For one structured call with no agent loop, Instructor or your SDK's structured-output mode is enough.

In the IT-help ticket check, every field must come from a tool, and "unknown" is legal:

```python
from typing import Literal
from pydantic import BaseModel
from pydantic_ai import Agent, RunContext

class TicketAnswer(BaseModel):
    status: Literal["open", "in_progress", "resolved", "not_found"]
    eta: str | None = None   # None unless the ticket system has a date

agent = Agent("openai:gpt-6.2-sol", output_type=TicketAnswer, deps_type=str,
              instructions="Use only tool results; leave unknowns empty.")

@agent.tool
def check_ticket_status(ctx: RunContext[str], ticket_id: str) -> dict:
    """Look up one of the caller's IT tickets, e.g. 'INC-48213'."""
    return tickets.lookup(ticket_id, owner=ctx.deps)  # deps: the caller's id
```

**Follow one request.** Asha asks "Where is my ticket INC-48213?", and the app calls `agent.run_sync(question, deps="emp-1042")`:

| Step | What happens | Why it matters |
|---|---|---|
| ① | The model calls `check_ticket_status("INC-48213")`; the argument is validated, and the lookup sees only emp-1042's tickets | The owner comes from `deps`, never from the chat |
| ② | The tool returns `{"status": "in_progress"}`, with no ETA | The ticket system has no date to give |
| ③ | The model replies `{"status": "in progress"}`, which is not an allowed value, so the error goes back | The shape bug is fixed before your code sees it |
| ④ | The retry becomes `TicketAnswer(status='in_progress', eta=None)` | An empty ETA is honest |

![Infographic "Pydantic AI: type-safe agents": the problem (agents return free text but code wants typed objects); the idea (a Pydantic model as the output type, type hints and docstring as the tool schema, a bad reply's error sent back for a retry); key numbers as of November 2026 (1.0 September 2025, 2.0 June 2026, example model openai:gpt-6.1-sol); a flow where "What's the weather in Lisbon?" goes to an agent with output type WeatherReport, which calls get_temperature(city), gets 19.5, passes a VALIDATE gate with a retry arrow and yields WeatherReport(city='Lisbon', temperature_c=19.5, condition='sunny'); a what-you-write table; and the trap: the schema checks the form, not the facts.](diagrams/fw19_info_pydantic_ai_typed_agents_ai.png)

*The same loop on a weather question: the only tool returned a temperature, yet the invented `condition='sunny'` passed validation.*

**Then the model fills a field no tool returned.** A schema checks the form, not the facts: told to "invent a plausible ETA", the model could return `eta="tomorrow"` at step ④ and still pass. Make unknown legal (`None`, `"not_found"`), and add an eval check that every filled field appears in a tool result.

> **Gotchas**
> - **Each validation failure is another model call,** so cap the retries and log them.
> - **A type the model can't satisfy,** such as an enum missing a real case, loops into retries, so add an escalation output type instead.
> - **Tool docstrings are prompts,** so a vague one gets wrong calls ([Ch 18 §2.2](#content/18_ai_agents)).

> **30-second answer:** "Pydantic AI makes agents typed: the output is a Pydantic model and tools are typed functions whose hints become schemas. Every reply is validated, and errors go back for a retry. A valid shape isn't a true answer, so I make 'unknown' legal and check fields against tool results."

<details>
<summary><strong>Go deeper</strong> — what you write vs what it does · models and production pieces · output modes · the cousins · the Harness</summary>

| You write | Pydantic AI does |
|---|---|
| `output_type=TicketAnswer` | sends the schema (as an output tool by default), validates the reply, re-prompts with the error |
| a list such as `[TicketAnswer, NeedsHuman]` | registers each type as its own output tool, so the model can answer *or* escalate |
| a typed function + docstring | builds the tool's JSON schema; validates arguments before your code runs |
| `instructions=` | sends them as system-level instructions (preferred over `system_prompt`) |
| `deps_type=` + `RunContext` | injects clients and user identity into tools per run; `@agent.tool_plain` takes none |

**Models and production pieces** (as of December 2026: `pydantic-ai` 2.78.0, 2 December 2026; 1.0 shipped in September 2025, 2.0 in June 2026). Pass any `"provider:model"` string, with an optional fallback. The bare `openai:` prefix uses the Responses API; `openai-chat:` pins Chat Completions, where GPT-6 models reject tools while reasoning is on. Built in: MCP, durable execution (Temporal, DBOS, Prefect) and OpenTelemetry traces.

**Output modes.** The default *tool output* works on almost every model; some models do better with the provider's **native structured output** or a **prompted** mode (the schema goes in the instructions).

**The cousins.** **Instructor** (1.18.0, 26 November 2026) wraps an LLM client so calls return validated Pydantic models, with retries and no agent loop. LangChain's structured-output helpers and the vendors' strict JSON-schema modes do the same for one call ([Ch 17b §4.2](#content/17b_llm_applications)).

**The Harness and friends** (as of December 2026). *Pydantic AI Harness* adds memory, guardrails, sub-agents, planning, context compaction and step persistence as plug-in "capabilities". *Pydantic Graph* gives typed graphs when an agent loop isn't enough, and *Pydantic Evals* grades outputs and tool trajectories offline or live. Comparison with the vendor SDKs: §4.5.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Your team must ship "answer from our 1,200 help-desk articles" quickly. Where does LlamaIndex fit, and what do you set yourself?</strong></summary>

Use it for ingestion and retrieval: readers (LlamaParse for scans), a splitter, a `VectorStoreIndex` on a persistent vector store, and the retriever as a query engine or agent tool. Set the embedding model (the default falls back to an old OpenAI model), chunk size, overlap and top-k yourself, and tune them on retrieval recall. Keep the agent loop in LangGraph or an SDK if you need one.

</details>

<details>
<summary><strong>Q2 · You have 12 labelled examples and want DSPy to tune the IT-help router. Which optimizer, and what's the risk?</strong></summary>

DSPy's guidance for about 10 examples is `BootstrapFewShot`; MIPROv2 wants 200 or more. The risk is overfitting: with so few examples the "best" prompt may just be the luckiest, so hold some out and collect more labelled tickets before trusting the score. Also check that the metric (queue equals label) is what you actually care about.

</details>

<details>
<summary><strong>Q3 · A Pydantic AI agent's output always validates, yet users report made-up ETAs. Why, and how do you fix it?</strong></summary>

Validation checks the shape, not the truth: a string ETA the model invented is still a valid string. Remove any "invent a plausible…" wording, make unknown legal (`eta: str | None`), tell the model to use only tool results, and add an eval check that every filled field appears in a tool result.

</details>

<details>
<summary><strong>Q4 · When would you use none of these three?</strong></summary>

When one structured call is all you need (use the SDK's strict structured output or Instructor), when the job is a long-running agent with approvals and checkpoints (LangGraph, §2.2, or a vendor SDK, §4), or when you have no eval set yet (DSPy has nothing to optimise). Pick each one for the single job it does best.

</details>

## 4 · Vendor Agent SDKs

Every big model vendor now ships an agent SDK, and most will also host the agent loop for you. They share one shape, a model with instructions and tools in a loop (versions as of December 2026).

### 4.1 How do the OpenAI Agents SDK and Agents API work?

**In short:** The **Agents SDK** (`openai-agents`) is a light open-source library for Python and TypeScript: you define agents, tools and handoffs, and a `Runner` loops inside your own service. The **Agents API** (beta) is the hosted option: OpenAI runs the loop of Codex, its coding agent, in a sandbox for you.

Think of a meal kit and a restaurant: the SDK gives you the parts to cook in your own kitchen, and the Agents API cooks for you in OpenAI's.

- **Agent and Runner:** an `Agent` is a model plus `instructions`, `tools`, `handoffs` and guardrails, and `Runner.run()` loops until a final answer or `max_turns` (default 10).
- **Tools and handoffs:** `@function_tool` turns a function into a tool. A handoff is a `transfer_to_<agent>` tool that passes the chat on, while `agent.as_tool()` only returns an answer ([Ch 18 §6.2](#content/18_ai_agents)).
- **Guardrails and approval:** guardrails check the input, the output or each tool call, and a tripped **tripwire** raises an exception. A tool marked `needs_approval=True` pauses the run for a person.
- **Sessions and tracing:** sessions keep history between runs in SQLite, Redis, SQL or OpenAI's Conversations API. Tracing is on by default and goes to OpenAI's dashboard.
- **Rule of thumb:** use the SDK when the loop belongs in your service, and the Agents API when OpenAI should run long sandboxed jobs.

The IT-help agent (`openai-agents` 0.26.2, 1 December 2026):

```python
from agents import Agent, Runner, function_tool

@function_tool
def check_ticket_status(ticket_id: str) -> str:
    """Status of one of the caller's own IT tickets."""
    return ticket_api.status(ticket_id, owner=current_user())

@function_tool(needs_approval=True)              # the run pauses here
def start_password_reset() -> str:
    """Start a password reset for the signed-in employee only."""
    return identity_api.start_reset(current_user())

it_help = Agent(name="IT help", model="gpt-6.2-sol", instructions=IT_PROMPT,
                tools=[check_ticket_status, start_password_reset])
result = Runner.run_sync(it_help, "I'm locked out. Reset my password.")
```

**Follow one request.** Asha (emp-1042) writes "I'm locked out. Reset my password.":

| Step | What happens | Why it matters |
|---|---|---|
| ① | The model calls `start_password_reset`; the SDK stops before running it | Nothing has changed yet |
| ② | `result.interruptions` holds the call; the app saves `result.to_state()` and asks hd-ravi | The paused run is data, so no process waits |
| ③ | hd-ravi approves; the app calls `state.approve(item)` and runs the saved state again | Any server can resume it, hours later |
| ④ | The reset runs for `current_user()`, emp-1042 | The approval says "may run"; the tool decides whose account |

**Then someone edits the saved state.** It holds the pending calls, and loading it doesn't check who wrote it. Keep it on your server and approve only calls still pending ([Ch 18b §3.2](#content/18b_agents_in_production)).

> **Gotchas**
> - **Input guardrails run only on the first agent,** in parallel by default, so tools may already have run when the tripwire fires unless you use blocking mode.
> - **Tracing sends prompts and tool data to OpenAI** by default, and Zero Data Retention organisations can't use it.
> - **Running out of `max_turns` raises `MaxTurnsExceeded`** instead of answering, unless you register an error handler.

> **30-second answer:** "OpenAI's Agents SDK is an open-source library. An Agent is a model with instructions, tools, handoffs and guardrails; a Runner loops until there's a final answer. Sessions keep history, tracing is on by default, and risky tools pause for approval. The beta Agents API hosts the loop in a sandbox."

<details>
<summary><strong>Go deeper</strong> — the hosted Agents API · more in the SDK · versions · what is gone</summary>

**The Agents API** (public beta since 10 September 2026, `client.beta.agents`) hosts the open-source Codex harness: you configure an agent and an optional sandbox, then work through a durable session that streams events back, paying only for tokens, tools and container time.

**More in the SDK:** MCP servers, hosted or over stdio and Streamable HTTP ([Ch 18 §3.2](#content/18_ai_agents)); other models through adapters; `SandboxAgent` for long container jobs; and tool guardrails, which still run after a handoff, unlike agent-level ones.

**Versions and what is gone:** `openai-agents` 0.26.2 and `@openai/agents` 0.23.1 (both 1 December 2026) are 0.x, so pin them and re-run evals on upgrades. Agent Builder and hosted Evals shut on 30 November 2026, and the Assistants API on 26 August 2026 ([Ch 17b §1.1](#content/17b_llm_applications)).

</details>

### 4.2 How does the Claude Agent SDK work?

**In short:** The **Claude Agent SDK** (`claude-agent-sdk`, plus TypeScript) is Claude Code as a library: the same loop, built-in tools, permissions and context management. It is a ready-made **harness**, so you configure an agent instead of assembling one ([Ch 18 §1.4](#content/18_ai_agents)).

Think of hiring an experienced temp who brings a toolbox: you don't teach them how to work; you decide which tools they may touch and what needs your sign-off.

- **The loop:** `query(prompt, options)` streams messages while Claude plans, calls tools and finishes. Each session runs as a `claude` command-line subprocess.
- **Tools:** file, shell and web tools are on by default, and `tools=[]` removes them. Your own tools form an in-process MCP server, so the model sees `mcp__it__check_ticket_status` ([Ch 18 §3.1](#content/18_ai_agents)).
- **Permissions:** each call passes your hooks, deny rules, ask rules, the permission mode and allow rules in order. Whatever is still undecided goes to your `can_use_tool` callback.
- **Subagents and limits:** subagents work in a fresh context and return a short answer ([Ch 18 §9.2](#content/18_ai_agents)), and `max_turns` and `max_budget_usd` cap a run.
- **Rule of thumb:** choose it for Claude Code-like jobs with files, a shell and many steps; the price is Claude only and a heavier runtime.

The IT-help agent (`claude-agent-sdk` 0.2.189, 25 November 2026), with the built-ins removed:

```python
from claude_agent_sdk import ClaudeAgentOptions, create_sdk_mcp_server, tool

@tool("check_ticket_status", "Status of the caller's own ticket",
      {"ticket_id": str})
async def check_ticket_status(args):
    s = ticket_api.status(args["ticket_id"], owner=current_user())
    return {"content": [{"type": "text", "text": s}]}

it = create_sdk_mcp_server(name="it", version="1.0.0",
                           tools=[check_ticket_status, start_password_reset])
options = ClaudeAgentOptions(
    system_prompt=IT_PROMPT, mcp_servers={"it": it}, max_turns=8,
    tools=[],                                        # no built-in tools
    allowed_tools=["mcp__it__check_ticket_status"],  # the reset isn't here,
    can_use_tool=ask_help_desk)                      # so it comes here
```

**Follow one tool call.** The model asks to run `start_password_reset` for Asha:

| Check | What it finds | Why it matters |
|---|---|---|
| ① Hooks | A `PreToolUse` hook checks the account is the caller's own | Your code sees every call first |
| ② Deny and ask rules | No rule names the reset | A deny rule would beat even an approval |
| ③ Mode and allow rules | `default` mode; `allowed_tools` lists only the status check | Pre-approval is a list you control |
| ④ `can_use_tool` | `ask_help_desk` asks hd-ravi, then returns allow or deny | Every reset reaches a person |

**Then the agent moves to a serverless function.** A session keeps transcripts and working files on local disk, so a stateless function loses them between calls. Give each session its own directory and a session store, or let **Managed Agents**, Anthropic's hosted harness (beta), run it.

> **Gotchas**
> - **`allowed_tools` approves; it doesn't remove:** Bash stays available unless you narrow `tools` or use `disallowed_tools`.
> - **`bypassPermissions` approves almost everything,** so keep it out of any agent with real credentials.
> - **Built-in Bash is code execution,** so sandbox the agent with no secrets and limited network ([Ch 18b §4.1](#content/18b_agents_in_production)).

> **30-second answer:** "The Claude Agent SDK is Claude Code as a library: a harness, not a framework. It brings file and shell tools, subagents, hooks and layered permissions that end in my approval callback. My tools are in-process MCP servers. It runs as a subprocess in my container, or Anthropic hosts it as Managed Agents."

<details>
<summary><strong>Go deeper</strong> — permission modes · Managed Agents · more in the SDK</summary>

**Permission modes** (the fourth check): `default` approves nothing extra; `acceptEdits` approves file edits; `plan` plans without acting; `dontAsk` denies whatever would prompt; `bypassPermissions` approves almost everything except explicit ask rules; and `auto` lets a model classifier review actions such as shell commands. Deny rules beat everything, even a hook's "allow".

**Managed Agents** (beta; also on Bedrock and Google Cloud) has the same parts as OpenAI's Agents API (agent, environment, session, events) and adds caching, compaction and stored transcripts.

**More in the SDK:** sessions resume or fork by id, skills load from `.claude/` folders, and products you ship use API keys, not claude.ai login. TypeScript: `@anthropic-ai/claude-agent-sdk` 0.3.336 (3 December 2026).

</details>

### 4.3 How does Google ADK work?

**In short:** The **Agent Development Kit (ADK)** is Google's open-source, code-first agent framework for Python, TypeScript, Go and Java. You build an `LlmAgent` from a model, an instruction and tools, compose agents into teams or workflows, and deploy to **Agent Runtime**, Google's managed host.

Think of an orchestra: each agent plays one part, the workflow agent is the score that says who plays when, and Agent Runtime is the concert hall.

- **Agents and tools:** an `LlmAgent` has a `name`, `model`, `instruction` and `tools`. A plain function is a tool, and `FunctionTool(fn, require_confirmation=True)` makes a risky one pause for a yes or no.
- **Coordinators and modes:** an agent with `sub_agents` gets one delegation tool per sub-agent. A `chat` sub-agent (the default) keeps the user until it transfers back; `task` and `single_turn` ones return to the parent automatically.
- **Workflow agents:** `SequentialAgent`, `ParallelAgent` and `LoopAgent` run sub-agents in order, at once or in a loop, with no model choosing. Since 2.0 every agent and tool is also a graph node.
- **Sessions and state:** each session stores its events and a `session.state` dictionary its agents share. Prefixes set a key's reach: none for this session, `user:` for one user, `app:` for all, `temp:` for this turn.
- **Memory:** **Memory Bank** keeps facts beyond one session. You add a finished session with `add_session_to_memory`, and the agent reads memory with the `load_memory` or `preload_memory` tool ([Ch 18 §8.2](#content/18_ai_agents)).
- **Rule of thumb:** use ADK on Google Cloud or with Gemini. It also calls other models, and A2A (a protocol for calling remote agents, [Ch 18 §4.1](#content/18_ai_agents)) reaches agents built elsewhere.

Four more pieces interviewers ask about:

| Piece | What it does | Why it matters |
|---|---|---|
| Callbacks | `before_tool_callback`, `before_model_callback` and their `after_` pairs run around each call; returning a value skips it | A guardrail in code, such as refusing another person's ticket |
| `adk eval` | scores saved eval sets on the tool calls and the final reply | Catches a prompt change that picks the wrong tool |
| Agent Runtime | `adk deploy agent_engine` hosts the agent with managed sessions, Memory Bank and tracing | No servers or session database to run |
| Model Armor | screens prompts and replies, through Agent Gateway, for injection and data leaks | A policy outside the agent's code |

The IT-help agent (`google-adk` 2.16.0, 3 December 2026):

```python
from google.adk.agents import LlmAgent
from google.adk.tools import FunctionTool

def check_ticket_status(ticket_id: str) -> str:
    """Status of one of the caller's own IT tickets."""
    return ticket_api.status(ticket_id, owner=current_user())

root_agent = LlmAgent(
    name="it_help", model="gemini-4-neon", instruction=IT_PROMPT,
    tools=[check_ticket_status,                    # a plain function
           FunctionTool(start_password_reset, require_confirmation=True)],
    output_key="last_answer")                      # final reply saved in state
```

**Follow one request.** Asha's reset, in session `emp-1042-chat-7`:

| Step | What ADK does | Why it matters |
|---|---|---|
| ① | The model calls `start_password_reset`; ADK sees `require_confirmation=True` and holds it | Nothing has changed yet |
| ② | ADK emits an `adk_request_confirmation` call, and the turn pauses | The request is an event saved in the session |
| ③ | hd-ravi approves; the app answers `adk_request_confirmation` with `confirmed: true` and the same call id | The id ties the "yes" to this one call |
| ④ | The tool resets emp-1042's password only | The owner check still lives in the tool |

**Then hd-ravi rejects, or you deploy.** A rejection reaches the model as the tool's result, so the agent tells Asha it was declined. The ADK docs (4 December 2026) list `DatabaseSessionService` and `VertexAiSessionService`, which Agent Runtime uses, as unsupported for tool confirmation, so test the pause on your deployed session service.

> **Gotchas**
> - **ADK 1.x → 2.0 breaks custom code:** events gained fields that rigid session tables must store, and overrides such as `_run_async_impl()` are silently ignored.
> - **A broad `except` in a 2.x tool hides failures** from the automatic retries, and catching `BaseException` breaks the pause for human input.
> - **Assigning to `session.state` on a session you fetched yourself isn't saved;** change state through the tool or callback context, or `output_key`.

> **30-second answer:** "ADK is Google's open-source, code-first agent framework. An LlmAgent has a model, an instruction and tools; a coordinator delegates to sub-agents, and workflow agents run them in sequence, in parallel or in a loop. Sessions share scoped state, Memory Bank remembers across sessions, callbacks guard each call, and it deploys to Agent Runtime."

<details>
<summary><strong>Go deeper</strong> — versions · coordinator modes · services · evaluation and deployment</summary>

**Versions:** `google-adk` 2.16.0 (3 December 2026) and `@google/adk` 2.5.0 (12 November 2026). ADK 2.0, which made agents and tools graph nodes with automatic retries, went GA for Python on 19 May 2026.

**Coordinator modes** (documented for Python and Go):

| Mode | The user | Back to the parent | In parallel |
|---|---|---|---|
| `chat` (default) | talks freely with the sub-agent | when it calls `transfer_to_agent` | no |
| `task` | answers its clarifying questions | automatically, via `finish_task` | no |
| `single_turn` | isn't involved | automatically, with the result | yes |

`task` and `single_turn` agents see only their own branch of the session; set `mode` on sub-agents only.

**Services and evaluation:** sessions live in memory, in SQL (`DatabaseSessionService`) or in Agent Runtime (`VertexAiSessionService`, which doesn't share `user:` and `app:` keys across sessions). Eval sets score `tool_trajectory_avg_score` (an exact match by default) and `response_match_score`.

**Deploying:** `adk web` is a dev UI, not a server, and `adk deploy` also targets Cloud Run and GKE, without agent sessions or memory. `agent_engine` is Agent Runtime's old name. Genkit is Google's lighter framework for AI features inside apps; the wider stack is in [Ch 20 §8.1](#content/20_2026_landscape).

</details>

### 4.4 How does Microsoft Agent Framework work?

**In short:** **Microsoft Agent Framework** is the open-source successor to AutoGen and Semantic Kernel, for .NET and Python (GA 2 April 2026). You build an `Agent` from a chat client, instructions and tools, combine agents in workflows or orchestrations, and host them in **Foundry Agent Service**.

Think of a relay team with a referee: agents run the legs, the orchestration decides who runs next, and middleware checks every handover.

- **Agent and client:** an `Agent` wraps a chat client for Foundry, OpenAI, Anthropic, Bedrock, Gemini, Ollama and more. `agent.run()` loops until an answer, and an `AgentSession` keeps the conversation.
- **Workflows and orchestrations:** workflows are typed graphs with checkpoints. Five ready-made orchestrations cover sequential, concurrent, group chat, handoff and Magentic, where a manager agent plans and delegates.
- **Middleware:** agent, function and chat middleware wrap each run, tool call or model call, and can inspect, change or stop it before `call_next()`.
- **Approval mode:** `@tool(approval_mode="always_require")` makes a run return an approval request instead of an answer.
- **Rule of thumb:** choose it on Azure, in .NET, or when leaving AutoGen. A hosted agent in Foundry gets its own Entra identity (a Microsoft sign-in account for the agent).

The IT-help agent (`agent-framework` 1.26.0, 12 November 2026), with one `Agent` import:

```python
from agent_framework import Agent, tool
from agent_framework.openai import OpenAIChatClient

@tool(approval_mode="always_require")
def start_password_reset() -> str:
    """Start a password reset for the signed-in employee only."""
    return identity_api.start_reset(current_user())

it_help = Agent(client=OpenAIChatClient(), name="it_help",
                instructions=IT_PROMPT,
                tools=[check_ticket_status, start_password_reset])
session = it_help.create_session()
result = await it_help.run("Reset my password", session=session)
for request in result.user_input_requests:     # a request, not an answer
    show_approval_card(request.function_call)  # hd-ravi: Approve or Reject
```

**Follow one request.** Asha's reset, with function middleware logging each tool call:

| Step | What happens | Why it matters |
|---|---|---|
| ① | The model calls `start_password_reset`, and the framework holds it | Nothing has changed yet |
| ② | `result.user_input_requests` lists the call instead of an answer | The app must check every response |
| ③ | hd-ravi approves; the app sends `request.to_function_approval_response(True)` on the same session | The reply binds to that pending request |
| ④ | The middleware logs the call, and the reset runs for emp-1042 only | The tool still decides whose account |

**Then a forged or replayed "yes" arrives.** By default the framework ignores an approval that doesn't match a pending request in the same session, and it asks again, or fails closed, if middleware changes approved arguments. Leave that binding on.

> **Gotchas**
> - **An approval is a round trip in your app:** check every response until nothing is pending, or the run ends on an unanswered question.
> - **Agent Framework doesn't load `.env` files:** call `load_dotenv()` yourself, or the keys are silently missing.
> - **Pre-1.0 samples break:** `ChatAgent(chat_client=…)` became `Agent(client=…)`, and Azure clients moved to `agent_framework.foundry`.

> **30-second answer:** "Microsoft Agent Framework is the open-source successor to AutoGen and Semantic Kernel, for .NET and Python. An Agent wraps a chat client with instructions and tools; workflows and five orchestrations combine agents; middleware wraps every run and tool call; approval mode turns a risky call into a request my app answers. It deploys to Foundry Agent Service."

<details>
<summary><strong>Go deeper</strong> — versions · more in the framework</summary>

**Versions:** `agent-framework` 1.26.0 for Python (12 November 2026) and 1.28.0 for .NET (6 November 2026); Go is in preview, and there is no TypeScript SDK.

**More in the framework:** context providers add memory, `agent.as_tool()` nests agents, and `MCPStdioTool` and `MCPStreamableHTTPTool` connect MCP servers. Foundry hosted agents are GA, with managed sessions and OpenTelemetry traces. Migration guides cover Semantic Kernel and AutoGen, which is archived (§5.1).

</details>

### 4.5 How do the SDKs compare?

**In short:** They share one core: a model with instructions and tools in a loop, MCP for outside tools, a flag that makes a risky tool wait for a person, and traces. They differ in how much comes built in, which models and cloud they favour, and who runs the loop: you or the vendor.

Think of buying a car: every model has an engine, brakes and a dashboard, so you choose by where you'll drive it and who will service it.

![Five columns, one per vendor: OpenAI, Anthropic, Google, Microsoft and AWS. Bottom row, a library in your process: OpenAI Agents SDK (framework: agents, handoffs), Claude Agent SDK (harness: files, shell, subagents), ADK 2.x (framework plus graph workflows), Agent Framework (framework plus workflows) and Strands Agents (AWS's open-source agent loop). Top row, the vendor hosts it: Agents API (Codex harness, hosted, beta), Managed Agents (Claude harness, hosted, beta), Agent Runtime (sessions, Memory Bank), Foundry Agent Service (hosted agents) and AgentCore (Runtime, Memory, Gateway, Harness). Google, Microsoft and AWS have deploy arrows from the library up to the hosted service; for OpenAI and Anthropic the hosted service is a separate API. A bottom band lists common plumbing under different names: MCP tools, sessions, tracing, human approval and guardrail hooks. Footer: AgentCore Runtime also hosts LangGraph, ADK or the OpenAI Agents SDK; Agent Builder shut on 30 November 2026.](diagrams/fw19_s4_who_runs_loop.svg)

*Every vendor offers a library you host and a service it hosts. Only Google, Microsoft and AWS deploy the same library to their own runtime.*

- **Framework or harness:** the OpenAI Agents SDK, ADK and Agent Framework are frameworks, so you assemble the agent. The Claude Agent SDK is a harness with tools, compaction and subagents built in.
- **Who runs the loop:** your process runs it, or the vendor's hosted service does; OpenAI's and Anthropic's are still beta. **Bedrock AgentCore** is AWS's platform for hosting agents from any framework.
- **Why it matters:** lock-in hides in the platform, because hosted sessions, memory, identity and traces are hard to move. Keep tools behind MCP and traces in OpenTelemetry (the open standard for traces).
- **Rule of thumb:** choose by cloud and model first, then framework or harness. With many providers and a complex graph, use a neutral framework such as LangGraph (§2.3).

| SDK | Kind and models | Best for | Why |
|---|---|---|---|
| OpenAI Agents SDK | framework; OpenAI first | OpenAI-first apps and support bots | handoffs and guardrails come built in |
| Claude Agent SDK | harness; Claude only | coding, research and ops agents | Claude Code's tools and permissions come ready |
| Google ADK | framework with graphs; Gemini first | Google Cloud, Gemini, A2A | one command deploys it to Agent Runtime |
| Microsoft Agent Framework | framework with graphs; many providers | Azure, .NET, leaving AutoGen | Foundry gives each agent its own identity |

**Follow one password reset through each SDK.** Each SDK makes Asha's reset wait for hd-ravi in its own way:

| SDK | How the reset waits | How the app answers | Why it matters |
|---|---|---|---|
| OpenAI Agents SDK | `needs_approval=True` | `state.approve()`, then run the saved state | The paused run can wait for hours |
| Claude Agent SDK | left out of `allowed_tools` | the `can_use_tool` callback returns allow or deny | A deny rule would beat any approval |
| Google ADK | `require_confirmation=True` | an `adk_request_confirmation` response | Check that your session service supports it |
| Microsoft Agent Framework | `approval_mode="always_require"` | an approval response on the same session | The reply binds to the pending request |
| LangChain `create_agent`, for reference | `HumanInTheLoopMiddleware` | `Command(resume=…)` with a decision | Needs a checkpointer; the paused node re-runs (§2.2) |

**Then you switch SDKs.** With the two tools behind one MCP server ([Ch 19b §5](#content/19b_hands_on_lab)), only the agent definition and the approval wiring change, so re-run the approval cases in your evals.

> **Gotchas**
> - **Comparing hello-worlds:** every SDK looks alike in 15 lines, so prototype the riskiest path (approvals, saved state, deployment), not the happy one.
> - **"Hosted" isn't "safe":** the vendor runs the loop, but checking *whose* password may be reset is still your code ([Ch 17b §11.3](#content/17b_llm_applications)).
> - **Beta and 0.x labels:** both hosted harnesses are beta and two of the four SDKs are pre-1.0, so pin versions and re-run evals on every upgrade.

> **30-second answer:** "They all run the same loop, a model with instructions and tools, speak MCP and gate risky tools. I choose by cloud and model first: OpenAI's SDK for OpenAI-first apps, Claude's for file-and-shell work, ADK on Google Cloud, Agent Framework on Azure, AgentCore to host anything on AWS."

<details>
<summary><strong>Go deeper</strong> — multi-agent coordination · what stays your job</summary>

**Multi-agent coordination** (whether several agents pay off at all: [Ch 18 §6.1](#content/18_ai_agents)):

| SDK | Supervisor or agents as tools | Handoff | Shared state or fan-out |
|---|---|---|---|
| OpenAI Agents SDK | `Agent.as_tool()`: the manager keeps control | handoffs: the specialist becomes the active agent | run agents in parallel from your own code |
| Claude Agent SDK | subagents return a short answer | none: the main agent stays in charge | parallel subagents in fresh contexts |
| Google ADK 2.x | a coordinator with `sub_agents` (one delegation tool each) | mode `chat` keeps the user until it transfers back; `task` and `single_turn` return to the parent | `session.state` shared by the agents; graph workflows |
| Microsoft Agent Framework | `agent.as_tool()`, or the Magentic manager | the handoff orchestration | the concurrent orchestration; graph workflows |
| LangChain 1.x | the "subagents" pattern | the "handoffs" pattern: a tool call updates state that switches the agent | — |
| LangGraph | a supervisor node that routes to workers | `Command(goto=…)` | graph state with reducers; `Send` for fan-out |

A supervisor with parallel workers is built in [Ch 19b §11.4](#content/19b_hands_on_lab); role-based crews are in §5.1.

**What stays your job:** value checks, such as whose ticket INC-48301 is ([Ch 17b §11.3](#content/17b_llm_applications)), daily budgets ([Ch 18b §1.3](#content/18b_agents_in_production)), idempotent retries ([Ch 18b §5.2](#content/18b_agents_in_production)), sandboxing ([Ch 18b §4.1](#content/18b_agents_in_production)) and evals in CI ([Ch 19b §7](#content/19b_hands_on_lab)).

</details>

### 4.6 Which agent frameworks work in TypeScript?

**In short:** Most of them. LangChain.js and LangGraph.js, the OpenAI Agents SDK, the Claude Agent SDK and Google ADK all ship first-class TypeScript packages, and Mastra and Vercel's AI SDK are TypeScript-only. Microsoft Agent Framework has no TypeScript SDK.

Think of a novel published in two languages: the story is the same, but each edition has its own translator, printing schedule and edition number.

- **Same ideas, JavaScript names:** the concepts carry over with names such as `needsApproval`, `canUseTool` and `recursionLimit`, and tool schemas are usually zod objects (zod is a TypeScript schema library).
- **Separate version numbers:** each language's package is a separate project with its own releases, so the numbers never line up. On 3 December 2026 OpenAI shipped `openai` 3.63.0 for Python and 7.69.0 for Node.
- **Rule of thumb:** choose as in Python, by cloud, model and how much comes built in. Inside a Node web app, Mastra (agents, workflows, memory) or Vercel's AI SDK (one API, many providers) fits well.

**Follow one stack.** Ch 19b builds the IT-help assistant in TypeScript on Node 26 with these pins (4 December 2026):

| Package | Version | What the lab uses it for | Why it matters |
|---|---|---|---|
| `openai` | 7.65.0 | the Responses and embeddings APIs | Python's `openai` is at 3.x for the same API |
| `zod` | 4.6.7 | schemas for tools, answers and verdicts | one schema gives the type, the check and the JSON schema |
| `@modelcontextprotocol/sdk` | 1.32.2 | the MCP server, client and bridge | it speaks protocol revisions up to 2025-11-25 |
| `langchain`, `@langchain/langgraph` | 1.6.8, 1.7.5 | `createAgent`, then the graph with `interrupt` | the Python packages are at 1.5.2 and 1.2.25 |
| `vitest` | 5.1.2 | offline tests on a fake model | tests need no keys and cost nothing |

**Then a Python team and a TypeScript team share one agent.** Don't port the code: share the tools through one MCP server and call the agent over A2A, because both protocols are language-neutral.

> **Gotchas**
> - **A bare `npm install langchain` gets the wrong build:** npm's `latest` tag points at a stale 2.0.0-dev release, so pin `langchain@1.6.8` exactly ([Ch 19b §1.2](#content/19b_hands_on_lab)).
> - **LangGraph.js still stops a graph after 25 super-steps by default** (Python allows 10,007), so set `recursionLimit` on purpose, next to a real step cap.
> - **ADK's `require_confirmation` flag doesn't exist in TypeScript:** the tool's `execute` function calls `toolContext.requestConfirmation()` itself, and the feature is still experimental there.

> **30-second answer:** "Most agent frameworks ship first-class TypeScript: LangChain.js and LangGraph.js, the OpenAI Agents SDK, the Claude Agent SDK, Google ADK, and TypeScript-only Mastra and Vercel's AI SDK. The ideas carry over, but versions and defaults differ, such as LangGraph.js's recursion limit of 25, so I pin exact versions and read the TypeScript docs."

<details>
<summary><strong>Go deeper</strong> — current versions · defaults worth knowing</summary>

**Current TypeScript versions** (GitHub releases, checked 4 December 2026):

| Framework | Package | Version and date |
|---|---|---|
| OpenAI Agents SDK | `@openai/agents` | 0.23.1, 1 December |
| Claude Agent SDK | `@anthropic-ai/claude-agent-sdk` | 0.3.336, 3 December |
| Google ADK | `@google/adk` | 2.5.0, 12 November |
| LangGraph.js and LangChain.js | `@langchain/langgraph`, `langchain` | 1.7.7 and 1.6.10, 3 December |
| Mastra | `@mastra/core` | 1.87.0, 3 December |
| Vercel AI SDK | `ai` | 7.1.0, 3 December |

The AI SDK's `ToolLoopAgent` stops after 20 steps by default. ADK 2.x for TypeScript went GA on 21 August 2026; its three workflow agents now log a deprecation warning in favour of graph workflows, and coordinator modes aren't documented for it yet.

</details>

### Check yourself

<details>
<summary><strong>Q1 · In the OpenAI Agents SDK, what is the difference between a handoff and an agent used as a tool?</strong></summary>

A handoff is a `transfer_to_<agent>` tool: once the model calls it, the other agent takes over the conversation. With `agent.as_tool()`, the specialist runs, returns its answer as a tool result, and the first agent stays in charge. Use a handoff when the specialist should own the rest of the chat, and a tool when a manager must combine several answers.

</details>

<details>
<summary><strong>Q2 · A Claude Agent SDK agent should use only your two MCP tools, and `allowed_tools` lists exactly those two. Why did it still run `Bash`?</strong></summary>

`allowed_tools` pre-approves calls; it doesn't remove tools. The built-in tools stay available: read-only Bash commands are approved automatically, and other calls go through the permission mode to your callback. Set `tools=[]` (or list `Bash` in `disallowed_tools`) so the built-ins are gone.

</details>

<details>
<summary><strong>Q3 · How do you make `start_password_reset` wait for a person in each of the four SDKs?</strong></summary>

OpenAI Agents SDK: `needs_approval=True`, then approve on the run state. Claude Agent SDK: leave the tool out of `allowed_tools`, so the call reaches `can_use_tool`. ADK: `FunctionTool(start_password_reset, require_confirmation=True)`. Agent Framework: `@tool(approval_mode="always_require")`. In all four, your code still checks that the account is the caller's own (§4.5).

</details>

<details>
<summary><strong>Q4 · A team on AWS wants to run its existing LangGraph agent with managed memory, identity and tracing. What do they use, and do they have to rewrite the agent?</strong></summary>

Amazon Bedrock AgentCore. It is a platform, not an SDK: AgentCore Runtime hosts agents from any framework, including LangGraph, and Memory, Identity, Gateway and Observability plug in around it. No rewrite: they wrap the existing agent in an entry point (`BedrockAgentCoreApp` from `bedrock-agentcore`, 1.30.0 as of 1 December 2026) and deploy.

</details>

---

# Part B — Ecosystem and Tooling

The libraries around your agent: multi-agent frameworks, Hugging Face for open models, and the tools that trace and evaluate what you ship.

## 5 · Multi-Agent Frameworks

When one agent isn't enough, a multi-agent framework runs several LLM loops that pass work between them. When that pays off at all is taught in [Ch 18 §6.1](#content/18_ai_agents).

### 5.1 When do CrewAI and similar frameworks fit?

**In short:** CrewAI and similar frameworks split one job across several LLM loops, such as an analyst and a writer. They differ mainly in **who decides the next step**: your code, a fixed role order, a **manager model** (an LLM that hands out the work and reviews it) or the agents themselves. They fit only when one agent with good tools isn't enough.

Think of a kitchen: a recipe card fixes the order, a head chef assigns dishes as orders arrive, and cooks who all shout at once waste the most time.

![Four cards on a spectrum. 1 · Your code, a graph you draw: step 1 → step 2 → check, with a loop back to step 2; examples LangGraph, CrewAI Flows, and Microsoft Agent Framework (MAF) and Google ADK 2 workflows. 2 · A fixed pipeline, roles in your order: Researcher → Writer → Reviewer; example a CrewAI sequential crew. 3 · A manager model, an LLM delegates: a manager LLM sends work to VPN, Laptop and Access agents; examples a CrewAI hierarchical crew, a supervisor agent, SDK handoffs. 4 · The agents, a group chat: four agents A–D, each linked to every other; examples AG2 (the AutoGen fork) and AutoGen GroupChat (archived). An arrow underneath runs from predictable, testable and cheaper on the left to more autonomy, more calls and harder to debug on the right. Note: start with one agent; move right only when evals show the simpler design fails.](diagrams/fw19_s5_who_decides.svg)

*Left is predictable and cheap; right is flexible but costs more calls and is harder to debug. Most production systems live in the two left-hand cards.*

- **When splitting helps:** one agent's tools or context have grown too big, the work has truly parallel parts, or you want an independent checker ([Ch 18 §6.1](#content/18_ai_agents)).
- **How CrewAI works:** each agent has a role, a goal and a backstory, and each task states the output it must produce. A crew runs its tasks in your order (`sequential`) or lets a manager model assign them (`hierarchical`).
- **CrewAI Flows** wrap crews in event-driven steps with shared state, and CrewAI's docs advise starting a production app with a Flow.
- **The other options:** LangGraph (§2.2), Microsoft Agent Framework and Google ADK 2.x (§4.3–4.4) run graph workflows, and the vendor SDKs hand work between agents (§4.1–4.2).
- **Rule of thumb:** start with one agent; if you must split, stay on the left of the figure and pass summaries, not transcripts.

**Follow one report.** IT leads want a weekly "top IT issues" report from the IT-help tickets:

| Design | Model calls per report | Why it matters |
|---|---|---|
| One agent with a `search_tickets` tool | one per tool round, plus the answer | The baseline every split must beat on the same golden set |
| ① A Flow: code counts the tickets, then one LLM call writes | 1 | Cheapest and fully testable when the steps are known |
| ② A sequential crew: analyst, then writer | at least one per task, plus one per tool use | Worth it when the roles map cleanly onto the work |
| ③ The same crew, `hierarchical` | all of the above, plus manager calls to plan, delegate and review | Pays only when the routing changes from request to request |
| ④ A 4-agent group chat, 5 rounds | 4 × 5 = 20, each re-reading a longer chat | Input tokens grow with the square of the turns ([Ch 18 §6.1](#content/18_ai_agents)) |

**Then the manager keeps asking for more.** In hierarchical mode the manager model reviews each result and may ask for another try, so the call count varies from run to run. Trace one run before you estimate the cost (§7.1), and cap steps and spend as for any agent ([Ch 18b §1.3](#content/18b_agents_in_production)).

> **Gotchas**
> - **More agents isn't better:** each hand-off adds calls, latency and a place to drop information.
> - **Vague roles and backstories** are vague prompts, so the agents overlap and redo each other's work.
> - **Don't start new work on AutoGen:** it was archived on 20 November 2026 and gets no security fixes.

> **30-second answer:** "Multi-agent frameworks differ in who decides the next step: a graph you draw (LangGraph), a role pipeline (CrewAI), a manager model, or agents chatting. I start with one agent, split only for oversized context, parallel work or an independent checker, stay as predictable as possible, and count the model calls first."

<details>
<summary><strong>Go deeper</strong> — CrewAI in code · status of each framework</summary>

**CrewAI in code** (1.15.48, 2 December 2026). A task needs a `description` and an `expected_output`, and `output_pydantic` gives the next task a typed result instead of free text (§3.3). Hierarchical mode takes a `manager_llm` or a `manager_agent`; Flows mark steps with `@start`, `@listen` and `@router`. The weekly report as a sequential crew (`search_tickets` is a CrewAI tool you define):

```python
from crewai import Agent, Task, Crew, Process

analyst = Agent(
    role="IT ticket analyst",
    goal="Find the week's top 3 issues, with counts",
    backstory="Reads ticket data carefully and never guesses a number.",
    tools=[search_tickets],
)
writer = Agent(role="Writer", goal="Write a one-page report for IT leads",
               backstory="A technical writer who hates fluff.")

analyse = Task(
    description="Analyse this week's tickets.", agent=analyst,
    expected_output="3 issues, each with a ticket count and 2 example IDs",
)
write = Task(description="Write the report.", agent=writer,
             context=[analyse],
             expected_output="Under 300 words, one heading per issue")

report = Crew(agents=[analyst, writer], tasks=[analyse, write],
              process=Process.sequential).kickoff()
```

**Status on 4 December 2026** (PyPI and the projects' own pages):

- **LangGraph** has been GA since 1.0 (October 2025) and is at 1.2.25.
- **CrewAI** (1.15.48) suits pipeline-style work and is quick to learn.
- **Microsoft Agent Framework** reached GA 1.0 on 2 April 2026; it, Google ADK and the other vendor SDKs are compared in §4.5.
- **AG2**, the community fork of AutoGen, replaced `GroupChat` with "networks" in v1 (now 1.4.0) and suits research-style conversational agents; v1 is not a drop-in upgrade, and the old API lives on as AG2 Classic.
- **AutoGen** was archived on 20 November 2026 with no further bug or security fixes; Microsoft points its users to Agent Framework.

Picking across all frameworks is covered in §1.2. Microsoft's own advice applies to all of them: if you can write a function to handle the task, do that instead of using an agent. Framework vs runtime vs harness: [Ch 18 §1.4](#content/18_ai_agents).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic "Multi-agent frameworks" (as of November 2026): five options with one line each — LangGraph (a state graph you draw; loops, branches, approvals; GA since 1.0, October 2025), CrewAI (role-based crews and Flows; active 1.x), Microsoft Agent Framework (agents plus graph workflows; merges Semantic Kernel and AutoGen; GA 1.0, April 2026), Google ADK (code-first on Google Cloud; active 2.x) and AutoGen (stamped archived; community fork AG2 continues); the cost formula calls = agents × rounds and input tokens ≈ m × N(N − 1) / 2 when every turn re-reads the whole chat; a worked example of 4 agents × 5 rounds = 20 calls at 200 tokens per turn, with tokens read at turns 1, 5, 10, 15 and 20 of 0, 800, 1,800, 2,800 and 3,800, totalling 38,000 input tokens vs 3,800 when passing only the last message; a how-to-pick table; and the trap: adopting multi-agent before costing it.](diagrams/fw19_info_multi_agent_frameworks_ai.png)

*The token maths behind the bar chart is derived in [Ch 18 §6.1](#content/18_ai_agents).*

</details>

### Check yourself

<details>
<summary><strong>Q1 · A PM wants five agents — planner, researcher, writer, critic, editor — for the IT-help FAQ bot. What do you ask first?</strong></summary>

Whether one agent with good tools actually fails, shown on the golden set. An FAQ bot is retrieval plus one well-grounded call ([Ch 17b §7](#content/17b_llm_applications)); five agents means at least five calls per answer, more latency, more places to drop information and harder debugging. Split only for oversized context, truly parallel work or an independent checker.

</details>

<details>
<summary><strong>Q2 · What changes when a CrewAI crew moves from sequential to hierarchical?</strong></summary>

You no longer fix the order: a manager model (`manager_llm` or `manager_agent`) plans, delegates tasks to agents and reviews their output. That adds manager calls and run-to-run variance that the task list doesn't show, so trace it and cost it. Use it only when routing genuinely changes from request to request.

</details>

<details>
<summary><strong>Q3 · A prototype runs on AutoGen's GroupChat. What do you recommend?</strong></summary>

AutoGen was archived on 20 November 2026 and gets no bug or security fixes, so don't ship it. Migrate to Microsoft Agent Framework (Microsoft publishes a migration guide) or LangGraph, or move to AG2 knowingly: its v1 is not a drop-in upgrade. First ask whether a free-form group chat is needed at all; a graph or a fixed pipeline is usually cheaper and easier to test.

</details>

<details>
<summary><strong>Q4 · Where does a CrewAI Flow fit relative to a Crew?</strong></summary>

The Flow is the app's backbone: event-driven steps (`@start`, `@listen`, `@router`), shared state and routing in your code. A Crew is the autonomous team you call inside one step for the open-ended part. CrewAI's docs advise starting production apps with a Flow, which keeps most of the system on the predictable end of the spectrum.

</details>

## 6 · Hugging Face

The ideas behind fine-tuning and serving are taught in [Ch 17b §9](#content/17b_llm_applications) and [Ch 17c §5.1](#content/17c_llm_systems); this section is the toolkit for open-weight models.

### 6.1 What do you use Hugging Face for?

**In short:** Hugging Face is the home of open-weight models and the tools to use them: the **Hub** to find models and datasets, **`transformers`** to run them, **TRL** and **PEFT** to fine-tune them, and hosted inference when you don't want your own GPUs. Reach for it whenever the model is open-weight rather than behind a vendor API.

Think of a lending library with a workshop: you borrow a model, read its label, adjust it at the bench and take it home to run.

![Hugging Face by job, four columns joined by arrows. 1 · Find: the Hub, 3.29M models and 1.16M datasets (4 December 2026); use: search by task, size and licence, read the model card; watch out: open weights are not always an open licence. 2 · Try: transformers 5, pipeline() and AutoModel; use: a model in two lines, AutoModel for full control; watch out: weekly releases, so pin your versions. 3 · Adapt: TRL + PEFT, SFT, DPO and GRPO, LoRA adapters; use: SFTTrainer + LoraConfig, which saves a few-MB adapter; watch out: an adapter needs its exact base model. 4 · Serve: Inference Providers or Endpoints, or vLLM and SGLang; use: an OpenAI-compatible API, or your own GPUs; watch out: pipeline() is not a server, it has no batching. Footer: LoRA and when to fine-tune are in Ch 17b §9; serving engines in Ch 17c §5.1.](diagrams/fw19_s6_hf_toolkit.svg)

*One job per column. The red row is the mistake each step most often causes.*

- **The Hub** holds about 3.29 million models and 1.16 million datasets (4 December 2026). Each model's **model card** states its intended use, training data, limits and licence.
- **`transformers`** runs most open models through one API: `pipeline()` tries a model in two lines, and `AutoModelForCausalLM` gives full control. Pin it, because version 5 ships minor releases weekly.
- **TRL and PEFT** fine-tune: TRL holds the trainers, such as `SFTTrainer`, and PEFT holds LoRA. A TRL trainer given a `LoraConfig` saves only the small adapter.
- **LoRA recap:** LoRA freezes the model and trains small adapter matrices beside some of its weights; QLoRA also stores the frozen model in 4 bits ([Ch 17b §9](#content/17b_llm_applications)).
- **Hosted inference:** Inference Providers (serverless, OpenAI-compatible) and Inference Endpoints (dedicated) host models for you. To self-host, use vLLM or SGLang; Hugging Face archived its own server, TGI (Text Generation Inference), in March 2026.
- **Rule of thumb:** use `pipeline()` to try a model, TRL with PEFT to adapt it, and a serving engine for real traffic.

**Follow one model.** The IT-help question router (§3.2) moves from an API model to a small open model:

| Step | Hugging Face piece | IT-help detail | Why it matters |
|---|---|---|---|
| ① Find | Hub filters, then the model card | `Qwen/Qwen3-0.6B`: Apache-2.0, 28 layers | The licence allows commercial use |
| ② Try | `pipeline("text-generation")` on the golden set | Compare queue accuracy with the API model | Shows whether fine-tuning is needed at all |
| ③ Adapt | TRL `SFTTrainer` with a PEFT `LoraConfig` | Rank 16 on `q_proj` and `v_proj`: ≈ 2.3M weights, about 0.4% | Saves a few-MB adapter that runs only on this exact base model |
| ④ Serve | vLLM with the adapter loaded | 2,000 questions a day is light work for one small GPU | `pipeline()` has no batching, so it is not a server |

**Then check what the model runs on your machine.** `trust_remote_code=True` runs Python from the model's repository, a supply-chain risk ([Ch 17b §11.2](#content/17b_llm_applications)), so review that code or avoid the flag. Prefer `safetensors` weights, pin the revision and run your own safety evals: with open weights, no vendor does it for you.

> **Gotchas**
> - **Open weights are not an open licence:** some models forbid commercial use or sit behind a gated agreement, so read the card and the licence first.
> - **`transformers` 4 code can break on version 5,** which deprecated the summarisation and translation pipelines, so summarise with a chat model through `text-generation`.
> - **`pipeline()` behind a web endpoint is not a server:** it has no continuous batching and no paged KV cache ([Ch 17c §2.1](#content/17c_llm_systems)).

> **30-second answer:** "Hugging Face is the home of open models: the Hub to find them and check cards and licences, transformers to run them, TRL and PEFT to fine-tune with small LoRA adapters, and Inference Providers or Endpoints to host them. For real traffic I serve with vLLM or SGLang."

<details>
<summary><strong>Go deeper</strong> — the libraries at a glance · hosting options · the adapt step in code · loading models safely</summary>

**The libraries at a glance** (versions from PyPI, 4 December 2026). `transformers` 5.0 (26 January 2026) was the first major release in five years; TRL reached 1.0 in March 2026.

| Library | What it does | Version |
|---|---|---|
| `transformers` | load and run pretrained text, vision, audio and multimodal models | 5.25.1 |
| `datasets` | load, stream and process datasets from the Hub or local files | 5.2.0 |
| `trl` | post-training: SFT, DPO, GRPO (also an async, faster GRPO trainer), reward modelling, distillation | 1.19.0 |
| `peft` | parameter-efficient fine-tuning: LoRA, DoRA and many other adapter methods | 0.22.0 |
| `accelerate` | launch the same training code on one GPU, several, or several machines | 1.16.0 |
| `huggingface_hub` | download, upload and manage models, datasets and Spaces (small hosted demo apps) from Python | 2.5.0 |
| `smolagents` | a small agent library whose agents write their actions as code | 1.26.0 (May 2026) |

**Hosting options.**

| Option | What you get | Use when |
|---|---|---|
| Inference Providers | serverless, OpenAI-compatible, pay per token at the partner's price with no markup; add `:fastest` or `:cheapest` to the model name to steer routing | trying open models, or modest traffic |
| Inference Endpoints | a dedicated deployment of one model on hardware you choose | steady traffic, private models, predictable latency |
| Your own vLLM / SGLang | full control, including many LoRA adapters on one base ([Ch 17c §4.3](#content/17c_llm_systems)) | high volume, strict data rules, custom kernels |

**The adapt step in code** (`it_tickets.jsonl` holds chat-format examples):

```python
from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

data = load_dataset("json", data_files="it_tickets.jsonl", split="train")
lora = LoraConfig(r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"])

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",                 # a Hub model id
    train_dataset=data,
    peft_config=lora,
    args=SFTConfig(output_dir="./it-router-lora", num_train_epochs=1,
                   learning_rate=1e-4),
)
trainer.train()
trainer.save_model()                          # only the adapter: a few MB
```

For QLoRA, load the base with a 4-bit `quantization_config` and keep the same `peft_config`; the memory maths is in [Ch 17b §9.2](#content/17b_llm_applications).

**Loading models safely.** Pin the revision as a commit hash, so a re-upload can't change what you run. `safetensors` files hold only tensors, while pickle-based weights can run code when loaded. Evals before shipping: [Ch 17b §10](#content/17b_llm_applications).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic "Hugging Face: run it, then LoRA-tune it": the problem (run or adapt an open model without a vendor API; retraining every weight is costly); the idea (pipeline() runs a model in two lines, freeze the base model's weights, train small adapters beside q_proj and v_proj, TRL trains and saves only the adapter); the formula LoRA params per matrix = r × (d_in + d_out); the Hub at the end of October 2026 (over 3M models, about 1.1M datasets, 1.5M Spaces); the libraries transformers, datasets, trl (SFT, DPO, GRPO), peft (LoRA, QLoRA) and accelerate; LoRA on a frozen 1024 → 2048 q_proj with adapters A (1024 × 16) and B (16 × 2048), 16 × (1024 + 2048) = 49,152; worked numbers for Qwen3-0.6B at r = 16 (q_proj 49,152 + v_proj 32,768 = 81,920 per layer, × 28 layers ≈ 2.3M, about 0.4%; adapter on disk a few MB); reminders (QLoRA fits a 7B fine-tune on one 16–24 GB GPU; the adapter needs its original base model); and the trap: copying transformers 4 code, since version 5 has no separate summarization pipeline.](diagrams/fw19_info_hugging_face_tooling_ai.png)

*The LoRA arithmetic behind the example's 2.3M weights. The Hub counts date from the end of October 2026; the idea of LoRA is taught in [Ch 17b §9.2](#content/17b_llm_applications).*

</details>

### Check yourself

<details>
<summary><strong>Q1 · A colleague serves the IT-help router with `pipeline("text-generation")` behind a small web endpoint. What's wrong, and what do you suggest?</strong></summary>

`pipeline()` runs one request at a time with no continuous batching or paged KV cache, so throughput collapses as traffic grows and the GPU idles between requests. Serve the model with vLLM or SGLang (or Inference Endpoints), which batch requests and can load the LoRA adapter, and keep `pipeline()` for experiments.

</details>

<details>
<summary><strong>Q2 · You fine-tune with TRL and PEFT. Where do the LoRA settings go, and what lands on disk?</strong></summary>

They go in a PEFT `LoraConfig` (rank, alpha, target modules) passed to the TRL trainer as `peft_config`. Training updates only the adapter, so `save_model()` writes a few-MB adapter, not a copy of the model. To run it you need the exact base model it was trained on, so record the base model's name and revision with it.

</details>

<details>
<summary><strong>Q3 · You found a strong open model on the Hub. What do you check before shipping it?</strong></summary>

The licence (commercial use, gating, attribution), the model card (intended use, training data, known limits), the file format (`safetensors`, no unreviewed `trust_remote_code`), a pinned revision, and your own evals: quality on the golden set and safety tests. Then decide where it runs: Inference Providers, Endpoints or your own serving engine.

</details>

<details>
<summary><strong>Q4 · Old code calls `pipeline("summarization")` and warns or fails on transformers 5. Why, and what's the fix?</strong></summary>

Version 5 deprecated the text-to-text pipelines (summarisation, translation), which served older single-purpose models, and they are gone from the current docs. Use a chat model through `pipeline("text-generation")` with a "Summarise this…" message, and pin `transformers` because minor releases now ship weekly.

</details>

## 7 · Observability and Evaluation Tools

The ideas behind evals and traces are taught in [Ch 17b §10](#content/17b_llm_applications), and agent benchmarks in [Ch 18b §2.3](#content/18b_agents_in_production); tool facts here are as of December 2026.

### 7.1 Which tools trace and evaluate LLM apps and agents?

**In short:** Most teams pair one **test tool** in CI (Ragas, DeepEval or promptfoo) with one **platform** that records production traces, judges a sample of live answers and keeps datasets (LangSmith, Langfuse, Arize Phoenix, Braintrust or MLflow 3). Choose the platform by where your traces may live.

Think of a car: the inspection stops a faulty one leaving the garage, and the trip recorder shows what happened on the road.

![Two bands. In CI, one test tool gates every change: Ragas (RAG metrics such as faithfulness and context recall), DeepEval (pytest-style LLM tests) or promptfoo (YAML test cases plus red-teaming); pick one, and it feeds a CI gate where a failing must-pass case blocks the merge. In production, one platform: a yellow box asks whether prompts and traces may leave your network. No: self-host for free with Langfuse (MIT), Arize Phoenix (ELv2) or MLflow 3 (Apache-2.0). Yes: hosted SaaS such as LangSmith or Braintrust is fine too; their self-hosted or hybrid options come on enterprise plans. A red arrow says failing traces become test cases. Footer: send OpenTelemetry GenAI spans so you can switch platforms; OpenAI's hosted Evals shut down on 30 November 2026 and its guide points to promptfoo.](diagrams/fw19_s7_eval_toolbox.svg)

*A test tool gates each change; the platform records production, and failing traces become new test cases.*

- **Test tool (CI):** it runs the golden set on every prompt, model or retrieval change and fails the build when a must-pass case or a slice drops ([Ch 17b §10.2](#content/17b_llm_applications)).
- **Platform:** it stores each request as a **trace**, made of **spans** (one timed step each) for retrieval, model calls and tool calls. You search them and turn bad ones into test cases ([Ch 17b §10.4](#content/17b_llm_applications)).
- **Prompt registry:** LangSmith, Langfuse and MLflow version your prompts and link each version to its traces and scores, so "what changed at 14:00?" becomes one query ([Ch 17b §2.4](#content/17b_llm_applications)).
- **OpenTelemetry** is an open tracing standard: most platforms read its GenAI spans, so you can switch platforms without changing the app's tracing code.
- **Rule of thumb:** ask "may prompts and traces leave our network?" before you choose, because moving an observability stack later is painful.

**Follow one traced run.** Asha asks how to fix VPN error 809, and the production agent on gpt-6.2-sol answers in 3 model calls ([Ch 18 §1.2](#content/18_ai_agents)):

| Step | Span | What it records | Why it matters |
|---|---|---|---|
| ① | `invoke_agent it_help`, the parent | Thread `emp-1042-chat-7`, prompt version, stop reason | Its span tree is the trajectory you grade ([Ch 18b §2.1](#content/18b_agents_in_production)) |
| ② | `chat gpt-6.2-sol`, then `execute_tool search_articles` | 7,000 input tokens; 5 chunks, KB-0809 first | Shows whether retrieval found the right article |
| ③ | `chat`, then `execute_tool get_service_status` | 8,000 input tokens; EU-2 gateway degraded since 08:10 | A slow or failing tool stands out as its own span |
| ④ | `chat`, the answer | 9,000 input tokens; run total 24,000 input, ≈ USD 0.05 | You budget per task, not per call ([Ch 18b §1.3](#content/18b_agents_in_production)) |
| ⑤ | A judge score on the trace | In the 25% live sample; a yes/no judge marks it grounded | Scores turn traces into a quality trend ([Ch 19b §7.4](#content/19b_hands_on_lab)) |

**Then the traces hold personal data.** IT security rules that chats and tickets stay inside the company network, so the team self-hosts Langfuse and masks personal data before storing anything. The judge, online or in CI, still sends text to a model provider, so it must be an approved or in-house model.

> **Gotchas**
> - **A trace dashboard is not an eval:** a trace shows *where* an answer went wrong, but only a golden set and a calibrated judge show *how often* ([Ch 17b §10.3](#content/17b_llm_applications)).
> - **"Open source" varies:** Langfuse's MIT licence covers its core features, and Phoenix's Elastic License lets you self-host it but not sell it as a hosted service.
> - **Old tutorials mislead:** OpenAI's hosted Evals API shut down on 30 November 2026 (its guide moves you to promptfoo), and Ragas 0.4 deprecated the old `evaluate(Dataset)` style.

> **30-second answer:** "One CI tool plus one platform. DeepEval or promptfoo runs the golden set on every change and blocks bad merges. The platform stores traces, judges live samples and versions prompts: Langfuse or Phoenix if traces must stay in-house, LangSmith or Braintrust if a hosted service is allowed. I instrument with OpenTelemetry."

<details>
<summary><strong>Go deeper</strong> — the main tools side by side · other tools · storage · build vs buy · a one-week trial · hands-on</summary>

**The main tools side by side** (checked 4 December 2026):

| Tool | Best at | Where your data lives | Licence and latest version |
|---|---|---|---|
| **LangSmith** | Tracing, evals, prompts; deepest LangChain integration, but works without it | LangChain's cloud; self-hosted or hybrid on Enterprise | Commercial; SDK 0.16.6 |
| **Langfuse** | Tracing, evals, prompts | Self-host free, or Langfuse Cloud | MIT core, owned by ClickHouse since 16 Jan 2026; SDK 5.3.0 |
| **Arize Phoenix** | Tracing and evals on OpenTelemetry | Self-host free, or Arize's cloud | Elastic License 2.0; 22.1.0 |
| **Braintrust** | Experiments, scorers and dashboards | Braintrust's cloud; data plane in your cloud on Enterprise | Commercial, open-source SDKs and `autoevals`; SDK 0.54.0 |
| **MLflow 3** | Classic ML and GenAI: tracing, LLM judges, prompt registry, AI gateway | Self-host, or Databricks | Apache-2.0; 3.18.0 (3 Nov 2026) |
| **Ragas** | RAG metrics: faithfulness, context precision and recall | A library | Apache-2.0; 0.4.4 |
| **DeepEval** | pytest-style LLM tests (`deepeval test run`) | A library; optional Confident AI cloud | Apache-2.0; 4.3.7 |
| **promptfoo** | YAML test suites, model comparisons, red-teaming | A local CLI | MIT, now part of OpenAI; 0.127.0 |

**Other tools you'll meet** (as of December 2026):

| Tool | What it is | Licence, latest |
|---|---|---|
| W&B Weave | Evals and tracing; natural if you already use Weights & Biases | Apache-2.0 SDK, hosted platform; 0.54.1 |
| Opik (Comet) | Self-hostable tracing, evals and prompts | Apache-2.0; 2.4.5 |
| Inspect AI (UK AI Security Institute) | Model and agent evals, often for safety and capability tests | MIT; 0.3.294 |
| OpenInference (Arize) | OpenTelemetry instrumentation for LLM frameworks, read by Phoenix and other backends | Apache-2.0 |
| Your cloud's own service | Google's Agent Platform, Microsoft Foundry and Amazon Bedrock ship evals and tracing | part of the cloud bill |

**Storage stays small.** 2,000 plain RAG answers a day × ≈ 7,300 tokens × ≈ 4 bytes per token ≈ 58 MB a day, about 1.75 GB under the 30-day limit on raw text ([Ch 17b §11.4](#content/17b_llm_applications)).

**Build vs buy.** Start with a tool, but export eval results and labels to a store you own (a warehouse or an OLAP database), so your datasets survive a change of platform; build only the glue the tool lacks.

**What to test in a one-week trial:**

| Check | Why |
|---|---|
| Ingests OpenTelemetry GenAI spans (pin the version: the names are still marked "Development") | you can leave without re-instrumenting |
| Masks PII before export | traces are your biggest personal-data store |
| Retention per project | 30 days for raw text, longer for metrics ([Ch 17b §11.4](#content/17b_llm_applications)) |
| Online evaluators with a sampling rate | judge a share of traffic, sized by count ([Ch 17b §10.4](#content/17b_llm_applications)) |
| One click from trace to dataset row | failures become golden cases |
| A CI integration or an API | the gate runs on every change |

**Hands-on.** [Ch 19b §7](#content/19b_hands_on_lab) builds the IT-help eval pipeline with plain tests: code checks, a yes/no judge, pass^k and a CI gate. Ragas and DeepEval are ready-made versions of the same steps; the promptfoo red-team run is in [Ch 19b §8.3](#content/19b_hands_on_lab).

</details>

### Check yourself

<details>
<summary><strong>Q1 · Legal says prompts and traces must never leave your network. Which eval and tracing tools are still on the table?</strong></summary>

Self-hosted Langfuse, Arize Phoenix or MLflow 3 at no licence cost, or LangSmith and Braintrust only on enterprise self-hosted or hybrid plans. The CI libraries (Ragas, DeepEval, promptfoo) run locally, but their LLM judges still call a model, so the judge must be an approved provider or a model you host. Check before you choose: migrating later is painful.

</details>

<details>
<summary><strong>Q2 · Your team's evals ran on OpenAI's hosted Evals dashboard. It is 1 December 2026. What happened, and what do you do?</strong></summary>

The hosted Evals API and dashboard shut down on 30 November 2026. Recover the datasets, prompts and grader definitions you exported, then rebuild them in a tool you control: OpenAI's guide uses promptfoo (prompts, providers, test cases with variables and assertions). Run a small set first, compare with the old scores, then wire it into CI.

</details>

<details>
<summary><strong>Q3 · Why instrument with OpenTelemetry instead of a platform's own SDK?</strong></summary>

Most platforms ingest OpenTelemetry GenAI spans, so the app's tracing code stays the same when you switch from, say, LangSmith to Langfuse. A vendor SDK ties every call site to one product. The conventions are still marked "Development", so pin the instrumentation version.

</details>

<details>
<summary><strong>Q4 · The dashboard shows 2,000 traces a day, but nobody can say whether quality fell last week. What is missing?</strong></summary>

Evals. Traces show what happened in each request; they don't score it. Add a golden set that runs in CI, an online judge on a sample of live answers, calibrated against human labels, and alerts on drops per slice ([Ch 17b §10.2–10.4](#content/17b_llm_applications)).

</details>

---

# Part C — Reference

Everything to revise from, in one place.

## 8 · Quick Reference

How to choose a framework, 7 review questions, the points to remember and every key term in one line.

### 8.1 How do you choose a framework, and avoid lock-in?

**In short:** Shortlist by the job and your cloud, then let a bake-off on your own golden set pick the winner. Keep what is costly to move, such as state, tools and traces, in your own systems or on open standards.

Think of renting a flat: you choose by location and price, but you read the exit clause before you sign.

![Infographic "Pick the Right Tool" (as of Nov 2026): a "What are you building?" map with twelve job-to-tool cards (single LLM call → raw provider SDK; chat with your PDFs → LlamaIndex; production agent with tools → LangChain + LangGraph; multi-agent with roles → CrewAI; conversational multi-agent → Microsoft Agent Framework, AutoGen archived; typed agent → Pydantic AI or Instructor; optimise prompts with evals → DSPy; Google Cloud → ADK + Agent Runtime; AWS → Bedrock AgentCore; fine-tune / LoRA → TRL + PEFT; evals and tracing → Ragas / DeepEval + Langfuse; serve a model at scale → vLLM, SGLang for prefix reuse); the ten pitfalls, including multi-agent everywhere at about 15× the tokens of a chat (one agent about 4×), TGI archived, mocking the LLM in evals and unpinned model versions; and the trap: picking a framework by hype before you have evals.](diagrams/fw19_info_tool_picker_pitfalls_ai.png)

*Match the job to the smallest tool that fits; §1.2 covers the pitfalls below the map.*

- **Shortlist by job:** each common job has a sensible default, listed in the table below.
- **Pair with your cloud:** on Google Cloud, ADK runs on Agent Runtime (§4.3); on Azure, Microsoft Agent Framework runs on Foundry Agent Service (§4.4); on AWS, Bedrock AgentCore hosts Strands Agents or any framework.
- **Check lock-in before you commit:** state and memory, tool connections, traces, links between agents and the exit itself are the costly parts to move.
- **Bake off two finalists:** run the same agent, tools and golden set on both, and compare pass^k (the share of cases passed in all k runs), cost per task and latency.
- **Rule of thumb:** when the scores tie, pick the one your team can debug.

**Pick by job** (as of December 2026):

| If you are building… | Reach for | Why | See |
|---|---|---|---|
| one call or a fixed pipeline | the raw provider SDK | the least code to debug | [Ch 17b §1](#content/17b_llm_applications) |
| chat over your documents | LlamaIndex, or LangChain with a retrieval tool | readers and indexes built in | §3.1, §2.1 |
| an agent with tools | `create_agent` or a vendor SDK | a tested loop with guardrails | §2.1, §4 |
| branches, fan-out, long waits | LangGraph | checkpoints pause and resume runs | §2.2 |
| long research or coding tasks | Deep Agents or the Claude Agent SDK | planning and sub-agents built in | §2.3, §4.2 |
| typed, validated output | Pydantic AI | validate-and-retry built in | §3.3 |
| prompts tuned against a metric | DSPy | an optimizer searches prompts | §3.2 |
| a crew of role-playing agents | CrewAI | roles map onto the work | §5.1 |
| a TypeScript app | LangGraph.js, Mastra or Vercel's AI SDK | one language across the app | §4.6 |
| traces and evals | one tracer + one eval tool | one place to debug | §7.1 |

**Lock-in checklist:**

| Check | Ask | Why it matters |
|---|---|---|
| State and memory | Do threads, checkpoints and memory live in a database you control? | they are the hardest thing to move |
| Tools | Are they served over MCP, not in one SDK's format? | any framework can call them |
| Traces | Are they exported as OpenTelemetry (an open tracing standard)? | you can switch tracing vendors freely |
| Agent to agent | Do agents talk over A2A (an open agent-to-agent protocol)? | other teams' agents survive your switch |
| Exit cost | Would leaving mean rewriting only the loop? | price the exit before you sign |

**Follow one decision.** The IT-help team weighs `create_agent`, a hand-drawn LangGraph graph and Google ADK:

| Step | What the team checks | What it finds | Why it matters |
|---|---|---|---|
| ① Job | a tool loop and a reset that waits for hd-ravi | `create_agent` with a checkpointer covers both | a hand-drawn graph adds only branches (§2.3) |
| ② Cloud | a managed platform to pair with | none: the agent runs as its own FastAPI service | ADK's Agent Runtime pairing adds little today |
| ③ Lock-in | the checklist | threads in Postgres, tools on MCP, traces as OpenTelemetry | a later swap rewrites only the loop |
| ④ Bake-off | `create_agent` vs ADK on the same four tools and 150 cases | pass^3, cost per task and latency for each | the same inputs make the numbers comparable |
| ⑤ Decide | the rule of thumb | a tie keeps `create_agent`, which already runs on LangGraph | the simpler stack is cheaper to debug |

**Then the platform you rely on is retired.** OpenAI retired its Assistants API on 26 August 2026 and Agent Builder on 30 November 2026. A team whose threads, tools and evals live outside the vendor rewrites only the loop; a team whose state lives inside must rebuild it.

> **Gotchas**
> - **Shopping by feature list:** a longer feature table does not mean better scores on your tasks.
> - **An unfair bake-off:** changing prompts, tools, models or test cases along with the framework makes the numbers meaningless.
> - **Memory you can't export:** a managed platform keeps sessions and memory in its cloud, so check residency, retention and export first.

> **30-second answer:** "I shortlist by job and cloud, then bake off two finalists on the same tools and golden set, comparing pass^k, cost and latency. To limit lock-in I keep state in our own database, tools on MCP, traces in OpenTelemetry and agent links on A2A, and I price the exit before committing."

<details>
<summary><strong>Go deeper</strong> — a fair bake-off</summary>

**A fair bake-off** freezes everything but the framework: the same pinned model, prompts, tool schemas and budgets (for IT help, the production profile on gpt-6.2-sol: 12 steps, 60,000 input tokens and USD 0.25 per task). Read failing traces from each finalist, not just the totals.

</details>

### 8.2 Review questions: can you answer these?

Give each a 30-second answer, then open it. R1–R4 cover Part A and R5–R7 Part B; most cut across sections, and each section's Check yourself has more.

**Part A — frameworks and SDKs**

<details>
<summary><strong>R1 · Name three framework pitfalls that cost teams weeks.</strong></summary>

Adopting a framework before you have evals, so teams churn through frameworks when the problem was the prompt or the retrieval. Going multi-agent by default, at about 15× a chat's tokens against 4× for one agent (Anthropic, June 2025). Leaving versions unpinned, so a `-latest` alias or a minor release changes behaviour. Mocking the model in evals is a fourth: it tests the plumbing, not the quality (§1.2).

</details>

<details>
<summary><strong>R2 · Every framework lets you run your own code around each model and tool call. Where, in each one, and what do you put there?</strong></summary>

LangChain middleware such as `before_model` and `wrap_tool_call` (§2.1); the OpenAI Agents SDK's guardrails (§4.1); the Claude Agent SDK's hooks, such as `PreToolUse`, and its `can_use_tool` callback (§4.2); ADK's `before_tool_callback` and `before_model_callback` (§4.3); and Agent Framework's agent, function and chat middleware (§4.4). Put the harness's checks there: refusing another person's ticket, PII redaction, call limits, approvals and logging ([Ch 18 §1.4](#content/18_ai_agents)).

</details>

<details>
<summary><strong>R3 · Where does each stack keep a paused run and its memory, and why does that matter when you switch?</strong></summary>

LangGraph saves checkpoints per `thread_id` in your database and long-term memory in a store (§2.2). The OpenAI Agents SDK hands your app the paused run as data, `result.to_state()`, and keeps history in sessions (§4.1). The Claude Agent SDK keeps sessions on local disk unless you add a session store or use Managed Agents (§4.2). ADK keeps events and state in its session service and facts in Memory Bank (§4.3). State in a database you control moves with you; state inside a vendor's platform must be rebuilt (§8.1).

</details>

<details>
<summary><strong>R4 · When do you expose a tool over MCP instead of defining it as a function tool in your SDK?</strong></summary>

Use an in-process function tool for logic only this agent needs: it is typed, fast and tested with the app. Use an MCP server when several agents, hosts or teams share the tool (a ticket system every assistant calls), when a vendor ships one, or when the tool should run in its own process with its own credentials. The price is an extra hop, authorisation to set up, and tool descriptions you must pin and review against tool poisoning and rug pulls ([Ch 18 §3.1](#content/18_ai_agents), [§3.3](#content/18_ai_agents)). All four vendor SDKs load tools from MCP servers (§4.5).

</details>

**Part B — ecosystem and tooling**

<details>
<summary><strong>R5 · A junior wires every feature through CrewAI by default. What is the cost concern, and when should you choose CrewAI?</strong></summary>

Every agent turn is a model call, and agents that re-read a growing chat pay roughly quadratically: 4 agents × 5 rounds is 20 calls, and at 200 new tokens a turn they read 200 × (0 + 1 + … + 19) = 38,000 input tokens, against 3,800 if each reads only the previous message ([Ch 18 §6.1](#content/18_ai_agents)). Choose CrewAI when the work splits naturally into roles, start a production app with a Flow, and choose LangGraph when you need durable state, branches and approvals (§5.1).

</details>

<details>
<summary><strong>R6 · Walk through the tools to fine-tune an open model with LoRA and ship it.</strong></summary>

Load chat-format data with `datasets`, then train a LoRA adapter with TRL's `SFTTrainer` and a PEFT `LoraConfig`; QLoRA loads the frozen base in 4 bits, so a 7B fine-tune fits one 16–24 GB GPU. Record the base model's name and revision with the few-MB adapter, compare it with the base model on your golden set, then serve base plus adapter with vLLM and trace it like any other model (§6.1, §7.1, [Ch 17b §9](#content/17b_llm_applications)).

</details>

<details>
<summary><strong>R7 · A teammate wants to add evals and tracing after launch. Why is that wrong, and what is the minimum to ship with?</strong></summary>

Without a baseline you can't tell whether a later change helped or hurt, and without traces you can't tell whether a bad answer came from retrieval, the prompt, the model or a tool. Ship with a golden set that gates every change in CI (the IT-help assistant's 150 cases, run as pass^3), a trace of every request with personal data masked, and a judge on a sample of live answers (§7.1, [Ch 17b §10.2](#content/17b_llm_applications)).

</details>

### 8.3 Key takeaways: what must you remember?

Turn each line into a 30-second answer to check you are ready.

- **Start without a framework and climb one rung at a time,** from a raw SDK call to `create_agent` or a vendor SDK, then a LangGraph graph, then a harness, only when evals or a hard need demand it (§1).
- **LangChain's `create_agent` is a ready tool loop on LangGraph** that you shape with middleware for PII redaction, summarisation, call limits, fallbacks and human approval (§2.1).
- **LangGraph saves typed state after every super-step under a `thread_id`,** so a run can pause and resume, but the paused node re-runs from its start and production needs a database checkpointer (§2.2).
- **Draw your own graph only for fixed steps, branches, parallel workers or several agents,** use Deep Agents for long open-ended work, and trace all three with LangSmith (§2.3).
- **Each specialist does one job:** LlamaIndex retrieves from documents, DSPy tunes prompts against a metric, and Pydantic AI validates typed output, though a valid shape isn't a true answer (§3).
- **The vendor SDKs share one loop, speak MCP and gate risky tools,** so choose by cloud and model: OpenAI-first apps, Claude for file-and-shell work, ADK on Google Cloud and Agent Framework on Azure (§4.1–4.5).
- **Most frameworks ship TypeScript packages with their own versions and defaults,** such as LangGraph.js's 25-step limit, so pin exact versions; Microsoft Agent Framework has no TypeScript SDK (§4.6).
- **Multi-agent frameworks differ in who decides the next step,** and calls grow with agents × rounds, so start with one agent and stay as predictable as you can (§5).
- **Hugging Face is the home of open models and the kit to adapt them,** but real traffic needs a serving engine such as vLLM or SGLang (§6).
- **Pair one CI test tool with one tracing platform chosen by where traces may live,** and keep state, tools and traces portable, so switching frameworks rewrites only the loop (§7, §8.1).

### 8.4 Glossary: what does each term mean?

One line per term, in chapter order; the card in the last column teaches it and gives its 30-second answer.

| Term | Meaning | Where |
|---|---|---|
| Raw model SDK | A provider's client library; you write the loop, retries and state yourself | §1.1 |
| Framework, runtime | Parts and a basic loop; a layer that saves every step so a run can resume | §1.1 |
| Harness | Everything around the model that makes it an agent | §1.1, [Ch 18 §1.4](#content/18_ai_agents) |
| Managed platform | A service that hosts agents, such as Agent Runtime or Bedrock AgentCore | §1.1 |
| `create_agent` | LangChain 1.x's ready tool-calling loop, built on LangGraph | §2.1 |
| Middleware | Plug-ins that run before, after or around each model and tool call | §2.1 |
| State, reducer | The record every node shares; the rule that merges an update into one key | §2.2 |
| Checkpointer, `thread_id` | Saves the state after each step; the conversation's id that resumes it | §2.2 |
| `interrupt`, `Command` | Pauses inside a node for a person; resumes or redirects the run | §2.2 |
| Deep Agents | LangChain's ready-made harness for long, open-ended tasks | §2.3 |
| LlamaIndex | A data framework that loads, indexes and retrieves documents | §3.1 |
| DSPy signature, optimizer | A task's inputs and outputs; the search that writes prompts for your metric | §3.2 |
| Pydantic AI | An agent framework that types and validates output and tool arguments | §3.3 |
| Handoff vs agent as a tool | Passes the conversation on; only returns an answer | §4.1 |
| `can_use_tool` | The Claude Agent SDK's callback for any tool call still undecided | §4.2 |
| ADK workflow agents | Sequential, parallel and loop agents that run sub-agents with no model choosing | §4.3 |
| Approval mode | Microsoft Agent Framework's setting that returns an approval request instead of an answer | §4.4 |
| OpenTelemetry | The open standard for traces, so you can switch tracing tools | §4.5, §7.1 |
| Mastra, Vercel AI SDK | TypeScript-only libraries for agents and model calls in Node apps | §4.6 |
| Crew | CrewAI's team of role-playing agents, run in order or by a manager model | §5.1 |
| TRL, PEFT | Hugging Face's fine-tuning trainers; the library that adds LoRA adapters | §6.1 |
| Trace, span | One request's record; one timed step inside it | §7.1 |
| Bake-off | Two finalists run on the same tools and golden set, compared on pass^k, cost and latency | §8.1 |
| Lock-in | What it would cost to leave a vendor: state, tools, traces and agent links | §8.1 |

---

**Previous:** [Chapter 18c — Agentic Factories](#content/18c_agentic_factories) | **Next:** [Chapter 19b — Hands-on Lab](#content/19b_hands_on_lab)
