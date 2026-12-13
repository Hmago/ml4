# Chapter 19 — AI Frameworks and SDKs

You can build an agent with a model API and a hundred lines of your own loop. Frameworks save you from rewriting tool calls, state, retries, approvals and tracing on every project. But each one adds code you must learn, debug and upgrade. This chapter shows the ones that matter in December 2026, the shape of each API, and how to choose — following the IT-help assistant.

## How to use this chapter

| Sections | What they cover | Level | Time |
|---|---|---|---|
| 1–6 | the kinds of tooling, LangChain and LangGraph, vendor SDKs, three specialist libraries, tracing and eval tools, choosing | **Core** — read in order | ≈ 1.75 h |
| 7–8 | multi-agent frameworks and Hugging Face | **Deeper** — when you need them | ≈ 25 min |
| 9 | key facts and takeaways | Revision | 10 min |

- **Every topic follows one pattern:** **In short** (one line) → a picture → how it works → key points → an example → one **Gotcha**.
- **Each section starts with a map** of its topics, what each one adds, and how they connect.
- **No jumping ahead.** A reference like §2.1 points back to a topic you have already read. A "see §x" pointer looks ahead; you can skip it on a first read.
- **Versions and dates** were checked on 4 December 2026 against PyPI and the official docs. They change monthly, so trust the decision rules more than the numbers.
- **You need:** calling a model, RAG and tool calling ([Ch 17b §1](#content/17b_llm_applications), [§6](#content/17b_llm_applications), [§7](#content/17b_llm_applications)); the agent loop, the harness and MCP ([Ch 18 §1](#content/18_ai_agents), [§3](#content/18_ai_agents)). Those chapters teach the ideas; this one names the tools.
- **Next:** build the agent step by step, in TypeScript, in [Ch 19b](#content/19b_hands_on_lab); Microsoft 365 agents in [Ch 19c](#content/19c_microsoft_365_agents); today's models in [Ch 20](#content/20_2026_landscape).

![The chapter on one map: the IT-help agent's stack, read bottom-up; solid boxes are in use, dashed ones are not needed yet, and tags name sections. Model API (§1): the openai SDK calling gpt-6.2-sol. Framework (§2.1): create_agent with middleware, or a vendor SDK (§3), or LlamaIndex, DSPy and Pydantic AI (§4). Runtime (§2.2): LangGraph with a Postgres checkpointer. Harness (§2.3, §3.2) and managed platform (§3.5, §6.1): dashed. Left rail: how to choose (§1.2, §6). Right rail: multi-agent (§7, dashed), tools over MCP (§6.2) and open models (§8, dashed). Bottom band: tracing and evals (§5).](diagrams/fw19_map.svg)

*The IT-help agent's stack, read from the bottom up. It uses three layers today and needs no more.*

---

## 1 · The Framework Landscape

Dozens of libraries promise to build your agent. They fall into five kinds that do different jobs. Learn the kinds first, then decide whether you need any of them.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 1.1 | Five kinds of agent tooling | raw SDK, framework, runtime, harness, managed platform | Core |
| 1.2 | Do you need a framework? | start with a raw call; climb one rung at a time | Core |

**How they connect:** 1.1 names the kinds. 1.2 says when to move from one kind to the next. Sections 2–5 show the main products, and section 6 picks one.

### 1.1 Five kinds of agent tooling

**In short:** Agent tooling comes in five kinds: a raw model SDK, a **framework** you assemble, a **runtime** that makes runs durable, a **harness** that hands you a ready agent, and a **managed platform** that runs it for you.

![Five stacked bands, from the most code you write to the least, with examples as of December 2026. Raw model SDK: you write the loop (openai, anthropic, google-genai). Framework: parts you assemble (LangChain, LlamaIndex, Pydantic AI, DSPy, CrewAI and the vendor SDKs). Runtime: durable runs (LangGraph, Temporal, Inngest). Harness: a ready agent (Deep Agents, the Claude Agent SDK, Claude Code, GitHub Copilot CLI). Managed platform: someone else runs it (Bedrock AgentCore, Google Agent Runtime, Foundry Agent Service, LangSmith Deployment, the OpenAI Agents API). Footer: the kinds stack, so pick one per layer.](diagrams/fw19_s1_landscape.svg)

*Each kind down the list builds more of the agent for you. The kinds stack rather than compete.*

**How it works:** An agent is a model calling tools in a loop ([Ch 18 §1.2](#content/18_ai_agents)). The **harness** is everything around the model that makes it an agent: the loop, tools, state, limits and approvals ([Ch 18 §1.4](#content/18_ai_agents)). Think of dinner: raw ingredients, a meal kit, a slow cooker, a ready meal, or a restaurant. Use one tool per layer.

- **Raw model SDK** (`openai`, `anthropic`, `google-genai`): you write the loop, retries and state. Fine for one or two calls.
- **Framework:** standard parts and a basic loop that you assemble, as in LangChain, LlamaIndex, Pydantic AI, DSPy and most vendor SDKs.
- **Runtime:** saves the state after every step, so a run survives a crash, pauses for a person and streams progress. LangGraph and Temporal are runtimes.
- **Harness:** a ready agent with planning, files and sub-agents, such as Deep Agents or the Claude Agent SDK. It is why the same model does far more inside a coding CLI such as GitHub Copilot CLI than in a chat window. The harness adds tools, planning, sub-agents, compaction and permission prompts.
- **Managed platform:** someone else hosts the agent, with sessions, memory and identity: AWS Bedrock AgentCore, Google Agent Runtime, LangSmith Deployment.

**Example:** The IT-help assistant uses three layers: the `openai` SDK with gpt-6.2-sol, `create_agent` as its framework, and LangGraph with a Postgres checkpointer as its runtime. It needs no harness or platform.

> **Gotcha:** Names change faster than kinds. AutoGen became Microsoft Agent Framework, LangGraph Platform became LangSmith Deployment, and OpenAI retired its Assistants API and Agent Builder in 2026.

### 1.2 Do you need a framework?

**In short:** Start with the smallest thing that passes your evals. Climb one rung only when evals or a hard need demand it: raw SDK → `create_agent` or a vendor SDK → a LangGraph runtime → a harness.

![Four rungs of a staircase. 1, a raw SDK call, where you start: IT-help v1, RAG with citations. 2, a framework, for tools in a loop: v2 adds the ticket and reset tools. 3, a runtime, LangGraph with a checkpointer, for fixed steps, fan-out or long waits: in v3 a reset waits for hd-ravi. 4, a harness, dashed, for open-ended work: not needed. An arrow says each rung adds capability and code to own. A note: build the golden set first.](diagrams/fw19_s1_ladder.svg)

*The IT-help assistant climbed two rungs in three versions, and stopped below the harness.*

**How it works:** Ask three questions in order. Does the model call tools in a loop? If not, a raw call with structured output ([Ch 17b §4.2](#content/17b_llm_applications)) is shorter and easier to debug. Fixed steps, branches, parallel workers or long waits? Add a runtime. Long, open-ended work, like research or coding? Only then a harness. Build the golden set first ([Ch 17b §8.2](#content/17b_llm_applications)), so every climb is measured.

- **What a framework buys:** a tested loop, integrations, ready guardrails and tracing hooks. **What it costs:** an abstraction to learn, upgrade churn and deeper stack traces.
- **Pitfall — a framework before evals:** teams churn through three frameworks when the problem was the prompt or the retrieval.
- **Pitfall — multi-agent by default:** Anthropic measured agents at about 4× the tokens of a chat, and multi-agent systems at about 15× (June 2025) ([Ch 18 §7.1](#content/18_ai_agents)).
- **Pitfall — mocking the model in evals:** that tests your plumbing, not the real, pinned model. Cache answers only to make reruns cheap, and clear the cache when the prompt or model changes.

**Example:** A teammate wants LangGraph plus CrewAI to summarise one support ticket per call. That is one call, with no tools and no loop. The raw SDK with structured output, plus a small golden set, is enough.

> **Gotcha:** Pin everything. A `-latest` model alias or a framework's minor release can change behaviour, so pin both, and rerun the golden set before every upgrade.

---

## 2 · LangChain and LangGraph

The LangChain family has four parts. **LangChain** gives you a ready agent loop that you shape with plug-ins. **LangGraph** is the runtime under it, for flows you draw yourself. **Deep Agents** is a ready-made harness on top, and **LangSmith** traces all three.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 2.1 | LangChain: a ready loop with middleware | `create_agent`, with guardrails as plug-ins | Core |
| 2.2 | LangGraph: state, nodes and checkpoints | how a run pauses, survives a crash and resumes | Core |
| 2.3 | Agent, graph or harness? | when to draw a graph or use Deep Agents; LangSmith | Core |

**How they connect:** 2.1 is where most teams start. 2.2 is the engine under it, used directly when that loop isn't enough. 2.3 picks the level for each need.

### 2.1 LangChain: a ready loop with middleware

**In short:** LangChain 1.x gives you `create_agent`, a ready tool-calling loop that runs on LangGraph. You shape it with **middleware**: plug-ins that run before, after or around each model and tool call.

![Left, the create_agent loop: before_agent runs once per run; before_model before each model call; the model sits inside wrap_model_call; after_model runs after each reply. Tool calls run inside wrap_tool_call and loop back; otherwise after_agent runs and the answer returns. Right, the IT-help middleware list, first outermost, each with its hook: PII redaction, summarisation over 6,000 tokens, a limit of 8 model calls, approval before start_password_reset, a fallback model and tool retries. Note: before hooks run in list order, after hooks in reverse, wrap hooks nest.](diagrams/fw19_s2_middleware.svg)

*One loop, six hooks. Each middleware plugs into the hooks it needs, and list order decides who runs first.*

**How it works:** One call builds the agent from a model name, typed Python functions as tools, a system prompt and a list of middleware. Middleware hooks run once per run (`before_agent`, `after_agent`), at every model call (`before_model`, `after_model`), or around each call (`wrap_model_call`, `wrap_tool_call`). `before_*` hooks run in list order, `after_*` hooks in reverse, and `wrap_*` hooks nest.

- **Guardrails as a list:** a call limit, PII redaction, summarisation and human approval are one line each, so a reviewer sees them all.
- **Order matters:** list PII redaction before summarisation, so raw emails never reach the summary. Built-in PII detectors match patterns such as emails and card numbers; names need a custom detector.
- **Checkpointer:** a database that saves the run after every step, under a `thread_id` (the conversation's id). A paused run waits there.
- **Old tutorials:** `create_agent` replaced `create_react_agent` in LangChain 1.0 (22 October 2025). `LLMChain` and friends moved to `langchain-classic`.

The IT-help agent keeps its guardrails in one list (full build: [Ch 19b §4.1](#content/19b_hands_on_lab)):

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

**Example:** Asha (emp-1042) writes "I'm locked out — reset my password." The model asks for `start_password_reset`, and `HumanInTheLoopMiddleware` pauses before the tool runs. The paused run waits under thread `emp-1042-chat-7`. When hd-ravi from the help desk approves, the app resumes the thread with `Command(resume=…)`.

> **Gotcha:** The default limit won't stop a confused loop: `create_agent` allows 9,999 steps. Give every agent a call limit from day one.

### 2.2 LangGraph: state, nodes and checkpoints

**In short:** You declare a typed **state**, **nodes** that return updates, and **edges** that pick what runs next. Compiled with a checkpointer, LangGraph saves the state after every step, so a run can pause, survive a crash, resume and be replayed.

![Top, the typed state: messages appends through add_messages; user_id and approved overwrite. Middle, the graph: agent routes to tools, to approve for a reset, or to END; tools loops back to agent; approve calls interrupt(), then goes to tools. Bottom, PostgresSaver checkpoints every step on thread emp-1042-chat-7: the agent proposes the reset, approve pauses, 40 minutes later Command(resume=True) arrives, approve reruns from its start, the reset runs and the agent replies. Note: keep code before interrupt() idempotent.](diagrams/fw19_s2_stategraph.svg)

*The IT-help graph: an agent ⇄ tools loop, a route to human approval, and a checkpoint after every step.*

**How it works:** Think of a board game saved after every turn: the state is the board, nodes are turns, edges say whose turn is next, and the checkpointer is the save file.

1. **State:** a `TypedDict` that every node shares. A node returns only the keys it changes.
2. **Reducers:** a key's **reducer** decides how updates merge. With none, the new value overwrites; `add_messages` appends; `operator.add` joins lists.
3. **Edges:** `add_edge` always goes to the same node; `add_conditional_edges` calls your routing function.
4. **Super-steps:** the graph runs in rounds. Nodes in one round run in parallel, and a checkpoint follows each round. The Python default allows 10,007 rounds, so set a lower `recursion_limit`.
5. **Threads:** the same `thread_id` continues a run.

- **Pause and resume:** `interrupt(payload)` pauses inside a node. `Command(resume=…)` continues the thread, and its value becomes what `interrupt()` returns.
- **Checkpointers:** `InMemorySaver` in tests, `PostgresSaver` in production. A separate **store** keeps memory across threads.
- **Fan-out:** `Send` starts parallel workers. Two parallel writes to a key with no reducer fail with `INVALID_CONCURRENT_GRAPH_UPDATE`, so give it a reducer such as `operator.add`.
- **Replay:** `get_state_history` lists a thread's checkpoints; rerun from an old one to debug.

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

**Example:** In the figure, `approve` calls `interrupt()` and the run pauses, its state in Postgres. Forty minutes later hd-ravi approves, and the app sends `Command(resume=True)` on the same thread. Even after a server restart, the resume loads the saved checkpoint. With `InMemorySaver`, the run would be gone. Full build: [Ch 19b §6](#content/19b_hands_on_lab).

> **Gotcha:** On resume, the paused node runs again from its first line. An email sent before `interrupt()` goes out twice, so put side effects after it ([Ch 18b §5.2](#content/18b_agents_in_production)).

### 2.3 Agent, graph or harness?

**In short:** Start with `create_agent`; it already runs on LangGraph. Draw your own graph only for control that loop can't express. Use Deep Agents for long, open-ended tasks, and LangSmith to trace them all.

![Three layers, each built on the one below: Deep Agents, a harness for long, open-ended work; LangChain, a framework with create_agent and middleware, where you start; and LangGraph, a runtime with checkpoints, interrupt, Command, Send and subgraphs, for fixed steps, fan-out and long waits. Beside them, LangSmith, paid with a free tier: tracing, evals, prompts, Studio and Deployment. Footer: the three libraries are MIT-licensed and mix freely.](diagrams/fw19_s2_family.svg)

*Each library is built on the one below, with LangSmith beside them. Start in the middle.*

- **Chain, agent or graph?** A **chain** runs fixed steps. An agent lets the model pick each step. A graph draws the allowed steps; the model decides within them.
- **Draw a graph** for steps the model must not skip, branches, parallel workers or a supervisor over specialists. A `create_agent` agent can be one node in it.
- **Deep Agents:** `create_deep_agent` adds virtual files, sub-agents, summarisation, optional planning and, with a sandbox, a shell. Sub-agents multiply tokens.
- **LangSmith:** set `LANGSMITH_TRACING=true` and a key, and it traces every call. It also runs evals, versions prompts and hosts agents. It is paid, with a free tier; the three libraries are MIT-licensed.

**Example:** The IT-help team adds four needs:

| Need | Best fit |
|---|---|
| hd-ravi approves resets, maybe hours later | `create_agent` + `HumanInTheLoopMiddleware` + a Postgres checkpointer |
| Always classify → retrieve → answer → grade, and retry once below 0.7 | your own graph: fixed nodes and one conditional edge |
| At most 8 model calls per run | `ModelCallLimitMiddleware(run_limit=8)` |
| No raw email reaches the model | `PIIMiddleware("email", …)` |

Only the fixed flow needs a graph: an agent may skip a step, but in a graph the order is a rule.

> **Gotcha:** Traces hold prompts and employee data. Decide where LangSmith stores them — cloud, hybrid or self-hosted — before you turn tracing on.

---

## 3 · Vendor Agent SDKs

Every big model vendor now ships an agent SDK, and most will host the loop for you. All share one shape: a model with instructions and tools, in a loop. This section follows one risky action through four SDKs: Asha's password reset, which must wait for hd-ravi.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 3.1 | OpenAI Agents SDK | agents, handoffs, guardrails; the hosted Agents API | Core |
| 3.2 | Claude Agent SDK | a ready harness with layered permissions | Core |
| 3.3 | Google ADK | coordinators, workflow agents, sessions | Core |
| 3.4 | Microsoft Agent Framework | AutoGen's successor; approval mode | Core |
| 3.5 | How the SDKs compare | who runs the loop, lock-in, what stays your job | Core |
| 3.6 | TypeScript options | which frameworks ship for Node | Deeper |

**How they connect:** 3.1–3.4 build the same agent in each SDK, including how a risky tool waits. 3.5 sets them side by side. 3.6 maps the choices to TypeScript.

### 3.1 OpenAI Agents SDK

**In short:** The **Agents SDK** (`openai-agents`) is a light open-source library: you define agents, tools and handoffs, and a `Runner` runs the loop in your own service. The **Agents API** (beta) is hosted: OpenAI runs the loop of Codex, its coding agent, in a sandbox.

![Two panels with the same agents, IT help and a VPN agent. Left, a handoff: IT help calls a transfer_to_vpn_agent tool, and the VPN agent then talks to the user; use it when the specialist should own the chat. Right, an agent as a tool: IT help calls the VPN agent through as_tool(), gets its answer and replies itself; use it when a manager must combine answers.](diagrams/fw19_s3_handoff.svg)

*Same two agents, two wirings. A handoff gives away the user; a tool call only borrows an answer.*

- **Agent and Runner:** an `Agent` is a model with `instructions`, `tools`, `handoffs` and guardrails. `Runner.run()` loops until an answer; past `max_turns` (default 10) it raises `MaxTurnsExceeded`.
- **Handoff or agent as a tool:** a **handoff** is a `transfer_to_<agent>` tool that makes the specialist the active agent. `agent.as_tool()` only returns its answer, and the caller stays in charge ([Ch 18 §7.2](#content/18_ai_agents)).
- **Guardrails and approval:** guardrails check input, output or tool calls, and a tripped **tripwire** raises an exception. `needs_approval=True` pauses a tool for a person.
- **Sessions and tracing:** sessions keep history between runs. Tracing is on by default and sends data to OpenAI.
- **The Agents API** (public beta since 10 September 2026) hosts the Codex harness in a sandbox; you pay for tokens, tools and container time.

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

**Example:** The model calls `start_password_reset`, and the SDK stops before running it. The app saves `result.to_state()` and asks hd-ravi. When he approves, the app calls `state.approve(item)` and runs the saved state, maybe hours later.

> **Gotcha:** Input guardrails run only on the first agent, in parallel by default. A tool may already have run when the tripwire fires, unless you use blocking mode.

### 3.2 Claude Agent SDK

**In short:** The **Claude Agent SDK** (`claude-agent-sdk`) is Claude Code as a library: the same loop, built-in tools, permissions and context management. It is a ready-made harness, so you configure an agent rather than assemble one.

![A call to start_password_reset passes four checks in order, and each can allow or deny. 1, hooks: PreToolUse checks the account is the caller's own. 2, deny and ask rules: a deny beats everything; none names the reset. 3, the mode and allow rules: allowed_tools lists only the status check. 4, can_use_tool: ask_help_desk asks hd-ravi. Note: allowed_tools approves but doesn't remove tools; an empty tools list removes built-ins such as Bash.](diagrams/fw19_s3_claude_permissions.svg)

*Every tool call passes four checks in order. A deny rule beats everything; your callback gets what's left.*

**How it works:** `query(prompt, options)` streams messages while Claude plans, calls tools and finishes. Each session runs the `claude` CLI as a subprocess. Think of a skilled temp with a toolbox: you choose which tools they may touch, and what needs your sign-off.

- **Tools:** file, shell and web tools are on by default; `tools=[]` removes them. Your own tools form an in-process MCP server ([Ch 18 §3.1](#content/18_ai_agents)).
- **Permissions:** hooks, then deny and ask rules, then the permission mode and allow rules, then your `can_use_tool` callback. `bypassPermissions` approves almost everything.
- **Limits:** `max_turns` and `max_budget_usd` cap a run. Subagents work in a fresh context ([Ch 18 §5.2](#content/18_ai_agents)).
- **Hosting:** sessions keep files on local disk, so a stateless function loses them. Use your own container, or **Managed Agents**, Anthropic's hosted harness (beta).

The IT-help agent (`claude-agent-sdk` 0.2.189, 25 November 2026):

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

> **Gotcha:** `allowed_tools` pre-approves calls; it doesn't remove the built-ins. Bash stays available unless you set `tools=[]` or list it in `disallowed_tools`. Sandbox the agent ([Ch 18b §4.1](#content/18b_agents_in_production)).

### 3.3 Google ADK

**In short:** The **Agent Development Kit (ADK)** is Google's open-source agent framework for Python, TypeScript, Go and Java. You build an `LlmAgent` from a model, an instruction and tools, combine agents, and deploy to **Agent Runtime**, Google's managed host.

![Left, a coordinator: the it_help LlmAgent delegates to a VPN agent and a laptop agent; a chat sub-agent keeps the user until it transfers back, while task and single_turn ones return by themselves. Right, workflow agents, where code fixes the order: Sequential, Parallel and Loop. Bottom, shared by both: session.state with key prefixes (none, user:, app:, temp:) and Memory Bank across sessions. Footer: adk deploy agent_engine deploys to Agent Runtime.](diagrams/fw19_s3_adk.svg)

*A coordinator lets the model delegate; a workflow agent fixes the order in code. Both share the session.*

- **Tools:** a plain function is a tool. `FunctionTool(fn, require_confirmation=True)` makes a risky one wait for a yes.
- **Coordinators:** an agent with `sub_agents` gets one delegation tool each. A `chat` sub-agent keeps the user until it transfers back; `task` and `single_turn` ones return by themselves.
- **Workflow agents:** `SequentialAgent`, `ParallelAgent` and `LoopAgent` run sub-agents with no model choosing. Since ADK 2.0 (GA for Python, 19 May 2026), every agent is also a graph node.
- **Sessions and memory:** `session.state` key prefixes set the reach: this session, `user:`, `app:` or `temp:`. **Memory Bank** keeps facts across sessions ([Ch 18 §6.2](#content/18_ai_agents)).
- **Callbacks:** `before_tool_callback` and `before_model_callback` run your code first; returning a value skips the call. `adk deploy agent_engine` deploys to Agent Runtime.

Use ADK on Google Cloud or with Gemini. A2A, a protocol for calling remote agents ([Ch 18 §7.3](#content/18_ai_agents)), reaches agents built elsewhere.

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

**Example:** ADK holds the reset call and emits an `adk_request_confirmation` call. The app answers it with `confirmed: true` and the same call id, tying hd-ravi's "yes" to this one call. A rejection reaches the model as the tool's result.

> **Gotcha:** Test the pause where you deploy. The ADK docs (4 December 2026) list `DatabaseSessionService` and `VertexAiSessionService`, which Agent Runtime uses, as unsupported for tool confirmation.

### 3.4 Microsoft Agent Framework

**In short:** **Microsoft Agent Framework** is the open-source successor to AutoGen and Semantic Kernel, for .NET and Python (GA on 2 April 2026). You build an `Agent` from a chat client, instructions and tools, and host it in **Foundry Agent Service**.

![Two lanes, your app and Agent Framework. The app runs the agent on Asha's session. The model calls start_password_reset, and approval_mode always_require makes the framework hold it and return a request, not an answer. The app asks hd-ravi and sends his approval on the same session. The framework matches it to the pending request, the reset runs and the answer returns. Note: a forged or replayed yes matches nothing, so it is ignored.](diagrams/fw19_s3_maf_approval.svg)

*An approval is a round trip through your app. Your reply must match the pending request.*

- **Agent:** wraps a chat client for Foundry, OpenAI, Anthropic, Bedrock, Gemini, Ollama and more. An `AgentSession` keeps the conversation.
- **Orchestrations:** typed workflow graphs with checkpoints, plus five ready patterns: sequential, concurrent, group chat, handoff and Magentic, where a manager agent plans and delegates.
- **Middleware:** wraps each run, tool call or model call, and can change or stop it.
- **Approval mode:** `@tool(approval_mode="always_require")` makes a run return an approval request instead of an answer.
- **Where it fits:** Azure, .NET, or a team leaving AutoGen, with Microsoft's migration guides. A hosted agent gets its own Entra identity, a Microsoft sign-in account. There is no TypeScript SDK.

The IT-help agent (`agent-framework` 1.26.0, 12 November 2026):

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

**Example:** hd-ravi approves, and the app sends `request.to_function_approval_response(True)` on the same session. The reset runs for emp-1042 only. A forged or replayed "yes" is ignored, because it matches no pending request.

> **Gotcha:** Check every response until nothing is pending. An app that treats an approval request as the final reply ends the run on an unanswered question.

### 3.5 How the SDKs compare

**In short:** All four run a model with tools in a loop, speak MCP, gate risky tools and emit traces. They differ in how much is built in, which models and cloud they favour, and who runs the loop.

![Five vendor columns: OpenAI, Anthropic, Google, Microsoft and AWS. Bottom, a library you host: the OpenAI Agents SDK, the Claude Agent SDK, ADK 2.x, Agent Framework and Strands Agents. Top, a service the vendor hosts: the Agents API and Managed Agents (both beta), Agent Runtime, Foundry Agent Service and AgentCore. Google, Microsoft and AWS deploy their library to it; OpenAI's and Anthropic's are separate APIs. A band lists the shared plumbing: MCP tools, sessions, tracing, human approval and guardrail hooks.](diagrams/fw19_s4_who_runs_loop.svg)

*Every vendor offers a library you host and a service it hosts. Only Google, Microsoft and AWS deploy the same library.*

| SDK | Kind; models | Best for | A risky tool waits with |
|---|---|---|---|
| OpenAI Agents SDK | framework; OpenAI first | OpenAI-first apps, support bots | `needs_approval=True` |
| Claude Agent SDK | harness; Claude only | coding, research, ops agents | the `can_use_tool` callback |
| Google ADK | framework with graphs; Gemini first | Google Cloud, Gemini, A2A | `require_confirmation=True` |
| Microsoft Agent Framework | framework with graphs; many providers | Azure, .NET, leaving AutoGen | `approval_mode="always_require"` |

- **Who runs the loop:** your process, or the vendor's service. **Bedrock AgentCore** is AWS's platform for agents from any framework; **Strands Agents** is AWS's open-source loop.
- **Where lock-in hides:** in the platform — hosted sessions, memory, identity and traces — not in the agent code. Keep tools behind MCP and traces in **OpenTelemetry**, the open standard for traces.
- **What stays your job:** no SDK checks that ticket INC-48301 belongs to the caller. Value checks ([Ch 17b §9.3](#content/17b_llm_applications)), budgets ([Ch 18b §1.3](#content/18b_agents_in_production)), safe retries, sandboxing and evals stay yours. "Hosted" isn't "safe".
- **Rule of thumb:** choose by cloud and model first. With many providers and a complex graph, use a neutral framework such as LangGraph.

**Example:** The IT-help team serves its tools from one MCP server ([Ch 19b §5](#content/19b_hands_on_lab)). Switching SDKs now changes only the agent and the approval wiring.

> **Gotcha:** Every SDK looks alike in a 15-line hello-world. Prototype the riskiest path — approvals, saved state, deployment — and pin versions: two of the four SDKs are pre-1.0.

### 3.6 TypeScript options

**In short:** LangChain.js and LangGraph.js, the OpenAI Agents SDK, the Claude Agent SDK and Google ADK all ship TypeScript packages. Mastra and Vercel's AI SDK are TypeScript-only. Microsoft Agent Framework has none.

- **Same ideas, JavaScript names:** `needsApproval`, `canUseTool`, `recursionLimit`. Tool schemas are usually **zod** objects; zod is a TypeScript schema library.
- **Separate versions:** on 3 December 2026, OpenAI shipped `openai` 3.63.0 for Python and 7.69.0 for Node.
- **Different defaults:** LangGraph.js stops after 25 super-steps (Python: 10,007). The AI SDK's `ToolLoopAgent` stops after 20 steps.
- **Across languages:** don't port an agent. Share its tools over MCP and call it over A2A.

**Example:** Ch 19b builds the IT-help assistant in TypeScript on Node 26, with `zod` schemas and `langchain` 1.6.8.

> **Gotcha:** A bare `npm install langchain` gets a stale 2.0.0-dev build from npm's `latest` tag. Pin `langchain@1.6.8` ([Ch 19b §1.2](#content/19b_hands_on_lab)).

---

## 4 · Specialist Libraries: LlamaIndex, DSPy and Pydantic AI

Three libraries, each best at one job. None replaces a runtime (§2.2) or a vendor SDK (§3) for a long-running agent; they often work inside one.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 4.1 | LlamaIndex | load, index and retrieve documents; Workflows | Core |
| 4.2 | DSPy | prompts tuned against a metric | Core |
| 4.3 | Pydantic AI | typed output, checked and retried | Core |

**How they connect:** each fixes one part of a model call. 4.1 is what goes into the prompt, 4.2 how it is worded, 4.3 the shape of the answer.

### 4.1 LlamaIndex

**In short:** LlamaIndex is a **data framework**: it loads, parses, chunks, indexes and retrieves your documents. **Workflows** is its event-driven runtime for multi-step apps.

![Top, ingest once: the 1,200 articles pass a reader or LlamaParse, are cut into 512-token chunks with 100 overlap, embedded, and stored as about 2,400 chunks in pgvector. Bottom, a two-step Workflow per question: for Asha's VPN error 809, write retrieves the top 5 chunks, KB-0809 first, and answers with a citation; check sends any answer without a citation to a person. Note: set the embedding model, chunking and top-k yourself.](diagrams/fw19_s4_llamaindex.svg)

*Ingest once, retrieve for every question. A Workflow step checks each answer before it reaches Asha.*

**How it works:** Think of a library's back office: staff shelve every book, so the front desk finds the right page in seconds. Ingestion — parsing, chunking and refreshing — is the fiddly part of RAG ([Ch 17b §6](#content/17b_llm_applications)), and LlamaIndex's strength.

- **Readers:** `SimpleDirectoryReader` loads PDFs, Word files, slides and Markdown. **LlamaParse**, a hosted service, handles scans, tables and 130+ formats.
- **Index:** `VectorStoreIndex` splits documents into chunks, embeds them and stores them. A query engine retrieves the closest chunks and answers.
- **Workflows:** each step is an async function whose type hints say which event it takes and emits. It ships as its own package, `llama-index-workflows`.
- **Rule of thumb:** LlamaIndex for retrieval, LangGraph or an SDK for the agent around it.

The Workflow; `rag_answer` and `has_citation` are your own functions:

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

**Example:** Asha asks how to fix VPN error 809. The `write` step retrieves the top 5 chunks, KB-0809 first, and gpt-6.2-sol answers: "Switch GlobalConnect to SSTP (port 443) [KB-0809]". The `check` step finds the citation: "ok". Had KB-0809 missed the top 5, the answer would go to a person. Fix that in retrieval, not the prompt ([Ch 17b §6.2](#content/17b_llm_applications)).

> **Gotcha:** Defaults are a demo. With no embedding model set, `VectorStoreIndex` falls back to OpenAI's old `text-embedding-ada-002`, and the default index lives in memory. Set the embedding model, chunking and top-k yourself, and keep the index in a vector store.

### 4.2 DSPy

**In short:** DSPy treats a prompt as **parameters to learn**. You write a **signature** (inputs and outputs) and a **metric** (a function that scores an answer). An **optimizer** then writes the prompts: it tries candidates on labelled examples and keeps the best.

![Left, what you supply for the IT-help router: a signature, question to one of four queues; a ChainOfThought module; 200 labelled questions; and a metric, queue equals label. Middle, MIPROv2 tries instructions and few-shot examples, scores each, and keeps the best. Right, router.json is checked on 50 held-out questions, with a warning that on tiny data the best may be the luckiest.](diagrams/fw19_s4_dspy.svg)

*You supply the task, the examples and the score; the optimizer writes the prompt.*

**How it works:** Think of a chef who tries 20 versions of a recipe on tasters and keeps the best. Formally, the optimizer keeps the prompt $p$ with the best average metric over $n$ labelled examples: $\arg\max_p \frac{1}{n}\sum_i \text{metric}(y_i, \text{LLM}_p(x_i))$.

- **Module:** a prompting strategy around a signature, such as `Predict` or `ChainOfThought` (reason first).
- **Which optimizer** (DSPy's guidance): about 10 examples → `BootstrapFewShot`; 50+ → `BootstrapFewShotWithRandomSearch`; 200+ → `MIPROv2`.
- **Why it matters:** quality becomes a number. In the 2023 DSPy paper, compiled pipelines beat standard few-shot prompting by over 25% with GPT-3.5, and over 65% with Llama-2-13B-chat.
- **Limits:** a compiled program is tuned to one model, so recompile when the model changes. DSPy tunes wording, not knowledge. No eval set, no DSPy.

The IT-help router; `train_pairs` holds 200 questions and their queues:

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

**Example:** The team has 250 labelled questions: 200 to train, 50 held out. `MIPROv2` with `auto="light"` costs about USD 2 and ten minutes (DSPy's docs). With tiny data, the winner may just be the luckiest prompt: on 4 dev examples, one can score 1.00. Trust only the held-out score.

> **Gotcha:** The optimizer maximises your metric, not your goal. A weak metric, such as "the answer mentions VPN", yields a prompt that games it.

### 4.3 Pydantic AI

**In short:** Pydantic AI is an agent framework in which the output, the tool arguments and the dependencies are all **typed**. It checks every reply against your types and sends errors back for a retry.

![The TicketAnswer schema allows a status of open, in_progress, resolved or not_found, and an eta that may be None. The model's first reply, “in progress”, fails the check, and the error goes back. The retry passes: status in_progress, eta None. Notes: an invented eta such as “tomorrow” would pass too, since the schema checks form, not facts; each failure costs one more call, 1 ÷ (1 − f) per item.](diagrams/fw19_s4_pydantic.svg)

*The check catches "in progress". It can't catch an invented ETA: a made-up string is still a string.*

**How it works:** Think of a customs desk. A form with a missing or wrong field is sent back, but nobody checks whether your answers are true.

- **Typed output:** `output_type=` takes a Pydantic model, or a list such as `[TicketAnswer, NeedsHuman]` so the model can answer *or* escalate.
- **Typed tools and dependencies:** type hints become the tool's schema. `deps_type=` injects values such as the caller's id, which tools read from `RunContext` and the model can't change.
- **Retries cost calls:** if a fraction f of attempts fail, each item costs on average 1 ÷ (1 − f) calls: at 20%, 1.25. Cap them, and add an escalation type so an impossible schema doesn't loop.
- **For one call with no loop,** Instructor or your SDK's structured output is enough ([Ch 17b §4.2](#content/17b_llm_applications)).

The IT-help ticket check; every field must come from a tool:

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

**Example:** Asha asks about INC-48213, and the app passes `deps="emp-1042"`, so the lookup sees only her tickets. The tool returns `in_progress` with no ETA. The model's first reply, `"in progress"`, fails the check and goes back. The retry gives `TicketAnswer(status='in_progress', eta=None)`.

> **Gotcha:** A schema checks the form, not the facts. Told to "invent a plausible ETA", the model returns `eta="tomorrow"` and passes. Make unknown legal, use only tool results, and add an eval check that every filled field appears in a tool result.

---

## 5 · Tracing and Evaluation Tools

Traces show what happened in each request. Evals show how often it went right. You need both from day one. The ideas live in [Ch 17b §8](#content/17b_llm_applications) and [Ch 18b §2](#content/18b_agents_in_production); this section names the tools.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 5.1 | One test tool, one platform | a CI test tool, a production platform, how to choose | Core |
| 5.2 | Reading a trace | spans, OpenTelemetry, cost per task, live judging | Core |

**How they connect:** 5.1 picks the two tools. 5.2 opens one trace, and shows how a bad one becomes a test case.

### 5.1 One test tool, one platform

**In short:** Pair one **test tool** in CI (Ragas, DeepEval or promptfoo) with one **platform** that records traces, judges live answers and keeps datasets (LangSmith, Langfuse, Arize Phoenix, Braintrust or MLflow 3). Choose the platform by where your traces may live.

![Top, in CI: one test tool — Ragas, DeepEval or promptfoo — feeds a gate that blocks a merge when a must-pass case fails. Bottom, in production: one platform, chosen by whether traces may leave your network. If not, self-host Langfuse, Arize Phoenix or MLflow 3; if so, LangSmith or Braintrust also work. Failing traces become test cases. Footer: send OpenTelemetry spans.](diagrams/fw19_s7_eval_toolbox.svg)

*The test tool gates each change; the platform records production; failing traces become test cases.*

**How it works:** Think of a car: the test tool is the inspection before it leaves the garage, and the platform is the trip recorder on the road. The test tool runs the golden set on every change and blocks the merge when a must-pass case drops ([Ch 17b §8.2](#content/17b_llm_applications)).

| Tool | Best at | Licence |
|---|---|---|
| Ragas | RAG metrics: faithfulness, context recall | Apache-2.0 library |
| DeepEval | pytest-style LLM tests | Apache-2.0 library |
| promptfoo | YAML test suites, red-teaming | MIT CLI, now part of OpenAI |
| LangSmith | tracing, evals, prompts; deepest LangChain fit | commercial; self-hosted on Enterprise |
| Langfuse | tracing, evals, prompts | MIT core, self-host free; owned by ClickHouse since 16 Jan 2026 |
| Arize Phoenix | tracing and evals on OpenTelemetry | Elastic License 2.0, self-host free |
| Braintrust | experiments, scorers, dashboards | commercial; your cloud on Enterprise |
| MLflow 3 | classic ML and GenAI tracing, judges, prompts | Apache-2.0, self-host or Databricks |

- **Prompt registry:** LangSmith, Langfuse and MLflow link each prompt version to its traces and scores ([Ch 17b §2.4](#content/17b_llm_applications)).
- **"Open source" varies:** Phoenix's licence lets you self-host it, but not sell it as a service.
- **Own your data:** export results and labels to a store you own. [Ch 19b §7](#content/19b_hands_on_lab) builds the IT-help eval pipeline by hand.

**Example:** IT security says chats must stay inside the network, so the IT-help team self-hosts Langfuse and masks personal data. One check remains. The LLM judge, online or inside Ragas or DeepEval, still sends text to a model provider. It must be an approved or in-house model.

> **Gotcha:** Old tutorials mislead. OpenAI's hosted Evals API shut on 30 November 2026 (its guide points to promptfoo), and Ragas 0.4 deprecated the old `evaluate(Dataset)` style.

### 5.2 Reading a trace

**In short:** A **trace** records one request. It is made of **spans**, one timed step each: model calls, tool calls, retrieval. Send them as OpenTelemetry spans, and any platform can read them.

![A span waterfall for Asha's VPN question. The parent span, invoke_agent it_help, covers the run. Five child spans follow: chat calls reading 7,000, 8,000 and 9,000 input tokens, between search_articles, which returns KB-0809 first, and get_service_status, which reports the EU-2 gateway degraded. Below: 24,000 input tokens, about USD 0.05, and a judge in the 25% live sample marks the answer grounded.](diagrams/fw19_s5_trace.svg)

*One question, six spans. The tree is the agent's path; the tokens add up to the task's cost.*

- **OpenTelemetry:** most platforms read its GenAI spans, so you can switch platforms without re-instrumenting. The span names are still marked "Development", so pin the version.
- **Cost per task:** add up the spans' tokens, not one call's ([Ch 18b §1.3](#content/18b_agents_in_production)).
- **Live judging:** the platform scores a sample of traces with a judge ([Ch 17b §8.4](#content/17b_llm_applications)); a bad trace becomes a golden case in one click.
- **Storage stays small:** 2,000 answers a day × ≈ 7,300 tokens × ≈ 4 bytes ≈ 58 MB a day, about 1.75 GB over a 30-day limit ([Ch 17b §9.4](#content/17b_llm_applications)).

> **Gotcha:** A trace dashboard is not an eval. 2,000 traces a day show *where* answers went wrong, not whether quality fell last week. Only a golden set and a calibrated judge show *how often* ([Ch 17b §8.3](#content/17b_llm_applications)).

---

## 6 · Choosing a Framework

You now know the kinds and the main products. Choosing takes three moves: shortlist by job and cloud, check what would be costly to leave, then let a bake-off on your golden set decide.

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 6.1 | Shortlist by job and cloud | a default for each common job | Core |
| 6.2 | Avoid lock-in | keep state, tools, traces and agent links portable | Core |
| 6.3 | Run a fair bake-off | compare two finalists on the same evals | Core |

**How they connect:** 6.1 makes the shortlist, 6.2 drops options that would trap you, and 6.3 picks the winner with numbers.

### 6.1 Shortlist by job and cloud

**In short:** Each common job has a sensible default. Match the job to the smallest tool that fits, then pair it with your cloud.

| If you are building… | Reach for | See |
|---|---|---|
| one call or a fixed pipeline | the raw provider SDK | §1.2 |
| chat over your documents | LlamaIndex, or LangChain with a retrieval tool | §4.1 |
| an agent with tools | `create_agent` or a vendor SDK | §2.1, §3 |
| branches, fan-out, long waits | LangGraph | §2.2 |
| long research or coding tasks | Deep Agents or the Claude Agent SDK | §2.3, §3.2 |
| typed, checked output | Pydantic AI | §4.3 |
| prompts tuned against a metric | DSPy | §4.2 |
| a TypeScript app | LangGraph.js, Mastra or Vercel's AI SDK | §3.6 |
| traces and evals | one test tool and one platform | §5.1 |
| a crew of role-playing agents | CrewAI | see §7.2 |
| fine-tuning an open model | TRL and PEFT, served by vLLM | see §8 |

- **Pair with your cloud:** Google Cloud → ADK on Agent Runtime; Azure → Microsoft Agent Framework on Foundry Agent Service; AWS → **Bedrock AgentCore**, which hosts Strands Agents or any framework.

**Example:** A team on AWS wants its LangGraph agent to have managed memory, identity and tracing. No rewrite: AgentCore Runtime hosts any framework. The team wraps the agent in `BedrockAgentCoreApp` (`bedrock-agentcore` 1.30.0, 1 December 2026) and deploys.

> **Gotcha:** Don't shop by feature list. A longer feature table does not mean better scores on your tasks.

### 6.2 Avoid lock-in

**In short:** **Lock-in** is what it would cost to leave a vendor. Keep what is costly to move — state, tools, traces and links between agents — in your own systems or on open standards, so a switch rewrites only the loop.

![In the middle, the agent loop: the only part that belongs to the framework, and the only part you rewrite when you leave. Around it, four parts on your side: state and memory in your database, tools on MCP, traces on OpenTelemetry and agent links on A2A. Note: after OpenAI's 2026 retirements, teams with state inside the vendor had to rebuild it.](diagrams/fw19_s6_lockin.svg)

*Only the loop belongs to the framework. Keep the other four parts on your side.*

- **State and memory:** keep threads and checkpoints in a database you control. They are the hardest thing to move.
- **Tools on MCP:** any framework can call them ([Ch 18 §3.1](#content/18_ai_agents)). Use a plain function tool for logic one agent needs; use MCP when several agents share a tool. Review MCP tool descriptions ([Ch 18 §3.3](#content/18_ai_agents)).
- **Traces on OpenTelemetry**, and **agent links on A2A**, an open agent-to-agent protocol ([Ch 18 §7.3](#content/18_ai_agents)).

**Example:** OpenAI retired its Assistants API on 26 August 2026 and Agent Builder on 30 November 2026. Teams whose threads, tools and evals lived outside rewrote only the loop. Teams whose state lived inside had to rebuild it.

> **Gotcha:** Check what you can export. A managed platform keeps sessions and memory in its cloud, so check where they live and how to export them before you commit.

### 6.3 Run a fair bake-off

**In short:** Run two finalists on the same model, prompts, tools and golden set. Compare pass^k, cost per task and latency. On a tie, pick the one your team can debug.

![Frozen for both finalists: the pinned gpt-6.2-sol, the same prompts, four tools on MCP, the 150-case golden set and one budget per task. Both create_agent and Google ADK are measured on pass^3, cost per task and latency, with a read of the failing traces. Note: on a tie, keep the one your team can debug.](diagrams/fw19_s6_bakeoff.svg)

*Freeze everything except the framework, or the numbers mean nothing.*

- **pass^k:** the share of cases passed in all k runs, so a lucky pass doesn't count ([Ch 18b §2.2](#content/18b_agents_in_production)).
- **Freeze the inputs:** for IT help, the production profile on gpt-6.2-sol: 12 steps, 60,000 input tokens and USD 0.25 per task.
- **Read the failures:** open the failing traces from each finalist, not just the totals.

**Example:** The IT-help team weighs `create_agent` against Google ADK. `create_agent` with a checkpointer covers the job. There is no managed platform to pair with, since the agent runs as its own FastAPI service. Threads, tools and traces are already portable. Both run the same four tools and 150 cases; a tie keeps `create_agent`, the simpler stack.

> **Gotcha:** Change only the framework. Changing prompts, tools, models or test cases at the same time makes the numbers meaningless.

---

## 7 · Multi-Agent Frameworks

When one agent isn't enough, a multi-agent framework runs several LLM loops that pass work between them. Whether splitting pays at all is taught in [Ch 18 §7.1](#content/18_ai_agents).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 7.1 | Who decides the next step | four designs, from your code to a group chat | Deeper |
| 7.2 | CrewAI crews and Flows | roles, tasks, sequential or hierarchical | Deeper |

**How they connect:** 7.1 is the spectrum every framework sits on. 7.2 shows CrewAI, a role-based framework, in code.

### 7.1 Who decides the next step

**In short:** Multi-agent frameworks differ mainly in **who decides the next step**: your code, a fixed role order, a **manager model** (an LLM that hands out and reviews work) or the agents themselves.

![Four cards on a spectrum of who decides the next step: your code, as a graph you draw (LangGraph, CrewAI Flows); a fixed pipeline of roles (a CrewAI sequential crew); a manager model that delegates (a hierarchical crew, a supervisor, SDK handoffs); or the agents in a group chat (AG2; AutoGen, archived). An arrow runs from predictable and cheap to autonomous and hard to debug. Note: start with one agent.](diagrams/fw19_s5_who_decides.svg)

*Left is predictable and cheap; right is flexible but costly and harder to debug. Most production systems stay left.*

**How it works:** Think of a kitchen. A recipe card fixes the order, a head chef assigns dishes, and cooks who all shout at once waste the most time. Split only for oversized tools or context, truly parallel work, or an independent checker.

- **Your code:** LangGraph, CrewAI Flows, and the graph workflows of Agent Framework and ADK.
- **A manager:** a CrewAI hierarchical crew, a supervisor agent, or SDK handoffs (§3.1).
- **The agents:** a group chat. **AutoGen** was archived on 20 November 2026, with no security fixes; Microsoft points users to Agent Framework. **AG2**, the community fork, is not a drop-in upgrade.
- **Microsoft's advice:** if you can write a function for the task, do that instead.

**Example:** For a weekly "top IT issues" report, a Flow needs 1 call: code counts the tickets, then one LLM call writes. A 4-agent group chat over 5 rounds needs 20 calls. Its input tokens grow with the square of the turns: at 200 new tokens a turn, 200 × (0 + 1 + … + 19) = 38,000, against 3,800 if each agent reads only the last message.

> **Gotcha:** More agents isn't better. Each hand-off adds calls, latency and a place to drop information.

### 7.2 CrewAI crews and Flows

**In short:** In **CrewAI**, each agent has a role, a goal and a backstory, and each task states its expected output. A **crew** runs tasks in your order (`sequential`) or lets a manager model assign them (`hierarchical`). **Flows** wrap crews in event-driven steps.

- **Tasks:** each needs a `description` and an `expected_output`; `output_pydantic` passes a typed result on (§4.3).
- **Hierarchical crews** take a `manager_llm` or `manager_agent` that plans, delegates and reviews. That adds calls, and run-to-run variation, that the task list doesn't show.
- **Flows** mark steps with `@start`, `@listen` and `@router`. CrewAI's docs advise starting a production app with a Flow.

The weekly report as a sequential crew (CrewAI 1.15.48, 2 December 2026):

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

**Example:** Switch to `Process.hierarchical`, and a manager model decides who works next; the call count now varies per run. Trace one run before estimating the cost (§5.2), and cap steps and spend ([Ch 18b §1.3](#content/18b_agents_in_production)).

> **Gotcha:** Vague roles and backstories are vague prompts. The agents overlap and redo each other's work.

---

## 8 · Hugging Face

When the model is open-weight rather than behind an API, Hugging Face is the toolkit. Fine-tuning and serving ideas live in [Ch 17b §10](#content/17b_llm_applications) and [Ch 17c §5.1](#content/17c_llm_systems).

| § | Topic | What you'll learn | Level |
|---|---|---|---|
| 8.1 | The Hugging Face toolkit | find, try, adapt and serve an open model | Deeper |
| 8.2 | Fine-tuning with TRL and PEFT | a LoRA adapter in code; loading safely | Deeper |

**How they connect:** 8.1 maps the four jobs; 8.2 does the "adapt" job in code.

### 8.1 The Hugging Face toolkit

**In short:** Hugging Face is the open-model toolkit. The **Hub** finds models and datasets, **`transformers`** runs them, **TRL** and **PEFT** fine-tune them, and hosted inference serves them when you don't want your own GPUs.

![Four columns, one per job. Find: the Hub, with 3.29 million models and 1.16 million datasets; watch the licence. Try: transformers 5 and pipeline(); pin versions. Adapt: TRL with PEFT LoRA adapters; an adapter needs its exact base model. Serve: Inference Providers or Endpoints, or vLLM and SGLang; pipeline() is not a server. Footer: the concepts are in Ch 17b and Ch 17c.](diagrams/fw19_s6_hf_toolkit.svg)

*One job per column. The red row is the mistake each step most often causes.*

- **The Hub** holds about 3.29 million models and 1.16 million datasets (4 December 2026). Each **model card** gives intended use, training data, limits and licence.
- **`transformers` 5** (26 January 2026): `pipeline()` tries a model in two lines; `AutoModelForCausalLM` gives full control. It ships weekly, so pin it. It deprecated the summarisation pipeline: summarise with a chat model through `text-generation`.
- **Hosting:** Inference Providers (serverless, OpenAI-compatible) or Inference Endpoints (dedicated). To self-host, use vLLM or SGLang; TGI was archived in March 2026.
- **Open weights are not an open licence:** some models forbid commercial use. Read the licence first.

**Example:** The IT-help router (§4.2) moves to an open model: `Qwen/Qwen3-0.6B`, Apache-2.0, 28 layers. Try it with `pipeline("text-generation")` on the golden set, adapt it with LoRA (§8.2), then serve it with vLLM. 2,000 questions a day is light work for one small GPU.

> **Gotcha:** `pipeline()` behind a web endpoint is not a server. It has no continuous batching and no paged KV cache ([Ch 17c §2.1](#content/17c_llm_systems)), so throughput collapses as traffic grows.

### 8.2 Fine-tuning with TRL and PEFT

**In short:** TRL holds the trainers (SFT, DPO, GRPO); PEFT holds LoRA. Give a TRL trainer a PEFT `LoraConfig`, and it saves only a small adapter — a few MB that run only on their exact base model.

**How it works:** LoRA freezes the model and trains small adapter matrices beside some weights ([Ch 17b §10.2](#content/17b_llm_applications)). For a d_in × d_out weight matrix, a rank-r adapter adds r × (d_in + d_out) weights.

- **The router's adapter:** rank 16 on `q_proj` (1,024 → 2,048) adds 16 × 3,072 = 49,152 weights, and `v_proj` adds 32,768. Over 28 layers that is ≈ 2.3M weights, about 0.4% of the model.
- **QLoRA** loads the frozen base in 4 bits, so a 7B fine-tune fits one 16–24 GB GPU.
- **Loading safely:** `trust_remote_code=True` runs code from the model's repository ([Ch 17b §9.2](#content/17b_llm_applications)). Prefer `safetensors` files, pin the revision as a commit hash, and run your own safety evals.

The adapt step (`it_tickets.jsonl` holds chat-format examples):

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

**Example:** Training updates only the adapter, so `./it-router-lora` holds a few MB, not a copy of the model. Compare it with the base model on the golden set, then load base plus adapter into vLLM.

> **Gotcha:** An adapter needs its exact base model. Record the base model's name and revision next to it, or you can't run it later.

---

## 9 · Cheat Sheet

The key facts (9.1), the takeaways (9.2) and the chapter in one picture (9.3).

### 9.1 Key facts

As of 4 December 2026; frameworks change every month.

| Thing | Fact | Section |
|---|---|---|
| Tokens per task | an agent ≈ 4× a chat; multi-agent ≈ 15× (Anthropic, June 2025) | §1.2 |
| Default loop limits | `create_agent` 9,999 steps · LangGraph 10,007 super-steps (Python), 25 (JS) · Agents SDK `max_turns` 10 | §2.1, §2.2, §3.1 |
| Check-and-retry cost | 1 ÷ (1 − f) calls per item: 20% failures → 1.25 | §4.3 |
| One traced agent run | 3 model calls, 24,000 input tokens, ≈ USD 0.05 | §5.2 |
| Group-chat cost | 4 agents × 5 rounds = 20 calls; 38,000 vs 3,800 input tokens | §7.1 |
| LoRA, Qwen3-0.6B at rank 16 | ≈ 2.3M weights (≈ 0.4%), a few MB on disk | §8.2 |
| Retired or archived | TGI (Mar 2026) · Assistants API (26 Aug 2026) · AutoGen (20 Nov 2026) · Agent Builder and hosted Evals (30 Nov 2026) | §6.2, §7.1, §5.1 |
| Releases | LangChain 1.0 (22 Oct 2025) · Microsoft Agent Framework GA (2 Apr 2026) · ADK 2.0 GA for Python (19 May 2026) | §2.1, §3.4, §3.3 |

### 9.2 Key takeaways

1. **Five kinds of tooling stack;** use one per layer (§1.1).
2. **Start without a framework;** climb a rung only when evals demand it (§1.2).
3. **`create_agent` is a ready loop on LangGraph;** shape it with middleware (§2.1).
4. **LangGraph checkpoints every step;** a paused node re-runs from its start (§2.2).
5. **Draw your own graph only for fixed steps, branches, parallel workers or several agents** (§2.3).
6. **Vendor SDKs share one loop;** choose by cloud and model (§3).
7. **Specialists:** LlamaIndex retrieves, DSPy tunes prompts against a metric, Pydantic AI checks shape — not truth (§4).
8. **One CI test tool plus one platform;** a trace is not an eval (§5).
9. **Stay portable,** and let a fair bake-off decide (§6).
10. **Multi-agent frameworks differ in who decides;** start with one agent (§7).
11. **Hugging Face is the open-model kit;** serve real traffic with vLLM (§8).

### 9.3 One-page summary

The whole chapter in one picture: the five kinds, how to choose, three points per section and the facts to quote.

![A one-page summary of Chapter 19. Strips: the five kinds, from raw SDK to managed platform, and how to choose, from golden set first to bake-off. Eight tiles, three points each. 1, the landscape: one kind per layer; agent = model + harness; climb only when evals demand it. 2, LangChain and LangGraph: middleware guardrails; a checkpoint per step; a paused node re-runs. 3, vendor SDKs: choose by cloud and model; value checks stay yours. 4, specialists: LlamaIndex retrieves, DSPy tunes prompts, Pydantic AI checks shape, not truth. 5, tracing and evals: one CI tool, one platform; a trace is not an eval. 6, choosing: shortlist, stay portable, bake off. 7 and 8, deeper: multi-agent frameworks and Hugging Face. Bottom: facts to quote.](diagrams/fw19_summary.svg)

*Sections 1–6 are the core path; 7–8 go deeper. Each tile holds its section's three points to remember.*

---

**Previous:** [Chapter 18c — Agentic Factories](#content/18c_agentic_factories) | **Next:** [Chapter 19b — Hands-on Lab](#content/19b_hands_on_lab)
