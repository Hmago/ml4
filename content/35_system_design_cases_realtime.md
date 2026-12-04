# Chapter 35 — System Design Case Studies — Part 1: Real-Time & Communication

> "A distributed system is one in which the failure of a computer you didn't even
> know existed can render your own computer unusable." — Leslie Lamport

This is the first of four **worked "Design X" case-study chapters**. The general
theory already lives in the repo — networking, load balancers, caching, and CDNs in
**Ch 23 (Foundations & Protocols)**; databases, sharding, consensus, and messaging in
**Ch 24 (Data & Distributed Systems)**; reliability, security, and the Instagram worked
example in **Ch 25 (Operations & Case Studies)**; and ML-specific design in **Ch 26**.
These chapters do **not** re-teach that theory. They **assemble** it into
end-to-end answers to the questions an interviewer actually asks: *"Design a chat app."
"Design Zoom." "Design Google Docs."*

Chapter 35 opens with **Part A — the universal playbook** you reuse on every question,
then works five **real-time / communication** systems in depth. They stretch the
request/response mental model: connections stay open for hours, retries must not duplicate
visible messages, media favors timely playback over perfect packet delivery, and two people
can edit the same character concurrently. The goal is to **derive a defensible design**,
not reproduce a particular company's production architecture.

> **About the assumptions:** user counts, hardware capacities, time budgets, and priority
> ratings in these cases are teaching assumptions and editorial study guidance, not
> official hiring criteria or measured claims about the named products. State what changes
> if an assumption changes. Treat code as focused pseudocode unless explicitly runnable.

> **How this differs from Ch 25:** Ch 25 sketched a reusable framework and one worked
> example (Instagram). This chapter turns that framework into a repeatable *method*
> (Part A) and then goes far deeper on systems Ch 25 only sketched or skipped. Where Ch 25
> gave a short "WhatsApp chat" sketch and notification building blocks, here is the
> full end-to-end treatment.

## What you'll learn

- A repeatable **8-step method** for any "Design X" question, plus a clarifying-question
  script, an estimation refresher, and a 4-layer scaffold you adapt to the problem.
- How to **drive the 45-minute conversation** and what separates a junior, senior, and
  staff-level answer.
- **Notification system** — queues, fan-out, multi-channel routing, idempotent dedupe.
- **Chat / messaging** — persistent-connection gateways, a connection registry for
  routing, per-conversation ordering, and the delivery/read-receipt state machine.
- **Video conferencing** — why it is *not* request/response: WebRTC over UDP, signaling
  vs media path, STUN/TURN, and the **SFU vs MCU vs mesh** trade-off with the stream math.
- **Collaborative editing** — the concurrent-edit conflict problem solved two ways:
  **Operational Transformation (OT)** vs **CRDTs**, with a worked example.

## Table of Contents

- [How to learn these cases](#learning-the-cases)
- [PART A — The universal "Design X" playbook](#design-playbook)
  - A.1 The 8-step framework
  - A.2 The clarifying-questions script
  - A.3 Back-of-envelope estimation refresher (+ latency numbers)
  - A.4 The 4-layer reference architecture
  - A.5 Driving the 45-minute conversation
  - A.6 The senior-signal rubric (junior vs senior vs staff)
  - A.7 Common failure patterns that sink candidates
- [CASE STUDY 1 — Notification System](#case-study-1)
- [CASE STUDY 2 — Chat / Messaging App (WhatsApp / Slack)](#case-study-2)
- [CASE STUDY 3 — Video Conferencing (Zoom / Google Meet)](#case-study-3)
- [CASE STUDY 4 — Collaborative Editor (Google Docs)](#case-study-4)
- [Practice checkpoints](#realtime-practice)
- [Key Takeaways](#realtime-takeaways)

<a id="learning-the-cases"></a>

**Additional cases:**
- [CS31 — Live Comments (Facebook Live)](#cs31)

## How to learn these cases

Read one case as a learning unit; finishing a long chapter is not the same as mastering
every design in it. Use three passes:

| Pass | What to do | Evidence that you understood |
|------|------------|-----------------------------|
| **Understand** | Read the user story, simple-to-scaled progression, and core diagram. | Explain the problem and the smallest workable solution without product names. |
| **Reason** | Follow the numbered flow, estimates, data model, and failure timeline. | State the invariant, the durable commit, and the point where a retry becomes safe. |
| **Apply** | Close the explanation and attempt the case's checkpoint before opening its answer. | Recalculate a changed workload and defend a trade-off under a new constraint. |

**Suggested paths, without renumbering the chapters:**
- **Gentler start:** URL shortener (CS12 in [Ch 36](#content/36_system_design_cases_search_media)),
  then notifications here, then rate limiter and cache in
  [Ch 37](#content/37_system_design_cases_scale_infra).
- **Real-time path:** notifications → chat → video conferencing → collaborative editing.
- **Correctness path:** notification acceptance → chat ordering → ride assignment in Ch 36 →
  scheduler, payments, inventory, and checkout in Ch 37.
- **AI path:** after the playbook, connect the serving, RAG, and recommender cases in [Ch 41](#content/41_system_design_cases_ai)
  to their theory chapters; practice one workload and one failure, not another model survey.

**Targeted prerequisites:** [Ch 23](#content/23_system_design_fundamentals_deep_dive)
for WebSockets, caching, and transport; [Ch 24](#content/24_system_design_data_distributed)
§9 for consensus/ownership and §10.10 for outbox/CDC; [Ch 25](#content/25_system_design_operations_case_studies)
for SLOs, retries, and observability. Revisit the needed mechanism rather than rereading
three entire chapters before every case.

---

<a id="design-playbook"></a>

# Part A — Design Playbook

Before any specific system, internalize the **method**. Interviewers are not grading
whether you have memorized WhatsApp's architecture; they are grading whether you can
take an ambiguous prompt and drive it to a defensible design under time pressure. The
candidates who flail are the ones with no process — they jump straight to drawing boxes,
never state a number, and run out of clock before reaching the interesting part. The
candidates who pass run the **same loop every time**. Part A is that loop. Every case
study in Ch 35–37 is just this playbook applied to a new prompt.

## A.1 The 8-step framework

![Infographic of the 8-step Design X interview loop (about 45 minutes): a clockwise ring of cards Clarify ~5m, Estimate ~4m, API ~3m, Data ~5m, HLD ~8m, Deep-dive ~10m, Bottleneck ~6m, Trade-offs ~4m, each with its senior-signal rule, and an orange arrow from step 8 back to step 1 for a new constraint; the five clarifying-question buckets (Functional, Scale, Consistency, Latency & Availability with 99.9% ≈ 8.8 h/yr down, Cost & Ops); a Pick-by-Question table (chat → ordering + delivery semantics, video conferencing → latency + bandwidth, notification system → delivery guarantees + priority lanes); CAP/PACELC one-liners and the time-budget trap.](diagrams/case35_info_design_loop_ai.png)

```
        THE 8-STEP "DESIGN X" LOOP   (≈45 min on the whiteboard)

   ┌───────────────────────────────────────────────────────────────┐
   │ 1. CLARIFY     scope it; nail functional reqs + NFR numbers   │ ~5m
   ├───────────────────────────────────────────────────────────────┤
   │ 2. ESTIMATE    QPS, storage/yr, bandwidth, connections, RAM   │ ~4m
   ├───────────────────────────────────────────────────────────────┤
   │ 3. API         the 3–5 endpoints / message types that matter  │ ~3m
   ├───────────────────────────────────────────────────────────────┤
   │ 4. DATA        entities → schema sketch → store per entity    │ ~5m
   ├───────────────────────────────────────────────────────────────┤
   │ 5. HLD         boxes & arrows: edge → services → data → async │ ~8m
   ├───────────────────────────────────────────────────────────────┤
   │ 6. DEEP-DIVE   the 1–2 CRUX components, code/algorithm level  │ ~10m
   ├───────────────────────────────────────────────────────────────┤
   │ 7. BOTTLENECK  find the breakpoint; cache / shard / queue it  │ ~6m
   ├───────────────────────────────────────────────────────────────┤
   │ 8. TRADE-OFFS  name what you gave up; CAP / PACELC out loud   │ ~4m
   └───────────────────────────────────────────────────────────────┘
        ▲ loop back to step 1 whenever the interviewer adds a constraint
```

**Block by block:**
- **(1) Clarify** turns a vague prompt into a bounded problem — you write functional
  requirements (what it does) and, critically, *non-functional requirements* (**NFRs** — how
  well it must do it) as numbers (scale, latency, consistency).
- **(2) Estimate** is the back-of-envelope math that justifies every later choice; without it
  you cannot argue "this needs sharding."
- **(3) API** pins down the contract — the 3–5 calls (or, for real-time systems, *message
  types*) that define the system.
- **(4) Data** picks the right store per entity and the shard key.
- **(5) HLD** (high-level design) is the big layered diagram (the bulk of the score).
- **(6) Deep-dive** is where you spend the most time: drop to code level — the **LLD**
  (low-level design) — on the *one* component that is the heart of this problem.
- **(7) Bottleneck** stress-tests the design — "where does this break at 10×?"
- **(8) Trade-offs** is the senior close: name what you gave up and the condition to revisit it.
  Two common lenses: **CAP** — during a network partition a replicated store must choose
  consistency or availability — and **PACELC** — *else* (no partition) it still trades
  latency against consistency.

| Step | You produce | Time | Senior signal |
|------|-------------|------|---------------|
| 1 Clarify | Functional + NFR list (with numbers) | ~5m | NFRs as numbers, scope cuts stated aloud |
| 2 Estimate | QPS, storage/yr, bandwidth, #connections | ~4m | A number that *drives* a decision |
| 3 API | 3–5 endpoints / message types | ~3m | Idempotency keys, cursors, versioning |
| 4 Data | Entity → store → shard key table | ~5m | Store chosen from access pattern, not habit |
| 5 HLD | Layered architecture diagram | ~8m | Clean edge→service→data→async separation |
| 6 Deep-dive | The crux, code/algorithm level | ~10m | Picks the *right* crux; real depth, no hand-wave |
| 7 Bottleneck | Hot keys, fan-out, breakpoints | ~6m | Quantifies the breakpoint before fixing it |
| 8 Trade-offs | CAP/PACELC call-outs | ~4m | Names the sacrifice + when to revisit |

The time budgets are a guide, not a contract. Make room for trade-offs throughout the
conversation; they reveal the reasoning behind a diagram. CAP/PACELC is useful when its
assumptions apply, not a phrase that must appear in every answer.

## A.2 The clarifying-questions script

Memorize this checklist and recite the relevant lines on every question. Asking sharp
questions is itself a graded signal: it shows you know what *varies* between designs.

```
   FUNCTIONAL  — what must it do?
     • Who are the actors (users, internal services, admins)?
     • What are the 3–4 core use cases? What is explicitly OUT of scope?
     • Read-heavy or write-heavy? What's the read:write ratio?

   SCALE       — how big? (turn every answer into a number)
     • DAU / MAU (daily / monthly active users)? Actions per user
       per day? Peak vs average?
     • Object sizes (a message? a photo? a video minute?)
     • Concurrent connections (for real-time systems)?
     • Growth horizon — design for today's 10× or 100×?

   CONSISTENCY — how correct, how fresh?
     • Strong or eventual? Where does stale data actually hurt a user?
     • Ordering guarantees (global? per-user? per-conversation? none)?
     • Exactly-once, at-least-once, or at-most-once delivery?

   LATENCY & AVAILABILITY — how fast, how reliable?
     • p50 / p95 / p99 targets for the hot path?
       (p95 = the latency that 95% of requests beat)
     • Availability target (99.9% ≈ 8.8 h/yr down, 99.99% ≈ 53 min/yr)?
     • Is degraded service acceptable, or must it be all-or-nothing?

   COST & OPS  — what can we spend?
     • Budget sensitivity? (storage tiers, egress, premium providers)
     • Single-region or multi-region / global from day one?
     • Compliance: GDPR, data residency, retention, encryption?
```

You will not ask all of these — pick the 4–6 that change *this* design. For a chat app
you lead with **ordering** and **delivery semantics**; for video conferencing you lead
with **latency** and **bandwidth**; for a notification system you lead with **delivery
guarantees** and **priority lanes**. Stating "I'll assume X unless you'd like to explore
Y" keeps you moving while showing you saw the fork.

## A.3 Back-of-envelope estimation refresher

![Infographic on back-of-envelope estimation using the global-chat example: 500 M DAU × 40 msgs = 20 billion msgs/day ÷ 10^5 s = 200k writes/s × 3 peak = 600k writes/s (partitioned store); 20 billion × 200 B = 4 TB/day × 365 = 1.46 PB/yr (retention plan); 500 M DAU × 20% online = 100 M connections (sharded connection tier); a powers-of-2 inset; a log-scale latency ladder from L1 cache 0.5 ns to US↔Europe 150 ms with a ≈1.5 million × bracket versus 100 ns memory; key formulas (QPS, peak, storage, bandwidth) and the trap that 3 copies of 1.46 PB = 4.38 PB.](diagrams/case35_info_estimation_ai.png)

You cannot justify sharding, caching, or a queue without numbers. The whole skill is
arithmetic to **one significant figure**. Two tricks make it fast.

**Trick 1 — scientific notation.** Keep one or two significant figures and count zeros.
Do not round every input to a power of ten: repeated coarse rounding can obscure a real
capacity constraint.

```
   2^10 ≈ 10^3 = thousand (K)        1 KB  ≈ 10^3  bytes
   2^20 ≈ 10^6 = million  (M)        1 MB  ≈ 10^6  bytes
   2^30 ≈ 10^9 = billion  (B/G)      1 GB  ≈ 10^9  bytes
   2^40 ≈ 10^12 = trillion (T)       1 TB  ≈ 10^12 bytes
```

**Trick 2 — "a day is about 10^5 seconds."** Exactly 86,400 s, but 10^5 is close enough
and turns division into subtracting exponents. **QPS** below means queries (requests) per
second.

```
   QPS        = (users × actions/user/day) ÷ 86,400  ≈ ( … ) ÷ 10^5
   Peak QPS   ≈ 2–3 × average QPS              (diurnal + spikes)
   Storage    = items/day × bytes/item × retention_days
   Bandwidth  = QPS × bytes/object            (in and out separately)
   Conns      = concurrent_users               (real-time systems)
   Cache RAM  = hot_set_fraction × items × bytes/item
```

**Worked example — "messages per second for a global chat app":**

```
   DAU                  500,000,000        (5 × 10^8)
   Messages/user/day    40
   ── messages/day      2 × 10^10  (20 billion)  [5e8 × 40]
   Average write QPS    2e10 / 1e5  = 2 × 10^5   = 200,000 writes/s
   Peak write QPS (3×)  ≈ 600,000 writes/s
   Read:write           assume ~1:1 (in a one-to-one chat each message is
                        read about once) → reads ≈ another 200k/s average
                        → ~400k ops/s total
   Bytes per message    ~200 B (text + metadata)
   Storage/day          2e10 × 200 B = 4 × 10^12 = 4 TB/day
   Storage/year         4 TB × 365   ≈ 1.46 PB/year (text only)
   Concurrent online    ~20% of DAU = 10^8 = 100 M open connections
```

What the numbers *teach* (this is the point — estimates must change a decision):
600k writes/s and 100 M persistent connections both say **one box cannot do this** →
you need a sharded, horizontally-scaled connection tier and a write-optimized store.
1.46 PB/year motivates a retention and storage-cost plan. A partitioned wide-column store
is a good candidate for append/range-read access, but sharded or distributed SQL can also
work. Choose using query patterns, ordering/durability requirements, operations, and cost,
not a rule that SQL cannot hold messages.

**Keep the units honest:** these are logical text bytes, not provisioned disk. Three
copies of 1.46 PB require 4.38 PB before indexes, compaction space, backups, or compression.
The 200k average uses a rounded day; dividing by 86,400 gives about 231k/s. Either estimate
is usable if the approximation and peak/headroom factors remain consistent.

**Historical latency reference** (adapted from Jeff Dean's well-known table; later updated
versions differ in some entries): use the relative orders of magnitude to reason, not these
hardware-era numbers as current benchmarks:

```
   L1 cache reference                      0.5  ns
   Branch mispredict                         5  ns
   L2 cache reference                        7  ns
   Mutex lock / unlock                      25  ns
   Main memory reference                   100  ns
   Compress 1 KB (Snappy)                2,000  ns =   2 µs
   Send 1 KB over 1 Gbps network        10,000  ns =  10 µs
   SSD random read                      16,000  ns =  16 µs
   Read 1 MB sequentially from RAM     250,000  ns = 250 µs
   Round trip in same datacenter       500,000  ns = 0.5 ms
   Read 1 MB sequentially from SSD   1,000,000  ns =   1 ms
   Disk seek                        10,000,000  ns =  10 ms
   Read 1 MB sequentially from disk 20,000,000  ns =  20 ms
   Round trip US ↔ Europe          150,000,000  ns = 150 ms
```

Two takeaways: **(1) network ≫ memory ≫ CPU** — a cross-continent round trip (150 ms) is
~1.5 million× a memory reference (100 ns), so a chatty design that makes many sequential
remote calls is doomed; batch and parallelize. **(2) sequential ≫ random** — one big sequential read beats many
small random ones, which is *why* log-structured stores (Cassandra, Kafka) win for
write-heavy workloads.

<a id="diagram-reading-and-rehearsal"></a>

## Diagram reading and rehearsal

This guidance applies to **all 26 designs in Ch 35–37**. Read the PNG overview and its
correction note in **Architecture**, then follow the numbered request walkthrough.
The editable Mermaid in **Deep Dive** explains the mechanism. Use the whiteboard sketch
in **Practice** to rehearse, not to memorize every box or brand. The optional visual palette is:

> **green = client · grey = edge/LB · blue = service · red = datastore · orange = queue / stream · violet = 3rd-party**

![The 4-Layer Reference Architecture — whiteboard rehearsal sketch](diagrams/arch_reference_whiteboard.svg)

Reproduce the **minimum necessary design** in about four minutes, narrating: who sends the
request, which state is authoritative, when success can be acknowledged, what is asynchronous,
and what happens if a component fails. Explain the capability before naming a product.

**Image-review convention:** existing PNGs and whiteboard assets are retained unchanged.
Where a legacy image conflicts with a correction, its nearby review note names the issue;
the editable Mermaid, current prose, and pseudocode define the intended design. An old
image is not evidence for a guarantee such as "exactly once" or "no double assignment."

## A.4 The 4-layer reference architecture

![Infographic of the 4-layer reference skeleton and the 45-minute interview: a client arrow into four colour-coded bands (Layer 1 Edge: GeoDNS · CDN · API Gateway · L7 LB; Layer 2 Services: stateless + Realtime Gateway; Layer 3 Data: SQL · Wide-column · Redis · Object store; Layer 4 Async: outbox/CDC → bus → consumers + DLQ) with a 'response after required commit' arrow; an 8-segment 45-minute clock (0–5 clarify … 41–45 trade-offs); a Junior/Senior/Staff rubric for requirements, estimation, failure and trade-offs; do/don't lists and the trap that writing the database and Kafka separately is not atomic.](diagrams/case35_info_reference_arch_interview_ai.png)

![Whiteboard HLD of the 4-layer reference architecture: edge, services, data, async. The Client resolves the nearest region via GeoDNS, loads assets from the CDN, and sends an HTTPS request to the API Gateway, which passes admitted traffic to the L7 LB. The LB feeds stateless services and the long-lived WebSocket Realtime Gateway. Services commit state plus outbox in one SQL commit and use Wide-column, Redis and an Object store; the response returns after the commit. Outbox or CDC feeds a Kafka message bus; consumer groups fan out, index and transcode with retry and dedupe, failing to a DLQ. Sticky note: day about 100k s, peak 2 to 3 times average, 99.9% about 8.8 h/yr down, US to EU 150 ms.](diagrams/case35_hld_reference_arch_ai.png)

These four responsibilities are a **checklist, not a mandatory deployment topology**.
A small service can implement them in one process plus a database. Split components only
when isolation, scale, ownership, or deployment needs justify the additional failure modes.

```mermaid
flowchart LR
    C["Client"] --> E["Edge: authentication and admission"]
    E --> S["Service: validate the business operation"]
    S --> D["Authoritative durable state"]
    D --> O["Committed outbox or change log"]
    O --> W["Async work with retries and deduplication"]
    S --> R["Response after the required commit"]
```

**PNG review note:** the retained overview is a component catalog. It does not mean every
write must publish an event, or that independently writing a database and Kafka is atomic.

![The 4-Layer Reference Architecture — Edge · Services · Data · Async](diagrams/arch_reference_ai.png)

**Layer 1 · Edge** is everything between the user and your code: **GeoDNS** points the
client at the nearest region, the **CDN** serves static assets and media from the edge
(theory: *CDN & edge* — Ch 23), the **API Gateway** terminates TLS and enforces authN +
rate-limiting, and the **L7 load balancer** spreads traffic across healthy service
instances (theory: *load balancing* — Ch 23). **Layer 2 · Services** are *stateless*
microservices you can scale by adding instances — except the **Realtime Gateway**, which
is special because it holds millions of long-lived WebSocket/gRPC connections (every
real-time system in this chapter lives or dies on this box). **Layer 3 · Data** uses the
right store per job: **SQL** for anything needing ACID (users, money), a **wide-column**
store for write-heavy time-series (messages, feeds, logs), **Redis** for the hot cache and
counters, and an **object store** for blobs (theory: *SQL vs NoSQL, wide-column* — Ch 24).
**Layer 4 · Async** keeps deferrable work off the request path: relevant committed changes
reach a **message bus** (for example through outbox/CDC), and background **consumer groups** do work —
fan-out, search indexing, media transcoding, analytics — each with retries and a
dead-letter queue (theory: *Kafka, DLQ, exactly-once* — Ch 24).

The mental shortcut: keep only the work required for the response guarantee on the
synchronous path. Async processing trades immediate results for durable backlogs, retries,
and eventual visibility; it does not remove work or make overload disappear.

## A.5 Driving the 45-minute conversation

A system-design interview is a *conversation you lead*, not an exam you complete in
silence. Manage the clock visibly. Here is the minute map most strong candidates follow.

```
   Minute   Activity     Output
   0–5      clarify      scope
   5–9      estimate     numbers
   9–12     API          contract
   12–17    data         model
   17–25    HLD          diagram
   25–35    deep-dive    mechanism
   35–41    limits       failures
   41–45    trade-offs   decisions
```

**How to read the timeline:** spend the first ~12 minutes on *framing* (clarify,
estimate, API), use about five minutes for the access patterns and data model, then draw
the HLD. Reserve roughly minutes 25–35 for the crux and the final ten for limits and trade-offs.
These match §A.1, but adapt them to the conversation. Check in before a deep-dive:
"Should I explore the real-time path, storage, or failure recovery?" If a constraint changes,
revisit the relevant decision instead of attaching another box to an incompatible design.

## A.6 The senior-signal rubric

The following is an **editorial practice rubric, not an official company scoring guide**.
Use the right-hand columns to improve the quality of your reasoning.

| Dimension | Junior sounds like | Senior sounds like | Staff sounds like |
|-----------|--------------------|--------------------|-------------------|
| Requirements | jumps straight to boxes | clarifies scope; states NFRs as numbers | challenges the premise; picks the one metric that matters |
| Estimation | skips it or guesses | back-of-envelope QPS / storage | uses a number to *force* a design choice |
| Architecture | one giant box | clean edge→service→data→async layering | identifies the crux up front, spends time there |
| Data | "use a database" | right store per entity + shard key | explains the access pattern that *forces* the store |
| Real-time | chooses a transport without requirements | WebSocket + connection registry | reasons about backpressure, reconnect, ordering |
| Failure | doesn't mention it | lists what dies + user impact | designs degradation modes; limits blast radius |
| Trade-offs | "it's scalable" | names the CAP choice | quantifies the trade + when to revisit it |
| Communication | monologues | thinks aloud, checks in | drives the session, manages the clock |

The throughline: **seniority is measured by judgment, not by knowing more boxes.** A staff
answer is not bigger — it is more *decisive*, spending its minutes on the one or two
choices that actually determine whether the system works.

## A.7 Common failure patterns that sink candidates

The meta red-flags — independent of which system you are designing:

- **Designing in silence / not clarifying.** Building the wrong system perfectly scores zero.
- **No estimate.** With no numbers you cannot justify a single decision; everything sounds
  like hand-waving.
- **Schema before access pattern.** Picking tables before you know the reads/writes leads
  to the wrong store. Decide *how it's queried*, then choose.
- **"We'll just add a cache."** Without naming *what* you cache, the TTL, and the
  invalidation strategy, this is a non-answer (and stale-cache bugs are real).
- **Synchronous where async belongs.** Calling a slow provider on the request path couples
  your latency to theirs. If it can be late, move it to Layer 4.
- **One giant database for everything.** Money, messages, media, and search have different
  access patterns; one store cannot be good at all of them.
- **Happy-path only.** No failure modes = no senior signal. Always ask "what if this box
  dies, and what does the *user* see?"
- **Hand-waving the crux.** "We use a distributed system for that" is where you should be
  going *deeper*, not skating past.
- **Buzzword bingo.** Naming Kafka, Raft, and CRDTs without justifying them invites exactly
  the follow-up question that exposes the gap.
- **No clock management.** Spending 30 minutes on the API sketch and never reaching
  trade-offs. Budget your minutes (A.5).
- **Over-engineering.** Multi-region active-active for a system with 1,000 users is as wrong
  as a single box for a billion. Match the design to the stated scale.

Keep these in your peripheral vision while you work the four case studies below — each one
calls out the *system-specific* red flags on top of these universal ones.

## A.8 Interview answer checklist and reference notes

> **The one rule:** say *why* before *what*. Every box you draw should answer a requirement or a number you wrote down earlier. In a 45–60 min round you won’t say all 14 steps out loud: cover 1–8 well, then use 9–14 to answer the interviewer’s probes.

<table>
<tr><th>#</th><th>Step</th><th>What you do</th><th>Time (of 45–60 min)</th></tr>
<tr><td>1</td><td><b>Clarify requirements</b></td><td>Core features vs out of scope; scale, latency, consistency, availability as numbers; questions to ask the interviewer.</td><td>5 min</td></tr>
<tr><td>2</td><td><b>Estimates</b></td><td>Requests/s (average and peak), storage, bandwidth, memory. Round hard, and say what each number means for the design.</td><td>3 min</td></tr>
<tr><td>3</td><td><b>Approach</b></td><td>Name the 2–3 hard parts and your key idea for each, before drawing.</td><td>2 min</td></tr>
<tr><td>4</td><td><b>High-level design</b></td><td>Draw the layers (clients → edge → services → async → data). One job per service; say what each owns.</td><td>8 min</td></tr>
<tr><td>5–6</td><td><b>Data model + API</b></td><td>Records with keys, indexes and shard keys; the main endpoints with idempotency and pagination.</td><td>5 min</td></tr>
<tr><td>7</td><td><b>Flows</b></td><td>Walk the main write and read paths through the diagram, step by step, with the failure branch.</td><td>5 min</td></tr>
<tr><td>8</td><td><b>Deep dives</b></td><td>Go deep on the 2–3 hardest parts: options, the choice, and why.</td><td>12 min</td></tr>
<tr><td>9</td><td><b>Edge cases</b></td><td>The tricky inputs and races (duplicates, retries, hot keys, huge users, clock skew) and how the design handles each.</td><td>on demand</td></tr>
<tr><td>10</td><td><b>Scaling</b></td><td>Bottlenecks, hot spots, what changes at 10× and in multiple regions.</td><td>on demand</td></tr>
<tr><td>11</td><td><b>Failures</b></td><td>What breaks, what users see, how you detect it and recover.</td><td>4 min</td></tr>
<tr><td>12</td><td><b>Security + observability</b></td><td>Auth, abuse, privacy; the metrics and alerts that tell you it’s healthy.</td><td>on demand</td></tr>
<tr><td>13–14</td><td><b>Trade-offs + follow-ups</b></td><td>What you chose not to build and why; crisp answers to the usual probes.</td><td>remaining</td></tr>
</table>

### Numbers to remember (rough)

<table>
<tr><th>Time</th><th>Throughput (one box, simple ops)</th><th>Size and scale</th></tr>
<tr><td>RAM read ~100 ns · SSD random read ~100 µs · round trip in one data center ~0.5 ms · cross-region 50–150 ms</td><td>App server 1k–10k req/s · Redis ~100k ops/s · MongoDB/Postgres node ~10k–50k simple ops/s · Kafka partition ~10 MB/s (safe figure)</td><td>1 day ≈ 86,400 s ≈ 10<sup>5</sup> s · 1M/day ≈ 12/s · peak ≈ 2–5× average · UUID 16 B · a post ~1 KB · a photo ~0.5–2 MB · 1 hour of HD video ~1–3 GB</td></tr>
</table>

### Building blocks

<table>
<tr><th>Block</th><th>Use it for</th><th>Example</th></tr>
<tr><td>Load balancer / API gateway</td><td>Spread traffic; TLS, auth, rate limits</td><td>L7 LB, Envoy, Azure Front Door</td></tr>
<tr><td>Cache</td><td>Hot reads in microseconds; counters; sorted sets</td><td>Redis, Memcached</td></tr>
<tr><td>Queue / log</td><td>Decouple producers and consumers; absorb spikes; replay</td><td>Kafka (ordered, replayable log), SQS/RabbitMQ (task queues)</td></tr>
<tr><td>Relational DB</td><td>Transactions across rows, joins, strict constraints</td><td>PostgreSQL, MySQL</td></tr>
<tr><td>Document DB</td><td>Flexible records read together; built-in sharding; search and vectors in one platform</td><td>MongoDB</td></tr>
<tr><td>Wide-column DB</td><td>Huge write rates, data ordered by time within a key</td><td>Cassandra, Bigtable</td></tr>
<tr><td>Object storage + CDN</td><td>Files, images, video; cheap and durable; served from the edge</td><td>S3, Azure Blob + a CDN</td></tr>
<tr><td>Search index</td><td>Full-text and faceted search</td><td>Elasticsearch/OpenSearch, Atlas Search</td></tr>
<tr><td>Long-lived connections</td><td>Push to clients: chat, notifications, live updates</td><td>WebSocket gateway, SSE</td></tr>
<tr><td>Stream processor</td><td>Counts and joins over live events</td><td>Flink, Kafka Streams</td></tr>
</table>

### Patterns that keep coming back

<table>
<tr><th>Pattern</th><th>In one line</th><th>Used in</th></tr>
<tr><td>Fan-out on write vs on read</td><td>Precompute each reader’s inbox, or assemble it when they read; mix both for celebrities</td><td>1, 2, 9, AI3</td></tr>
<tr><td>Cache-aside</td><td>Read cache → on a miss read the DB → fill the cache</td><td>12, 17, 22, 23</td></tr>
<tr><td>Idempotency key</td><td>A retry with the same key returns the first result instead of doing it twice</td><td>1, 18, 19, 20</td></tr>
<tr><td>Outbox</td><td>Write the change and its event in one transaction; publish the event later</td><td>19, 23</td></tr>
<tr><td>Partition by key + consistent hashing</td><td>Spread data so adding a node moves only ~1/N of keys</td><td>13, 17, 21</td></tr>
<tr><td>Quorum (R + W &gt; N)</td><td>Reads overlap the latest write without asking every replica</td><td>21</td></tr>
<tr><td>Geo index (geohash / H3 / S2)</td><td>Turn “near me” into a lookup of a few cells</td><td>7, 8</td></tr>
<tr><td>Pre-signed upload + chunks</td><td>Clients upload big files straight to object storage, resumably</td><td>10, 11, 22</td></tr>
<tr><td>Token bucket</td><td>Allow bursts, cap the average rate</td><td>13, AI1</td></tr>
<tr><td>Approximate counting</td><td>Count-Min sketch + heap when exact counts cost too much</td><td>15</td></tr>
<tr><td>Leases / leader election</td><td>Exactly one worker owns a task or an ID range at a time</td><td>14, 18</td></tr>
<tr><td>Double-entry ledger</td><td>Money moves as balanced debit + credit entries that are never edited</td><td>19</td></tr>
<tr><td>OT / CRDT</td><td>Merge concurrent edits so everyone ends up with the same text</td><td>4</td></tr>
</table>

---

<a id="cs1"></a>
<a id="d-notification"></a>
<a id="case-study-1"></a>

# Case 1 — Notification System

> **Google priority:** ★★ · **Difficulty:** Medium · **Frequency:** Very common · **Time budget:** ~35 min

> **Study focus:** Ch 35 · Real-time

> **In short:** Turn “tell user X about Y” into a push, SMS, email, in-app or webhook message. Hard parts: keep an **OTP fast while a 50M-user campaign runs**, send each message **once in practice** (queues redeliver, providers time out), **respect user rules and the law**, and stay inside **provider quotas**, the real speed limit.

> **In plain words:** Like a post office. The counter (**Intake API**) stamps “received” as you hand in a letter; the sorting room (**Router**) decides once where it goes; parcels, letters and express mail leave in separate vans (**lanes**), so one slow van never holds up the others; tracking slips (**receipts**) come back later.

> **Say this first:** “Four stages. **Intake** saves each request once, by the caller’s idempotency key, and returns 202. A **Router** applies the user’s rules (opt-outs, quiet hours, caps) and queues one job per device, by channel and priority. **Workers** only deliver, with a short Redis lock against double sends, and **receipts** update the status. OTPs get their own lane, so a campaign can’t slow a login.”

### Words to know

| Term | Meaning |
|---|---|
| Idempotency key | the caller’s unique name for a request; a retry with it gets the same id |
| P0 · P1 · P2 | priority lanes: P0 = login codes (OTPs), P1 = transactional, P2 = marketing |
| Quota slice | each priority’s share of a provider’s rate limit; P0 may use all, P2 only 60% |
| Lease | a 30 s Redis lock on one job, so only one worker sends it |
| Collapse id | a newer alert with the same id replaces the older one on the phone |
| Suppression | a do-not-contact list (bounces, complaints, STOP replies), checked before every send |
| DLQ | dead-letter queue: unsendable jobs (retries used up, or our bug) park here for a person |
| Outbox · sweeper | saved requests double as to-dos; a sweeper republishes any still PENDING after 30 s |

## 1.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Channels:</b> push (iOS, Android, web), SMS, email, in-app inbox, webhooks</td><td><b>Scale:</b> 500M users · <b>1B sends/day</b>, peak ≈ 60k/s</td></tr>
<tr><td><b>Triggers:</b> service events (OTP, “order shipped”) and <b>campaigns</b> up to 50M users</td><td><b>Speed</b> (p99 to provider): <b>OTP &lt; 2 s</b> · transactional &lt; 30 s · marketing minutes · 50M campaign ≈ 30 min</td></tr>
<tr><td><b>Templates</b> with versions and languages</td><td><b>Safety:</b> a 202 is <b>never lost</b> · duplicates &lt; 1 in 10,000</td></tr>
<tr><td><b>User control:</b> prefs per category × channel, quiet hours, caps, unsubscribe</td><td><b>Availability:</b> intake 99.99% · one bad provider never blocks others</td></tr>
<tr><td><b>Timing:</b> send later (“9 AM user’s time”), cancel</td><td><b>Law:</b> opt-out &lt; 1 min · marketing SMS 8 AM–9 PM local (US TCPA law) · GDPR erase ≤ 30 days</td></tr>
<tr><td><b>Tracking:</b> status per channel, unread badge · <i>Nice:</i> digests, A/B, best send time</td><td><b>Data:</b> EU data stays in EU · status kept 30 days, inbox 60 · SMS ≈ 1¢ each</td></tr>
</table>

Out of scope: our own push or mail servers (we use APNs/FCM for Apple and Google push, SES for email, Twilio for SMS), campaign design UI, ML, voice. **Ask:** which channels? marketing vs transactional mix? who may send OTPs? per-message status needed? which countries?

## 1.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sends</b></td><td>500M requests/day × ~2 targets → <b>1B/day ≈ 12k/s</b> (peak 60k/s)</td><td>scale on Kafka lag</td></tr>
<tr><td><b>Mix</b></td><td>push 60% · in-app 25% · email 13% · SMS 1% ≈ <b><code>&#36;</code>100k/day</b></td><td>SMS only for OTP and opted-in users</td></tr>
<tr><td><b>FCM quota</b></td><td>default 10k/s, but Android alone peaks at <b>~21k/s</b></td><td>ask for ~30k/s early; split it by priority</td></tr>
<tr><td><b>Campaign</b></td><td>18M pushes at 15k/s, 15M emails at 10k/s → <b>~30 min</b></td><td>pace each provider</td></tr>
<tr><td><b>Lookups</b></td><td>prefs + suppression + devices ≈ <b>90k reads/s</b></td><td>Redis cache over DynamoDB</td></tr>
<tr><td><b>Status log</b></td><td>~4B writes/day × 30 days × 3 copies ≈ <b>45 TB</b></td><td>Cassandra with TTL</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: inbox, Kafka, Redis…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sends</b></td><td>500M requests/day × ~2 targets = <b>1B/day ≈ 12k/s</b>, peak 60k/s</td><td>stateless tiers, scale on Kafka lag</td></tr>
<tr><td><b>Mix</b></td><td>push 60% · in-app 25% · email 13% · SMS 1% (≈ <code>&#36;</code>100k/day) · webhooks 1%</td><td>SMS only for OTP and opted-in users</td></tr>
<tr><td><b>FCM quota</b></td><td>default 10k/s; Android alone peaks ~21k/s</td><td>ask for ~30k/s months ahead; <b>split it by priority</b></td></tr>
<tr><td><b>Campaign</b></td><td>18M FCM ÷ 15k/s = 20 min · 15M email ÷ 10k/s = 25 min</td><td>pace each provider: ~30 min total</td></tr>
<tr><td><b>Lookups</b></td><td>prefs + suppression + devices ≈ 90k reads/s peak</td><td>Redis cache over DynamoDB; batch reads</td></tr>
<tr><td><b>Status log</b></td><td>~4B writes/day, 500 GB/day × 30 days × 3 copies ≈ 45 TB</td><td>Cassandra with TTL, ~15–20 nodes</td></tr>
<tr><td><b>Inbox</b></td><td>250M/day × 0.5 KB × 60 days × 3 ≈ 22 TB</td><td>its own Cassandra cluster</td></tr>
<tr><td><b>Kafka</b></td><td>~5.5B msgs/day ≈ 2.75 TB/day; peak ~160 MB/s</td><td>~12 brokers/region; partitions = worker count</td></tr>
<tr><td><b>Keyed data</b></td><td>devices 300 GB · prefs 500 GB · idempotency (24 h) 750 GB</td><td>DynamoDB: no manual sharding</td></tr>
<tr><td><b>Redis</b></td><td>“sent” marks 75 GB + caches 60 GB</td><td>~16 shards of 16 GB</td></tr>
<tr><td><b>In flight</b></td><td>36k push/s × 0.15 s ≈ 5,400 calls (Little’s law)</td><td>HTTP/2: dozens of connections, not thousands</td></tr>
</table>

</details>

## 1.3 Approach — the key ideas

- **Accept fast, deliver later:** save, then return `202`. Callers never wait for providers.
- **Decide once, deliver many:** one router decides; workers only deliver, so each channel scales alone.
- **Separate lanes:** OTP (P0), transactional (P1) and marketing (P2) each get their own topics, workers and **quota slice**.
- **At least once, deduped at every step:** idempotency key → fixed job ids → **lease** → “sent” mark → **collapse id**. Duplicates stay rare and harmless.
- **User rules first:** prefs, suppression, quiet hours and caps at routing; workers re-check if a job waited.
- **Close the loop:** receipts update the status, drop dead tokens and suppress bounced addresses (protects our sender reputation).

## 1.4 High-level design

![High-level design: notification](diagrams/case35_source_1_01.svg)

*Read it left to right: accept fast (①–③), decide once (④), deliver per lane (⑤), close the loop (⑥). The red numbers match the walk-through below.*

**Example walk-through:** A food app tells Priya (`u_42`) “Order #8812 is out for delivery”. She has a phone (`d_9f3`) and a tablet; push and in-app are on, SMS is off for orders.

1. **Orders service → Intake API:** asks to send the “out for delivery” template for order 8812, with idempotency key `order:8812:out_for_delivery`.
2. **Intake → Requests DB:** saves it as PENDING only if the key is new; a retry gets the same id, so nothing is sent twice.
3. **Intake → Kafka:** publishes to the P1 (transactional) topic, marks it PUBLISHED and answers 202 with id `01JD3XK7`. The orders service is done in milliseconds.
4. **Router:** checks Priya’s rules (Redis first): push and in-app on, SMS off, not quiet hours, under caps. It emits **3 jobs**: phone, tablet, inbox.
5. **Workers:** the push worker takes a lease, calls APNs/FCM with collapse id `order-8812`, and marks “sent” on 200. The in-app worker fills her inbox.
6. **Receipts:** provider callbacks and the app’s “opened” ack move the status SENT → DELIVERED → OPENED. If the tablet’s token is dead (APNs 410), it is removed.

<details>
<summary><strong>Every part in detail: the full diagram and a 28-part table</strong></summary>

![Notification system: accept fast, route once, deliver per channel and priority](diagrams/case35_source_1_02.svg)

*Intake, Campaign and Scheduler publish to priority topics. The Router looks up prefs, compliance, devices and templates, then emits one job per channel and device. Workers call providers; callbacks reach Receipts.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>App SDK</td><td>Runs inside our app. On every start it sends the device’s push token to the Device registry. When a push arrives or is tapped, it reports “delivered” / “opened” to Receipts. It also shows the in-app inbox.</td><td>Without it we would push to dead tokens and never know if a message was seen.</td><td>iOS, Android, web SDK · offline queue of acks</td></tr>
<tr><td>Producer services</td><td>Any team’s service (orders, login, social) calls our API when something happens, with an idempotency key built from the event, e.g. <code>order:981:shipped</code>. Retries with backoff.</td><td>The key makes retries harmless: one event can never create two notifications.</td><td>Shared client library</td></tr>
<tr><td>Campaign console</td><td>Marketing builds a campaign (audience, template, time); a second person approves it; ops can pause or kill it and replay failed messages.</td><td>A wrong message to 50M users is the costliest mistake, so it needs two-person approval and a kill switch.</td><td>Web app · SSO + roles</td></tr>
<tr><td>API gateway</td><td>Every call enters here: TLS, checks who the caller is (mTLS for services, JWT for apps), enforces per-caller quotas, receives provider webhooks.</td><td>One front door for security and rate limits, so each service doesn’t rebuild them.</td><td>Envoy + GeoDNS · limits in Redis (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>WebSocket gateway</td><td>Keeps a live connection to every open app and pushes new in-app items and the badge count instantly.</td><td>The inbox updates live, without the app polling.</td><td>~250k connections per node · shared with <a href="#d-chat">#2</a></td></tr>
<tr class="grp"><td colspan="4">Services: accept, decide, look up</td></tr>
<tr><td>Intake API</td><td>Checks the request (template exists; caller may use this category and priority). Saves it in DynamoDB <b>only if the idempotency key is new</b>, publishes it to Kafka, returns 202 with an id. Future sends go to the Scheduler.</td><td>Makes “accepted” mean “never lost”: the request is saved before we answer.</td><td>Stateless, ~6k/s · DynamoDB conditional put</td></tr>
<tr><td>Router</td><td>Reads each request from Kafka and decides: which channels, which devices, now or later. Applies opt-outs, suppression, quiet hours, daily caps and dedupe. Emits <b>one job per channel × device</b>.</td><td>All the “should we send?” rules live in one place; workers only deliver.</td><td>Stateless · one consumer group per priority</td></tr>
<tr><td>Scheduler</td><td>Holds sends for later (“9 AM user’s time”, quiet hours, digests) and publishes each one when it is due. Supports cancel.</td><td>Kafka can’t delay a message, so something must hold future sends.</td><td>DynamoDB · 1,024 shards, one poller each (<a data-case-target="d-job_scheduler" href="#content/37_system_design_cases_scale_infra">#18</a>)</td></tr>
<tr><td>Campaign service</td><td>Turns one campaign into millions of requests: reads the audience file, splits users into time-zone waves, publishes batches at a set pace, saves a checkpoint per batch, runs a 1% canary first.</td><td>Sending 50M at once would blow provider quotas and couldn’t be stopped. Pacing and checkpoints make it safe and resumable.</td><td>Postgres (state) · S3 (audience files)</td></tr>
<tr><td>Template service</td><td>Stores templates with versions and languages; checks that a push fits 4 KB and how many segments an SMS needs; serves the approved version.</td><td>Workers render the exact approved version, so a retry looks identical.</td><td>Postgres · ICU MessageFormat, MJML</td></tr>
<tr><td>Preference service</td><td>Stores each user’s opt-ins per category × channel, quiet hours, time zone, language and caps; answers the Router from a cache.</td><td>~90k lookups/s at peak, and an opt-out must take effect within a second.</td><td>DynamoDB + Redis cache (updated in ~1 s)</td></tr>
<tr><td>Compliance service</td><td>Keeps the “never send” list (bounced emails, spam complaints, SMS STOP), proof of consent, one-click unsubscribe; runs GDPR erasure.</td><td>Legal rules are separate from product prefs: an opt-out must win even if prefs say yes.</td><td>DynamoDB (suppression) · Postgres (consent log)</td></tr>
<tr><td>Device registry</td><td>Stores each user’s push tokens and verified emails and phones; deactivates tokens providers report as dead; moves a token if it changes owner.</td><td>Dead or wrong tokens waste quota and can send private data to a stranger.</td><td>DynamoDB + index by token</td></tr>
<tr><td>Inbox service</td><td>Serves the in-app inbox: one page of items, the unread count, mark read, read all.</td><td>Users scroll the inbox, so it needs fast paged reads.</td><td>Cassandra (one partition per user) · Redis counters</td></tr>
<tr><td>Receipts service</td><td>Receives provider callbacks (“delivered”, “bounced”), app acks and link clicks; checks signatures; turns them into one status per message; serves the status API.</td><td>Closes the loop: callers see status, and we learn which tokens and addresses to stop using.</td><td>Kafka first, then Cassandra</td></tr>
<tr class="grp"><td colspan="4">Async: queues and delivery</td></tr>
<tr><td>Kafka</td><td>The pipe between stages: request topics per priority (P0/P1/P2), job topics per channel × priority, plus retry, dead-letter and event topics.</td><td>Absorbs spikes, keeps per-user order, allows replay. Lag tells us when to add workers.</td><td>3-day retention · DLQ kept 14 days</td></tr>
<tr><td>Push workers</td><td>Take a push job, drop it if expired, take a Redis lease, build the payload (≤ 4 KB, collapse id), call APNs/FCM over HTTP/2, record the result.</td><td>They only deliver, so they scale with push volume alone.</td><td>One pool per priority · push has no backup provider</td></tr>
<tr><td>Email workers</td><td>Render HTML + text, add unsubscribe headers, send through SES; switch to SendGrid if SES fails.</td><td>Separate IP pools keep a bad marketing campaign from hurting password-reset mail.</td><td>SES + SendGrid backup · DKIM</td></tr>
<tr><td>SMS workers</td><td>Render, count segments, pick a sender number for the country, send through Twilio; fail over to a second aggregator.</td><td>SMS costs ~1¢ each and carries OTPs, so P0 gets its own isolated pool.</td><td>Twilio + second aggregator</td></tr>
<tr><td>In-app workers</td><td>Write the inbox row, bump the unread count, push it over WebSocket if the user is online.</td><td>A fixed row key means a retry rewrites the same row, never a duplicate.</td><td>Cassandra via the Inbox library</td></tr>
<tr><td>Webhook workers <i>(not drawn)</i></td><td>POST signed events to partner URLs, with limits per endpoint, 24 h of retries, auto-disable after repeated failures.</td><td>Partners get events without polling us.</td><td>HMAC signatures</td></tr>
<tr><td>Provider adapters <i>(inside workers)</i></td><td>Sort each provider error into a class (dead token, our bug, throttled, temporary, unknown), run circuit breakers, fail over, honour <code>Retry-After</code>.</td><td>The right action depends on the error: retrying a dead token wastes quota; not retrying a 503 loses mail.</td><td>Weights from the control plane</td></tr>
<tr><td>Providers <i>(3rd party)</i></td><td>APNs, FCM, SES / SendGrid, Twilio actually deliver to phones and inboxes.</td><td>Their quotas, not our servers, set the real speed limit.</td><td>Two per channel where possible</td></tr>
<tr class="grp"><td colspan="4">Data and platform</td></tr>
<tr><td>Redis Cluster</td><td>Short-lived shared state: send leases and “sent” marks, provider token buckets, caps, dedupe keys, caches, unread counts, presence.</td><td>Sub-millisecond atomic operations that expire on their own.</td><td>~16 shards · every key has a TTL</td></tr>
<tr><td>Analytics</td><td>Streams events into dashboards by campaign, template and provider; A/B results; long-term archive.</td><td>Campaign guardrails (complaint rate) need numbers within a minute.</td><td>Flink → ClickHouse · S3 Parquet</td></tr>
<tr><td>Background jobs <i>(not drawn)</i></td><td>Sweeper republishes requests stuck before Kafka; reconciler finds sends stuck in flight; token cleanup; DLQ replay; GDPR erasure; campaign resume.</td><td>They repair the rare cases where a crash left work half done.</td><td>Leased, sharded; owned by the service whose data they touch</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Kill switches, provider weights, rate limits, and which caller may send which category and priority.</td><td>Change behaviour in seconds, without a deploy.</td><td>Postgres + etcd · versioned, audited</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Metrics, traces tagged with the notification id, logs, synthetic test sends, SLO alerts per priority.</td><td>Answers “why didn’t user X get it?” in one query.</td><td>Prometheus · OpenTelemetry</td></tr>
</table>

</details>

## 1.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Idempotency + outbox</td><td>DynamoDB</td><td>Conditional put + TTL. <i>Not Redis:</i> failover can lose an acked write.</td></tr>
<tr><td>Devices, prefs, suppression</td><td>DynamoDB + Redis</td><td>Key lookups on every send. <i>Postgres</i> is fine for v1, but needs manual sharding at 500M users.</td></tr>
<tr><td>Scheduled sends</td><td>DynamoDB</td><td>Shard × due time scales out. <i>Postgres</i> <code>SKIP LOCKED</code> is one primary.</td></tr>
<tr><td>Status log, inbox</td><td>Cassandra (2 clusters)</td><td>Billions of appends with TTL. <i>DynamoDB:</i> a big bill at this volume.</td></tr>
<tr><td>Templates, campaigns, consent</td><td>PostgreSQL</td><td>Small, relational, audited.</td></tr>
<tr><td>Leases, limits, caches</td><td>Redis</td><td>Sub-ms atomic ops with TTL. <i>Memcached:</i> no compare-and-set.</td></tr>
<tr><td>Pipeline · analytics</td><td>Kafka · ClickHouse</td><td>Replay and ordering · fast GROUP BY. <i>SQS</i> (Netflix RENO) works but can’t replay.</td></tr>
</table>

**notif\_requests** · DynamoDB

PK `caller#idempotency_key` · TTL 24 h

<table>
<tr><td>notification_id</td><td>ULID: unique, time-sortable</td></tr>
<tr><td>req_hash</td><td>same key, new body → 422</td></tr>
<tr><td>state</td><td>PENDING → PUBLISHED</td></tr>
<tr><td>pending_since</td><td>only while PENDING → tiny index for the sweeper</td></tr>
</table>

**devices** · DynamoDB

PK `user_id`, SK `DEV#id` / `PHONE#…` / `EMAIL#…` · index by token

<table>
<tr><td>provider, token</td><td>apns/fcm + push token</td></tr>
<tr><td>push_enabled, status</td><td>OS permission, active?</td></tr>
<tr><td>last_seen</td><td>stale-token cleanup</td></tr>
<tr><td>verified_at</td><td>only verified contacts get mail/SMS</td></tr>
</table>

**preferences** · DynamoDB

PK `user_id` · `version` for If-Match

<table>
<tr><td>tz, locale</td><td>IANA zone, language</td></tr>
<tr><td>quiet, caps</td><td>22:00–07:00 · marketing ≤ 2/day</td></tr>
<tr><td>categories</td><td>opt-in per category × channel</td></tr>
</table>

Same style: **suppression** (hash of address → reason) and **schedules** (shard + due time).

**notif\_status** · Cassandra

Partition `notif_id` · TTL 30 days · append-only

<table>
<tr><td>channel, target</td><td>push/email…; device or address hash</td></tr>
<tr><td>rank</td><td>QUEUED 1 · SENT 2 · FAILED 3 · DELIVERED 4 · OPENED 5 · CLICKED 6</td></tr>
</table>

Status = highest rank, so late callbacks are harmless.

**inbox** · Cassandra

Partition `user_id` · newest first · TTL 60 days · ≤ 200 rows

<table>
<tr><td>created_at, notif_id</td><td>from the ULID: retries rewrite one row</td></tr>
<tr><td>title, body, link, read_at</td><td>what the inbox shows</td></tr>
</table>

Plus **inbox\_state** (“read all” = 1 write) and **notif\_by\_user** (what did we send X?).

**Postgres · Redis · ClickHouse** · mixed

<table>
<tr><td>template_version</td><td>immutable once approved; language fallback</td></tr>
<tr><td>campaign</td><td>state machine + resume checkpoint</td></tr>
<tr><td>consent_event</td><td>append-only proof of opt-in/out</td></tr>
<tr><td>send:{nid}:…</td><td>Redis lease → <code>sent</code></td></tr>
<tr><td>cap:{u}:mkt:date</td><td>Redis set of today’s campaigns</td></tr>
<tr><td>notif_events</td><td>ClickHouse, by day, users hashed</td></tr>
</table>

<details>
<summary><strong>Show full schemas (DynamoDB item, Cassandra CQL, Postgres DDL)</strong></summary>

```
// notif_requests · PK pk · TTL ttl = +24 h
{ "pk": "orders-svc#order:8812:out_for_delivery",  // caller + Idempotency-Key: spreads evenly
  "notification_id": "01JD3XK7Q5M2…",        // ULID
  "req_hash": "sha256:9f2c…", "state": "PENDING",
  "payload": { "user_id": "u_42", "category": "order_update", "priority": "p1",
               "template": "order_out_for_delivery", "vars": { "order_id": "8812" } },
  "pending_shard": 7, "pending_since": 1795000000123,   // only while PENDING → sparse GSI
  "ttl": 1795086400 }
// devices · PK user_id, SK sk · GSI by_token (PK token_hash, eventually consistent)
{ "user_id": "u_42", "sk": "DEV#d_9f3", "provider": "apns", "token": "a1b2…", "token_hash": "h:5e1…",
  "app_version": "8.4.1", "push_enabled": true, "last_seen": 1794990000, "status": "active" }
// preferences · PK user_id
{ "user_id": "u_42", "tz": "Asia/Kolkata", "locale": "hi-IN", "version": 17,
  "quiet": { "start": "22:00", "end": "07:00" }, "caps": { "marketing_per_day": 2 },
  "categories": { "marketing": { "push": false, "email": true, "sms": false } } }
// suppression · PK "email#" + sha256(address) → { reason, scope, at }
// schedules · PK shard (0..1023), SK "due_ms#notification_id" · pollers Query SK <= now
```

```
-- Cassandra
CREATE TABLE notif_status (
  notif_id text, channel text, target text, rank tinyint,
  at timestamp, event text, provider text, provider_msg_id text, error_code text,
  user_id text STATIC, campaign_id text STATIC, template text STATIC,
  PRIMARY KEY ((notif_id), channel, target, rank, at)
) WITH CLUSTERING ORDER BY (channel ASC, target ASC, rank DESC, at DESC)
  AND default_time_to_live = 2592000                         -- 30 days
  AND compaction = {'class': 'TimeWindowCompactionStrategy',
                    'compaction_window_unit': 'DAYS', 'compaction_window_size': 1};
CREATE TABLE notif_by_user (
  user_id text, day date, created_at timestamp, notif_id text, category text,
  PRIMARY KEY ((user_id, day), created_at, notif_id)) WITH default_time_to_live = 2592000;
CREATE TABLE inbox (
  user_id text, created_at timestamp, notif_id text,
  title text, body text, deep_link text, collapse_key text,
  read_at timestamp,                 -- write USING TTL = remaining life
  PRIMARY KEY ((user_id), created_at, notif_id)
) WITH CLUSTERING ORDER BY (created_at DESC, notif_id ASC)
  AND default_time_to_live = 5184000                         -- 60 days
  AND compaction = {'class': 'LeveledCompactionStrategy'};
CREATE TABLE inbox_state (user_id text PRIMARY KEY, read_upto timestamp);

-- PostgreSQL (one database per owning service)
CREATE TABLE template_version (
  template_id text, version int, channel text, locale text,
  subject text, body text NOT NULL, max_sms_segments int,
  status text NOT NULL CHECK (status IN ('draft','approved','retired')), approved_by text,
  PRIMARY KEY (template_id, version, channel, locale));
CREATE TABLE campaign (
  campaign_id uuid PRIMARY KEY, template_id text NOT NULL, template_version int NOT NULL,
  segment_uri text NOT NULL, start_local time, rate_per_sec int NOT NULL,
  state text NOT NULL CHECK (state IN ('draft','approved','running','paused','cancelled','done')),
  checkpoint jsonb NOT NULL DEFAULT '{}');                      -- {"part-0042": 61000}
CREATE TABLE consent_event (
  id bigint GENERATED ALWAYS AS IDENTITY, subject_hash bytea, channel text, category text,
  action text CHECK (action IN ('opt_in','opt_out')), source text, at timestamptz NOT NULL,
  PRIMARY KEY (id, at)) PARTITION BY RANGE (at);           -- identity on partitioned tables: PG 17+

-- ClickHouse: notif_events MergeTree, PARTITION BY toYYYYMMDD(ts),
--             ORDER BY (campaign_id, channel, event, ts), TTL 13 months
```

</details>

## 1.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Services (mTLS)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/notifications</code></td><td>Send one. Header <code>Idempotency-Key</code>; optional <code>send_at</code>, <code>expires_at</code>, <code>collapse_key</code></td><td>202 {id} · 422 key reused · 429</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/notifications:batch</code></td><td>≤ 1,000 users, one template</td><td>202 {ids}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/notifications/{id}</code></td><td>Status per channel and device</td><td>200</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/notifications/{id}</code></td><td>Cancel a scheduled send</td><td>204 · 409 sent</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/campaigns</code></td><td>Segment, template version, local start, rate, canary %</td><td>201</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/campaigns/{id}:approve</code></td><td>Also <code>:pause</code>, <code>:cancel</code>; approver ≠ creator</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Apps (JWT)</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/me/devices/{id}</code></td><td>Register token; DELETE on logout</td><td>200</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/me/preferences</code></td><td>Update with <code>If-Match: 17</code></td><td>200 · 412 stale</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/me/inbox?cursor=…</code></td><td>20 items + unread count</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/receipts/client</code></td><td>App reports delivered / opened</td><td>204</td></tr>
<tr class="grp"><td colspan="3">Public links, callbacks, WebSocket</td></tr>
<tr><td><span class="m post">POST</span><code>/u/{signed}</code></td><td>One-click unsubscribe (RFC 8058)</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/c/{signed}</code></td><td>Count the click, redirect</td><td>302</td></tr>
<tr><td><span class="m post">POST</span><code>/hooks/twilio?nid=…</code></td><td>Provider status, signature checked (SES via SNS)</td><td>200 · 5xx = retry</td></tr>
<tr><td><span class="m ws">WS</span><code>notif</code> · <code>badge</code> · <code>ack</code></td><td>↓ new item or unread count · ↑ delivered/opened</td><td>—</td></tr>
</table>

```
POST /v1/notifications
Idempotency-Key: order:8812:out_for_delivery
{ "user_id": "u_42", "category": "order_update", "priority": "p1",
  "template": "order_out_for_delivery", "vars": { "order_id": "8812" }, "collapse_key": "order-8812" }
→ 202 { "notification_id": "01JD3XK7…" }    // same call again → same id · new body → 422
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>notif.requests.{p0,p1,p2}</code></td><td>user_id</td><td>Intake, Scheduler, Campaign → Router</td></tr>
<tr><td><code>notif.{push,email,sms,inapp}.{p0,p1,p2}</code></td><td>user_id</td><td>Router → workers (job id <code>nid:channel:target</code>)</td></tr>
<tr><td><code>….retry.{30s,5m,1h}</code> · <code>notif.dlq</code></td><td>user_id</td><td>Workers → retry consumers · ops (DLQ kept 14 days)</td></tr>
<tr><td><code>notif.events</code> · <code>notif.feedback</code></td><td>nid · token</td><td>Workers, Receipts → status, analytics · registry, Compliance</td></tr>
</table>

## 1.7 Flows, step by step

**A. Transactional send (main path)**

![Flow A: one transactional push (“order shipped”), accept → route → send once](diagrams/case35_source_1_03.svg)

*Saved before the 202; one job per device; “sent” only after the provider’s 200.*

1. **Gateway → Intake:** check caller, template, category, priority, variables.
2. **Intake → DynamoDB:** put if the key is new (PENDING). Same key + same body → return the stored id; different body → 422. Future `send_at` → Scheduler.
3. **Intake → Kafka** `requests.p1` (all in-sync copies confirm), mark PUBLISHED, return 202. Kafka down → still 202; the sweeper republishes it after 30 s.
4. **Router:** read prefs, suppression, devices (Redis first); pin the template version; drop opted-out channels; defer quiet hours; apply caps.
5. **Router → Kafka:** one job per device on `push.p1`, one on `email.p1`. Fixed job ids, so a redelivery is skipped.
6. **Push worker:** drop if expired; take the Redis lease in one atomic step: already “sent” → skip, someone else’s lease → retry in 30 s. Send with a collapse id.
7. **Result:** 200 → mark `sent` · 410 → feedback (dead token) · 429/5xx/timeout → retry topic. Only then mark the Kafka message done.

<details>
<summary><strong>B. In-app item and inbox read</strong></summary>

1. **In-app worker:** upsert the inbox row, `INCR unread` (1-day TTL, rebuilt from rows if lost).
2. User online → WebSocket sends the item + unread count. Offline → the push carries the **absolute** badge.
3. **Inbox read:** newest 20 rows from one partition + unread from Redis (on a miss, count rows, cap “99+”).
4. **Read all:** one write to `inbox_state`, unread = 0, badge update to other devices.

</details>

<details>
<summary><strong>C. Campaign to 50M users</strong></summary>

![Flow C: 50M-user campaign, paced under provider quotas, with a kill switch](diagrams/case35_source_1_04.svg)

*Paced batches through the normal pipeline; a kill switch stops publishing and makes workers drop queued jobs.*

1. **Console:** segment, template v2, 10:00 local, 1% canary; a second person approves.
2. **Segment** exported to S3 (500 files × 100k ids), grouped into ~40 time-zone waves.
3. **Readers** take tokens from the campaign’s pacing bucket, publish 1,000-id batches to `requests.p2`, checkpoint each batch.
4. **Canary** 1% for 10 min: complaints, unsubscribes, errors OK → continue; else auto-pause.
5. **Router** batch-reads users, drops opted-out and capped ones (≤ 2 marketing/day); **workers** send within the P2 quota slice.
6. **Cancel:** publishing stops within a batch; workers drop queued jobs within ~5 s.

</details>

<details>
<summary><strong>D. Receipts and feedback</strong></summary>

1. Callbacks carry our id (Twilio `?nid=`, SES tags, SDK acks, `/c/` clicks): no reverse lookup needed.
2. **Receipts** verifies the signature, writes to Kafka, then returns 200 (Kafka slow → 5xx → provider retries).
3. **Status writer** appends to Cassandra; highest rank wins.
4. **Feedback:** dead token → registry deactivates; bounce, complaint, STOP → Compliance suppresses.

</details>

<details>
<summary><strong>E. OTP when the SMS provider fails</strong></summary>

![Flow E: OTP over SMS when provider A times out (unknown outcome) → provider B](diagrams/case35_source_1_05.svg)

*A timeout is an unknown outcome. For OTPs a duplicate beats a lost code, so the worker fails over while still holding the lease.*

1. **Auth → Intake:** P0, expires in 5 min; the code is fixed, so a re-send repeats it.
2. **P0 SMS workers** (own pool, numbers and quota) take the lease, call provider A with a 1.5 s timeout.
3. **Timeout** = unknown outcome → still holding the lease, send via provider B; on 201 mark `sent` (`IFEQ`).
4. **Breaker** opens at &gt; 20% errors in 30 s: new OTPs start at B; A only gets test calls.
5. **Crashes:** Intake dies after PENDING → the sweeper republishes after 30 s. A worker dies → offset not committed → redelivered once the lease expires.

</details>

## 1.8 Deep dives

<details>
<summary><strong>A. Priority isolation: an OTP never waits behind a campaign</strong></summary>

> **Example** At 10:00 a sale campaign fills `push.p2` with 20 minutes of work. At 10:01 Priya asks for a login OTP: it goes on the P0 topics, which have their own workers and quota slice, so it arrives in about a second instead of waiting behind millions of pushes.

Kafka partitions are first-in, first-out, and a campaign can use the whole FCM quota. Without isolation an OTP waits minutes or gets a 429.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>One topic + priority field</td><td>Simple</td><td>OTP stuck behind the backlog</td></tr>
<tr><td>Topic per priority</td><td>No shared backlog</td><td>A slow email provider still blocks push</td></tr>
<tr><td><b>Priority × channel + quota slices ✓</b></td><td>Isolated at queue, CPU and provider</td><td>More pools; some idle reserve</td></tr>
<tr><td>Separate P0 cluster</td><td>Smallest blast radius</td><td>Cost</td></tr>
</table>

- **Quota slices:** a Redis token bucket per provider quota. P0 may use 100%; P1 can’t take the last 10%; P2 can’t take the last 40%. Workers take 20 tokens per call (~1.5k Redis ops/s at 30k/s).
- **Autoscale on lag in seconds:** P0 &lt; 1 s · P1 &lt; 10 s · P2 &lt; 10 min.
- **Short P0 path:** no digests or caps; prefs fail open; expired OTPs are dropped, never sent late.
- **P0 budget:** intake 30 ms + router 30 ms + Kafka 20 ms + provider 0.2–1 s → p99 &lt; 2 s. So P0 timeouts are 1.5 s.

</details>

<details>
<summary><strong>B. “Exactly once” in practice</strong></summary>

> **Example** The push worker sends Priya’s alert, FCM returns 200, and the worker crashes before committing its Kafka offset. Another worker gets the same job, finds the Redis mark “sent” for `01JD3XK7:push:d_9f3` and skips it: no second alert.

Kafka redelivers, providers take no idempotency key, and a timeout hides the outcome. True exactly-once to a phone is impossible, so we make duplicates **rare and harmless**.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>At-most-once (commit, then send)</td><td>No duplicates</td><td>Crash = silent loss</td></tr>
<tr><td>At-least-once only</td><td>No loss</td><td>A duplicate per redelivery</td></tr>
<tr><td><b>At-least-once + dedupe per step ✓</b></td><td>Duplicates only on unknown outcome</td><td>~75 GB of marks</td></tr>
<tr><td>Kafka transactions</td><td>Exactly-once inside Kafka</td><td>Stops at the provider call</td></tr>
</table>

**Five dedupe layers:** ① caller key + body hash at Intake · ② fixed job ids (`nid:channel:target`; campaigns use `hash(campaign, user)`) · ③ lease → “sent” mark · ④ collapse id / Android tag, so a duplicate *replaces* the first alert · ⑤ `dedupe_key` for one event sent by two services.

```
# take the lease: VALUE before NX; GET returns the old value (Redis 7.0+)
SET send:{01JD3XK7}:push:d_9f3 w42-7c1e NX GET EX 30
#   nil → ours · "sent" → skip · other token → in flight or dead worker → retry.30s
# provider accepted → turn the lease into the mark, only if still ours (IFEQ: Redis 8.4+; else a Lua check)
SET send:{01JD3XK7}:push:d_9f3 sent IFEQ w42-7c1e EX 86400
```

> **Two classic bugs:** marking “sent” *before* calling the provider (a crash loses the message forever), and `SET key NX EX 30` with no value (syntax error).

**Unknown outcome:** P0 resends via the backup · P1 resends once with the same collapse id · P2 never. Marks are in Redis, not Cassandra: compare-and-set at 12k/s would cost Paxos round trips.

</details>

<details>
<summary><strong>C. A 50M-user campaign within provider limits</strong></summary>

> **Example** A “10:00 local” sale to 50M users is ~18M pushes. At 15k/s that takes 20 minutes, spread over ~40 time-zone waves, so the app’s servers see a gentle ramp instead of millions of opens in one minute.

- **Not FCM topics:** one call per topic, but no per-user prefs, quiet hours, language, caps or status.
- **Pace by the tightest provider:** FCM 15k/s → 20 min, email 10k/s → 25 min. A temporary FCM boost needs ≥ 15 days’ notice, at most 2 a year.
- **Waves:** “10:00 local” = ~40 time-zone waves, each spread over 10 min.
- **Guardrails:** auto-pause if complaints &gt; 0.08% (Gmail’s limit is 0.1–0.3%), unsubscribes &gt; 1% or errors &gt; 5%.
- **Herd:** 5–10% open the app within minutes (2.5–5M sessions), so spread sends over ≥ 20 min.
- **Resume:** per-batch checkpoints; replayed batches reuse ids, so dedupe absorbs them.

</details>

<details>
<summary><strong>D. Retries and provider failover</strong></summary>

> **Example** Twilio starts timing out (p99 &gt; 3 s). Past 20% errors the breaker opens: OTP texts go to the backup aggregator, which already carries ~10% of traffic and so is warm. A marketing SMS that got a 5xx waits in the retry topics (30 s → 5 min → 1 h).

<table>
<tr><th>Error</th><th>Examples</th><th>Action</th></tr>
<tr><td>Bad target</td><td>APNs 410, FCM <code>UNREGISTERED</code>, Twilio STOP, hard bounce</td><td>No retry; feedback</td></tr>
<tr><td>Our bug</td><td>Payload too big, missing variable</td><td>DLQ + alert</td></tr>
<tr><td>Throttled</td><td>429 <code>QUOTA_EXCEEDED</code></td><td>Honour <code>Retry-After</code> (FCM ≥ 1 min)</td></tr>
<tr><td>Transient</td><td>5xx, reset, GOAWAY</td><td>Backoff with jitter</td></tr>
<tr><td>Unknown</td><td>Timeout after sending</td><td>By priority (see B)</td></tr>
</table>

- **Retry topics, not sleeps** (Uber’s pattern): `30s → 5m → 1h → dlq`, so the main topic never blocks.
- **Backoff:** `random(0, min(cap, base × 2^attempt))` so workers don’t retry in step.
- **Breaker** per provider × region: opens at &gt; 20% errors or p99 &gt; 3 s; probes with 5% after 30 s.
- **Failover:** SMS and email keep a warm backup at ~10% traffic. Push has **no** backup: queue it, or switch channel for P0/P1.

</details>

<details>
<summary><strong>E. Preferences, quiet hours and time zones</strong></summary>

> **Example** Priya (`Asia/Kolkata`) has quiet hours 22:00–07:00. A promo at 23:10 IST is deferred to 07:00 the next morning; her OTP at 23:10 goes out at once, because P0 skips quiet hours.

**Router order:** suppression → opt-in → OS permission → quiet hours (P0 skips) → caps → channel. Marketing SMS: 8 AM–9 PM local only. Store an IANA zone (`Asia/Kolkata`), never an offset. A deferred send goes to the Scheduler at:

```
import java.time.*;

public final class QuietHours {
    /** Earliest instant >= now when a non-critical message may go out.
     *  Quiet window is local wall-clock [start, end) and may wrap midnight (22:00 -> 07:00). */
    public static Instant nextAllowed(Instant now, ZoneId zone, LocalTime start, LocalTime end) {
        if (start.equals(end)) return now;                        // no quiet window set
        ZonedDateTime local = now.atZone(zone);                   // the user's wall clock right now
        LocalTime t = local.toLocalTime();
        boolean wraps = start.isAfter(end);
        boolean quiet = wraps ? (!t.isBefore(start) || t.isBefore(end))
                              : (!t.isBefore(start) && t.isBefore(end));
        if (!quiet) return now;
        LocalDate day = local.toLocalDate();
        if (wraps && !t.isBefore(start)) day = day.plusDays(1);   // 23:10 -> window ends tomorrow
        // atZone resolves DST: a time inside a spring-forward gap moves later by the gap,
        // a time inside a fall-back overlap takes the earlier offset.
        return LocalDateTime.of(day, end).atZone(zone).toInstant();
    }
}
```

Tested: 23:10 IST → 07:00 next day; a non-existent 02:30 on a US spring-forward night becomes 03:30.

- **Caps:** a Redis **set** of today’s campaign ids (Lua: allow if present or fewer than 2). A set, not a counter, so a redelivered batch doesn’t count twice.
- **Digest:** the first like opens a 10-min window; later likes join it; one push: “Asha and 49 others liked your post”.
- **Late opt-out:** workers re-check prefs for jobs older than 60 s.

</details>

<details>
<summary><strong>F. Device tokens</strong></summary>

> **Example** Priya moves to a new phone. The app registers the new token at start-up. Weeks later APNs answers 410 for the old token with a timestamp newer than its `last_seen`, so the old token is deactivated.

- Register on **every app start**: refreshes `last_seen`, catches token rotation.
- **One owner per token:** the by-token index finds the old owner; the SDK also drops pushes meant for another user.
- **Dead tokens:** APNs 410 includes a timestamp; deactivate only if `last_seen` is older.
- **Stale:** stop after 60 idle days, delete at 270 (FCM’s expiry).

</details>

## 1.9 Edge cases

> **Remember:** three ideas handle most of these: **dedupe keys** (a retry is harmless), **re-check the user’s rules just before sending**, and **one job per device**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Duplicates and order</td></tr>
<tr><td>★ Duplicate API call</td><td>Two notifications</td><td>Conditional put: one winner, same id</td></tr>
<tr><td>Same event from two services</td><td>Two pushes</td><td><code>dedupe_key</code> window, 10 min</td></tr>
<tr><td>★ Provider timed out but delivered</td><td>Duplicate or loss</td><td>P0 resends · P1 once with the same collapse id · P2 never</td></tr>
<tr><td>Many alerts about one order</td><td>Stale pushes stack up</td><td>Collapse id per entity (FCM keeps only 4 collapse keys per device)</td></tr>
<tr><td>Receipts out of order</td><td>“delivered” before “sent”</td><td>Highest rank wins</td></tr>
<tr class="grp"><td colspan="3">Devices and tokens</td></tr>
<tr><td>★ Expired token (410, <code>UNREGISTERED</code>)</td><td>Wasted quota</td><td>Feedback deactivates it; no retry</td></tr>
<tr><td>User with 6 devices</td><td>6 alerts, badges disagree</td><td>Job per device (cap 10); the server sends the absolute badge</td></tr>
<tr><td>Token moves to another user</td><td>Private data to a stranger</td><td>Deactivate the old owner; the SDK checks the target user</td></tr>
<tr><td>OS permission revoked</td><td>Silent loss</td><td>Fall back to in-app or email</td></tr>
<tr><td>User is in the app</td><td>Banner repeats the screen</td><td>Social items go in-app only</td></tr>
<tr class="grp"><td colspan="3">User rules and time</td></tr>
<tr><td>★ Opt-out between enqueue and send</td><td>Sent after opt-out</td><td>Workers re-check prefs for P2 and old jobs</td></tr>
<tr><td>Quiet hours across DST</td><td>An hour off, or a time that doesn’t exist</td><td>IANA zone + <code>java.time</code></td></tr>
<tr><td>Zone changes after a “9 AM” schedule</td><td>Fires at the old 9 AM</td><td>Store local time + zone; re-file on change</td></tr>
<tr><td>Schedule time in the past</td><td>Surprise or lost send</td><td>≤ 5 min late → send now; older → 400</td></tr>
<tr><td>Clock skew</td><td>Early or double sends</td><td>Only the Scheduler’s clock decides</td></tr>
<tr class="grp"><td colspan="3">Message content</td></tr>
<tr><td>Long or Unicode SMS</td><td>More segments, more cost</td><td>Count at approval: 160 GSM-7 / 70 Unicode chars; OTP = 1 segment</td></tr>
<tr><td>Missing language or variable</td><td>Wrong text, “Hi {{name}}”</td><td>Fallback hi-IN → hi → en; missing variable → DLQ</td></tr>
<tr><td>Push payload &gt; 4 KB</td><td>Fails on every retry</td><td>Trim the body, keep the link; else DLQ</td></tr>
<tr><td>Fake email “opens”</td><td>Apple Mail pre-loads images</td><td>Judge campaigns by clicks and unsubscribes</td></tr>
<tr class="grp"><td colspan="3">Abuse, cost and reputation</td></tr>
<tr><td>★ SMS pumping bots</td><td>We pay for fake OTPs</td><td>Limits per phone, prefix and IP; country allow-list; alert on a low verify rate</td></tr>
<tr><td>Celebrity post to 10M</td><td>Spam, hot key</td><td>Digests, caps, the campaign path</td></tr>
<tr><td>Recycled phone number</td><td>Texts a stranger</td><td>Consent per (number, user, date); re-verify idle numbers</td></tr>
<tr><td>Bounce or complaint</td><td>Mail goes to spam</td><td>Suppress; a complaint turns all marketing off</td></tr>
<tr class="grp"><td colspan="3">Stopping and deleting</td></tr>
<tr><td>Campaign cancelled mid-send</td><td>Millions already queued</td><td>The publisher stops; workers drop cancelled jobs</td></tr>
<tr><td>User deleted (GDPR)</td><td>Data kept</td><td>Delete devices, prefs, schedules, inbox; keep a hash in suppression</td></tr>
</table>

## 1.10 Scaling and bottlenecks

> **Remember:** **provider quotas** break first, not our servers. Each of our tiers scales by adding partitions, workers or shards.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>Providers</b></td><td><b>Quotas</b></td><td>Bigger quotas, more IPs and senders</td><td>Contracts, dedicated capacity</td></tr>
<tr><td>Router</td><td>Lookups</td><td>Batch reads, local cache</td><td>A pre-built send profile per user</td></tr>
<tr><td>Kafka</td><td>Partitions</td><td>More partitions</td><td>A cluster per priority and region</td></tr>
<tr><td>Workers</td><td>Calls in flight</td><td>More HTTP/2 connections</td><td>Fleets per region</td></tr>
<tr><td>Cassandra / Redis</td><td>Disk / memory</td><td>More nodes / shards</td><td>Keep old status as aggregates only</td></tr>
</table>

- **Hot spots:** topics keyed by user; 1,024 schedule shards so “everyone at 9:00” spreads out; inbox capped at 200 rows.
- **Multi-region:** each user has a home region (EU data stays in the EU); each region runs its own Kafka, workers, Redis and Cassandra.
- **Cost:** SMS dominates. Prefer push and in-app, never duplicate an SMS, drop expired messages.

## 1.11 Failures and recovery

> **Remember:** nothing accepted is lost (it is saved before the 202), a failing provider slows only its own lane, and a breaker moves traffic to the backup. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Outside providers</td></tr>
<tr><td>★ SMS provider down</td><td>OTP fails</td><td>Synthetic OTP every minute</td><td>Breaker → backup provider</td></tr>
<tr><td>APNs/FCM slow</td><td>Late pushes</td><td>Errors, breaker</td><td>Retry topics; P0/P1 switch channel</td></tr>
<tr><td>Email throttled</td><td>Late mail</td><td>429 rate</td><td>Transactional → warm backup</td></tr>
<tr><td>Receipts down</td><td>Status gaps</td><td>Callback 5xx</td><td>Providers retry; reconcile from exports</td></tr>
<tr class="grp"><td colspan="4">Our infrastructure</td></tr>
<tr><td>★ Kafka down</td><td>Slower, nothing lost</td><td>Produce errors</td><td>Still 202; the sweeper publishes later</td></tr>
<tr><td>Region outage</td><td>No sends for its users</td><td>Health checks</td><td>GeoDNS failover; keys dedupe the retries</td></tr>
<tr><td>Redis shard lost</td><td>Possible duplicates</td><td>Cluster alert</td><td>Replica promoted; P2 caps fail closed</td></tr>
<tr><td>Cache stampede</td><td>Slow routing</td><td>DB throttling</td><td>Pre-warm prefs; one loader per key</td></tr>
<tr><td>Poison message</td><td>Stuck partition</td><td>Same offset repeats</td><td>DLQ after one try; replay skips sent ids</td></tr>
<tr><td>P2 backlog grows</td><td>Slower campaign</td><td>Lag in seconds</td><td>Autoscale; P0/P1 untouched</td></tr>
<tr><td>Two schedule pollers</td><td>Double publish</td><td>Fencing rejects</td><td>Fenced lease + downstream dedupe</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>★ Bad campaign</td><td>Millions of wrong messages</td><td>Canary guardrails</td><td>Auto-pause, kill switch, 2-person approval</td></tr>
<tr><td>Bad deploy</td><td>Sends stop or flood</td><td>SLO burn alert</td><td>Staged rollout, rollback</td></tr>
<tr><td>Bug kills good tokens</td><td>Pushes silently stop</td><td>Invalidation spike</td><td>Point-in-time restore; replay feedback</td></tr>
</table>

## 1.12 Security, privacy and observability

> **Remember:** only security can send OTPs, marketing mail can never hurt password-reset mail, and one trace id answers “why didn’t Priya get it?”.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Who can send</td><td>mTLS for services, JWT for users, SSO for the console. Only security may send P0; a campaign’s approver ≠ its creator.</td></tr>
<tr><td>Sender reputation</td><td>Separate email subdomains and IP pools with SPF/DKIM/DMARC, so marketing can’t hurt password resets.</td></tr>
<tr><td>Abuse</td><td>OTP rate limits; mail and SMS only to verified contacts; webhook URLs must be public IPs (no SSRF).</td></tr>
<tr><td>Secrets and personal data</td><td>Provider keys in a secrets manager, rotated; signed callbacks and links; logs hash addresses; OTP codes are never stored.</td></tr>
<tr><td>Retention</td><td>Status 30 days, inbox 60, analytics 13 months (hashed), consent ≥ 4 years; an audit log for approvals and admin actions.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>OTP accepted → provider accepted</td><td>p99 &lt; 2 s</td></tr>
<tr><td>Intake availability</td><td>99.99%</td></tr>
<tr><td>Requests reaching a final state in 24 h</td><td>100% (reconciler alerts)</td></tr>
<tr><td>Duplicates</td><td>&lt; 0.01%</td></tr>
</table>

Watch: lag per topic, provider errors and breakers, bounces and complaints, DLQ size, spend per channel. A trace id with the notification id answers “why didn’t user X get it?” in one query.

## 1.13 Trade-offs and alternatives

> **Remember:** we accept a rare duplicate (which collapses on the phone) so that a message is never lost.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Guarantee</td><td>At-least-once + dedupe</td><td>At-most-once</td><td>A lost OTP is worse than a duplicate that collapses</td></tr>
<tr><td>Queue</td><td>Kafka</td><td>SQS</td><td>Replay and per-user order (SQS is also fine)</td></tr>
<tr><td>Decision point</td><td>Router, once</td><td>Each worker</td><td>One place for policy</td></tr>
<tr><td>Pref check</td><td>Routing + re-check</td><td>Intake only</td><td>Honours a minute-old opt-out</td></tr>
<tr><td>Broadcast</td><td>Paced per-user sends</td><td>FCM topics</td><td>Prefs, language, caps, status</td></tr>
<tr><td>Retries</td><td>Retry topics</td><td>Sleep in consumer</td><td>Sleeping blocks the partition</td></tr>
<tr><td>Build vs buy</td><td>Build</td><td>Braze, OneSignal</td><td>At 1B/day, cost and control win</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One Postgres + Redis + Kafka (3 priority topics) + one provider per channel</td><td>DynamoDB, Cassandra, quota slices, backup providers, campaign waves, digests, ClickHouse, multi-region</td></tr>
</table>

## 1.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Was the push shown?”</td><td>Providers only confirm acceptance; the SDK acks on arrival (iOS Notification Service Extension); taps give opens.</td></tr>
<tr><td>“50 likes = 50 pushes?”</td><td>No: a 10-minute digest window sends one summary.</td></tr>
<tr><td>“Is order guaranteed?”</td><td>Per user in our pipeline, not by the providers. Messages stand alone; collapse ids let the newest win.</td></tr>
<tr><td>“Kafka down: lost requests?”</td><td>No: the request is PENDING in DynamoDB; the sweeper publishes it later.</td></tr>
<tr><td>“Thousands of sends in flight, but ordered offsets?”</td><td>Send a batch concurrently; commit the highest offset below which all are done (Confluent Parallel Consumer).</td></tr>
<tr><td>“10 AM local for everyone?”</td><td>~40 time-zone waves with jitter.</td></tr>
<tr><td>“Add WhatsApp?”</td><td>A new adapter, topics, worker pool and templates. The Router doesn’t change.</td></tr>
<tr><td>“How do you test safely?”</td><td>APNs sandbox, allow-lists, seed lists, campaign dry-runs.</td></tr>
<tr><td>“Best send time?”</td><td>A model picks each user’s hour; the Scheduler holds the message; quotas still pace the total.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: notification](diagrams/case35_source_1_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the OTP flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Apple: Sending requests to APNs](https://developer.apple.com/documentation/usernotifications/sending-notification-requests-to-apns) · [FCM throttling and quotas](https://firebase.google.com/docs/cloud-messaging/throttling-and-quotas) · [FCM: manage registrations](https://firebase.google.com/docs/cloud-messaging/manage-tokens) · [Twilio: SMS segments](https://www.twilio.com/docs/glossary/what-sms-character-limit) · [Gmail sender guidelines](https://support.google.com/a/answer/81126) · [Redis SET (NX, IFEQ)](https://redis.io/docs/latest/commands/set/) · [Uber: Kafka retry topics and DLQs](https://www.uber.com/blog/reliable-reprocessing/) · [Netflix RENO](https://netflixtechblog.com/rapid-event-notification-system-at-netflix-6deb1d2b57d1)

<!-- source-case-end:d-notification -->

## 1.15 Additional practice checkpoints

### Whiteboard Rehearsal

Use the [shared rehearsal method](#diagram-reading-and-rehearsal). Draw the durable acceptance
transaction before the queue, then narrate the provider boundary separately.

![Notification System — whiteboard rehearsal sketch](diagrams/notification_whiteboard.svg)

**Legacy-image review:** the sketch's Redis claim is not durable acceptance. Add the request
and outbox transaction from the editable diagram when rehearsing; the original asset is
retained for manual review.

### Try It — predict, calculate, adapt

Before opening the answer: N17 commits but its API response is lost. The relay also loses
its Kafka acknowledgement. How many logical notifications should a retry create? At 1,750
SMS attempts/s with 100 ms average provider-call time, how many concurrent calls are needed
before headroom? What if the provider has no idempotency support?

<details>
<summary>Show worked answer</summary>

The replay returns **N17**, not a new request. Kafka can contain duplicate events; a unique
channel-job identity suppresses duplicate durable job creation. Little's Law gives
`1,750/s × 0.1 s = 175` concurrent provider calls at steady state; tail latency, retry traffic,
quota limits, and headroom change the provisioning target. If a provider accepts a call
but its reply is lost, neither our outbox nor Redis proves that a resend is safe. Keep
UNKNOWN, query/reconcile if supported, and state the duplicate-versus-loss policy.

**Changed requirement:** security alerts must arrive before marketing. Reserve urgent
worker and downstream quota capacity, not just a differently named Kafka topic.

</details>

---

<a id="cs2"></a>
<a id="d-chat"></a>
<a id="case-study-2"></a>

# Case 2 — Chat / Messaging (WhatsApp / Slack)

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~45 min

> **Study focus:** Ch 35 · Real-time

> **In short:** People expect messages instantly, in order, once, on every device, even after hours offline. Hard parts: a **gap-free order per chat** with no global bottleneck; **never losing an acked message**, even if a server or region dies; and reaching **30M sockets**, small groups and 100k-member channels without one path hurting another.

> **In plain words:** Like a hotel with one ledger per conversation. Doormen (**WS gateways**) only keep doors open. Each conversation has one clerk (**Message service**) who numbers every note 1, 2, 3… and writes it in the ledger (**Kafka**) before saying “got it”. Runners (**Fan-out**) carry copies to rooms; a guest who was out reads one “what changed” list (**Sync API**).

> **Say this first:** “Gateways just hold sockets. Each chat has one **owner** that dedupes, stamps a gap-free **seq** and commits to Kafka before acking; an old owner that wakes up can’t write. Everything reads that log: history, delivery or push, and a **per-user change feed**, so a returning device catches up in one read. Big channels fan out per gateway, not per member.”

### Words to know

| Term | Meaning |
|---|---|
| Owner | the one server allowed to write a chat’s messages; chats sit in 512 shards, one owner each |
| seq | a chat’s message number (1, 2, 3…) with no gaps, so a missing number means a missed message |
| Producer epoch | a number Kafka raises for each new shard owner; writes from an older epoch are rejected |
| Change feed · cursor | a per-user list of changed chats; a device’s cursor (7.8812) marks how far it read (Telegram: pts) |
| ScyllaDB · Vitess | ScyllaDB: a fast Cassandra-style database; Vitess: MySQL split across many servers |
| etcd | a small, strongly consistent store; here it leases each shard to one owner |
| clientMsgId | an id the app makes per message; a resend with the same id gets the same seq back |
| Watermark | the highest seq a device has received or read; everything up to it counts as done |

## 2.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Chats:</b> 1:1, groups ≤ 1,024 (WhatsApp’s limit); replies, edit, delete for everyone</td><td><b>Scale:</b> 100M daily users × 40 sends/day · 30M sockets at peak</td></tr>
<tr><td><b>Media:</b> photos, video, files ≤ 100 MB, never slowing text</td><td><b>Speed:</b> send ack p99 &lt; 200 ms · delivery to online users p99 &lt; 500 ms in-region, &lt; 1 s cross-region</td></tr>
<tr><td><b>Ticks:</b> sent / delivered / read; push when offline</td><td><b>Safety:</b> an acked message is <b>never lost</b> (RPO, the data-loss window: 0 in-region, seconds cross-region)</td></tr>
<tr><td><b>Multi-device:</b> phone + 4 in sync; send while offline</td><td><b>Order:</b> strict within a conversation only</td></tr>
<tr><td><b>Presence:</b> online / last seen, typing</td><td><b>Availability:</b> 99.99% send/receive; presence degrades first</td></tr>
<tr><td><i>Nice:</i> 100k-member channels, search, retention, compliance export</td><td><b>Regions:</b> multi-region; EU workspaces stay in the EU; history kept for years</td></tr>
<tr><td><i>Nice:</i> end-to-end encryption (E2E) per conversation</td><td><b>E2E:</b> ciphertext for offline devices kept ≤ 30 days (WhatsApp)</td></tr>
</table>

Out of scope: calls ([#3](#d-video_conferencing)), stories, payments, bots; push reuses [#1](#d-notification). **Ask:** consumer or workplace (sets E2E, search, retention)? · server history, or store-and-forward (WhatsApp deletes on delivery)? · largest group? · devices per user; old history on a new device? · big-group receipts, edit limits, residency, legal hold?

## 2.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sends</b></td><td>100M users × 40 = 4B/day ≈ <b>46k/s</b>; peak 140k/s, plan 200k/s</td><td>shard writes by chat</td></tr>
<tr><td><b>Fan-out</b></td><td>~6.4 recipients a message × 1.3 devices → <b>~1.2M socket writes/s</b> at peak</td><td>own fleet, one batch per gateway</td></tr>
<tr><td><b>Sockets</b></td><td>30M ÷ 200k per box, + 50% headroom → <b>~225 gateways</b></td><td>cap per box for blast radius</td></tr>
<tr><td><b>History</b></td><td>4B/day × ~150 B × 3 copies → <b>~660 TB/year</b></td><td>~150 ScyllaDB nodes; tier old years</td></tr>
<tr><td><b>Kafka</b></td><td>512 shards, one commit every ~10 ms each → <b>~51k commits/s</b></td><td>size Kafka by commits</td></tr>
<tr><td><b>Push</b></td><td>~half of recipients offline → <b>~450k/s</b> before collapsing</td><td>≤ 1 per (user, chat) every few seconds</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: heartbeats, reconnects, user feed, receipts, media, search…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sends</b></td><td>100M × 40 = 4B/day ≈ <b>46k/s</b>; peak 3× ≈ 140k/s; plan 200k/s (New Year)</td><td>shard writes by chat</td></tr>
<tr><td><b>Fan-out</b></td><td>70% 1:1, 30% groups of ~20 → 6.4 recipients/msg → ~900k users/s × 1.3 devices ≈ <b>1.2M socket writes/s</b> max</td><td>own fleet, batched per gateway</td></tr>
<tr><td><b>Sockets</b></td><td>30M ÷ 200k = 150, + 50% headroom ≈ <b>225 gateways</b> × ~6 GB (30 KB/socket); WhatsApp did 2M+ per box (2012)</td><td>cap per box for blast radius, drain time</td></tr>
<tr><td><b>Heartbeats</b></td><td>1 ping/30 s = 1M/s; per-user Redis TTLs would add 1M writes/s</td><td>one liveness key per gateway</td></tr>
<tr><td><b>Reconnects</b></td><td>~30/user/day → 3B/day ≈ 35k syncs/s</td><td>catch-up = one indexed read</td></tr>
<tr><td><b>History</b></td><td>4B × ~150 B compressed × 3 = 1.8 TB/day ≈ <b>660 TB/year</b> ≈ 150 ScyllaDB nodes (9 TB disks, half full)</td><td>bounded partitions; tier old years</td></tr>
<tr><td><b>User feed</b></td><td>~7.4 rows/msg (recipients + sender’s devices) ≈ 340k/s × 60 B × 30 days ≈ 53 TB (×3 = 160 TB); merging bursts ≈ halves it</td><td>own cluster; TTL + TWCS (day files drop whole)</td></tr>
<tr><td><b>Kafka</b></td><td>~14 MB/s avg, ~60 MB/s at 200k/s; 7 days × 3 ≈ 25 TB</td><td>size by commits (~51k/s, 8A)</td></tr>
<tr><td><b>Receipts</b></td><td>≤ 1 watermark/chat/device/s → up to ~1M upserts/s</td><td>group tick kept in memory</td></tr>
<tr><td><b>Media</b></td><td>5% × 200 KB ≈ 40 TB/day stored, ~200 TB/day served (5 viewers)</td><td>off the message path; CDN</td></tr>
<tr><td><b>Push</b></td><td>~half of recipients offline → ~450k/s; ≤ 1 per (user, chat) per few seconds cuts it several-fold</td><td>own topic and fleet</td></tr>
<tr><td><b>Search</b></td><td>workplace ~10% → ~4.6k docs/s</td><td>modest OpenSearch</td></tr>
</table>

</details>

## 2.3 Approach — the key ideas

- **Sockets apart from logic:** gateways hold connections; Redis says where each device is.
- **One writer per chat:** 512 shards, each leased (etcd) to one owner that sets `seq = head + 1`. No gaps.
- **Log first:** commit to Kafka, then ack. History, fan-out and search all read that log (like Messenger’s Iris), so there is no “wrote the DB, failed to publish” gap.
- **Fencing, not clocks:** each new owner gets a higher producer epoch, so Kafka rejects writes from an old owner that wakes up.
- **Retries are harmless:** a resend reuses its `clientMsgId`; apps drop repeats by `(convId, seq)`; consumers upsert.
- **Two cursors:** per chat, `lastSeq` (“seen up to 1043”) exposes gaps; per user, one feed cursor (“changes since 7.8812”) tells a returning device which chats changed.
- **Fan-out by size:** per member up to 1,024; per gateway above (Slack).
- **Ephemeral stays ephemeral:** presence and typing go over Redis pub/sub, never stored.

## 2.4 High-level design

![High-level design: chat](diagrams/case35_source_2_01.svg)

*Read it left to right: send (①), the chat’s one owner checks and dedupes (②), stamps a seq and commits to Kafka before it acks (③), fan-out delivers (④), an offline device catches up (⑤), receipts come back (⑥). The red numbers match the walk-through below.*

**Example walk-through:** Alice sends “hi” to Bob in their DM, chat 9. Bob (user 42) has his phone online on gateway gw-17; his laptop is closed.

1. **Alice’s phone → WS gateway:** the app saves “hi” in its outbox with a new `clientMsgId` 5f1c…, shows a clock and sends it.
2. **Gateway → Message service:** routes to the owner of chat 9’s shard, which checks Alice is a member and not blocked, and dedupes by clientMsgId.
3. **Owner → Kafka:** stamps `seq = 1043` and commits. Only then does it reply “sent”: one tick. If that fails, the app resends with the same id.
4. **Fan-out:** finds Bob’s phone on gw-17 in the registry and sends it there, and adds a row to Bob’s feed. No live device → a push instead.
5. **Bob’s laptop → Sync API:** asks “what changed since my feed position 7.8812?” Answer: chat 9, now at 1043. It last saw 1030, so it fetches 1031–1043.
6. **Receipts:** the phone acks delivered 1043; the laptop sends read 1043 when Bob opens the chat. Receipts updates `read_state`: Alice sees ✓✓, then read.

<details>
<summary><strong>Every part in detail: the full diagram and a 26-part table</strong></summary>

![Chat: one owner per conversation, log first, then fan out](diagrams/case35_source_2_02.svg)

*Sends: gateway → the chat’s shard owner → Kafka. Async workers read the log. Reads go over HTTPS via the API gateway.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Client app + SDK</td><td>Keeps an outbox (clientMsgId + attempt), <code>lastSeq</code> per chat with a reorder buffer, and a feed cursor; holds E2E keys.</td><td>Makes offline sends, retries and catch-up safe.</td><td>Native core · SQLite; IndexedDB on web</td></tr>
<tr><td>GeoDNS + L4 LB</td><td>Picks the nearest healthy region and spreads TCP over gateways.</td><td>A WebSocket is one long TCP stream, so L4 is enough.</td><td>Per region</td></tr>
<tr><td>WebSocket gateways</td><td>End TLS, check the token at upgrade, answer heartbeats, rate-limit, relay frames, write the registry.</td><td>No chat logic inside, so restarts are safe.</td><td>Netty / Go / Erlang · 200k sockets each</td></tr>
<tr><td>API gateway</td><td>Takes HTTPS for sync, history, media, groups and search: checks the JWT, rate-limits, routes.</td><td>Bulk reads stay cacheable, off the sockets.</td><td>Envoy-style L7</td></tr>
<tr class="grp"><td colspan="4">Services: own, sequence, serve</td></tr>
<tr><td>Auth &amp; device service</td><td>Logs users in, issues 15-min JWTs and device-bound refresh tokens, revokes devices.</td><td>Gateways verify JWTs with cached keys (JWKS), off the hot path.</td><td>MySQL · low QPS</td></tr>
<tr><td>Shard manager</td><td>Maps chats to 512 shards (plus hot-channel overrides) and leases each shard to one owner with a fencing epoch.</td><td>Exactly one writer per chat.</td><td>etcd × 5, like Slack’s hash ring</td></tr>
<tr><td>Message service</td><td>For its chats: checks members and blocks, dedupes, stamps <code>seq</code> + server time, commits to Kafka, then acks.</td><td>Gap-free order with no shared counter.</td><td>512 shards · memory rebuilt from Kafka + ScyllaDB</td></tr>
<tr><td>Sync &amp; history</td><td>Returns changed chats from the feed plus channel heads; serves pages by seq, and unread counts.</td><td>Reads scale with app opens, not sends.</td><td>Stateless · hashed by convId to coalesce</td></tr>
<tr><td>Conversation service</td><td>Creates DMs, groups and channels; manages members and roles. Member changes are sequenced via the owner.</td><td>Constraints stop DM-creation races.</td><td>MySQL/Vitess · outbox → <code>conv-events</code></td></tr>
<tr><td>User &amp; contacts <i>(not drawn)</i></td><td>Holds profiles, contacts, blocks and privacy settings.</td><td>Owners check blocks on every send.</td><td>MySQL · blocks cached in Redis</td></tr>
<tr><td>Receipts service</td><td>Takes delivered/read acks, keeps per-device watermarks, moves group ticks.</td><td>One owner per chat makes the group tick an O(1) min update, not a 1,024-row read.</td><td>By convId · <code>read_state</code> + memory</td></tr>
<tr><td>Presence &amp; typing</td><td>Sends online / last seen and typing to watchers only; stores only last seen.</td><td>Expiring signals can be at-most-once.</td><td>Redis + sharded pub/sub</td></tr>
<tr><td>Media service</td><td>Gives out media ids and pre-signed upload URLs; signs CDN URLs.</td><td>Bytes skip the chat servers.</td><td>Stateless</td></tr>
<tr><td>E2E key service <i>(not drawn)</i></td><td>Stores public identity, signed and one-time prekeys and device lists; never private keys.</td><td>Lets senders start sessions with offline users; each one-time key is claimed once.</td><td>DynamoDB</td></tr>
<tr class="grp"><td colspan="4">Data and log</td></tr>
<tr><td>Connection registry</td><td>Maps user → device → (gateway, epoch), plus a liveness key per gateway.</td><td>Fan-out finds devices at ~1M lookups/s; rebuildable.</td><td>Redis cluster</td></tr>
<tr><td>Kafka</td><td>Carries <code>msg-log</code>, <code>user-updates</code>, <code>push-requests</code>, <code>conv-events</code>, retry and DLQ topics.</td><td>Ordered, durable in ms, fences stale owners.</td><td>Transactional · 7 days</td></tr>
<tr class="grp"><td colspan="4">Async workers (all read the log)</td></tr>
<tr><td>Persister</td><td>Writes committed messages to history and the dedupe table.</td><td>Upserts by (conv, bucket, seq) are replay-safe.</td><td>ScyllaDB</td></tr>
<tr><td>Fan-out workers</td><td>Expand members, look up the registry, send one batch per gateway, update the tail cache, emit feed and push events.</td><td>The biggest load (1.2M writes/s), off the send path.</td><td>Own fleet · member cache</td></tr>
<tr><td>Inbox writer</td><td>The only writer of each user’s change feed; merges bursts.</td><td>Ordered without locks.</td><td>By userId · <code>user_feed</code></td></tr>
<tr><td>Push service (#1)</td><td>Sends via APNs/FCM, collapses per chat, sets badges, cleans tokens.</td><td>Reuse, don’t rebuild.</td><td>Own consumers</td></tr>
<tr><td>Media workers</td><td>Scan for malware, strip EXIF, make thumbnails, transcode (non-E2E).</td><td>Media never delays a send.</td><td>S3 events → SQS</td></tr>
<tr><td>Search (indexer + API)</td><td>Indexes non-E2E messages; filters queries by membership.</td><td>Workplace search; E2E search runs on device.</td><td>OpenSearch by tenant_id; big tenants get their own index (one per small tenant explodes shards)</td></tr>
<tr><td>Trust &amp; safety <i>(not drawn)</i></td><td>Scores spam from metadata, classifies non-E2E content, handles reports and bans.</td><td>Abuse control, via Auth and the owner.</td><td>Async</td></tr>
<tr class="grp"><td colspan="4">Operations (not drawn)</td></tr>
<tr><td>Admin &amp; compliance console</td><td>Lets staff moderate, set legal holds and retention, and export for eDiscovery.</td><td>Legal tools outside the user app.</td><td>SSO + MFA · audit log</td></tr>
<tr><td>Background jobs</td><td>Run retention, GDPR erasure, orphan-media cleanup, the gap auditor, tiering and re-index.</td><td>Repair off the send path.</td><td>Scheduled, idempotent</td></tr>
<tr><td>Observability &amp; analytics</td><td>Collects metrics, content-free logs and traces; analyses metadata.</td><td>Finds loss and lag without content.</td><td>Prometheus · ClickHouse</td></tr>
</table>

</details>

## 2.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Message history</td><td>ScyllaDB</td><td>Append-heavy range reads per chat; multi-DC; Discord: trillions of messages on 72 nodes. <i>Not MySQL/Vitess</i> (Slack): far costlier at 660 TB/year.</td></tr>
<tr><td>Write-ahead log</td><td>Kafka</td><td>Durable in ms, ordered, rejects an old owner’s writes. <i>Not DB first:</i> needs an outbox or CDC (change data capture); Cassandra’s compare-and-set (LWT, via Paxos) costs 4 round trips.</td></tr>
<tr><td>User feed, read state</td><td>ScyllaDB (own cluster)</td><td>Appends + TTL; small keyed upserts. <i>Not Redis Streams:</i> 160 TB of RAM.</td></tr>
<tr><td>Chats, members, DM pairs, users, blocks</td><td>MySQL on Vitess</td><td>Unique keys, transactions, ~1k writes/s. <i>Not Cassandra:</i> no constraints.</td></tr>
<tr><td>Registry, presence, caches</td><td>Redis (separate clusters)</td><td>Sub-ms, TTL, sorted sets, sharded pub/sub. <i>Not Memcached:</i> none of those.</td></tr>
<tr><td>E2E prekeys</td><td>DynamoDB / Cosmos DB</td><td>Conditional delete claims a key once; multi-region. <i>Not ScyllaDB:</i> needs compare-and-set (LWT).</td></tr>
<tr><td>Media · search · analytics</td><td>S3 + CDN · OpenSearch · ClickHouse</td><td>Cheap blobs · full text per tenant · columnar scans. <i>Not</i> DB blobs · Postgres FTS · ScyllaDB scans.</td></tr>
</table>

**messages** · ScyllaDB

Partition `(conv_id, bucket)`, bucket = seq / 10,000 (≤ ~3 MB) · sort `seq DESC`

<table>
<tr><td>seq, msg_id</td><td>gap-free per chat · time-ordered unique id (Snowflake) for links</td></tr>
<tr><td>client_msg_id</td><td>idempotency key</td></tr>
<tr><td>kind, target_seq</td><td>text, media, system, deleted, edit · edit target</td></tr>
<tr><td>visible_to</td><td>sender only (DM to a blocker)</td></tr>
<tr><td>body, device_payloads</td><td>text or ciphertext (group / per device)</td></tr>
</table>

Plus **msg\_dedupe** (TTL 7 d). E2E: **e2e\_messages**, same key, TTL 30 d.

**user\_feed** · ScyllaDB

Partition `user_id`, sort `(epoch, n)` · TTL 30 d · stored in 1-day files (TWCS), each dropped whole

<table>
<tr><td>epoch, n</td><td>position; a stale writer’s rows sort first</td></tr>
<tr><td>conv_id, seq</td><td>which chat changed, up to where</td></tr>
<tr><td>kind</td><td>NEW_MSG, MEMBER, EDIT, READ_SYNC, RECEIPT</td></tr>
</table>

**read\_state** · ScyllaDB

Partition `conv_id`, sort `user_id, device_id` · ~20 MB per 100k channel

<table>
<tr><td>delivered_seq</td><td>device’s delivered watermark</td></tr>
<tr><td>read_seq</td><td>device’s read watermark</td></tr>
</table>

User = max over devices: no read-modify-write race.

**conversations · members** · MySQL · Vitess

Sharded by `conv_id` · members PK `(conv_id, user_id)`

<table>
<tr><td>kind, e2e, tenant_id</td><td>dm / group / channel; encrypted?; workspace</td></tr>
<tr><td>home_region</td><td>where its shard runs (residency)</td></tr>
<tr><td>joined_seq, left_seq</td><td>first / last readable seq; kept 30 d</td></tr>
</table>

**user\_conversations · dm\_pairs** · MySQL · Vitess

Sharded by `user_id` / `user_lo`

<table>
<tr><td>user_conversations</td><td>user → chats, for a full resync</td></tr>
<tr><td>dm_pairs</td><td>PK (user_lo, user_hi): one DM per pair, even if both create at once</td></tr>
</table>

**Redis · DynamoDB** · mixed

<table>
<tr><td>conn:{u}</td><td>device → <code>gateway|epoch</code></td></tr>
<tr><td>gw:alive:{gw}</td><td>TTL 15 s, refreshed every 5 s</td></tr>
<tr><td>head:{c} · tail:{c}</td><td>head seq · last 200 messages</td></tr>
<tr><td>unread:{u}</td><td>set of chats; badge = its size</td></tr>
<tr><td>e2e_keys</td><td>prekeys, claimed by conditional delete</td></tr>
</table>

<details>
<summary><strong>Show full schemas (sharding, sizes, retention; ScyllaDB CQL, MySQL DDL, Redis keys, DynamoDB)</strong></summary>

**Sharding:** hashed (conv\_id, bucket) has no monotonic hot spot; a chat’s newest bucket → tail cache. **Sizes:** message ~300 B, feed row ~60 B, read\_state ~50 B. **Retention:** history per policy, &gt; 2 years → Parquet on S3 (~1 s reads); feed 30 d, dedupe 7 d, Kafka 7 d. E2E: once all devices acked N, a range delete (`seq ≤ N`) hides rows; TTL frees space; devices keep history.

```
-- ScyllaDB. bucket = seq / 10000 → ≤ ~3 MB per partition (Discord saw trouble past ~100 MB).
CREATE TABLE messages (
  conv_id bigint, bucket int, seq bigint,     -- seq: gap-free per chat, stamped by the owner
  msg_id bigint,                              -- Snowflake: stable id for links and search
  sender_id bigint, sender_device int,
  client_msg_id uuid,                         -- idempotency key
  kind tinyint,                               -- text, media, system, deleted, edit
  visible_to bigint,                          -- sender only (DM to a blocker); unset = all, never bind null
  body blob,                                  -- UTF-8, or sender-key ciphertext (E2E group)
  device_payloads map<int, blob>,             -- E2E 1:1: one ciphertext per device
  media_id bigint, reply_to_seq bigint, target_seq bigint,
  sent_at timestamp,                          -- server time; clients display this
  PRIMARY KEY ((conv_id, bucket), seq)
) WITH CLUSTERING ORDER BY (seq DESC);
-- catch up: SELECT * FROM messages WHERE conv_id=? AND bucket=? AND seq > ? ORDER BY seq ASC LIMIT 200;

CREATE TABLE msg_dedupe (conv_id bigint, client_msg_id uuid, seq bigint,
  PRIMARY KEY ((conv_id, client_msg_id))) WITH default_time_to_live = 604800;   -- 7 days

-- Feed position (epoch, n): a stale writer's rows always sort before the new writer's.
CREATE TABLE user_feed (
  user_id bigint, epoch bigint, n bigint,
  conv_id bigint, seq bigint, kind tinyint,   -- NEW_MSG, MEMBER, EDIT, READ_SYNC, RECEIPT
  PRIMARY KEY ((user_id), epoch, n)
) WITH default_time_to_live = 2592000         -- 30 days → 30 one-day TWCS windows
  AND compaction = {'class': 'TimeWindowCompactionStrategy',
                    'compaction_window_unit': 'DAYS', 'compaction_window_size': 1};
-- sync: SELECT * FROM user_feed WHERE user_id=? AND (epoch, n) > (?, ?) LIMIT 500;

-- One row per device; the user's position = max over devices → no read-modify-write race.
CREATE TABLE read_state (conv_id bigint, user_id bigint, device_id int,
  delivered_seq bigint, read_seq bigint, PRIMARY KEY ((conv_id), user_id, device_id));

-- MySQL on Vitess · keyspace convs, sharded by conv_id
CREATE TABLE conversations (
  conv_id BIGINT PRIMARY KEY, kind ENUM('dm','group','channel') NOT NULL,
  tenant_id BIGINT NULL, e2e BOOLEAN NOT NULL,
  home_region VARCHAR(16) NOT NULL,          -- where its shard runs (residency)
  member_count INT NOT NULL, title VARCHAR(200));
CREATE TABLE members (
  conv_id BIGINT, user_id BIGINT, role ENUM('owner','admin','member') NOT NULL,
  joined_seq BIGINT NULL,                    -- first readable seq, set when the join is sequenced
  left_seq BIGINT NULL,                      -- last readable seq; row kept 30 days
  PRIMARY KEY (conv_id, user_id));
-- keyspace users, sharded by user_id / user_lo
CREATE TABLE user_conversations (user_id BIGINT, conv_id BIGINT, PRIMARY KEY (user_id, conv_id));
CREATE TABLE dm_pairs (user_lo BIGINT, user_hi BIGINT, conv_id BIGINT NOT NULL,
  PRIMARY KEY (user_lo, user_hi));           -- one DM per pair even if both create at once
```

```
HSET conn:{u42} phone "gw-17|e93" laptop "gw-03|e12"   # device → gateway|epoch, no TTL
SET  gw:alive:gw-17 1 EX 15                            # each gateway refreshes every 5 s
SET  head:{c9} 1043                                    # written by the owner after commit
# many heads at once: pipelined GETs (MGET across hash tags fails with CROSSSLOT)
ZADD tail:{c9} 1043 "<msg>"  +  ZREMRANGEBYRANK tail:{c9} 0 -201   # last 200, by fan-out
SADD unread:{u7} c9                                    # push badge = SCARD
SPUBLISH typing:{c9} u42                               # signals: at-most-once
# DynamoDB e2e_keys: pk "user#42"; sk "dev#3#bundle" (ik, spk, spkSig, pqspk) or "dev#3#otpk#000917"
# claim: Query begins_with(sk,"dev#3#otpk#") Limit 1 → DeleteItem attribute_exists(sk), ALL_OLD
```

</details>

## 2.6 API

One WebSocket per device; token in the upgrade header (first frame for browsers), never the URL. HTTPS: bearer JWT; `Idempotency-Key` or clientMsgId on unsafe calls (409 if reused with a new body); `RateLimit-*` headers; 429/503 + `Retry-After`; opaque cursors.

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">WebSocket: device → server</td></tr>
<tr><td><span class="m ws">WS</span><code>send</code></td><td>{convId, clientMsgId, attempt, kind, body | devicePayloads, mediaId?, replyToSeq?}</td><td><code>sent</code> {seq, sentAt} · <code>error</code> {code, retryAfterMs?}</td></tr>
<tr><td><span class="m ws">WS</span><code>edit</code> · <code>delete</code></td><td>{convId, clientMsgId, targetSeq, body?}, sequenced like a send</td><td><code>sent</code></td></tr>
<tr><td><span class="m ws">WS</span><code>ack</code> · <code>read</code></td><td>{convId, deliveredSeq | readSeq}, ≤ 1/s per chat</td><td>sender gets <code>receipt</code></td></tr>
<tr><td><span class="m ws">WS</span><code>typing</code> · <code>watch</code> · <code>ping</code></td><td>≤ 1 per 3 s · ≤ 100 userIds · after 30 s idle</td><td><code>presence</code>, <code>typing</code></td></tr>
<tr class="grp"><td colspan="3">WebSocket: server → device</td></tr>
<tr><td><span class="m ws">WS</span><code>msg</code></td><td>{convId, seq, msgId, senderId, kind, body…, sentAt, clientMsgId}</td><td>device acks</td></tr>
<tr><td><span class="m ws">WS</span><code>event</code> · <code>receipt</code></td><td>MEMBER_ADDED / REMOVED, EDIT, DELETE (with seq) · {userId, deliveredSeq, readSeq}</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>hello</code> · <code>nudge</code> · close</td><td>{serverTime} · “call /v1/sync” · 1001 going away, 1008 revoked, 1012 restart, 1013 try later</td><td>—</td></tr>
<tr class="grp"><td colspan="3">HTTPS (JWT)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/conversations</code></td><td>{kind, memberIds[], e2e}</td><td>201 {convId} · 200 existing DM · 403 blocked · 422 too many</td></tr>
<tr><td><span class="m post">POST</span><span class="m del">DELETE</span><code>/v1/conversations/{id}/members</code></td><td>Add / remove, as a sequenced system message</td><td>202 {eventId}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/sync?cursor=7.8812</code></td><td>≤ 500 changes {convId, headSeq, kinds}, channelHeads, cursor, more</td><td>200 · 410 resync (&gt; 30 d)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/conversations/{id}/messages</code></td><td><code>?afterSeq=1030&amp;limit=100</code>: a page by seq</td><td>200 {messages[], headSeq} · 403</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/conversations/{id}/messages</code></td><td>HTTP fallback send {clientMsgId, kind, body}</td><td>200 {seq}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/media</code></td><td>{mime, bytes, sha256}; then <code>/v1/media/{id}/complete</code> {etags[]} → 200</td><td>201 {mediaId, partUrls[], expiresAt} · 413</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/media/{id}</code></td><td>Signed CDN link</td><td>302</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/keys/{userId}</code> · <code>/v1/search?q=</code></td><td>E2E prekey bundles · search (non-E2E)</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/reports</code></td><td>Report abuse</td><td>202</td></tr>
</table>

```
→ { "type": "send", "convId": 9, "clientMsgId": "5f1c…", "attempt": 1, "body": "hi" }
← { "type": "sent", "convId": 9, "clientMsgId": "5f1c…", "seq": 1043 }   // retry → same seq
```

<table>
<tr><th>Kafka topic</th><th>Key → partitions</th><th>From → to</th></tr>
<tr><td><code>msg-log</code></td><td>shard(convId) → 512, transactional</td><td>Message service → persister, fan-out, indexer, T&amp;S, analytics</td></tr>
<tr><td><code>user-updates</code></td><td>userId → 512</td><td>Fan-out, Receipts, Conversation → inbox writer</td></tr>
<tr><td><code>push-requests</code></td><td>userId → 128</td><td>Fan-out → Push (#1); preview null if E2E</td></tr>
<tr><td><code>conv-events</code></td><td>convId → 64</td><td>Conversation outbox → membership relay (calls the owner), user_conversations, search ACL</td></tr>
<tr><td><code>*.retry.1m/10m</code>, <code>*.dlq</code></td><td>source key</td><td>each consumer group’s retries (record + error + attempt)</td></tr>
</table>

## 2.7 Flows, step by step

**A. Send (write path)**

![Send: stamp seq, durable append, ack, then deliver or push](diagrams/case35_source_2_03.svg)

*The ack waits for the Kafka commit; delivery, push and storage come after.*

1. **Client** saves to the outbox (new `clientMsgId`), shows a clock, sends; offline → later, in order.
2. **Gateway** rate-limits, routes to the shard owner; “moved” → refresh routing, retry once.
3. **Owner** checks membership (at this log position) and blocks. If `attempt > 1`, a clientMsgId hit (memory, then `msg_dedupe`) returns the old seq.
4. Sets `seq = head + 1` and server `sent_at`; joins the shard’s Kafka transaction (commits every ~10 ms).
5. **Kafka** commits on ≥ 2 up-to-date copies (in-sync replicas) across zones. Failed or fenced → no ack, heads roll back, client retries.
6. Owner sets `head:{conv}`, replies `sent {seq}` → one tick.
7. **Consumers** (they see only committed messages): persister, fan-out (flow B), indexer (non-E2E).

<details>
<summary><strong>B. Deliver, push, receipts (async)</strong></summary>

1. **Fan-out** reads `msg-log` in order; MEMBER messages in the same log (idempotent by eventId) keep its join/leave seqs exact, even after a reload.
2. Pipelined registry lookups; gateways without `gw:alive` count as offline.
3. One batch per gateway writes `msg` frames; update `tail:{conv}`. Gateway gone → device catches up by feed.
4. `user-updates` (members + sender’s other devices) → inbox writer → `user_feed`.
5. No live foreground device → `push-requests` (collapse = convId) → #1; no plaintext for E2E.
6. **Recipient** dedupes, acks. The chat’s Receipts owner updates `read_state` and in-memory watermarks; when the group minimum moves, the sender gets a `receipt` (frame + feed row) → two ticks. `read`: same, plus READ\_SYNC.
7. **Channel &gt; 1,024:** one `SPUBLISH ch:{conv}` to subscribed gateways; feed rows and pushes only for @mentions.

</details>

<details>
<summary><strong>C. Reconnect and catch up (read path)</strong></summary>

![Reconnect: one feed read finds what changed, then fill gaps per conversation](diagrams/case35_source_2_04.svg)

*One indexed feed read finds every changed chat; seq ranges fill the gaps, mostly from the Redis tail.*

1. **Client** reconnects with full-jitter backoff (1 s → 60 s).
2. **Gateway** checks the JWT (expired → 1008, refresh over HTTPS), writes the registry with a new epoch, sends `hello`; Presence tells watchers.
3. **Sync** reads ≤ 500 feed rows after the cursor, collapses them per chat, adds channel heads, returns a new cursor. &gt; 30 days → 410 → resync.
4. **Client** fetches `afterSeq=lastSeq` per changed chat, newest first: Redis tail (covers persister lag), else ScyllaDB, filtered by join/leave seqs.
5. Live frames overlapping the pages are deduped by (convId, seq).

</details>

<details>
<summary><strong>D. Send a photo (async media)</strong></summary>

1. `POST /v1/media` → part URLs valid 15 min (S3 allows 7 days). E2E: the client first encrypts with a random AES-256 key (as WhatsApp).
2. **Client** uploads 8 MB parts straight to S3 (resumable), then `/complete`. Failure → “retry”; no message yet.
3. **S3 event → SQS → workers:** malware scan, strip EXIF GPS, thumbnails, transcode (E2E: sender makes thumbnails); 5 failures → DLQ.
4. The message carries `mediaId`; the owner checks ownership and quarantine; object tagged `state=attached`. Recipients get a 302 to a 5-min signed CDN URL. Lifecycle rules expire `pending` objects and incomplete uploads after 1 day.

</details>

<details>
<summary><strong>E. Recovery: owner failover and gateway drain</strong></summary>

![Owner failover: Kafka fencing, not timing, stops a paused old owner](diagrams/case35_source_2_05.svg)

*Leases decide who should serve; Kafka’s producer epoch makes sure two owners never both commit.*

1. Shard 17’s owner freezes; its 10 s etcd lease expires; the shard goes elsewhere (epoch 42).
2. The new owner’s `initTransactions()` (`transactional.id=msg-shard-17`) bumps the producer epoch, aborts the old transaction (or completes it, if committing), fencing the old owner.
3. It rebuilds heads and recent clientMsgIds from the log after the persister’s offset; other heads load lazily. Clients retry with the same id. Blip ≈ 10–15 s for 1/512 of chats.
4. Old owner wakes, commits → `ProducerFencedException` → drops the shard, never acks.
5. **Gateway drain:** 5% of gateways per wave send 1012 at random delays over ~2 min; clients run flow C elsewhere (Slack replaces a channel server in &lt; 20 s).

</details>

## 2.8 Deep dives

<details>
<summary><strong>A. Ordering: a gap-free seq per conversation</strong></summary>

> **Example** Bob’s phone has shown chat 9 up to seq 1041 when 1043 arrives live. The reorder buffer holds it; after ~2 s 1042 is still missing, so the client fetches `afterSeq=1041` and shows 1042, then 1043. With timestamps it could not tell “missing” from “never existed”.

“Missing” must differ from “doesn’t exist”. Timestamps skew and tie; parallel writers leave holes that look like loss.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Snowflake ids (Discord)</td><td>No coordination</td><td>No gap detection; a slow writer commits an older id after readers moved on</td></tr>
<tr><td>Counter, then insert (INCR / SQL sequence)</td><td>Simple</td><td>Crash between = permanent hole; N+1 can land before N</td></tr>
<tr><td>One SQL transaction (Slack-style): <code>UPDATE head; INSERT</code></td><td>Gap-free, no fencing</td><td>History in sharded SQL; row lock caps a chat at ~500–1,000 msg/s</td></tr>
<tr><td>Cassandra LWT (<code>IF NOT EXISTS</code>)</td><td>Safe with many writers</td><td>Paxos: 4 round trips per write</td></tr>
<tr><td><b>Shard owner + Kafka transaction ✓</b></td><td>Gap-free, ~15 ms ack, one write feeds all consumers</td><td>Kafka on the hot path; shard manager; batching</td></tr>
</table>

- **Settings:** `transactional.id=msg-shard-{p}` (512 partitions), idempotence, `acks=all`, `min.insync.replicas=2`, no unclean election, `read_committed`; `transaction.timeout.ms=10000` (default 60 s), as an open transaction stalls its partition’s readers.
- **Group commit** every ~10 ms: 140k/s ÷ 512 ≈ 270 msg/s per shard → ~51k commits/s. Cost is per transaction (Confluent: ~3% at 100 ms, more when shorter); if it bottlenecks, widen to 20 ms or use fewer shards. Abort → reset heads.
- **Hot channel move:** the old owner commits a MOVED marker with its last seq; the new shard continues at seq + 1; clients reorder the overlap.
- **Every seq resolves to a row** (message, event, tombstone or hidden stub), so gaps are fillable.

```
import java.util.*;

/** Client side, one per conversation: show messages in seq order, drop duplicates, report gaps. */
final class ConversationCursor {
    private long lastSeq;                                        // highest seq shown with no hole below it
    private final TreeMap<Long, String> early = new TreeMap<>(); // arrived ahead of a missing seq

    ConversationCursor(long lastSeq) { this.lastSeq = lastSeq; }

    /** Accept a message from a live frame or a history page; return what can be shown now, in order. */
    List<String> accept(long seq, String msg) {
        List<String> ready = new ArrayList<>();
        if (seq <= lastSeq || early.containsKey(seq)) return ready;  // duplicate: retry, or live + sync overlap
        early.put(seq, msg);
        while (!early.isEmpty() && early.firstKey() == lastSeq + 1) {
            ready.add(early.pollFirstEntry().getValue());
            lastSeq++;
        }
        return ready;
    }

    /** Seqs to fetch with GET .../messages?afterSeq=, or null when nothing is missing. */
    long[] gap() {
        return early.isEmpty() ? null : new long[] {lastSeq + 1, early.firstKey() - 1};
    }

    long lastSeq() { return lastSeq; }
}
```

The client waits ~2 s for a missing seq to arrive live before fetching `gap()`.

</details>

<details>
<summary><strong>B. Delivery guarantees and multi-device sync</strong></summary>

> **Example** Bob’s laptop was offline for days and he is in hundreds of chats. Sending every chat’s lastSeq would cost millions of reads/s across 35k reconnects/s; instead the laptop makes one feed read after its cursor, which lists only the chats that changed, then pages each one by seq.

Devices offline for days must catch up without scanning every chat. Acks are watermarks per (chat, user, device): **sent** = committed, **delivered** = device acked, **read** = opened.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Per-device queue (WhatsApp): a copy per device, deleted on ack</td><td>Little storage; fits E2E</td><td>N copies, tombstones, no server history</td></tr>
<tr><td>Client sends every chat’s lastSeq</td><td>Stateless</td><td>35k reconnects/s × hundreds of chats = millions of reads/s</td></tr>
<tr><td><b>Per-user feed + per-chat seq ✓</b> (Telegram pts, Messenger Iris)</td><td>One read per reconnect, any number of devices</td><td>~340k extra rows/s; one writer per user</td></tr>
</table>

- **Fenced single writer:** `user-updates` is keyed by user, so one inbox writer owns each user. A new owner takes a fresh epoch (Shard manager) and rewrites from the last committed offset at (epoch, n); stale rows sort first. A device may see a duplicate, never a skipped row.
- **Multi-device:** each device has its own socket, registry entry, cursor and lastSeq; the sender’s other devices get its messages; bursts within 200 ms merge into one feed row.

</details>

<details>
<summary><strong>C. Fan-out: small groups vs 100k-member channels</strong></summary>

> **Example** A post in a 100k-member channel with 40k members online would mean 100k lookups, feed rows and pushes if sent per member. Above 1,024 members it is published once to `ch:{conv}`; the 225 gateways that subscribe forward it, so it costs ≤ 225 sends, and only @mentions get a feed row and a push.

A DM reaches 1–2 users; a post in a 100k channel can reach 40k online devices.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Always per member</td><td>Exact unread, receipts</td><td>100k lookups, feed rows, pushes per channel message</td></tr>
<tr><td>Pull only (clients poll)</td><td>Cheap writes</td><td>Slow, drains batteries</td></tr>
<tr><td><b>Hybrid at 1,024 ✓</b>: per member below, per gateway above</td><td>Each path cheap where used</td><td>Two paths; no per-message push or receipts in channels</td></tr>
</table>

- **Gateway subscriptions:** gateways `SSUBSCRIBE` `ch:{conv}` for their users’ channels (ref-counted): 40k online members on 225 gateways → ≤ 225 sends. At-most-once is fine: log, tail and head seq are the truth.
- **Unread** ≈ head − read\_seq, no counters: an upper bound (edits and events use seqs too); the client shows the exact count. @mentions get a feed row and a push.
- **Herd:** 40k members opening at once hit the Redis tail, routed by convId with request coalescing (Discord): one miss, one DB read.

</details>

<details>
<summary><strong>D. 30M sockets: heartbeats, epochs, storms, presence</strong></summary>

> **Example** Bob’s phone drops and reconnects through another gateway while gw-17 still holds the old, dead socket. When gw-17 finally cleans up, the Lua script deletes the registry entry only if it still says `gw-17|e93`, so Bob’s new entry survives and he doesn’t look offline.

- **Heartbeat:** ping every 30 s idle (under mobile NAT timeouts); 2 misses → close. Entries on gateways without `gw:alive` are ignored, then swept.
- **Connection epoch** stops a stale gateway deleting a newer entry:

```
-- KEYS[1] = conn:{u42}  ARGV[1] = device  ARGV[2] = "gw-17|e93" (the value this gateway wrote)
if redis.call('HGET', KEYS[1], ARGV[1]) == ARGV[2] then
  return redis.call('HDEL', KEYS[1], ARGV[1])
end
return 0
```

- **Reconnect storm** (region loss, ~10M sockets): jittered backoff, a handshake token bucket per gateway, 1013 when full, TLS resumption, and “resync your top 50 chats” (Telegram’s *updatesTooLong*).
- **Presence:** online = a live foreground entry; changes go only to watchers (Slack’s rule); last seen is written on disconnect, debounced 30 s, privacy-filtered.

</details>

<details>
<summary><strong>E. Storage and partitioning</strong></summary>

> **Example** Chat 9 at seq 1043 sits in bucket 0 (bucket = seq / 10,000), so “after seq 1030” reads exactly one partition of ≤ ~3 MB. A busy chat simply moves to a new bucket every 10k messages, far below the ~100 MB where Discord saw trouble.

- **Buckets:** Discord found Cassandra partitions &gt; 100 MB hurt and bucketed by 10 days. We bucket by 10k seqs, so “after seq X” hits exact partitions and quiet chats skip empty buckets. Writes to a hot chat are one ordered stream (Discord: insert p99 5 ms).
- **Edits/deletes** are sequenced by the owner, so they can’t race (Discord hit this with concurrent upserts). Deletes write kind=deleted and an empty body; null would write a tombstone.
- **Consistency:** RF 3, LOCAL\_QUORUM (2 of 3 local replicas) in the home region, async elsewhere. Retention drops whole buckets.

</details>

<details>
<summary><strong>F. End-to-end encryption</strong></summary>

> **Example** In their E2E DM, Alice’s app encrypts “hi” once per device key (Bob’s phone, Bob’s laptop and any other device of hers) into `device_payloads`. In an E2E group it encrypts once with her sender key into `body`; if a member is removed, everyone rotates keys. The server can’t search or preview either.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Transport only (Slack): server reads content</td><td>Search, previews, moderation</td><td>A breach or insider exposes content</td></tr>
<tr><td><b>Signal protocol + Sender Keys ✓</b> (WhatsApp)</td><td>Proven; one ciphertext per group message</td><td>Removing a member → everyone rotates keys</td></tr>
<tr><td>MLS (RFC 9420): a tree of group keys</td><td>O(log n) per membership change</td><td>Newer, more state</td></tr>
</table>

- **Setup:** Signal’s PQXDH (post-quantum key agreement): devices publish identity, signed, one-time and post-quantum prekeys, so a sender can start while the recipient is offline. The Double Ratchet (a new key per message) gives forward secrecy.
- **Multi-device:** a key per device. 1:1 is encrypted per device (client-fanout) → `device_payloads`; groups share sender keys pairwise once, then encrypt once → `body`; media keys ride inside the message.
- **Costs:** no server search, previews, moderation or new-device history (WhatsApp copies it from the phone). Metadata stays visible; safety numbers expose a server-added device.

</details>

## 2.9 Edge cases

> **Remember:** three ideas handle most of these: **the chat’s one owner sequences everything** (messages, edits, joins and leaves get a seq), **retries reuse the clientMsgId**, and **join/leave seqs decide who sees what**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Duplicates and order</td></tr>
<tr><td>Send while offline</td><td>Lost or reordered</td><td>Outbox, flushed in order; clock until <code>sent</code></td></tr>
<tr><td>★ Duplicate send after timeout</td><td>Text twice</td><td>Same clientMsgId → original seq</td></tr>
<tr><td>★ Out-of-order arrival</td><td>Wrong order, skipped message</td><td>Reorder buffer; fetch the gap after ~2 s</td></tr>
<tr><td>Device clock skew</td><td>Wrong order or times</td><td>Order by seq; show server <code>sent_at</code>; offset from <code>hello</code></td></tr>
<tr><td>Two users create the same DM</td><td>Two threads</td><td><code>dm_pairs</code> key: one insert wins</td></tr>
<tr class="grp"><td colspan="3">Members, blocks and edits</td></tr>
<tr><td>★ Member removed mid-flight</td><td>Sees later or misses earlier messages</td><td>Sequenced removal; join/leave seqs gate delivery and reads; E2E keys rotate</td></tr>
<tr><td>Added to a group while offline</td><td>Unknown chat</td><td>MEMBER feed row first; messages from <code>joined_seq</code></td></tr>
<tr><td>Blocked user sends a DM</td><td>Blocker gets it, or sender learns of the block</td><td>Stored sender-only (one tick forever); blocker gets a hidden stub, no push</td></tr>
<tr><td>Edit vs delete race</td><td>Deleted message resurrected</td><td>Both sequenced; edits to deleted rejected; tail and search updated; 48 h delete limit</td></tr>
<tr class="grp"><td colspan="3">Devices and catch-up</td></tr>
<tr><td>User with 5 devices</td><td>Missed messages, stale badges</td><td>Per-device entry, cursor, lastSeq; READ_SYNC</td></tr>
<tr><td>★ Offline &gt; 30 days</td><td>Feed rows expired</td><td>410 → resync from <code>user_conversations</code> + heads</td></tr>
<tr><td>Persister lag</td><td>History-hole loops</td><td>Serve the tail, else headSeq; client retries in 1 s</td></tr>
<tr class="grp"><td colspan="3">Big groups and hot chats</td></tr>
<tr><td>Read receipts in a 1,024 group</td><td>Flood; ~2k-row read per tick</td><td>In-memory watermarks; sender told only when the minimum moves; “read by” on demand; none in channels</td></tr>
<tr><td>Hot seq in a huge channel</td><td>Shard saturates</td><td>Dedicated shard, slow mode, tail cache + coalescing</td></tr>
<tr class="grp"><td colspan="3">Regions and media</td></tr>
<tr><td>★ Region failover</td><td>Lost acked messages; a seq used twice</td><td>New home continues after the highest seq it sees (stubs fill holes). The dead region’s ScyllaDB is rebuilt from survivors, so clashing rows never merge; its unreplicated Kafka tail is re-sent as new seqs, deduped by clientMsgId</td></tr>
<tr><td>Media upload fails</td><td>Broken image</td><td>Message only after upload; pending objects expire in 1 day</td></tr>
<tr class="grp"><td colspan="3">Abuse and deletion</td></tr>
<tr><td>Huge or invalid frame</td><td>Memory pressure</td><td>Gateway rejects &gt; 64 KB (1009); owner enforces text limits; long text → file</td></tr>
<tr><td>Spam bot opening DMs</td><td>Abuse, push spam</td><td>New-chat limits (tighter for new accounts), T&amp;S scoring, 429, suspension</td></tr>
<tr><td>Deleted account (GDPR)</td><td>Data lingers</td><td>Erasure job: revoke tokens; delete keys, profile, search docs, media; leave chats via system messages; “Deleted account”; audit record</td></tr>
</table>

## 2.10 Scaling and bottlenecks

> **Remember:** **Kafka commits and socket writes** hit their limits first. At 10× add shards, boxes and Kafka clusters; at 100× split everything into independent regional **cells**.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Gateways</td><td>RAM per socket; TLS storms</td><td>~2,250 boxes; admission control</td><td>Cells: independent regional stacks</td></tr>
<tr><td>Message service + Kafka</td><td>Commits/s</td><td>2,048 shards on several Kafka clusters (move via MOVED); wider commit windows</td><td>Shards and Kafka per cell</td></tr>
<tr><td>Fan-out</td><td>Socket writes, cross-zone traffic</td><td>Zone-aware workers</td><td>Per cell; relay for cross-cell chats</td></tr>
<tr><td>ScyllaDB</td><td>Storage (660 TB/yr)</td><td>Tier after 6–12 months; zstd</td><td>Mostly cold storage</td></tr>
<tr><td>Registry / push</td><td>Lookups/s; provider limits</td><td>More shards; more collapsing</td><td>Per cell</td></tr>
</table>

- **Hot keys:** hot channel → dedicated shard + slow mode; a bot with millions of DMs → bot API with its own limits.
- **Caches:** client DB → Redis tail/heads → ScyllaDB → Parquet; member caches; JWKS and routing in gateways; CDN for media.
- **Multi-region:** active-active by chat home region; a send crosses regions once; fan-out sends one copy per remote region to a relay. ScyllaDB multi-DC; MirrorMaker 2 for Kafka DR; EU stays in the EU.
- **Cost:** storage, egress, push, gateway RAM, cross-region traffic → tiering, compression, infrequent-access media after 30 days, push collapsing.

## 2.11 Failures and recovery

> **Remember:** an acked message is already on ≥ 2 Kafka replicas, so most failures only **pause** some sends for seconds (a new owner fences the old one), and clients **catch up through the feed**. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Connections and owners</td></tr>
<tr><td>★ A WS gateway crashes</td><td>~200k users reconnect</td><td>LB checks; <code>gw:alive</code> expires ≤ 15 s</td><td>Jittered reconnect + sync; its entries count as offline</td></tr>
<tr><td>★ Message-service owner freezes</td><td>1/512 of chats can’t send ~10–15 s</td><td>Lease expiry; shard errors</td><td>New owner fences, rebuilds from the log</td></tr>
<tr><td>etcd down</td><td>No ownership changes</td><td>Lease renewal errors</td><td>Kafka fencing keeps owners safe; only failover pauses</td></tr>
<tr><td>Registry shard loses data</td><td>Users look offline; push instead</td><td>Failover event; hit-rate drop</td><td>Gateways re-write live entries after failover (and every few minutes)</td></tr>
<tr class="grp"><td colspan="4">Log and storage</td></tr>
<tr><td>★ Kafka broker loss</td><td>Sends pause seconds</td><td>Under-replicated partitions</td><td>RF 3, min in-sync 2: no acked loss; &lt; 2 → fail fast, outbox waits</td></tr>
<tr><td>Persister backlog</td><td>History lags; live fine</td><td>Lag &gt; 30 s</td><td>Tail cache; more consumers; 7-day log; throttle compaction</td></tr>
<tr><td>ScyllaDB node / hot partition</td><td>Slower history</td><td>Node p99, large-partition warnings</td><td>RF 3 LOCAL_QUORUM; coalescing; dedicated shard</td></tr>
<tr><td>Poison record</td><td>A partition stalls</td><td>Stuck offset</td><td>Retry topics → DLQ, skip, alert; clients get it via sync; replay after fix</td></tr>
<tr><td>Tail-cache stampede</td><td>DB spike on a hot chat</td><td>Miss rate per key</td><td>Write-through tail; single-flight per chat</td></tr>
<tr class="grp"><td colspan="4">Outside providers and regions</td></tr>
<tr><td>APNs/FCM outage</td><td>No notifications</td><td>Provider 5xx/429</td><td>#1’s breaker and backoff; messages show on next open</td></tr>
<tr><td>★ Region outage</td><td>Its chats pause minutes</td><td>Health checks; SLO burn</td><td>GeoDNS moves users; re-home shards; RPO = replication lag; then rebuild and reconcile (§9)</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad gateway deploy</td><td>Disconnect storm</td><td>Canary, reconnect rate</td><td>5% waves, 1012 drains, auto-rollback</td></tr>
<tr><td>Corrupt rows from a bug</td><td>Wrong history</td><td>Gap auditor, checksums, reports</td><td>Replay 7 days of log; older from snapshots via a side cluster</td></tr>
</table>

## 2.12 Security, privacy and observability

> **Remember:** short tokens checked at the socket, **the owner checks senders and Sync checks readers**, content is never logged, and canary bots prove **0 acked messages lost**.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Login (AuthN)</td><td>Phone OTP or SSO/OIDC → 15-min JWT (ES256, <code>kid</code> rotation) + device-bound refresh token; sockets <code>reauth</code> before expiry; revocation closes them (1008).</td></tr>
<tr><td>Access (AuthZ)</td><td>The owner checks senders, Sync checks readers (join/leave seqs); search filtered by membership; media URLs signed for minutes.</td></tr>
<tr><td>Isolation</td><td><code>tenant_id</code> everywhere, per-tenant keys, residency by <code>home_region</code>; TLS 1.3, mTLS inside, KMS at rest; secrets in a vault.</td></tr>
<tr><td>Abuse</td><td>Limits per IP/user, per socket (20 msgs/s burst, 5/s sustained), per account (new chats/day, invites/hour); forward limits on viral messages.</td></tr>
<tr><td>Personal data (PII)</td><td>Content and contacts never logged; IPs kept 30 days; per-workspace retention; admin, export and legal-hold actions in an append-only audit log.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Acked messages lost (canary bots send numbered messages end to end)</td><td><b>0</b></td></tr>
<tr><td>Send ack latency</td><td>p99 &lt; 200 ms</td></tr>
<tr><td>Delivery to online users</td><td>p99 &lt; 500 ms in-region, &lt; 1 s cross-region</td></tr>
<tr><td>Sync latency</td><td>p99 &lt; 1 s</td></tr>
<tr><td>Connect success</td><td>≥ 99.9%</td></tr>
<tr><td>Send / receive availability</td><td>99.99%</td></tr>
</table>

**Watch:** latency, lag, reconnects, **gap-fetch rate** (rising = live path dropping messages), dedupe hits, Kafka commit latency and aborts, ScyllaDB p99, push success. Alert on SLO burn (1 h / 6 h), lag &gt; 30 s, any canary loss. Traces: WS frame → Kafka headers → gateway, 0.1% sampled plus all canaries, no bodies.

## 2.13 Trade-offs and alternatives

> **Remember:** we accept Kafka on the hot path so that **one durable write** gives a gap-free order **and** feeds every consumer; v1 gets the same order from one SQL transaction.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Order scope</td><td>Per conversation</td><td>Global</td><td>Global is a bottleneck nobody needs</td></tr>
<tr><td>Seq assignment</td><td>Owner + Kafka transaction</td><td>SQL transaction</td><td>Gap-free without PB of history in SQL (SQL is v1)</td></tr>
<tr><td>Write path</td><td>Log first</td><td>DB first + CDC</td><td>One durable write feeds all consumers</td></tr>
<tr><td>History store</td><td>ScyllaDB</td><td>Vitess, Bigtable/HBase</td><td>PB-scale range reads, any cloud</td></tr>
<tr><td>Catch-up</td><td>User feed + chat seq</td><td>Per-device queues</td><td>One read per reconnect; server history</td></tr>
<tr><td>Fan-out</td><td>Hybrid at 1,024</td><td>Always per member</td><td>Channels cost O(gateways), not O(members)</td></tr>
<tr><td>Liveness</td><td>Per gateway</td><td>Per-user TTL</td><td>~50 writes/s, not 1M</td></tr>
<tr><td>Bulk sync</td><td>HTTPS</td><td>WebSocket</td><td>Cacheable, retryable, balanced per request</td></tr>
<tr><td>E2E</td><td>Per conversation</td><td>Always / never</td><td>Search for workplaces, privacy for consumers</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>~1M DAU: one region, one Message service on PostgreSQL (<code>UPDATE … RETURNING head</code> + <code>INSERT</code> in one transaction), Redis registry and pub/sub, lastSeq-per-chat catch-up, push via #1, S3 media</td><td>Shard owners, Kafka, ScyllaDB, the user feed, hybrid fan-out, tail cache, multi-region, E2E, search and tiering</td></tr>
</table>

## 2.14 Follow-ups to expect

> 10 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Exactly-once delivery?”</td><td>Impossible over a network; at-least-once + idempotent send and display = shown once.</td></tr>
<tr><td>“Why not write the DB first?”</td><td>A crash before publishing loses the event without an outbox or CDC. Log first costs Kafka on the hot path, so v1 uses SQL.</td></tr>
<tr><td>“Redis pub/sub for everything?”</td><td>At-most-once, no history: only where seq and the log cover loss.</td></tr>
<tr><td>“Search in E2E chats?”</td><td>On device, with a local full-text index.</td></tr>
<tr><td>“Disappearing messages?”</td><td>A sequenced chat setting; clients delete on a timer; the server drops buckets or uses TTL; pushes carry no preview.</td></tr>
<tr><td>“Reactions and threads?”</td><td>Reactions are events with <code>targetSeq</code>; a thread is a child conversation with its own seq.</td></tr>
<tr><td>“A channel hits 5k msgs/s?”</td><td>Dedicated shard, slow mode, per-gateway fan-out, tail cache.</td></tr>
<tr><td>“How would Slack differ?”</td><td>Workspaces, server search, eDiscovery, no E2E; MySQL on Vitess, then channel servers on a hash ring broadcast.</td></tr>
<tr><td>“How do you know nothing is lost?”</td><td>Canary bots, the gap auditor (heads vs stored seqs), gap-fetch rate, persister offsets vs owner heads.</td></tr>
<tr><td>“Kafka down?”</td><td>Sends fail fast and wait in outboxes; reads, presence and history still work. No fallback write path: it would break order.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: chat](diagrams/case35_source_2_06.svg)

*Interview board: requirements, estimates and API left; architecture and the Alice → Bob flow middle; data model, deep dives and failures right.*

</details>

Sources: [Discord: storing trillions of messages](https://discord.com/blog/how-discord-stores-trillions-of-messages) · [Slack: real-time messaging](https://slack.engineering/real-time-messaging/) · [Meta: Messenger’s Iris](https://engineering.fb.com/2014/10/09/production-engineering/building-mobile-first-infrastructure-for-messenger/) · [Telegram: working with updates](https://core.telegram.org/api/updates) · [Meta: WhatsApp multi-device](https://engineering.fb.com/2021/07/14/security/whatsapp-multi-device/) · [WhatsApp encryption overview](https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf) · [Confluent: transactions in Kafka](https://www.confluent.io/blog/transactions-apache-kafka/) · [Redis pub/sub](https://redis.io/docs/latest/develop/pubsub/)

<!-- source-case-end:d-chat -->

## 2.15 Additional practice checkpoints

### Whiteboard Rehearsal

Use the [shared rehearsal method](#diagram-reading-and-rehearsal). Draw A and B on different
gateways; narrate the authoritative append before drawing the best-effort live-delivery arrow.

![Chat / Messaging (WhatsApp / Slack) — whiteboard rehearsal sketch](diagrams/chat_whiteboard.svg)

**Legacy-image review:** add the fenced ordering authority and per-device cursors when using
this retained sketch. A Redis directory is not the durable message log.

### Try It — two devices and an expired writer

Phone P has messages 41 and 43; tablet T has messages only through 40. The old conversation
owner loses its quorum but receives a new SEND. Which delivery cursors can advance, and
can that owner acknowledge the new message as sent?

<details>
<summary>Show worked answer</summary>

P can acknowledge contiguously through **41**, not 43. T remains at **40**. Their sync
requests recover different gaps; a user-level read badge cannot substitute for these cursors.
The owner cannot acknowledge durable acceptance without the required commit. Its client may
show **pending**, then retry with the same message identity after a valid owner is available.

**Changed requirement:** a 100,000-member room receives 20 messages/s. Eager inbox fan-out
creates `100,000 × 20 = 2 million` recipient writes/s before retries. A shared log writes
20 logical messages/s plus reader cursors, but still incurs network fan-out to online
recipients. Moving work to reads does not make the delivered bytes disappear.

</details>

---

<a id="cs3"></a>
<a id="d-video_conferencing"></a>
<a id="case-study-3"></a>

# Case 3 — Video Conferencing (Zoom / Google Meet)

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Common · **Time budget:** ~40 min

> **Study focus:** Ch 35 · Real-time

> **In short:** Live audio and video for 2–1,000 people (100k view-only). A small, reliable **control plane** (join, guest list, host controls) sits apart from a huge **media plane** (encrypted packets every 20 ms). Hard parts: **~150 ms delay**, **a different quality per viewer**, **firewalls** that block direct connections, and surviving crashes.

> **In plain words:** Like a big panel event. The front desk (**Join service**) checks your ticket; the chair (**Room coordinator**) keeps the guest list and decides who may speak; the sound desk in each city (**SFU**) passes every mic and camera on untouched, at the quality each seat can take; the note-taker (**Recorder bot**) sits in like any guest.

> **Say this first:** “Control and media are split. **Control:** join over HTTPS, then a WebSocket to the one **coordinator** that owns the meeting. **Media:** each app uploads three video sizes once to its nearest **SFU**, which forwards without decoding and sends each viewer the size their network can take. Far regions link SFU to SFU. Recording and captions are bots that join like users.”

### Words to know

| Term | Meaning |
|---|---|
| SFU | Selective Forwarding Unit: a media server that forwards video without decoding it |
| Simulcast | each app uploads 3 sizes of its video (720p, 360p, 180p); the SFU picks one per viewer |
| ICE | the app tries network paths in order (UDP, then TCP 443, then a relay) and keeps the first that works |
| TURN | that relay server, for the ~5% of users behind strict firewalls |
| SDP | the “which codecs and streams” handshake before media flows |
| SRTP | encrypted audio and video packets; the keys are agreed with DTLS |
| MCU | the older design: a server that decodes everyone and mixes one video (costly) |
| Epoch | a number that goes up each time a meeting gets a new owner; a write with an older number is rejected |

## 3.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Meetings:</b> instant, scheduled, recurring; link, 11-digit number, passcode</td><td><b>Delay</b> (mouth-to-ear): &lt; 150 ms p50 in-region, &lt; 300 ms p95 cross-continent (above ~400 ms, people start talking over each other)</td></tr>
<tr><td><b>Clients:</b> web, desktop, mobile; audio, video, screen share; speaker and gallery (25–49 tiles)</td><td><b>Join:</b> click → first audio &lt; 3 s p95</td></tr>
<tr><td><b>Size:</b> up to 1,000 interactive</td><td><b>Scale:</b> 10M concurrent, ~1.7M live meetings, 25k joins/s at :00</td></tr>
<tr><td><b>Host controls:</b> mute, remove, lock, waiting room, co-hosts</td><td><b>Resilience:</b> speech intelligible at 10–20% loss; SFU crash → media back &lt; 5 s, no room state lost</td></tr>
<tr><td><b>Also:</b> chat, cloud recording (consent notice), live captions</td><td><b>Availability:</b> 99.99% join + media per region (≈ 52 min/year)</td></tr>
<tr><td><b>Phones:</b> phone dial-in (PSTN), meeting-room devices (SIP)</td><td><b>Webinars</b> &lt; 5 s behind · <b>recording</b> ready &lt; 15 min after a 1 h meeting</td></tr>
<tr><td><i>Nice:</i> 100k-viewer webinars, breakouts, calendar add-ons, transcript search, reactions, end-to-end encryption (E2EE)</td><td><b>Security:</b> encrypted in transit, optional E2EE, EU data stays in EU · <b>Cost:</b> SFU egress is #1</td></tr>
</table>

Out of scope: billing, virtual backgrounds and noise suppression (on-device ML), whiteboards, AI summaries. **Ask:** biggest meeting (100 or 1,000) and audience (10k or 100k)? (cascade vs CDN) · E2EE? (no server recording, captions) · apps or browser? · regions, residency? · recording retention, legal hold?

## 3.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Users</b></td><td>50M daily users → <b>10M at once</b> at peak, in <b>~1.7M meetings</b></td><td>shard live state by meeting</td></tr>
<tr><td><b>Join burst</b></td><td>30% of peak joins land in the 2 min after :00 → <b>25k joins/s</b></td><td>cache joins; pre-warm SFUs</td></tr>
<tr><td><b>Per user</b></td><td>upload <b>1.5 Mbps</b> (3 video sizes) · download <b>2.2 Mbps</b> (speaker + 8 thumbnails)</td><td>SFU sends each viewer what fits</td></tr>
<tr><td><b>SFU fleet</b></td><td>10M × 2.2 Mbps ≈ <b>22 Tbps</b> out; ~5 Gbps per server → <b>~6,500 SFUs</b> in ~20 regions</td><td>egress is cost #1: cut bytes per viewer</td></tr>
<tr><td><b>TURN</b></td><td>~5% of users need the relay ≈ <b>1.9 Tbps</b></td><td>run TURN inside SFU sites</td></tr>
<tr><td><b>Recording</b></td><td>2% of meeting-hours ≈ <b>130 TB/day</b></td><td>save raw tracks; compose later on cheap CPUs</td></tr>
</table>

<details>
<summary><strong>The full maths (13 rows: signaling, room state, meetings DB, chat, captions, QoS…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Users</b></td><td>50M daily × ~67 min ≈ 56M participant-h/day → 2.3M avg; 4× peak ≈ <b>10M concurrent</b>; ÷ 6 ≈ <b>1.7M meetings</b></td><td>shard live state by meeting</td></tr>
<tr><td><b>Join burst</b></td><td>30% of peak joins in the 2 min after :00: 3M ÷ 120 s ≈ <b>25k/s</b> (hour avg ≈ 3.7k/s)</td><td>stateless cached joins; pre-warm SFUs</td></tr>
<tr><td><b>Upload</b></td><td>1.0 (720p) + 0.35 (360p) + 0.15 (180p) = <b>1.5 Mbps</b> + Opus ≈ 50 kbps (Zoom lists 2.6 Mbps for 720p group)</td><td>weak uplinks drop the top layer</td></tr>
<tr><td><b>Download</b></td><td>speaker 720p (1.0) + 8 thumbnails at 180p (1.2) ≈ <b>2.2 Mbps</b> + 3 audio</td><td>SFU fits each receiver</td></tr>
<tr><td><b>SFU fleet</b></td><td>10M × 2.2 Mbps ≈ <b>22 Tbps</b>; a 32-core host ≈ 5 Gbps ≈ 500k packets/s (packets and SRTP limit it, not the NIC) → <b>~4,400 busy, ~6,500 deployed</b>, ~20 regions</td><td>egress is cost #1: cut bytes per receiver</td></tr>
<tr><td><b>TURN</b></td><td>~4% of SFU calls relay (appear.in; 17.7% for P2P). Plan 5%: 500k × 3.7 Mbps ≈ <b>1.9 Tbps</b></td><td>TURN in SFU sites, ~10% of SFU capacity</td></tr>
<tr><td><b>Signaling</b></td><td>10M sockets ÷ 50k ≈ <b>200 nodes</b>; 1,000 joining in a minute = 1M roster messages</td><td>batch deltas every 250 ms; page the roster</td></tr>
<tr><td><b>Room state</b></td><td>1.7M × ~5 KB ≈ <b>8.5 GB</b></td><td>small Redis per home region</td></tr>
<tr><td><b>Meetings</b></td><td>9.3M meeting-h ÷ ~45 min ≈ <b>12.5M/day</b> ≈ 145 writes/s (peak ~2k) × 2 KB ≈ 25 GB/day</td><td>one Postgres primary per home region + cache</td></tr>
<tr><td><b>Chat + attendance</b></td><td>300M msgs × 300 B + 100M sessions × 200 B ≈ 110 GB/day</td><td>Cassandra: append-only, cheap TTL</td></tr>
<tr><td><b>Recording</b></td><td>2% of meeting-h ≈ 190k h/day × 0.68 GB ≈ <b>130 TB/day</b> (~170 with HLS) ≈ 60 PB/year; ~33k concurrent</td><td>raw tracks, compose later on spot CPUs; tier storage</td></tr>
<tr><td><b>Captions</b></td><td>10% of meetings ≈ 170k streams to ASR (speech-to-text)</td><td>dominant speaker, opt-in, shed load</td></tr>
<tr><td><b>QoS stats</b></td><td>10M ÷ 30 s ≈ 330k events/s</td><td>OLAP, 30-day TTL, not the meetings DB</td></tr>
</table>

</details>

## 3.3 Approach — the key ideas

- **Split control from media:** control is small and reliable (HTTPS + WebSocket); media is encrypted packets over UDP, straight to a media server. A control hiccup doesn’t cut the audio.
- **Forward, don’t decode:** the SFU picks, for each viewer, the video size their bandwidth allows. Bad Wi-Fi gets 180p; nobody else notices.
- **Any network, nearest SFU:** ICE tries UDP, then TCP 443, then a TURN relay, so even strict office firewalls work. Far regions link SFU to SFU over our own network (cascading).
- **One owner per meeting:** one coordinator is the only writer of a meeting’s live state, so two clicks become ordered events. A paused old owner that wakes up is rejected by its lower epoch.
- **Bots are participants:** recorder, captions and phone gateway join like hidden users; the call never waits for them.

## 3.4 High-level design

![High-level design: video\_conferencing](diagrams/case35_source_3_01.svg)

*Read it left to right: join over HTTPS (①), a WebSocket to the one coordinator that owns the meeting (②), which gets the nearest SFU from the allocator (③); media goes straight to that SFU (④) and out at a quality per receiver (⑤); bots join like users (⑥). The red numbers match the walk-through below.*

**Example walk-through:** Priya in Mumbai joins meeting `84213377051` with Tom and Ana in London. Tom has good Wi-Fi; Ana’s is weak. The host records the call.

1. **Priya’s app → Join service:** join with the passcode. She gets participant `p_9f2`, a one-time token and the WebSocket URL. A retry returns the same `p_9f2`.
2. **App → Signaling gateway:** opens the WebSocket with the token (usable once). The gateway routes Priya to the coordinator that owns this meeting.
3. **Room coordinator:** adds Priya to the guest list and asks the allocator for the nearest SFU with room: `sfu-bom-07` in Mumbai.
4. **App → SFU in Mumbai:** ICE finds a working path and audio starts first. Priya uploads once: audio plus 720p, 360p and 180p video (~1.5 Mbps).
5. **SFUs forward, never decode:** Mumbai sends Priya’s streams once to `sfu-lhr-03` in London. Tom gets 720p; Ana’s weak Wi-Fi gets 180p.
6. **Bots join like users:** the host clicks Record and everyone sees a banner. A recorder bot saves chunks to S3; the MP4 is ready within 15 min.

<details>
<summary><strong>Every part in detail: the full diagram and a 25-part table</strong></summary>

![Video conferencing: control plane vs media plane, regional SFUs, bots for recording and captions](diagrams/case35_source_3_02.svg)

*Media goes client → nearest SFU (via TURN only if UDP is blocked) and SFU → SFU across regions, never through control. Bots join the SFU like clients.*

Every part of the design (the simple HLD merges a few), grouped by layer (data stores: see §5). Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and bots</td></tr>
<tr><td>Client SDK</td><td>Captures and encodes Opus plus 3 simulcast qualities for the SFU. Adapts to its uplink (BWE), smooths playback (jitter buffer), restarts ICE on a network change, retries joins with the same key, posts stats every 30 s.</td><td>Quality starts on the device, which must adapt to bad networks alone.</td><td>libwebrtc: proven congestion control</td></tr>
<tr><td>Recorder bots</td><td>Join the SFU as hidden subscribers and save each track undecoded, in 10 s chunks, to object storage.</td><td>Recording costs almost no CPU; a bot failure can’t hurt the call.</td><td>~33k at peak</td></tr>
<tr><td>Captions service</td><td>Caption bots stream the dominant speaker to GPU speech-to-text; captions return via the coordinator in ~1 s.</td><td>Opt-in; sheds load, never adds delay.</td><td>GPUs, ~170k streams</td></tr>
<tr class="grp"><td colspan="4">Edge and media</td></tr>
<tr><td>API gateway</td><td>Routes each HTTPS call to the nearest healthy region (GeoDNS + L7 LB), ends TLS, checks the JWT, rate-limits per IP, user and meeting number.</td><td>Join spikes and number scanning stop at the edge.</td><td>Envoy-style, stateless · 25k joins/s</td></tr>
<tr><td>Signaling gateway</td><td>Holds client WebSockets behind an L4 LB, routes messages to the meeting’s coordinator, pushes events, supports resume.</td><td>Dumb and regional: a crash is a reconnect; media keeps flowing.</td><td>~50k connections/node · ~200 nodes</td></tr>
<tr><td>SFU fleet</td><td>Terminates ICE + DTLS-SRTP per participant and forwards packets undecoded, choosing a layer per receiver. Also resends lost packets (NACK), requests keyframes, forwards the top-3 audio, relays to other regions.</td><td>One upload per sender, no transcoding; each receiver gets what it can take.</td><td>mediasoup / LiveKit / Jitsi or custom, ICE-lite · ~5 Gbps/host, packet-bound</td></tr>
<tr><td>STUN / TURN</td><td>STUN tells a client its public address; TURN relays media when UDP fails (3478 or TLS 443).</td><td>Gets the ~5% behind UDP-blocking firewalls in.</td><td>coturn, HMAC credentials</td></tr>
<tr><td>SIP / PSTN gateway</td><td>Its IVR takes number and passcode as DTMF tones; it joins the SFU and mixes the top speakers into G.711 (an audio-only MCU).</td><td>A phone takes one audio stream, so someone must mix.</td><td>2+ carriers</td></tr>
<tr><td>Broadcast service <i>(not drawn)</i></td><td>Cuts a composer bot’s program feed into LL-HLS (~200 ms CMAF parts) for the CDN; promotes viewers.</td><td>100k viewers at CDN cost, not SFU cost.</td><td>CDN</td></tr>
<tr class="grp"><td colspan="4">Control services</td></tr>
<tr><td>Auth service</td><td>Runs SSO (OIDC/SAML), mints 5-min join tokens and TURN credentials, publishes JWKS (public signing keys).</td><td>Everyone verifies tokens offline.</td><td>Stateless · keys in KMS/HSM</td></tr>
<tr><td>Meeting service</td><td>Creates and edits meetings (recurrence, settings, passcodes), writing an outbox event in the same transaction.</td><td>Durable meeting truth, apart from the live call.</td><td>Postgres per home region</td></tr>
<tr><td>Join service</td><td>Checks passcode, SSO domain, lock, plan and waiting room; returns a join token, signaling URL and ICE servers.</td><td>Bursty and latency-critical at :00, so split out.</td><td>Stateless · settings cache</td></tr>
<tr><td>Room coordinator</td><td>Single owner of a live meeting: roster, roles, host controls, lobby, breakouts, recording state. Drives SFU endpoints and versions every event.</td><td>One writer, so no lock races (like Jitsi’s Jicofo).</td><td>Memory, checkpointed to Redis behind a shard epoch · 4,096 shards per home region on etcd leases</td></tr>
<tr><td>Media allocator</td><td>Picks an SFU by region and load, plans cascades, detects dead SFUs, drains and pre-warms.</td><td>The fleet view (like Zoom’s zone controllers).</td><td>Per region · load in Redis</td></tr>
<tr><td>Recording service</td><td>Starts and stops recordings, shows consent, assigns bots, tracks state.</td><td>Lifecycle only, never media, so it stays light.</td><td>Postgres</td></tr>
<tr><td>Chat service</td><td>Validates, rate-limits and dedupes (<code>client_msg_id</code>) chat and Q&amp;A, stores it, fans out via the coordinator.</td><td>Messages persist and never show twice (<a href="#d-chat">#2 Chat</a>).</td><td>Cassandra</td></tr>
<tr><td>Calendar integration <i>(not drawn)</i></td><td>Links Google and Microsoft Graph calendars, takes their webhooks, re-syncs.</td><td>Their outages stay off the join path.</td><td>Tokens in Postgres</td></tr>
<tr><td>Admin console + Trust &amp; Safety <i>(not drawn)</i></td><td>Admins set policies and read audits; safety staff handle reports, bans and number-scan detection.</td><td>Fast, audited action on abuse.</td><td>WORM audit log</td></tr>
<tr class="grp"><td colspan="4">Async and platform</td></tr>
<tr><td>Kafka</td><td>Carries lifecycle and participant events, recording jobs, transcripts, QoS and outbox CDC, with retry topics + DLQ.</td><td>Per-meeting order and replay, off the live path.</td><td>7-day log · key = instance</td></tr>
<tr><td>Transcode workers</td><td>Compose tracks by the layout timeline into MP4, HLS, thumbnails and a transcript.</td><td>Heavy work after the call on spot CPUs; outputs keyed by rendition, so retries are safe.</td><td>Kafka consumers</td></tr>
<tr><td>Notification service</td><td>Sends invites, reminders, “recording ready” and mobile rings.</td><td>Reuses <a href="#d-notification">#1 Notification</a>.</td><td>APNs / FCM / email</td></tr>
<tr><td>QoS pipeline</td><td>Turns stats into MOS (estimated quality, 1–5), region and ISP aggregates, alerts and release guardrails.</td><td>Spots a bad ISP or release in minutes.</td><td>Flink → ClickHouse · 330k/s</td></tr>
<tr><td>Search indexer <i>(not drawn)</i></td><td>Indexes transcripts and titles; deletes them with the recording.</td><td>Per-account transcript search.</td><td>OpenSearch</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Holds feature flags, service discovery, etcd shard leases and the SFU autoscaler.</td><td>Lease revisions double as fencing tokens.</td><td>etcd</td></tr>
<tr><td>Background jobs <i>(not drawn)</i></td><td>Room reaper (silent 10 min → end room, stop bots), retention sweeper, GDPR erasure, usage roll-ups.</td><td>Clean up after crashes and abandoned meetings.</td><td>Cron + consumers, owned by the data’s service</td></tr>
</table>

</details>

## 3.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Meetings, recordings, outbox</td><td>PostgreSQL 16 per home region</td><td>Constraints; row + outbox in one transaction; residency built in; ~2k writes/s per primary, Citus on <code>meeting_id</code> later. <i>Not Spanner/CockroachDB:</i> global consensus we don’t need.</td></tr>
<tr><td>Room state, lobby, resume log, SFU load</td><td>Redis Cluster 7.4+</td><td>Sub-ms, per-field TTL, Lua fenced writes, rebuildable. <i>Not Postgres:</i> too slow for mute churn.</td></tr>
<tr><td>Chat, attendance</td><td>Cassandra / ScyllaDB</td><td>Append-only, cheap TTL. <i>DynamoDB</i> fits, but we want one store in every residency zone.</td></tr>
<tr><td>Recordings, HLS, transcripts</td><td>Object storage + CDN</td><td>Cheap, tiered, signed URLs. <i>Not DB blobs.</i></td></tr>
<tr><td>QoS samples</td><td>ClickHouse</td><td>Columnar group-bys, TTL. <i>Druid/Pinot</i> fine; <i>Elasticsearch</i> costly for numeric roll-ups.</td></tr>
<tr><td>Transcript search</td><td>OpenSearch</td><td>Full-text, routed by account. <i>Not Postgres full-text</i> at billions of segments.</td></tr>
<tr><td>Shard ownership</td><td>etcd</td><td>Linearizable leases; revision = fencing token. <i>Not Redis locks:</i> unsafe after a pause.</td></tr>
</table>

**meetings** · PostgreSQL

PK `meeting_id`: 2-digit region + 9 random, so any region routes it · index `(host_user_id, starts_at)`

<table>
<tr><td>kind</td><td>instant, scheduled, recurring, webinar</td></tr>
<tr><td>rrule, time_zone</td><td>RFC 5545 + IANA zone: DST-safe</td></tr>
<tr><td>passcode_enc</td><td>AES-GCM via KMS (hosts can view it)</td></tr>
<tr><td>settings · version</td><td>JSONB · If-Match concurrency</td></tr>
</table>

~2 KB each; ended instant meetings archived after 90 days.

**recordings · outbox** · PostgreSQL

PK `recording_id` · UNIQUE `(instance_id, segment)` · partial index `retain_until`

<table>
<tr><td>instance_id</td><td>one live session of the meeting</td></tr>
<tr><td>segment</td><td>+1 after stop/start or a bot failure</td></tr>
<tr><td>state</td><td>starting → recording → processing → ready</td></tr>
<tr><td>retain_until</td><td>sweeper deletes, unless legal_hold</td></tr>
</table>

Retry-safe: `ON CONFLICT DO NOTHING`; “ready” by conditional UPDATE. **outbox** → Debezium → Kafka.

**room:{s}:&lt;m&gt;** · Redis

Hash tag `{s}` = `hash(meeting_id) mod 4096` (coordinator shard)

<table>
<tr><td>shard:{s}</td><td>epoch = owner key’s etcd revision</td></tr>
<tr><td>room:…</td><td>inst, version, host, locked, rec, sfus</td></tr>
<tr><td>…:p</td><td>pid → role, sfu, gateway; field TTL 60 s</td></tr>
<tr><td>…:lobby · …:log</td><td>arrivals · last 500 events for resume</td></tr>
</table>

One slot per shard, so one Lua script fences and writes. ~415 rooms × 5 KB ≈ 2 MB per slot.

**sfu:&lt;id&gt; · caches** · Redis

SFU keys live in the SFU’s region

<table>
<tr><td>sfu:&lt;id&gt;</td><td>load, active / draining, <code>last_hb</code> (1 s)</td></tr>
<tr><td>sfu:load:bom</td><td>ZSET: better of 2 sampled from 20 lightest</td></tr>
<tr><td>mtg:&lt;id&gt;</td><td>settings, 60 s, dropped on change</td></tr>
<tr><td>join · jti · chat</td><td>dedupe: same pid · token once · same msg id</td></tr>
</table>

Sweep every 500 ms: `last_hb` &gt; 3 s = dead (expiry events can fire late).

**chat\_by\_instance** · Cassandra

Partition `(instance_id, hour)` · `msg_id` timeuuid · TTL 30 days

<table>
<tr><td>hour</td><td>keeps partitions far below ~100 MB</td></tr>
<tr><td>msg_id</td><td>assigned once per client_msg_id</td></tr>
<tr><td>to_pid</td><td>null = everyone</td></tr>
</table>

Plus **attendance\_by\_instance** (TTL 1 year). Keyspace per residency zone; replays overwrite; TWCS drops whole expired files.

**qos\_samples** · ClickHouse

By day · ORDER BY `(region, sfu_id, ts)` · TTL 30 days

<table>
<tr><td>pid_hash</td><td>1 row per participant per 30 s</td></tr>
<tr><td>asn, transport</td><td>ISP · udp / tcp / turn-tls</td></tr>
<tr><td>rtt … mos</td><td>loss, jitter, freezes, quality</td></tr>
</table>

Serves “p95 loss by region / SFU, last 15 min”.

**recordings bucket** · S3 + OpenSearch

`{account}/{meeting}/{recording}/` · KMS per account · 1 h signed URLs

<table>
<tr><td>raw/{track}/{seq}</td><td>10 s chunks, immutable</td></tr>
<tr><td>manifest.json</td><td>tracks, gaps, layout timeline</td></tr>
<tr><td>out/</td><td>MP4, HLS, VTT</td></tr>
<tr><td>transcripts</td><td>OpenSearch doc per segment + ACL</td></tr>
</table>

raw/ deleted 7 d after ready; out/ → IA 30 d → archive 180 d.

**Fenced write:** every room update carries the owner’s epoch. Redis rejects a lower one, so a paused old coordinator can’t overwrite the new one. (Lua script in the full schemas below.)

<details>
<summary><strong>Show full schemas (Postgres DDL, Cassandra CQL, ClickHouse, Redis keys, object layout, fenced-write Lua)</strong></summary>

```
-- Fenced write. KEYS[1]=shard:{s}  KEYS[2]=room:{s}:<m>  KEYS[3]=room:{s}:<m>:p   ARGV: epoch, pid, json
local cur = tonumber(redis.call('HGET', KEYS[1], 'epoch') or '0')
local e = tonumber(ARGV[1])
if e < cur then
  return redis.error_reply('STALE_EPOCH')   -- an old owner woke up after a pause: reject it
end
if e > cur then redis.call('HSET', KEYS[1], 'epoch', ARGV[1]) end   -- a new owner's first write fences the old one
redis.call('HSET', KEYS[3], ARGV[2], ARGV[3])
redis.call('HEXPIRE', KEYS[3], 60, 'FIELDS', 1, ARGV[2])
return redis.call('HINCRBY', KEYS[2], 'version', 1)   -- room version stamped on every event
```

```
-- PostgreSQL 16: one primary per home region (sync standby in a second zone)
CREATE TABLE meetings (
  meeting_id   BIGINT PRIMARY KEY,           -- 11 digits: 2 = home region, 9 random
  account_id   BIGINT NOT NULL,
  host_user_id BIGINT NOT NULL,
  kind         TEXT   NOT NULL CHECK (kind IN ('instant','scheduled','recurring','webinar')),
  starts_at    TIMESTAMPTZ,                  -- NULL for instant meetings
  time_zone    TEXT,                         -- IANA zone: recurrence expands in local time (DST-safe)
  rrule        TEXT,                         -- RFC 5545, e.g. 'FREQ=WEEKLY;BYDAY=MO'
  passcode_enc BYTEA,                        -- AES-GCM via KMS (hosts can view it), not a hash
  settings     JSONB  NOT NULL DEFAULT '{}', -- waiting_room, mute_on_entry, auto_record, sso_domain…
  version      INT    NOT NULL DEFAULT 1     -- optimistic concurrency (If-Match)
);
CREATE INDEX meetings_by_host ON meetings (host_user_id, starts_at);   -- "my meetings"

CREATE TABLE recordings (
  recording_id UUID PRIMARY KEY,
  meeting_id   BIGINT NOT NULL REFERENCES meetings,
  instance_id  UUID NOT NULL,                -- one live session; recurring meetings reuse meeting_id
  segment      INT  NOT NULL,                -- +1 after stop/start or a bot failure
  state TEXT NOT NULL CHECK (state IN ('starting','recording','processing','ready','failed','deleted')),
  retain_until DATE NOT NULL, legal_hold BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (instance_id, segment)              -- StartRecording inserts ON CONFLICT DO NOTHING
);
CREATE INDEX recordings_sweep ON recordings (retain_until) WHERE state = 'ready' AND NOT legal_hold;

CREATE TABLE outbox (id BIGSERIAL PRIMARY KEY, topic TEXT, msg_key TEXT, payload JSONB);
-- written in the same transaction as the row change; Debezium tails the WAL into Kafka

UPDATE recordings SET state = 'ready'        -- a retried "mark ready" updates 0 rows
 WHERE recording_id = $1 AND state = 'processing';

-- Cassandra / ScyllaDB: one keyspace per residency zone,
-- e.g. NetworkTopologyStrategy {'eu-west': 3, 'eu-central': 3}; LOCAL_QUORUM
CREATE TABLE chat_by_instance (
  instance_id uuid,        -- one live session of a meeting
  hour        int,         -- hours since session start: keeps partitions far below ~100 MB
  msg_id      timeuuid,    -- time-ordered; assigned once per client_msg_id (Redis dedupe key)
  sender_id text, to_pid text, body text,      -- to_pid null = everyone
  PRIMARY KEY ((instance_id, hour), msg_id)
) WITH default_time_to_live = 2592000          -- 30 days
  AND compaction = {'class': 'TimeWindowCompactionStrategy',
                    'compaction_window_unit': 'DAYS', 'compaction_window_size': 1};

CREATE TABLE attendance_by_instance (
  instance_id uuid, participant_id text, join_at timestamp, leave_at timestamp, user_id bigint, via text,
  PRIMARY KEY ((instance_id), participant_id, join_at)
) WITH default_time_to_live = 31536000;        -- 1 year unless the account policy is shorter

-- ClickHouse: one row per participant per 30 s; pid_hash is pseudonymous
CREATE TABLE qos_samples (
  ts DateTime, instance_id UUID, pid_hash UInt64, region LowCardinality(String),
  sfu_id LowCardinality(String), asn UInt32, transport LowCardinality(String),   -- udp | tcp | turn-tls
  rtt_ms UInt16, jitter_ms UInt16, loss_pct Float32, freeze_ms UInt32, mos Float32
) ENGINE = MergeTree PARTITION BY toDate(ts)
ORDER BY (region, sfu_id, ts)      -- serves "p95 loss by region / SFU, last 15 min"
TTL ts + INTERVAL 30 DAY;
```

```
# Redis: room keys in the home region; hash tag {s} = hash(meeting_id) mod 4096
shard:{s}            HASH   epoch=8812345 owner=coord-bom-04   (epoch = etcd revision of the owner key)
room:{s}:<m>         HASH   inst=6f1c… version=4182 host=p_1 locked=0 rec=recording sfus=sfu-bom-07,sfu-lhr-03
room:{s}:<m>:p       HASH   p_9f2 → {"u":4211,"role":"attendee","sfu":"sfu-bom-07","gw":"sig-bom-12"}
                            per-field TTL 60 s (HEXPIRE, Redis 7.4+), refreshed by gateway heartbeats
room:{s}:<m>:lobby   ZSET   pid → arrival time
room:{s}:<m>:log     LIST   last 500 room events, for WebSocket resume
sfu:<id>             HASH   region, cpu, egress_mbps, pps, state=active|draining, last_hb (every 1 s)
sfu:load:bom         ZSET   sfu id → load; allocator samples 2 of the 20 lightest, takes the better
mtg:<meeting_id>     STRING settings cache, TTL 60 s; deleted by the outbox consumer on change
join:<idem_key>      STRING participant id for a retried join, TTL 10 min
jti:<jti>            STRING SET NX EX 300: each join token works once
chat:<inst>:<cmid>   STRING msg_id per client_msg_id, SET NX EX 600: a resent message keeps its id
# A shard's keys share one slot, so a takeover fences the whole shard with one write.

# Object storage
s3://rec-{home_region}/{account_id}/{meeting_id}/{recording_id}/
    raw/{track_id}/{seq:06d}.webm   10 s chunks, immutable; re-uploading a seq is harmless
    manifest.json                   tracks, gaps, layout timeline
    out/720p.mp4  out/hls/…  out/transcript.vtt
lifecycle:  raw/ deleted 7 d after ready; out/ Standard → Infrequent Access at 30 d → archive at 180 d;
            hard delete by the sweeper at retain_until
encryption: SSE-KMS per account; CDN via origin access; playback via 1 h signed URLs

# OpenSearch "transcripts": one document per segment, routed by account_id; every query filters by account + ACL
{account_id, recording_id, speaker, start_ms, text, acl}
```

</details>

## 3.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Apps (JWT · Idempotency-Key on writes · 429 + Retry-After)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/meetings</code></td><td>Kind, topic, settings; optional <code>starts_at</code>, <code>time_zone</code>, <code>rrule</code></td><td>201 {meeting_id, join_url, passcode}</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/meetings/{id}</code></td><td>Edit, <code>If-Match: "7"</code></td><td>200 {version: 8} · 412</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/users/me/meetings</code></td><td><code>from</code>, <code>to</code>, <code>cursor</code>; 50 per page</td><td>200 {items, next_cursor}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/meetings/{id}/join</code></td><td><code>pwd</code> or passcode, name, client info</td><td>200 admitted / waiting · 403 · 404 · 429</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/meetings/{id}/recordings</code></td><td><code>start</code> / <code>stop</code> (host, co-host)</td><td>202 {recording_id, state}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/recordings/{id}</code></td><td>State, 1 h signed URL, transcript</td><td>200</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/recordings/{id}</code></td><td>Soft delete 7 days, then purge</td><td>204</td></tr>
<tr class="grp"><td colspan="3">Webhooks</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/webhooks/calendar/{provider}</code></td><td>Signature checked</td><td>202</td></tr>
<tr class="grp"><td colspan="3">WebSocket signaling (JSON · events carry the room version · commands a cmd_id)</td></tr>
<tr><td><span class="m ws">WS</span><code>hello</code> · <code>answer</code> · <code>ice</code></td><td>↑ token (+ <code>resume_token</code>, <code>last_version</code>), SDP answer, candidates</td><td>↓ <code>welcome</code> {pid, version, roster_page, resume_token} · <code>offer</code> · <code>ice</code></td></tr>
<tr><td><span class="m ws">WS</span><code>subscribe</code></td><td>↑ tiles <code>[{pid, max_height: 180}]</code>, speaker 720</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>mute</code> · <code>hand</code> · <code>chat.send</code></td><td>↑ chat carries <code>client_msg_id</code>, optional <code>to</code></td><td>↓ <code>chat.msg</code></td></tr>
<tr><td><span class="m ws">WS</span><code>host.cmd</code></td><td>↑ <code>mute_all</code> | <code>remove</code> | <code>admit</code> | <code>lock</code> | <code>end</code></td><td>↓ <code>force_mute</code> · <code>removed</code> · <code>admitted</code></td></tr>
<tr><td><span class="m ws">WS</span><code>roster.delta</code> · <code>migrate</code></td><td>↓ {version, joined, left, changed} every 250 ms · {<code>sfu_failover</code> | <code>drain</code>, offer} → new PeerConnection</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span>other ↓</td><td><code>lobby.waiting</code> · <code>recording</code> {state} · <code>captions</code> · <code>error</code> {code}</td><td>—</td></tr>
<tr class="grp"><td colspan="3">Internal</td></tr>
<tr><td><span class="m ws">RTC</span>data channel</td><td>SFU → client active-speaker hints</td><td>—</td></tr>
<tr><td><span class="m ws">gRPC</span>coordinator → SFU</td><td>mTLS: <code>AllocateEndpoint</code>, <code>SetAnswer</code>, <code>CloseEndpoint</code>, <code>ForceMute</code>, <code>CreateRelay</code>, <code>Drain</code></td><td>—</td></tr>
</table>

```
POST /v1/meetings/84213377051/join      Idempotency-Key: 3f9a…
{ "pwd": "…", "display_name": "…", "client": { "ver": "…", "os": "…", "codecs": [ … ] } }
→ 200 { "status": "admitted", "participant_id": "p_9f2", "join_token": "eyJ…",   // 5 min, single use
        "signaling_url": "wss://sig-bom.example.com/ws",
        "ice_servers": [ { "urls": "stun:stun-bom.example.com:3478" },
          { "urls": [ "turn:turn-bom.example.com:3478?transport=udp", "turns:turn-bom.example.com:443?transport=tcp" ],
            "username": "1795078800:p_9f2", "credential": "base64(HMAC-SHA1)" } ] }
→ 403 { "reason": "bad_passcode" | "locked" | "removed" | "domain_only" }
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>meeting.lifecycle</code></td><td>instance_id</td><td>coordinator → usage roll-up, reaper</td></tr>
<tr><td><code>participant.events</code></td><td>instance_id</td><td>coordinator → attendance, analytics</td></tr>
<tr><td><code>outbox.meetings</code></td><td>meeting_id</td><td>Debezium → cache invalidation, calendar sync</td></tr>
<tr><td><code>recording.jobs</code> (+ <code>.retry</code>, <code>.dlq</code>)</td><td>recording_id</td><td>Recording service → transcoders; 3 retries, then DLQ</td></tr>
<tr><td><code>recording.ready</code></td><td>recording_id</td><td>Recording service → Notification, indexer (dedupe)</td></tr>
<tr><td><code>transcript.segments</code></td><td>instance_id</td><td>caption bots → indexer (final only)</td></tr>
<tr><td><code>qos.samples</code></td><td>pid_hash</td><td>clients, SFUs → QoS (sampled, lossy OK)</td></tr>
</table>

Events carry `event_id`, `instance_id`, room `version`, owner `epoch`, `ts`; per-meeting order via the key.

## 3.7 Flows, step by step

**A. Join a meeting (main write path)**

1. **Client → gateway:** `POST …/join` + `pwd` + Idempotency-Key; JWT check, 10 tries/min per IP per meeting. *Over → 429; the SDK backs off with jitter.*
2. **Join service:** settings from Redis (`mtg:<id>`), else the Meeting service (Postgres), single-flight. *Home region down → stale copy; none → 503.*
3. Passcode (constant-time), SSO domain, lock, plan. Waiting room → `"waiting"` + a lobby-only token.
4. **Auth:** Ed25519 JWT `{mid, pid, role, caps, exp +5 min, jti}` + TURN credentials; `pid` saved under `join:<idem_key>`: a retry is no ghost.
5. **Signaling:** `hello{token}` verified offline, `jti` burned (SET NX), routed to the shard’s **coordinator** (etcd owner map), which creates the `instance_id` if none and re-checks lock, bans, capacity (authoritative).
6. **Coordinator** adds the participant (fenced write); the user-region **allocator** gives the meeting’s SFU there if it has room, else a light one + a cascade link.
7. **SDP** offer (codecs, streams, ICE credentials, DTLS fingerprint) → client; answer (3 simulcast streams) → SFU, via the coordinator.
8. **ICE** (try candidate paths, keep the best): UDP, TCP 443, TURN TLS 443; DTLS → SRTP keys; audio first. *All fail → “network blocks calls”, offer dial-in.*
9. Batched `roster.delta`; `participant.joined` → Kafka → Cassandra attendance. *Kafka slow → the coordinator buffers.*

*Phone callers:* the SIP gateway’s IVR runs steps 2–8 and joins as one participant.

![Join: admit, mint token, pick the nearest SFU, connect media (TURN only if UDP fails)](diagrams/case35_source_3_03.svg)

*Join: admission and token over HTTPS; SFU choice and SDP via the coordinator; media straight to the SFU.*

<details>
<summary><strong>B. In the call: media and layer selection (main read path)</strong></summary>

1. **Client:** Opus 20 ms frames (FEC = low-bitrate copy of the previous frame; DTX = near-free silence) + simulcast `f/h/q`, each at 30/15/7.5 fps; loudness in an RFC 6464 header.
2. **SFU** decrypts, never decodes: reads RTP headers + the VP8 descriptor (temporal id, keyframe bit) or AV1 dependency descriptor; picks a layer per receiver by tile size, BWE, priority (audio &gt; share &gt; speaker &gt; thumbnails).
3. Rewrites sequence numbers and timestamps (one stream per tile), switches resolution at keyframes (PLI = Picture Loss Indication), re-encrypts per receiver, pauses unwatched layers, resends NACKed packets from cache.
4. Forwards the **3 loudest** audio streams (smoothed ~1 s) and tells clients who speaks.
5. **Cascade:** SFU Mumbai sends London’s needed streams once; SFU London fans out.
6. **Captions:** bot → GPU ASR → coordinator → clients in ~1 s.
7. **Stats** every 30 s (clients via gateway, SFUs per stream) → Kafka → QoS pipeline → ClickHouse.

</details>

<details>
<summary><strong>C. Recording (async pipeline)</strong></summary>

1. **Host:** “record” → coordinator checks role and policy, sets `rec=starting`, shows a banner + audio notice (consent).
2. `StartRecording(instance, segment)` inserts `ON CONFLICT DO NOTHING`: a retry gets the same recording.
3. A warm **recorder bot** subscribes, hidden, and saves 10 s chunks as-is; the chunk number is in the key, so re-uploads overwrite.
4. Stop → bot writes `manifest.json`; row → `processing` + outbox row (one transaction) → `recording.jobs`.
5. **Transcode workers** write MP4 + HLS + VTT; conditional UPDATE → `ready`; outbox → `recording.ready`.
6. **Notification** emails the host; transcript indexed. *Bot dies → segment + 1, gap in the manifest. Job keeps failing → DLQ + alert; host gets raw audio.*

![Recording: a bot joins as a hidden participant; composing and transcoding happen off the live path](diagrams/case35_source_3_04.svg)

*Recording: the bot is just another subscriber; composing happens after the meeting on cheap workers.*

</details>

<details>
<summary><strong>D. Failure: an SFU dies mid-meeting (recovery path)</strong></summary>

1. `sfu-bom-07` dies: clients see no RTP/RTCP for 2 s (`media_timeout`); the allocator’s 500 ms sweep sees `last_hb` &gt; 3 s.
2. Allocator marks it dead → `sfu.down` + affected rooms to each coordinator.
3. Coordinator takes an in-region replacement, batch-creates endpoints, rebuilds cascades, records it (fenced).
4. `migrate{offer}`: clients build a new PeerConnection (fresh ICE + DTLS) on the same signaling session, no rejoin, and re-publish; keyframes requested.
5. Bots re-subscribe; the manifest notes the gap. ~3–4 s, audio first; roster, roles and mutes never lived on the SFU.

**Coordinator dies instead:** its etcd lease (10 s TTL) expires; survivors claim its shards via owner keys under their own leases. The key’s revision is the new **epoch**; writing it to `shard:{s}` (if higher) fences every room in the shard. Rooms reload on first use and reconcile with their SFUs; gateways re-route via etcd watch. Only host commands pause.

![SFU crash: detect in ≤ 3 s, re-allocate, reconnect media; room state lives in the coordinator](diagrams/case35_source_3_05.svg)

*SFU failover: detect, re-allocate, reconnect. The room survives because its state lives in the coordinator and Redis, not the SFU.*

</details>

## 3.8 Deep dives

<details>
<summary><strong>A. Media topology: mesh vs MCU vs SFU</strong></summary>

> **Example** In a 5-person mesh every laptop uploads 4 × ~1 Mbps and encodes 4 times, so mesh breaks past ~4 people. With an SFU each person uploads once, whatever the meeting size, and the SFU forwards without decoding; only a 1:1 call on a direct path stays P2P.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Mesh: all send to all</td><td>No server; lowest 1:1 delay</td><td>Uplink and encodes grow with N−1 (5 people → 4 × ~1 Mbps up); breaks past ~4</td></tr>
<tr><td>MCU: decode, mix one layout, re-encode</td><td>One stream down; suits weak devices, phones</td><td>Huge CPU; extra delay; one layout; no E2EE</td></tr>
<tr><td><b>SFU ✓</b>: forward, pick a layer per receiver</td><td>One upload; no transcoding; per-receiver quality; E2EE works</td><td>Download grows with tiles (cap them); clients decode several streams</td></tr>
</table>

**Choice:** SFU; P2P for 1:1 on a direct ICE path (as Zoom does; a third joiner costs a ~1 s renegotiation); audio-only mixing in the SIP gateway.

</details>

<details>
<summary><strong>B. Simulcast vs SVC, bandwidth estimation, layer selection</strong></summary>

> **Example** Priya sends 720p, 360p and 180p. A viewer whose budget is 2,200 kbps gets the speaker at 720p plus 8 thumbnails at 180p; at 1,000 kbps the same allocator gives the speaker 180p, shows 5 thumbnails and pauses 3. Priya’s upload never changes.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>One stream</td><td>Simple</td><td>Weakest receiver sets quality for all, or the SFU transcodes</td></tr>
<tr><td><b>Simulcast + temporal layers ✓</b>: f/h/q = full, ½, ¼ size, each <code>L1T3</code></td><td>VP8/H.264, incl. hardware encoders, everywhere</td><td>~+50% uplink; resolution switch needs a keyframe</td></tr>
<tr><td>SVC (VP9/AV1, e.g. <code>L3T3_KEY</code>)</td><td>One encode; less uplink; switch down without a keyframe</td><td>CPU-heavy on old phones; SFU parses the AV1 descriptor</td></tr>
</table>

**Choice:** simulcast `L1T3`; SVC when every client supports it (flag by version). Temporal layers drop 30 → 15 fps instantly, no keyframe.

- **BWE = GCC** (Google Congestion Control), run by the client on its uplink and by the SFU per receiver: rate = min(delay-based, loss-based). Delay trending up (a queue builds) → back off. Loss 2–10% → hold; &gt; 10% → A × (1 − 0.5p); &lt; 2% → +5%.
- **Layer selection:** budget = estimate − audio. Base layer for all in priority order (a frozen tile looks broken), then upgrade the top tile first. Down fast (~1 s), up slowly (~20% headroom): no flapping.

```
import java.util.*;

public class LayerAllocator {
    // priority: 0 = screen share, 1 = speaker, 2 = thumbnail; kbps[i] = bitrate of layer i (0 = 180p … 2 = 720p)
    record Sub(String pid, int priority, int[] kbps, int maxLayer) {}

    /** One receiver: a layer per remote video, -1 = paused. budget = BWE minus audio (kbps). */
    static Map<String, Integer> allocate(List<Sub> subs, int budget) {
        List<Sub> order = new ArrayList<>(subs);
        order.sort(Comparator.comparingInt(Sub::priority));
        Map<String, Integer> layer = new LinkedHashMap<>();
        for (Sub s : order) {                          // pass 1: base layer in priority order
            boolean fits = s.kbps()[0] <= budget;
            layer.put(s.pid(), fits ? 0 : -1);         // the least important tiles pause
            if (fits) budget -= s.kbps()[0];
        }
        for (boolean up = true; up; ) {                // pass 2: upgrade; restart so the top tile climbs first
            up = false;
            for (Sub s : order) {
                int cur = layer.get(s.pid());
                if (cur < 0 || cur >= s.maxLayer()) continue;
                int extra = s.kbps()[cur + 1] - s.kbps()[cur];
                if (extra <= budget) { layer.put(s.pid(), cur + 1); budget -= extra; up = true; break; }
            }
        }
        return layer;
    }
}
```

Tested, layers {150, 350, 1000} kbps: 2,200 → speaker 720p + 8 thumbnails at 180p; 1,000 → speaker 180p, 5 thumbnails, 3 paused. Plus a share {200, 600, 1250} at 2,200 → share and speaker 360p, share upgraded first.

</details>

<details>
<summary><strong>C. Global meetings: cascading SFUs and the latency budget</strong></summary>

> **Example** Priya in Mumbai talks to Tom in London. Her audio goes to the Mumbai SFU, crosses our backbone once (~55–65 ms) to the London SFU, which fans out locally: about 130–240 ms one way, inside the &lt; 300 ms cross-continent target.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>One SFU per meeting</td><td>Simple</td><td>Far users cross the public internet: delay, loss, jitter</td></tr>
<tr><td><b>Regional SFUs, relay mesh ✓</b> (usually 2–4 regions)</td><td>Short last mile; long haul on our backbone; one hop</td><td>Links grow with regions² (fine up to ~5)</td></tr>
<tr><td>Tree via a hub SFU</td><td>Fewer links; good for webinars</td><td>Two backbone hops between leaves</td></tr>
</table>

A **relay** is ICE + DTLS-SRTP between SFUs (Jitsi “relays”, formerly Octo); the remote SFU subscribes once, at the highest layer any local viewer needs.

<table>
<tr><th>One-way step (audio)</th><th>Same region</th><th>Mumbai ↔ London</th></tr>
<tr><td>Capture + Opus encode (20 ms frame + lookahead)</td><td>~25 ms</td><td>~25 ms</td></tr>
<tr><td>Last miles (client → SFU, SFU → client)</td><td>20–60 ms</td><td>20–60 ms</td></tr>
<tr><td>SFU forwarding</td><td>~1 ms</td><td>~2 ms (two SFUs)</td></tr>
<tr><td>SFU → SFU on the backbone</td><td>—</td><td>~55–65 ms</td></tr>
<tr><td>Jitter buffer + decode + playout</td><td>30–90 ms</td><td>30–90 ms</td></tr>
<tr><td><b>Total</b></td><td><b>~75–175 ms</b></td><td><b>~130–240 ms</b></td></tr>
</table>

Physics fixes the long haul; we cut the rest: UDP, nearest SFU, adaptive jitter buffer (~20 ms clean, 100+ ms jittery), our backbone.

</details>

<details>
<summary><strong>D. NAT traversal and TURN cost</strong></summary>

> **Example** A corporate firewall blocks UDP. ICE falls back to TCP 443 on the SFU, then to TURN over TLS 443, which looks like HTTPS. Plan for ~5% of users on a relay (≈ 1.9 Tbps), so TURN runs beside the SFUs at ~10% of their capacity.

<table>
<tr><th>Path (ICE priority order)</th><th>Good</th><th>Bad</th></tr>
<tr><td>UDP to the SFU (ICE-lite, public IP)</td><td>Lowest delay; no relay</td><td>Blocked on some corporate and guest networks</td></tr>
<tr><td>ICE-TCP to the SFU on 443</td><td>Skips the TURN hop</td><td>Head-of-line blocking on loss</td></tr>
<tr><td>TURN over UDP/TCP 3478</td><td>Through symmetric NATs</td><td>Extra hop and bandwidth</td></tr>
<tr><td>TURN over TLS 443 (<code>turns:</code>, looks like HTTPS)</td><td>Passes almost any proxy</td><td>TCP + TLS overhead; costliest</td></tr>
</table>

- **Trickle ICE** (RFC 8838): candidates go out as found. **Liveness:** ICE consent (~5 s checks, 30 s expiry, RFC 7675) is too slow, so 2 s without RTP/RTCP = “SFU gone”.
- **Credentials** (TURN REST): `username = "<expiry>:<pid>"`, `password = base64(HMAC-SHA1(secret, username))`; coturn `use-auth-secret`, stateless; two secrets overlap on rotation.
- **Cost:** TURN beside SFUs; bandwidth cap per credential (against leaks); relay share per ISP.

</details>

<details>
<summary><strong>E. Large meetings and webinars</strong></summary>

> **Example** A 100k-viewer all-hands: the panelists talk on the SFU, and a composer bot feeds LL-HLS to a CDN in ~200 ms parts, so viewers watch less than 5 s behind at CDN cost. A viewer promoted to speak joins the SFU.

**Up to 1,000 interactive** (Meet also caps at 1,000; past 500, view-only): see the 1,000-participant edge case.

<table>
<tr><th>Audience option</th><th>Good</th><th>Bad</th></tr>
<tr><td>WebRTC to every viewer (SFU tree)</td><td>Sub-second; instant promotion</td><td>SFU cost per viewer at 100k</td></tr>
<tr><td><b>LL-HLS via CDN ✓</b>: composer bot → ~200 ms CMAF parts</td><td>CDN-cheap; plays everywhere</td><td>Seconds behind; no talking back</td></tr>
<tr><td>Regular HLS: 6 s segments, start ~3 back</td><td>Simplest</td><td>~15–20 s behind: Q&amp;A breaks</td></tr>
</table>

**Choice:** panelists on the SFU, viewers on LL-HLS (Meet: 100k view-only on top editions); promoted viewers join the SFU; Q&amp;A via chat in slow mode; reactions summed per second.

</details>

<details>
<summary><strong>F. Recording</strong></summary>

> **Example** A 1-hour meeting is saved as raw tracks while live, which costs almost no CPU, then composed after the call on spot CPUs in ~5–10 min, inside the 15-min target. A live composite bot (Jitsi’s Jibri) would burn several cores for the whole hour.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Local: the host’s app records</td><td>No server cost; works with E2EE</td><td>Lost if the laptop dies; not shared</td></tr>
<tr><td>Live composite bot (Jitsi’s Jibri)</td><td>Ready at once; can stream</td><td>Several cores per meeting, all meeting long</td></tr>
<tr><td><b>Raw tracks + offline compose ✓</b></td><td>Cheap live; per-speaker audio; any layout</td><td>Ready minutes later; needs layout timeline, A/V sync</td></tr>
</table>

RTCP Sender Reports map RTP clocks to wall time for per-speaker lip-sync; coordinator events give the layout timeline. 1 hour composes in ~5–10 min on spot CPUs (target 15).

</details>

## 3.9 Edge cases

> **Remember:** bad networks are absorbed at the edges (**ICE fallbacks, FEC, a lower layer**), and **room state never lives on the SFU**, so a crash, a retry or a dropped socket costs seconds, not the meeting. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Bad networks</td></tr>
<tr><td>★ UDP blocked (corporate firewall)</td><td>No direct media path</td><td>ICE-TCP 443, then TURN TLS 443; QoS tags <code>turn-tls</code> per network</td></tr>
<tr><td>Wi-Fi → LTE switch</td><td>IP changes; path dies</td><td>ICE restart, same SFU, no rejoin; WebSocket resumes (<code>resume_token</code>)</td></tr>
<tr><td>★ Burst loss (10–20%)</td><td>Choppy audio, frozen video</td><td>Opus FEC + jitter buffer, NACK, GCC cuts rate; lower layer or 15 fps</td></tr>
<tr><td>Signaling drops, media fine</td><td>Missed events</td><td>Resume from <code>last_version</code>: room log or snapshot</td></tr>
<tr class="grp"><td colspan="3">Crashes, retries and races</td></tr>
<tr><td>★ SFU crashes</td><td>Its users freeze</td><td>Flow D: ~3–4 s gap, room state intact</td></tr>
<tr><td>★ Join retried after timeout</td><td>“Ghost” duplicate</td><td>Same Idempotency-Key → same <code>pid</code>; dead tab expires in 60 s (HEXPIRE)</td></tr>
<tr><td>Host mutes X as X unmutes</td><td>Who wins?</td><td>Ordered by room version; force-mute wins, SFU drops X’s audio</td></tr>
<tr class="grp"><td colspan="3">Big rooms and heavy media</td></tr>
<tr><td>★ Everyone unmutes</td><td>Audio download explodes</td><td>Only the 3 loudest (RFC 6464): ≤ 150 kbps per receiver</td></tr>
<tr><td>1,000 participants</td><td>Roster storm; too many streams</td><td>Visible tiles only, last-N video, top-3 audio, several SFUs, paged roster, 250 ms deltas; late joiners muted, video off</td></tr>
<tr><td>High-res screen share</td><td>Blurry text or blown budget</td><td><code>contentHint: "text"</code>: full resolution, ~5 fps; beats thumbnails</td></tr>
<tr><td>Audio/video drift</td><td>Lips ahead of sound</td><td>RTCP SRs map RTP clocks to wall time; SFU rewrites SRs consistently; composer uses the same mapping</td></tr>
<tr class="grp"><td colspan="3">Devices and codecs</td></tr>
<tr><td>Low-end device; app in background</td><td>Can’t decode 25 tiles; camera stopped</td><td>Fewer tiles, lower layers, hardware H.264; background: video off, audio on (CallKit / foreground service)</td></tr>
<tr><td>Browser lacks a codec</td><td>Can’t decode AV1</td><td>VP8 + H.264 mandatory (RFC 7742): best shared codec; renegotiate to add VP8 for a late joiner</td></tr>
<tr class="grp"><td colspan="3">Hosts and meeting rules</td></tr>
<tr><td>Host leaves</td><td>No one can admit or mute</td><td>Co-host, else longest-present signed-in member of the host’s account</td></tr>
<tr><td>Recurring meeting over DST</td><td>Sessions mix; 9:00 drifts</td><td>New <code>instance_id</code> per start; RRULE + IANA zone in local time</td></tr>
<tr class="grp"><td colspan="3">Safety and privacy</td></tr>
<tr><td>★ Zoombombing (leaked link, number scanning)</td><td>Strangers disrupt</td><td>Passcode default, waiting room, lock, remove + ban, signed-in only, per-IP/number limits, CAPTCHA</td></tr>
<tr><td>Recording consent</td><td>Recorded unknowingly</td><td>Banner + audio notice to all, incl. late joiners and phones; “consent to stay” where all-party consent is law</td></tr>
<tr><td>E2EE meeting</td><td>Server can’t see media</td><td>SFrame (RFC 9605); SFU routes on readable header extensions; no recording, captions, streaming (as in Zoom)</td></tr>
</table>

## 3.10 Scaling and bottlenecks

> **Remember:** the **SFU fleet** hits its limit first: packets/s and egress, which is also the #1 cost, so we cut bytes per receiver. The control tiers scale by adding nodes and shards.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>SFU</b></td><td><b>Packets/s, SRTP, egress</b>: 65k hosts and the egress bill at 10×; site power and peering at 100×</td><td>SVC/AV1, pause unwatched layers, batched UDP sends</td><td>Own sites + IX peering</td></tr>
<tr><td>Signaling</td><td>Fan-out: big-room roster storms, before connection count</td><td>Batch and page deltas</td><td>Speaker hints on the data channel</td></tr>
<tr><td>Coordinator</td><td>One owner per meeting (hot key): a 100k webinar if viewers were in the roster</td><td>Count viewers; Q&amp;A in chat</td><td>More nodes, fewer of the 4,096 shards each</td></tr>
<tr><td>Join path</td><td>:00 bursts: cache misses on a 10:00 all-hands</td><td>Single-flight + stale-while-revalidate</td><td>Pre-warm</td></tr>
<tr><td>Redis</td><td>Room writes: mute storms in huge rooms</td><td>≤ 1 checkpoint per room per 100 ms</td><td>More nodes</td></tr>
<tr><td>Recording / captions</td><td>Storage (60 PB/year); GPU supply at peak</td><td>Raw tracks + spot compose, tiering, retention</td><td>Captions on the dominant speaker only</td></tr>
<tr><td>QoS</td><td>Ingest: ClickHouse disk</td><td colspan="2">Sample healthy sessions at 10%, keep all bad ones</td></tr>
</table>

- **Hot spots:** huge meetings span SFUs; chat bucketed by hour; Kafka keyed by instance (≤ ~1k events/s per meeting); small Redis slots (§5).
- **Caches:** settings in Redis (60 s), JWKS on gateways and SFUs, the SFU’s NACK cache, CDN for recordings and HLS.
- **Multi-region:** media and signaling **active-active** in ~20 regions; coordinator and room state in the **home region** (residency zones, each paired with a failover region). Metadata **active-passive**: primary + sync standby in another zone + async replica in the pair (eu-west ↔ eu-central).
- **Cost, in order:** SFU egress, TURN egress, recording storage, ASR GPUs, compose CPU.

## 3.11 Failures and recovery

> **Remember:** the call survives because **media and room state live apart**: a dead SFU is a 3–4 s migrate, a dead coordinator pauses only host commands, and a dead signaling node is a reconnect. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Media path</td></tr>
<tr><td>★ One SFU host</td><td>3–4 s freeze</td><td>Sweep (<code>last_hb</code> &gt; 3 s); client media_timeout</td><td>Flow D; bots re-subscribe</td></tr>
<tr><td>★ A whole region</td><td>Calls drop; joins fail</td><td>GeoDNS health checks; synthetic calls</td><td>GeoDNS moves joins; clients reconnect to the next region. Home-region shards move to its pair, rebuilt from resumes, SFUs, replicated settings</td></tr>
<tr><td>TURN overload or DDoS</td><td>Relayed users can’t connect</td><td>Allocation failures</td><td>Anycast, per-credential caps, short-lived credentials</td></tr>
<tr class="grp"><td colspan="4">Control and data</td></tr>
<tr><td>Signaling node</td><td>No control events 1–3 s</td><td>LB health checks</td><td>Reconnect and resume; media never stopped</td></tr>
<tr><td>★ Coordinator; stale owner (split brain)</td><td>Host commands pause ~10 s</td><td>etcd lease expiry</td><td>Higher-epoch owners take its shards; old owner stops at its local lease deadline; late writes → STALE_EPOCH</td></tr>
<tr><td>Redis failover loses writes</td><td>Seconds of room changes</td><td>Failover event</td><td>Coordinator memory is primary: re-checkpoints, re-raises the epoch</td></tr>
<tr><td>Postgres primary</td><td>Edits fail ~30 s; joins use cache</td><td>Patroni health checks</td><td>Promote sync standby (RPO 0); region loss → paired replica (RPO seconds)</td></tr>
<tr><td>Cache stampede (10:00 all-hands)</td><td>Slow joins, DB load</td><td>Miss rate per key</td><td>Single-flight; serve stale up to 5 min</td></tr>
<tr class="grp"><td colspan="4">Async work and outside providers</td></tr>
<tr><td>ASR GPUs saturated</td><td>Captions late or missing</td><td>Caption p95 &gt; 2 s</td><td>New sessions get “unavailable”; never slow the call</td></tr>
<tr><td>Recording-job backlog</td><td>Recordings late</td><td>Consumer lag</td><td>Autoscale spot workers; jobs are durable</td></tr>
<tr><td>Poison message (corrupt chunk)</td><td>One recording stuck</td><td>DLQ alert</td><td>3 retries → DLQ; deliver with the gap noted</td></tr>
<tr><td>SIP carrier or calendar down</td><td>Dial-in or sync fails</td><td>Success rate per provider</td><td>Second carrier; calendar re-sync with sync tokens</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>★ Bad SFU or SDK release</td><td>Freezes, audio dropouts</td><td>Canary freeze rate, MOS, join success</td><td>1% canary per region; auto-rollback; drain first</td></tr>
<tr><td>Recordings deleted (bug, attacker)</td><td>Data loss</td><td>Delete-rate anomaly; audit log</td><td>Versioning + 7-day soft delete; Object Lock for legal hold</td></tr>
</table>

## 3.12 Security, privacy and observability

> **Remember:** join tokens are **single-use, 5 minutes and scoped to one meeting**; **all media is encrypted** (DTLS-SRTP), with E2EE opt-in; one trace runs gateway → SFU for every call.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>SSO; guests only if allowed. Join tokens: single-use, 5 min, scoped to one meeting, role and capabilities. The coordinator checks roles per host command; the SFU enforces force-mute and obeys only coordinators (mTLS).</td></tr>
<tr><td>Isolation</td><td><code>account_id</code> on every row; per-account KMS keys for recordings; OpenSearch routing + ACL.</td></tr>
<tr><td>Encryption</td><td>DTLS-SRTP on all media (mandatory in WebRTC), cascades included; TLS 1.3 outside, mTLS inside; optional E2EE (SFrame, MLS group keys).</td></tr>
<tr><td>Secrets and abuse</td><td>TURN secrets and signing keys in KMS/HSM, rotated with overlap; join limits per IP and number; chat 1 msg/s per user; report + ban.</td></tr>
<tr><td>Personal data</td><td>Names, emails, IPs, voices, faces, transcripts. Recordings per account policy, chat 30 d, attendance 1 year, QoS 30 d (pseudonymous).</td></tr>
<tr><td>Erasure and audit</td><td><b>GDPR erasure</b> deletes the user’s data and hosted recordings and scrubs their name from chat and attendance; others’ recordings are their admin’s call. <b>Audit log</b> (admin changes, recording views, host actions) on WORM storage.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Join success · first audio</td><td>≥ 99.9% · p95 &lt; 3 s</td></tr>
<tr><td>In-region one-way audio</td><td>p95 &lt; 200 ms</td></tr>
<tr><td>Video freeze</td><td>&lt; 1% of watched seconds</td></tr>
<tr><td>SFU failover gap · recording ready</td><td>p95 &lt; 5 s · p95 &lt; 15 min</td></tr>
</table>

Watch: join funnel; ICE failures, relay share; RTT, jitter, loss by region and ASN (ISP network); freezes, MOS; SFU packets/s, egress; Kafka lag; caption latency. One OpenTelemetry trace gateway → SFU; a per-call quality timeline. **Alerts:** join success −1% in 5 min, ICE failures spiking on one ISP, SFU packets/s &gt; 80%, freezes up after a deploy.

## 3.13 Trade-offs and alternatives

> **Remember:** **forward, don’t mix** (an SFU, not an MCU), and keep **one writer per live meeting**; the price is leases, fencing and ~100 ms more control latency for far-away users.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Media topology</td><td>SFU (+ P2P for 1:1)</td><td>MCU</td><td>No transcoding, lower delay, per-receiver quality; mix only phone audio</td></tr>
<tr><td>Live state</td><td>Single-writer coordinator, home region</td><td>Shared rows + locks</td><td>Ordered, race-free, in-jurisdiction; costs leases, fencing, ~100 ms more control latency far away</td></tr>
<tr><td>Meetings DB</td><td>Postgres per home region</td><td>Spanner / CockroachDB</td><td>Residency, simple ops; Spanner if you need multi-region writes</td></tr>
<tr><td>Recording</td><td>Raw tracks + offline compose</td><td>Live composite</td><td>Far cheaper live; ready minutes later</td></tr>
<tr><td>Webinar audience</td><td>LL-HLS on a CDN</td><td>WebRTC to all</td><td>CDN cost at 100k; seconds of delay are fine for watching</td></tr>
<tr><td>Encryption default</td><td>DTLS-SRTP; E2EE opt-in</td><td>Always E2EE</td><td>Recording, captions, phones need server access</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, open-source SFU (mediasoup, LiveKit or Jitsi), coturn, VP8 simulcast, one coordinator on Redis, Postgres, live-composite recording, ≤ 100 per meeting</td><td>~20 regions with cascades, SVC/AV1, sharded coordinators with etcd fencing, raw-track recording, captions, SIP, LL-HLS webinars, QoS guardrails, residency, E2EE, and a custom SFU once egress and packets/s dominate the bill</td></tr>
</table>

## 3.14 Follow-ups to expect

> 8 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Pick the SFU region?”</td><td>GeoIP gives 2–3 candidates; the client pings their STUN servers while joining; the allocator takes the lowest-RTT region with capacity (Zoom: geolocation → nearest zone, whose controllers assign a media router).</td></tr>
<tr><td>“Why not media over TCP or WebSockets?”</td><td>TCP holds later packets until a lost one is resent. A packet 300 ms late is worse than a lost one, which FEC and the jitter buffer hide.</td></tr>
<tr><td>“E2EE with an SFU?”</td><td>See the E2EE edge case; keys come from an MLS group, and phone mixing is off too.</td></tr>
<tr><td>“Most calls are 1:1. Cheaper?”</td><td>P2P, moving to the SFU when a third joins (8A).</td></tr>
<tr><td>“Breakout rooms?”</td><td>Child sessions of the same coordinator; moving someone is a subscription change on the same SFU, no new ICE.</td></tr>
<tr><td>“AI summaries?”</td><td>A <code>recording.ready</code> consumer sends the transcript to an LLM service (<a data-case-target="d-llm_serving" href="#content/41_system_design_cases_ai">#AI1 LLM serving</a>); opt-in, same retention, off the live path.</td></tr>
<tr><td>“Ship SFU changes safely?”</td><td>Drain-based deploys, 1% canary per region, auto-rollback when freeze rate, MOS or join success drops vs control.</td></tr>
<tr><td>“Ring a phone for a 1:1 call?”</td><td>A VoIP push (PushKit + CallKit on iOS, high-priority FCM on Android) wakes the app, which joins like any client.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: video\_conferencing](diagrams/case35_source_3_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the join flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [ITU-T G.114](https://www.itu.int/rec/T-REC-G.114) · [Jitsi Videobridge relays (Octo)](https://github.com/jitsi/jitsi-videobridge/blob/master/doc/relay.md) · [Zoom BCDR whitepaper (MMRs, zone controllers, P2P)](https://library.zoom.com/admin-corner/architecture-and-design/bcdr-whitepaper) · [Zoom E2EE limits](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=0065408) · [Google Congestion Control draft](https://www.ietf.org/archive/id/draft-ietf-rmcat-gcc-02.txt) · [Google Meet limits](https://support.google.com/meethardware/answer/10037875) · [Apple LL-HLS](https://developer.apple.com/documentation/http-live-streaming/enabling-low-latency-http-live-streaming-hls)

<!-- source-case-end:d-video_conferencing -->

## 3.15 Additional practice checkpoints

### Whiteboard Rehearsal

Use the [shared rehearsal method](#diagram-reading-and-rehearsal). Draw signaling first,
then a differently labeled media path; point out where TURN changes that path.

![Video Conferencing (Zoom / Google Meet) — whiteboard rehearsal sketch](diagrams/video_conf_whiteboard.svg)

The sketch is a simplified reference. It does not show every ICE candidate or the receiver's
buffering policy; use the corrected mechanism in Deep Dive for transport fallbacks.

### Try It — latency is a budget, not a transport label

Allocate 20 ms capture/encode, 25 ms upload, 5 ms SFU processing, 25 ms download, 40 ms
jitter buffering, and 20 ms decode/render. What is the planned one-way latency? How much
room remains under 200 ms? What changes when a corporate firewall blocks UDP?

<details>
<summary>Show worked answer</summary>

The allocated path totals **135 ms**, leaving **65 ms** for variation and unallocated work.
These are stage budgets, not a mathematical identity that lets you add measured independent
p99 percentiles. Measure end-to-end tails and loss as well.

Use ICE and a TURN TCP/TLS client leg on the restricted network. Account for relay distance
and transport head-of-line blocking; reduce video layers or fall back to audio when needed.
Do not promise that the original 200 ms target survives every network.

**Changed requirement:** render 16 thumbnails rather than eight. With the same 0.15 Mbps
thumbnail rate, video downlink grows by `8 × 0.15 = 1.2 Mbps` per viewer before extra audio.
The sender's fixed simulcast stack does not grow with receiver count, but SFU egress does.

</details>

---

<a id="cs4"></a>
<a id="d-collab_editor"></a>
<a id="case-study-4"></a>

# Case 4 — Collaborative Editor (Google Docs)

> **Google priority:** ★★ · **Difficulty:** Hard · **Frequency:** Common · **Time budget:** ~40 min

> **Study focus:** Ch 35 · Real-time

> **In short:** Many people edit one doc at once; every screen ends up the same, and your own typing never waits. Hard parts: **merging edits typed at the same moment** (OT), **one server that orders each doc’s edits**, safely replaced if it crashes, and **history, offline and permissions** on a log growing ~3.5 TB/day.

> **In plain words:** One notebook, one scribe. Everyone writes on their own copy (**Editor**) and hands changes to the scribe (**Doc session owner**), who orders them, shifts any whose place moved, and logs them in a numbered ledger (**Op log**). The front desk (**Shard manager**) issues numbered badges; the ledger refuses old ones, so a dozing scribe can’t write.

> **Say this first:** “Your editor shows typing at once and sends ops over a WebSocket to the doc’s one **owner**. The owner shifts each op past edits it hadn’t seen (OT), numbers it, and saves it only if its **epoch** still holds, so a paused old owner can’t write. Then it acks and broadcasts. Kafka feeds snapshots (for fast opens), search and @mentions, off this path.”

### Words to know

| Term | Meaning |
|---|---|
| OT | operational transformation: shift an edit’s position past edits it hadn’t seen, so every copy ends up the same |
| Epoch | a number that rises each time a doc gets a new owner (57 → 58); the lease generation |
| CRDT | the alternative to OT: every character gets a unique id, so copies merge without a central server |
| Slice | a fixed bucket of docs (hash of docId mod 16,384); owners move slices, not single docs |
| WCU | write capacity unit, how DynamoDB bills writes; each item in a transaction costs 2 |
| Rev | the doc’s version number; each saved op gets the next one (18343 → 18344) |
| Fence | the log refuses any write with an older epoch, so a paused old owner can’t fork the doc |
| Lease | an owner’s 10 s claim on its slices, kept in etcd and renewed every 3 s |
| Seal | a new owner’s first write: it stores its epoch in `doc_head` before reading the doc |

## 4.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Docs:</b> create and edit rich text (styles, lists, tables, images) · import/export .docx, PDF</td><td><b>Scale:</b> 1B docs · 100M daily users · <b>5M concurrent sockets</b></td></tr>
<tr><td><b>Real-time:</b> co-editing, live cursors, who is here</td><td><b>Speed:</b> own keystroke 0 ms · others see it <b>&lt; 200 ms p95</b> in-region, &lt; 500 ms cross-continent</td></tr>
<tr><td><b>Share</b> with user, group, domain or link: owner / editor / commenter / viewer</td><td><b>Safety:</b> an acked edit is <b>never lost</b> (losing a whole region costs at most ~1 s of edits) · all copies converge</td></tr>
<tr><td><b>Comments</b> anchored to text, @mentions</td><td><b>Availability:</b> editing 99.95% · opening 99.99%</td></tr>
<tr><td><b>History</b> (browse, name, restore) · <b>offline</b> editing · <b>search</b> my docs</td><td><b>Limits:</b> 100 interactive users per doc (Google Docs’ limit), more as viewers · ~1M chars per doc</td></tr>
<tr><td><i>Nice:</i> suggestion mode, publish to web, “who viewed”</td><td><b>Retention:</b> 30 days of offline edits and keystroke history</td></tr>
</table>

Out of scope: Sheets/Slides, spelling/AI, end-to-end encryption (see follow-ups), file storage (<a href="#content/36_system_design_cases_search_media" data-case-target="d-file_sync">#11 File sync</a>). **Ask:** online- or offline-first (picks OT vs CRDT)? 100 or 10,000 people per doc? How old can offline edits and history be? Global? Residency, audit, legal hold?

## 4.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sockets</b></td><td>100M daily users × 30 min a day → <b>5M</b> open at peak</td><td>own gateway tier: 50k per node, run 200</td></tr>
<tr><td><b>Open docs</b></td><td>~3M docs × ~200 KB ≈ <b>600 GB</b> in owner memory</td><td>~150 owners; move slices, not docs</td></tr>
<tr><td><b>Ops in</b></td><td>5M sockets × 6% typing × ~2 msgs/s ≈ <b>600k/s peak</b> (~230k/s avg, 20B/day)</td><td>owner CPU is cheap; the store is hard</td></tr>
<tr><td><b>Op log writes</b></td><td>ops batch into ~500k appends/s (group commit) × 4 WCU ≈ <b>2M WCU</b> at peak</td><td>the biggest bill (v2 cuts it)</td></tr>
<tr><td><b>Op log size</b></td><td>~3.5 TB/day × 35 days ≈ <b>120 TB</b></td><td>horizontal writes, free TTL deletes</td></tr>
<tr><td><b>Snapshots</b></td><td>~80M a day × 50 KB; 2 kept per doc ≈ <b>100 TB</b></td><td>S3 (DynamoDB items cap at 400 KB)</td></tr>
<tr><td><b>Latency</b></td><td>20 ms in + 1 ms owner + ~10 ms save + 20 ms out ≈ <b>50–80 ms</b></td><td>saving before broadcast is affordable</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: fan-out, history, metadata and ACLs, search…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sockets</b></td><td>100M DAU × 30 min ÷ 24 h ≈ 2.1M; peak ×2.5 ≈ <b>5M</b></td><td>50k/node → 100 gateways, run 200: own tier</td></tr>
<tr><td><b>Open docs</b></td><td>~3M × ~200 KB (doc + last 1,000 ops + sessions) ≈ 600 GB</td><td>~150 owners; 16,384 slices (~110/node): move slices, not docs</td></tr>
<tr><td><b>Ops in</b></td><td>6% typing × ~2 msgs/s ≈ <b>600k/s peak</b>. Check: 20M docs × 1,000 ops = 20B/day ≈ 230k/s avg ✓</td><td>owner CPU is cheap; the store is hard</td></tr>
<tr><td><b>Fan-out</b></td><td>~1.5 other clients per doc + cursors ≈ 2.5M msgs/s ≈ 12k/s per gateway</td><td>fan out at the gateways</td></tr>
<tr><td><b>Op log writes</b></td><td>~500k appends/s peak, ~200k/s avg (17B/day) × 4 WCU (2 items × 2 write capacity units)</td><td><b>~2M WCU peak</b>: the biggest bill (v2 cuts it)</td></tr>
<tr><td><b>Op log size</b></td><td>17B × ~200 B ≈ 3.5 TB/day × 35 days ≈ <b>120 TB</b></td><td>horizontal writes, free TTL deletes</td></tr>
<tr><td><b>Snapshots</b></td><td>20B ÷ 500 + ~40M on idle ≈ 80M/day × 50 KB ≈ 4 TB/day; 2 per doc = <b>100 TB</b></td><td>S3 (DynamoDB items cap at 400 KB)</td></tr>
<tr><td><b>History</b></td><td>20M docs × 2 sessions × 5 KB ≈ 200 GB/day</td><td>delta checkpoints</td></tr>
<tr><td><b>Metadata, ACLs</b></td><td>1 TB · ~5B tuples (500 GB) · ~100k checks/s peak</td><td>distributed SQL + check caches</td></tr>
<tr><td><b>Search</b></td><td>10 TB of text</td><td>debounced indexing</td></tr>
<tr><td><b>Latency</b></td><td>20 ms in + 1 ms owner + ~10 ms DynamoDB + 20 ms out ≈ 50–80 ms</td><td>“durable before broadcast” is affordable</td></tr>
</table>

</details>

## 4.3 Approach — the key ideas

- **Local first:** keystrokes show at once. One batch of ops is in flight; the rest wait in a buffer until it is acked.
- **One owner per doc:** the **session owner** stamps each op with the next **rev**, so the transform only ever has to merge two ops at a time.
- **OT on both sides:** an op made on rev 41 that reaches head 43 is shifted past 42 and 43. Clients do the same (Google Docs since 2010).
- **Fenced log before ack:** an append lands only if `doc_head` still holds this owner’s **epoch**; only then is the edit acked. A paused old owner is refused.
- **Snapshot + tail** for fast opens: load the latest snapshot plus the few ops after it. **Three planes** (real-time, REST, background) scale and fail separately.

## 4.4 High-level design

![High-level design: collab\_editor](diagrams/case35_source_4_01.svg)

*Read it left to right: Alice’s op reaches the doc’s one owner (①–②), which transforms it and gives it the next rev (③), saves it only if its epoch still holds (④), then acks Alice and fans out to Bob (⑤); the change stream feeds snapshots, search and @mentions (⑥). The red numbers match the walk-through below.*

**Example walk-through:** Alice and Bob are editing doc `d_7Qx2`. The head is rev 18343 and its owner holds epoch 58. Alice types “Hello” at position 120, but her editor has only seen rev 18341: Bob’s last two edits are still on their way to her.

1. **Alice’s editor → WebSocket gateway:** “Hello” shows at once. Client `c_9f3` sends op 112, based on rev 18341; anything else she types waits for its ack.
2. **Gateway → owner:** the gateway hashes `d_7Qx2` to its slice and forwards the op to the server holding that slice’s lease.
3. **Owner:** `(c_9f3, 112)` is new, not a resend, and her cached role is editor. Her op is shifted past Bob’s revs 18342–18343 and gets **rev 18344**.
4. **Owner → Op log:** one DynamoDB transaction saves rev 18344 only if `doc_head` still says epoch 58, rev 18343. An old epoch-57 owner would be refused.
5. **Ack and broadcast:** only after the save, Alice gets the ack (rev 18344). Bob’s editor shifts it past his pending ops and shows “Hello” (p95 &lt; 200 ms).
6. **Background:** DynamoDB Streams copy the op to Kafka. A worker saves an S3 snapshot every 500 ops; the indexer re-indexes the text at most every 2 min.

<details>
<summary><strong>Every part in detail: the full diagram and a 23-part table</strong></summary>

![Collaborative editor: one fenced sequencer per doc, durable op log, async snapshots/search/notify](diagrams/case35_source_4_02.svg)

*Real-time path on top; REST services below, each with its own SQL database; the op log’s change stream and the SQL outbox feed Kafka.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Editor client</td><td>Applies keystrokes locally, sends one batch at a time and transforms incoming ops past its pending ones. Undoes only its own ops; reconnects with jitter; works offline.</td><td>Hides network latency.</td><td>IndexedDB: doc, pending ops</td></tr>
<tr><td>GeoDNS + L4 LB <i>(not drawn)</i></td><td>Picks the nearest healthy region and spreads TCP over gateways.</td><td>L4: sockets dodge L7 idle timeouts.</td><td>Managed</td></tr>
<tr><td>CDN</td><td>Serves the editor bundle, signed image URLs and published-to-web pages.</td><td>Static bytes skip our servers.</td><td>Edge PoPs</td></tr>
<tr><td>API gateway</td><td>Verifies the JWT on each REST call, rate-limits, routes.</td><td>One front door.</td><td>Envoy-class, stateless · Redis buckets (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>WebSocket gateway</td><td>Holds sockets; forwards a doc’s messages to its owner and fans the replies out locally.</td><td>Owners move without dropping sockets.</td><td>~50k sockets/node (as <a href="#d-chat">#2</a>)</td></tr>
<tr><td>Auth service</td><td>Signs users in via SSO (OIDC/SAML); issues 15-min JWTs, refresh tokens, single-use socket tickets.</td><td>Gateways verify JWTs locally.</td><td>Stateless · sessions; keys in KMS</td></tr>
<tr class="grp"><td colspan="4">Real-time path</td></tr>
<tr><td>Shard manager</td><td>Maps docId → slice (hash mod 16,384) → owner as a lease; each move raises the generation.</td><td>One owner per doc; stale ones get fenced.</td><td>etcd leases + watches · scales with assignments, not ops</td></tr>
<tr><td>Doc session owner</td><td>The sequencer: dedupes each op, checks the role, transforms it past missed ops, assigns the next rev, appends with the epoch check, then acks and broadcasts.</td><td>OT needs only TP1; “acked” = “saved”.</td><td>Memory: doc, last 1,000 ops, roles · slices per node</td></tr>
<tr><td>Presence relay</td><td>Forwards cursors and who-is-here, latest per user every 100 ms; expires them after 30 s.</td><td>Keeps lossy traffic off the sequencer.</td><td>In memory · own slice map</td></tr>
<tr class="grp"><td colspan="4">Services (REST)</td></tr>
<tr><td>Doc metadata</td><td>Creates, renames, moves and trashes docs; lists folder, recent and shared docs; accepts export jobs (like Drive’s <code>files.export</code>).</td><td>Listings need SQL indexes.</td><td><code>documents</code>, <code>user_docs</code>, outbox</td></tr>
<tr><td>Permissions</td><td>Answers <code>check(doc, user)</code> from tuples; handles shares, link/domain access and folder inheritance; pushes revokes live.</td><td>One truth at ~100k checks/s.</td><td>Zanzibar model · check cache</td></tr>
<tr><td>Comments</td><td>Stores threads, replies, @mentions and their state; writes each reply with its outbox row in one transaction.</td><td>No dual writes.</td><td>Threads, mentions, outbox</td></tr>
<tr><td>Version history</td><td>Lists, shows and names revisions; restores via a RESTORE record sent through the owner.</td><td>Old versions built on demand.</td><td><code>doc_versions</code></td></tr>
<tr><td>Assets <i>(not drawn)</i></td><td>Issues pre-signed uploads, checks type and size, scans for malware, returns signed CDN URLs.</td><td>Bytes skip our servers.</td><td>Asset rows · bytes in S3</td></tr>
<tr class="grp"><td colspan="4">Async: Kafka and workers</td></tr>
<tr><td>Kafka</td><td>Event backbone (§6) with retry topics and a DLQ, fed by DynamoDB Streams and outbox CDC (change data capture).</td><td>Events only from committed data.</td><td>By docId · 1–7 days</td></tr>
<tr><td>Snapshot &amp; compaction worker</td><td>Every 500 ops or 5 min idle, snapshots to S3 and checks the owner’s hash; turns old ops into checkpoints before TTL.</td><td>Keeps CPU off the hot path; re-checks OT determinism.</td><td>Scales by partitions</td></tr>
<tr><td>Purge &amp; sweeper jobs <i>(not drawn)</i></td><td>On <code>doc.lifecycle</code>, purge S3, op log, index and comments 30 days after trash or on erasure; drop orphan marks after 24 h; skip legal holds.</td><td>Keeps deletion promises.</td><td>Idempotent · job cursors</td></tr>
<tr><td>Search indexer + API</td><td>Re-indexes text and readers at most every 2 min per doc; queries filter by the caller’s principals, top hits re-checked.</td><td>Full text + ACL in one query.</td><td>OpenSearch</td></tr>
<tr><td>Notification service</td><td>Sends @mention, share and digest emails and pushes after preference checks and dedupe.</td><td>Reuses <a href="#d-notification">#1</a>.</td><td>SES, FCM, APNs</td></tr>
<tr><td>Import / export workers</td><td>Convert .docx/PDF to and from the doc model (snapshot + tail), idempotent by jobId.</td><td>CPU-heavy: own pool.</td><td>S3 for 24 h · queue depth</td></tr>
<tr class="grp"><td colspan="4">Platform <i>(not drawn)</i></td></tr>
<tr><td>Audit &amp; analytics</td><td>Records views, shares and downloads; admin search; metrics.</td><td>Cheap multi-year retention.</td><td>BigQuery / ClickHouse</td></tr>
<tr><td>Admin &amp; T&amp;S console</td><td>Sets sharing policy, residency, legal hold; takes down abuse via the Permissions and Metadata APIs.</td><td>Audited, live at once.</td><td>Internal</td></tr>
<tr><td>Control plane + observability</td><td>Feature flags (OT and protocol versions), config, metrics, logs, traces.</td><td>Roll OT changes by flag.</td><td>Prometheus · OpenTelemetry, no doc text</td></tr>
</table>

</details>

## 4.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Op log + doc head</td><td>DynamoDB (or Bigtable, Cosmos DB)</td><td>Range reads by (docId, rev), conditional transactions for the fence, horizontal writes, free TTL deletes; Figma uses it. <i>Not Cassandra:</i> a Paxos lightweight transaction (LWT, 4 round trips) per append. <i>Not sharded Postgres:</i> ~100 shards, delete bloat at 3.5 TB/day.</td></tr>
<tr><td>Snapshots, checkpoints, images</td><td>S3 / GCS</td><td>Any size, cheap, 11 nines. <i>Not DynamoDB:</i> 400 KB items, ~10× <code>&#36;</code>/GB.</td></tr>
<tr><td>Metadata, ACLs, comments, versions</td><td>Spanner / CockroachDB, a DB per service</td><td>Transactions, indexes, auto-sharding, multi-region; timestamp reads make Zanzibar tokens cheap. <i>Sharded Postgres:</i> fine for v1; cross-shard moves hurt. <i>Neo4j:</i> hard globally at 5B edges, 100k checks/s.</td></tr>
<tr><td>Search</td><td>OpenSearch</td><td>Text + reader filter. <i>Not Postgres FTS</i> at 10 TB.</td></tr>
<tr><td>Leases, slice map</td><td>etcd</td><td>Linearizable, rising revision. <i>Not a Redis lock</i> (set-if-absent with expiry): no fencing token.</td></tr>
<tr><td>Presence</td><td>Relay memory</td><td>Throwaway. <i>Not Redis pub/sub:</i> an extra hop.</td></tr>
<tr><td>Events · audit</td><td>Kafka · BigQuery/ClickHouse</td><td>Replay · columnar scans. <i>Not SQS</i> (no replay); <i>not OpenSearch</i> (costly for years).</td></tr>
</table>

**doc\_ops** · DynamoDB

PK `docId`, SK `toRev` · no local secondary indexes · TTL 35 days

<table>
<tr><td>fromRev, toRev</td><td>one committed batch (group commit)</td></tr>
<tr><td>epoch</td><td>the writer’s epoch (lease generation)</td></tr>
<tr><td>ops[]</td><td>clientId, clientSeq, baseRev, op · ≤ 64 KB</td></tr>
<tr><td>hash</td><td>owner’s doc hash every 100 revs</td></tr>
</table>

Tail read: `toRev > :since`, `ConsistentRead`.

**doc\_head · doc\_snap** · DynamoDB

PK `docId` · two tables

<table>
<tr><td>epoch</td><td>fencing token: who may write</td></tr>
<tr><td>rev</td><td>head; set only by the owner</td></tr>
<tr><td>snapshotRev, Key</td><td>set only by the snapshot worker</td></tr>
</table>

Separate items, so the worker never conflicts with appends.

**documents · user\_docs** · Dist. SQL

PK `doc_id` · index (parent\_id, updated\_at) · user\_docs PK (user\_id, doc\_id)

<table>
<tr><td>home_region</td><td>where owner + op log live</td></tr>
<tr><td>state</td><td>active · trashed · purging</td></tr>
<tr><td>last_opened_at</td><td>recent, shared with me</td></tr>
</table>

Plus **export\_jobs** and an **outbox**.

**relation\_tuples** · Dist. SQL

PK (object, relation, subject) · index (subject, object)

<table>
<tr><td>object</td><td><code>doc:d_7Qx2</code>, <code>folder:f_9</code></td></tr>
<tr><td>relation</td><td>editor, viewer, parent…</td></tr>
<tr><td>subject</td><td><code>user:u_7</code>, <code>group:eng#member</code></td></tr>
</table>

`check()` = prefix reads on one object.

**comments · doc\_versions** · Dist. SQL

PK (doc\_id, thread\_id, comment\_id) · (doc\_id, rev)

<table>
<tr><td>status</td><td>open · resolved · orphaned</td></tr>
<tr><td>quoted_text</td><td>shown if the text is deleted</td></tr>
<tr><td>kind</td><td>auto · named · restore</td></tr>
<tr><td>delta_base_rev</td><td>NULL = full copy</td></tr>
</table>

The anchor is a mark in the doc. Plus **comment\_mentions** by user.

**S3 · OpenSearch · IndexedDB** · mixed

<table>
<tr><td>snap/{doc}/{rev}</td><td>latest 2 per doc, ~50 KB</td></tr>
<tr><td>ckpt/{doc}/{rev}</td><td>~5 KB delta; full every 20th</td></tr>
<tr><td>docs index</td><td>text + readers[], ~500 shards</td></tr>
<tr><td>IndexedDB</td><td>snapshot + pending ops</td></tr>
</table>

<details>
<summary><strong>Show full schemas (DynamoDB items, SQL DDL, S3 / OpenSearch / IndexedDB layout)</strong></summary>

```
// doc_head: PK docId. Updated by every append, and only by the owner.
{ "docId": "d_7Qx2", "epoch": 58, "rev": 18343 }  // epoch = fencing token: generation allowed to write

// doc_snap: PK docId. Written only by the snapshot worker: a separate item, so it never
// hits TransactionConflict against the owner's per-op transaction on doc_head.
{ "docId": "d_7Qx2", "snapshotRev": 18000, "snapshotKey": "snap/d_7Qx2/18000.pb.zst" }

// doc_ops: PK docId, SK toRev (Number). One item = one committed batch (group commit).
// PK docId: 1B random ids. One append in flight per doc caps a hot doc at ~100 appends/s
// ≈ 200 WCU/s per table (limit 1,000 per partition). No LSIs, so no 10 GB item-collection cap.
// ~200 B per op; batches ≤ 64 KB (limit 400 KB).
{ "docId": "d_7Qx2", "toRev": 18344, "fromRev": 18344, "epoch": 58,
  "ops": [ { "clientId": "c_9f3", "clientSeq": 112, "userId": "u_7", "baseRev": 18341,
             "op": "retain 120, insert 'Hello' {bold}" } ],   // binary in practice
  "hash": null,                       // owner's doc hash every 100 revs (divergence check)
  "expiresAt": 1798532001 }           // TTL = write time + 35 days (30-day promise + slack);
                                      // TTL deletes are free but may lag days: readers skip expired
// Tail read: Query docId = :d AND toRev > :since, ConsistentRead
```

```
-- Distributed SQL (PostgreSQL dialect); each service owns its database.
-- Metadata service. Random ids lead every key: no hot ranges.
CREATE TABLE documents (doc_id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, parent_id TEXT,
  title TEXT NOT NULL, home_region TEXT NOT NULL,   -- where owner + op log live
  state TEXT NOT NULL DEFAULT 'active',             -- active | trashed | purging
  size_chars INT, updated_at TIMESTAMPTZ NOT NULL);
CREATE INDEX docs_by_folder ON documents (parent_id, updated_at DESC);      -- folder view
CREATE TABLE user_docs (user_id TEXT, doc_id TEXT, last_opened_at TIMESTAMPTZ,
  last_seen_rev BIGINT, PRIMARY KEY (user_id, doc_id));                     -- shared with me
CREATE INDEX user_recent ON user_docs (user_id, last_opened_at DESC);       -- recent
CREATE TABLE export_jobs (job_id TEXT PRIMARY KEY, doc_id TEXT, user_id TEXT,
  format TEXT, status TEXT, s3_key TEXT);   -- + its own outbox (doc.lifecycle, export.jobs)

-- Permissions service: Zanzibar-style tuples
CREATE TABLE relation_tuples (object TEXT, relation TEXT, subject TEXT,
  PRIMARY KEY (object, relation, subject));   -- check() = prefix reads on one object
-- e.g. ('doc:d_7Qx2','parent','folder:f_9'), ('folder:f_9','viewer','group:eng#member')
CREATE INDEX tuples_by_subject ON relation_tuples (subject, object);  -- user deletion, audit

-- Comments service (the anchor is a mark inside the doc, not a column here)
CREATE TABLE comment_threads (doc_id TEXT, thread_id TEXT, quoted_text TEXT,
  status TEXT,                               -- open | resolved | orphaned
  PRIMARY KEY (doc_id, thread_id));          -- a doc's threads = one range scan
CREATE TABLE comments (doc_id TEXT, thread_id TEXT, comment_id TEXT, author_id TEXT,
  body TEXT, created_at TIMESTAMPTZ, PRIMARY KEY (doc_id, thread_id, comment_id));
CREATE TABLE comment_mentions (user_id TEXT, doc_id TEXT, comment_id TEXT,
  PRIMARY KEY (user_id, doc_id, comment_id));                          -- "mentions of me"
CREATE TABLE outbox (id UUID PRIMARY KEY, topic TEXT, msg_key TEXT, payload JSONB);

-- History service
CREATE TABLE doc_versions (doc_id TEXT, rev BIGINT, kind TEXT,   -- auto | named | restore
  name TEXT, authors TEXT[], s3_key TEXT, delta_base_rev BIGINT,  -- NULL = full copy
  PRIMARY KEY (doc_id, rev));
```

```
S3   snap/{docId}/{rev}.pb.zst     latest 2 per doc, ~50 KB
     ckpt/{docId}/{rev}.delta.zst  coarse history, full copy every 20th, ~5 KB
     assets/{assetId}, exports/{jobId}   (exports expire in 24 h)
     random-id prefixes spread load (3,500 PUT / 5,500 GET per s per prefix)
OpenSearch "docs" (_id docId, ~500 shards): {title, body, state, readers: ["user:u_42","group:eng"]}
     query = match(title^3, body) AND terms(readers, caller principals)
IndexedDB  docs: docId -> {snapshot, rev};  pending: [docId, clientSeq] -> {baseRev, op}
```

</details>

## 4.6 API

REST: JWT bearer · `Idempotency-Key` on writes · `?cursor=` paging · 429 + `Retry-After`, `RateLimit-*`.

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Apps: docs (JWT)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/docs</code></td><td>Create <code>{title, folderId?}</code></td><td>201 {docId}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/docs?view=…</code></td><td>List <code>recent</code>, <code>shared</code> or <code>folder:{id}</code>, paged</td><td>200 {items, nextCursor}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/docs/{id}</code></td><td>Title, my role, head rev</td><td>200 · 403 · 404</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/docs/{id}</code></td><td>Rename or move, with <code>If-Match</code></td><td>200 · 412 stale</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/docs/{id}</code></td><td>Trash; purged after 30 days</td><td>202</td></tr>
<tr class="grp"><td colspan="3">Apps: sharing, history, comments</td></tr>
<tr><td><span class="m post">POST</span><code>…/{id}/permissions</code></td><td>Share <code>{subject, role, notify}</code>; DELETE <code>…/{subject}</code> revokes</td><td>201 · 403 · 204</td></tr>
<tr><td><span class="m get">GET</span><code>…/{id}/versions</code></td><td>List revisions; POST <code>{rev, name}</code> names one</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>…/{id}/restore</code></td><td>Restore <code>{rev}</code> as a new rev</td><td>202</td></tr>
<tr><td><span class="m post">POST</span><code>…/{id}/comments</code></td><td><code>{threadId, quotedText, body, mentions[]}</code>, key = threadId. GET lists; PATCH <code>{status: resolved}</code></td><td>201 · 200</td></tr>
<tr class="grp"><td colspan="3">Apps: assets, export, search, socket</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/assets</code></td><td>Pre-signed image upload</td><td>{assetId, uploadUrl}</td></tr>
<tr><td><span class="m post">POST</span><code>…/{id}/exports</code></td><td>Export <code>{format}</code>; notified when ready</td><td>202 {jobId}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search?q=…</code></td><td>Full text over docs I can read</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/realtime/tickets</code></td><td><code>{docId}</code> → single-use socket ticket, 60 s</td><td>{ticket, wsUrl}</td></tr>
<tr class="grp"><td colspan="3">WebSocket (first frame hello {ticket, clientId, protocol: 7})</td></tr>
<tr><td><span class="m ws">WS</span><code>join</code></td><td>↑ <code>{docId, lastRev?}</code></td><td>↓ <code>init {rev, role, snapshot | snapshotUrl, ops[], presence[]}</code></td></tr>
<tr><td><span class="m ws">WS</span><code>op</code></td><td>↑ <code>{docId, clientSeq, baseRev, ops[]}</code> ≤ 64 KB; others get ↓ <code>op {rev, clientId, clientSeq, userId, ops[]}</code></td><td>↓ <code>ack {clientSeq, rev}</code></td></tr>
<tr><td><span class="m ws">WS</span><code>cursor</code></td><td>↑ <code>{docId, rev, anchor, head}</code> ≤ 5/s</td><td>↓ <code>presence</code> to others</td></tr>
<tr><td><span class="m ws">WS</span><code>reauth</code> · <code>role</code></td><td>↑ fresh JWT before expiry · ↓ my role changed</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>error</code></td><td>↓ <code>STALE_OWNER</code> · <code>TOO_LARGE</code> · <code>FORBIDDEN</code> · <code>RESYNC</code> · <code>RATE_LIMITED</code></td><td>—</td></tr>
</table>

```
→ op  { "docId": "d_7Qx2", "clientSeq": 112, "baseRev": 18341, "ops": ["retain 120", "insert 'Hello'"] }
← ack { "clientSeq": 112, "rev": 18344 }   // only after the fenced append; a resend is re-acked, not re-applied
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>Payload → consumers</th></tr>
<tr><td><code>doc.ops</code> (512 partitions)</td><td>docId</td><td><code>{docId, fromRev, toRev, epoch, ops[]}</code> → snapshot worker, audit</td></tr>
<tr><td><code>doc.snapshots</code></td><td>docId</td><td><code>{docId, rev, s3Key, hash, commentIds[]}</code> → indexer, comments (orphans)</td></tr>
<tr><td><code>acl.changed</code></td><td>object</td><td><code>{object, subject, newRole}</code> → owners, indexer, metadata, notifications</td></tr>
<tr><td><code>doc.lifecycle</code></td><td>docId</td><td><code>{docId, state: trashed | restored | purging}</code> → owners, indexer, purge jobs</td></tr>
<tr><td><code>export.jobs</code></td><td>docId</td><td><code>{jobId, docId, userId, format}</code> → export workers</td></tr>
<tr><td><code>comments.events</code></td><td>docId</td><td><code>{type, threadId, mentions[]}</code> → notifications</td></tr>
</table>

## 4.7 Flows, step by step

**A. Open a doc**

![Read path: open a doc (cold load on the owner)](diagrams/case35_source_4_03.svg)

*Cold open: seal, load snapshot + tail, then init. A warm open skips steps 6–9.*

1. **Client** loads the bundle (CDN) and a socket ticket (API gateway).
2. **Socket:** `hello{ticket}`, `join{docId, lastRev?}`.
3. **Gateway** finds the owner in its slice map; stale → `STALE_OWNER`, refresh, retry.
4. **Owner** calls Permissions `check()`, caches the role; viewers are read-only. Permissions down → fail closed.
5. **Cold doc:** seal `doc_head`; read `doc_snap`, the S3 snapshot and the tail (`ConsistentRead`); replay. Joins share one load; corrupt snapshot → older one.
6. **init:** ops since lastRev if close, else the snapshot (big → signed URL); presence; “recent” updates async.

<details>
<summary><strong>B. Type an edit</strong></summary>

![Write path: Alice types while Bob is editing the same doc](diagrams/case35_source_4_04.svg)

*Ack and broadcast only after the epoch-checked append commits.*

1. **Client** applies locally; sends `op{clientSeq, baseRev, ops}` if none in flight, else merges into pending.
2. **Dedupe:** a resend can only be committed in `(baseRev, head]`; the owner looks there (memory, else log) for `(clientId, clientSeq)` and re-acks.
3. **Check** role (commenters: comment-mark and suggestion ops only), positions, ≤ 64 KB, doc ≤ 1.02M chars.
4. **Transform** past `(baseRev, head]`; `rev = head + 1`.
5. **Append** (deep dive B), one in flight per doc; later ops batch. Epoch fails → drop the doc, clients rejoin elsewhere · `TransactionConflict` → retry · timeout → retry with the same `ClientRequestToken`. Never ack first.
6. **Ack** the author; one copy per gateway, which fans out; clients transform it past pending ops.
7. **Cursors** go via the presence relay, never the owner or log.

</details>

<details>
<summary><strong>C. Comment with an @mention</strong></summary>

1. **Client** adds mark `comment:thr_81` with a format op (path B), so the anchor is ordered with edits.
2. **`POST …/comments`** (key = threadId): role ≥ commenter; thread, comment, mentions and `outbox` row in one transaction.
3. **CDC → `comments.events`;** others see the mark via ops and fetch the thread by id.
4. **Notifications** check the mentioned user can open the doc (else ask the author to share), apply prefs, send. Failures → retry topic, DLQ.

</details>

<details>
<summary><strong>D. Background: snapshots, history, search</strong></summary>

1. **DynamoDB Streams → `doc.ops`:** interleaved, at-least-once; consumers dedupe by `(docId, toRev)`, sort, fill gaps from the log.
2. **Snapshot worker** (500 ops / 5 min idle) → S3; `doc_snap` only moves forward; a hash mismatch pages.
3. **`doc.snapshots`** → indexer (≤ once per 2 min per doc) and Comments (orphans).
4. **Daily:** ops reaching day 28 → checkpoints + `doc_versions` rows.

</details>

<details>
<summary><strong>E. Owner crash or pause</strong></summary>

![Failure: owner pauses, new owner seals the doc, stale owner is fenced](diagrams/case35_source_4_05.svg)

*The new owner seals with generation 58 before reading; the old owner’s epoch-57 append fails.*

1. **Slice 812’s owner** stalls; its etcd lease (TTL 10 s, renewed every 3 s) expires.
2. **Shard manager** assigns a new owner, generation 58; clients rejoin on the same socket.
3. **New owner** seals (deep dive B), loads snapshot + tail, serves.
4. **Clients** resend; dedupe (B2) re-acks ops that were committed but not acked.
5. **Old owner** wakes, appends with epoch 57, gets `ConditionalCheckFailed`, drops the slice. Pause ~10–15 s; planned moves ~200 ms.

</details>

## 4.8 Deep dives

<details>
<summary><strong>A. Merging concurrent edits: OT vs CRDT</strong></summary>

> **Example** The doc reads “abc”. Alice inserts X at 1 and gets rev 8 (“aXbc”). Bob typed Y at 2 on rev 7, so when his op arrives the owner shifts it to 3, and every screen shows “aXbYc”: nobody waits for a lock and no letter is lost.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>OT + central server ✓</b> (retain / insert / delete / format ops)</td><td>Small ops; TP1 only; history = op log</td><td>Needs the owner; many rich-text transform pairs</td></tr>
<tr><td>CRDT (Yjs, Automerge)</td><td>No central order; offline, P2P, E2E</td><td>Per-character ids and tombstones (kept deleted items); harder server checks</td></tr>
<tr><td>Last-writer-wins per property (Figma)</td><td>Simple for objects</td><td>Typists overwrite each other</td></tr>
<tr><td>Paragraph locks</td><td>No merging</td><td>Slow; locks stick offline</td></tr>
</table>

- **Why OT:** we need a server anyway (auth, durability, history), the product is online-first, Google has run it since 2010, and a central server avoids TP2 (notoriously hard).
- **Example:** “abc”: Alice inserts X at 1 (rev 8 → “aXbc”); Bob’s Y at 2 (made on rev 7) shifts to 3 → “aXbYc” everywhere.

```
sealed interface Op permits Ins, Del {}
record Ins(int pos, String text, int site) implements Op {}
record Del(int pos, int len) implements Op {}

/** Rewrite a so it can run after b. Both were made on the same rev. */
static List<Op> transform(Op a, Op b) {
    if (a instanceof Ins x && b instanceof Ins y) {          // same spot: lower site goes first
        boolean yFirst = y.pos() < x.pos() || (y.pos() == x.pos() && y.site() < x.site());
        return List.of(yFirst ? new Ins(x.pos() + y.text().length(), x.text(), x.site()) : x);
    }
    if (a instanceof Ins x && b instanceof Del y) {          // my insert survives; slides to the cut
        int p = x.pos() <= y.pos() ? x.pos() : Math.max(y.pos(), x.pos() - y.len());
        return List.of(new Ins(p, x.text(), x.site()));
    }
    if (a instanceof Del x && b instanceof Ins y) {
        int n = y.text().length(), end = x.pos() + x.len();
        if (y.pos() <= x.pos()) return List.of(new Del(x.pos() + n, x.len()));
        if (y.pos() >= end) return List.of(x);
        int k = y.pos() - x.pos();                           // text typed inside my range survives:
        return List.of(new Del(x.pos(), k), new Del(x.pos() + n, x.len() - k));  // split around it
    }
    Del x = (Del) a, y = (Del) b;                            // overlapping deletes: cut the overlap once
    int xe = x.pos() + x.len(), ye = y.pos() + y.len();
    if (xe <= y.pos()) return List.of(x);
    if (x.pos() >= ye) return List.of(new Del(x.pos() - y.len(), x.len()));
    int left = x.len() - (Math.min(xe, ye) - Math.max(x.pos(), y.pos()));
    return left == 0 ? List.of() : List.of(new Del(Math.min(x.pos(), y.pos()), left));
}
```

TP1: two concurrent ops transformed either way give the same text. Tested: TP1 holds on 200,000 random op pairs. Client side: one batch in flight, the rest buffered (Jupiter / Google Wave protocol).

</details>

<details>
<summary><strong>B. One owner per doc: leases and fencing</strong></summary>

> **Example** Slice 812’s owner freezes in a long garbage-collection (GC) pause. Its 10 s etcd lease expires, a new owner gets epoch 58 and seals `doc_head`. When the old owner wakes and appends with epoch 57, DynamoDB answers `ConditionalCheckFailed`, so it drops the slice instead of forking the doc.

Two servers that both think they own a doc (crash, GC pause, split) give one rev to different ops: the doc forks.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Hash ring only</td><td>No coordinator</td><td>Two owners during membership changes</td></tr>
<tr><td>Redis lock (<code>SET NX PX</code>)</td><td>Fast</td><td>No fencing token: a paused holder writes after expiry</td></tr>
<tr><td><b>etcd lease + fenced store ✓</b></td><td>Safe through pauses and clock jumps</td><td>Crash failover ~10 s (lease TTL)</td></tr>
<tr><td>Raft group per doc</td><td>Fast failover</td><td>3× memory; consensus per doc</td></tr>
</table>

- **Lease = who *should* own:** an etcd key on the owner’s lease (TTL 10 s); its `mod_revision` (global, only rises) is the generation.
- **Epoch = who *can* write:** an owner cut off from etcd serves until fenced or replaced, so an etcd outage stops failovers, not editing.
- **Seal, then read:** `epoch = g IF attribute_not_exists(epoch) OR epoch ≤ g`, then read the tail, so no old write lands after it. “≤” lets an owner reload a doc it evicted. Seal fails → step down.
- **Errors:** `ConditionalCheckFailed` → step down; `TransactionConflict` (e.g. the `UpdateItem` seal racing an append) → retry.
- **Unique (docId, rev) isn’t a fence:** a stale owner could take the next rev after the new owner read the tail, so two servers interleave until one collides. The epoch blocks all old-generation writes, side writes too.

```
TransactWriteItems {
  "ClientRequestToken": "d_7Qx2:58:18344",                   // idempotent retries for 10 min
  "TransactItems": [
    { "Update": { "TableName": "doc_head", "Key": { "docId": "d_7Qx2" },
        "UpdateExpression": "SET rev = :to",
        "ConditionExpression": "epoch = :g AND rev = :prev",   // the fence
        "ExpressionAttributeValues": { ":g": 58, ":prev": 18343, ":to": 18344 } } },
    { "Put": { "TableName": "doc_ops",
        "Item": { "docId": "d_7Qx2", "toRev": 18344, "fromRev": 18344, "epoch": 58, "ops": [ "…" ] },
        "ConditionExpression": "attribute_not_exists(toRev)" } } ] }
```

- **Cost:** 2 items × 2 WCU = 4 WCU, even when cancelled.
- **v2 (4× cheaper): the seal is a log record.** The new owner puts `EPOCH 58` at the next rev (taken → re-read, retry); each batch is one conditional put keyed by its **first** rev (`fromRev`, else a batch spanning the seal slips past). The old owner’s next batch hits the seal: still an epoch fence, like a new Raft leader’s no-op entry.

</details>

<details>
<summary><strong>C. Op log, snapshots and history retention</strong></summary>

> **Example** Opening `d_7Qx2` at rev 18343 loads the rev-18000 snapshot from S3 plus a 343-op tail from the log, not all 18,343 ops. Old ops are turned into checkpoints at day 28, a week before the 35-day TTL deletes them, so history survives.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Latest content only</td><td>Tiny</td><td>No history or offline rebase</td></tr>
<tr><td>Every op forever</td><td>Perfect history</td><td>Slow opens; ~1.3 PB/year</td></tr>
<tr><td><b>30-day ops + snapshots + checkpoints ✓</b></td><td>Fast opens; exact recent history</td><td>Compaction must beat TTL</td></tr>
</table>

- **Keep:** ops 30 days (TTL 35) · 2 snapshots · a checkpoint per editing session (deltas, full every 20th) and named versions (never merged) until purge.
- **View rev R** = checkpoint + ops. **Restore R** = a `RESTORE {ckptKey}` record as a new rev (full text breaks the 64 KB / 400 KB limits); the owner snapshots; pending clients get `RESYNC`. Nothing is rewritten; undoable.
- **Safety:** compact at day 28, TTL at 35; lag &gt; 2 days alerts, &gt; 5 pushes `expiresAt` out. Legal hold: no TTL.

</details>

<details>
<summary><strong>D. Offline editing and rebase</strong></summary>

> **Example** Bob edits on a flight; his ops wait in IndexedDB (up to 10k ops / 5 MB). On reconnect, `join{lastRev}` returns what he missed, and his client rebases everything in one transform and sends it with his top clientSeq. Had he been offline for 40 days, he would get `RESYNC` and a conflict copy, never silent loss.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>OT rebase on reconnect ✓</b></td><td>Same engine and log</td><td>Only within the op window</td></tr>
<tr><td>CRDT local-first</td><td>Merges any age</td><td>Other engine, metadata growth</td></tr>
<tr><td>Three-way merge (diff3)</td><td>Simple</td><td>Loses intent; manual conflicts</td></tr>
</table>

1. **Save** pending ops in IndexedDB; on reconnect `join{lastRev}` returns `(lastRev, head]`.
2. **Rebase once:** compose n pending ops into P, m server ops into S; P′ = T(P, S), S′ = T(S, P): O(|P| + |S|), not O(n × m). Apply S′, send P′ with the top clientSeq (dedupes on resend).
3. **Too old** (past 30 days, restored, purged) → `RESYNC` + conflict copy, never silent loss. No edit rights → save as a copy. Queue cap 10k ops / 5 MB.

</details>

<details>
<summary><strong>E. Presence and big audiences</strong></summary>

> **Example** 100 editors each moving a cursor 5 times a second would be ≈ 50k msgs/s for one doc. The presence relay sends each gateway one frame per 100 ms with only the movers (≤ 20 cursors), and none of it touches the owner or the op log.

100 editors × 5 moves/s × 99 receivers ≈ 50k msgs/s per doc; an all-hands doc may have 10,000 readers.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Cursors as ops</td><td>Ordered</td><td>Burns log writes; slows ops</td></tr>
<tr><td><b>Lossy relay + gateway fan-out ✓</b></td><td>Cheap; never blocks ops</td><td>Cursors may jump</td></tr>
<tr><td>Peer-to-peer (WebRTC)</td><td>No server cost</td><td>NAT trouble, no access control</td></tr>
</table>

- **Anchored:** a cursor is `{rev, anchor, head}`, transformed through later ops, so it lands right.
- **Throttled:** one frame per gateway per 100 ms, movers only, ≤ 20 cursors; heartbeat 15 s, expiry 30 s.
- **Capped:** &gt; 100 users (Google’s cap too): view-only, no presence. &gt; ~10k: publish to web (a CDN render refreshed every few seconds).

</details>

## 4.9 Edge cases

> **Remember:** three ideas handle most of these: **transform, never lock** (an insert survives; a delete splits around it), **dedupe by (clientId, clientSeq)** so a resend is re-acked, not re-applied, and the **epoch fence** so a stale owner can’t write. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Concurrent edits</td></tr>
<tr><td>★ Two users type at the same spot</td><td>Different order per screen</td><td>Site-id tie-break: both get “AB” (tested)</td></tr>
<tr><td>Delete a paragraph while another types in it</td><td>New text lost</td><td>Insert survives; the delete splits around it</td></tr>
<tr><td>Overlapping deletes</td><td>Overlap removed twice</td><td>Cut it once; empty → no-op</td></tr>
<tr><td>Bold while someone types inside</td><td>New text unstyled</td><td>Style ranges grow over inner inserts</td></tr>
<tr><td>Undo in a shared doc</td><td>Erases others’ work</td><td>Undo own ops only: invert, transform, send as new</td></tr>
<tr class="grp"><td colspan="3">Crashes, retries and duplicates</td></tr>
<tr><td>★ Owner crashes after append, before ack</td><td>Resend applied twice</td><td>New owner finds <code>(clientId, clientSeq)</code> after baseRev (even past a snapshot), re-acks the original rev</td></tr>
<tr><td>Append times out</td><td>Early ack loses data; blind retry duplicates</td><td>Same ClientRequestToken; ack only on success</td></tr>
<tr><td>★ Owner wakes from a long GC pause</td><td>Two writers fork the doc</td><td>Seal + epoch check on every append</td></tr>
<tr><td>Reconnect via another gateway</td><td>Duplicate or out-of-order ops</td><td>Dedupe by <code>(clientId, clientSeq)</code>; apply by rev, buffer gaps</td></tr>
<tr><td>CDC events out of order or twice</td><td>Wrong snapshot</td><td>Dedupe, sort, fill gaps; <code>doc_snap</code> never moves back</td></tr>
<tr class="grp"><td colspan="3">Offline, size and crowds</td></tr>
<tr><td>★ Offline for 40 days</td><td>Needed ops expired</td><td><code>RESYNC</code> → conflict copy</td></tr>
<tr><td>10 MB paste, or doc near the limit</td><td>Over 400 KB items or 1.02M chars; slow opens</td><td><code>TOO_LARGE</code> over the limit; else ≤ 64 KB ops at 1 MB/s per socket; big snapshots by signed URL</td></tr>
<tr><td>100 editors + 10,000 viewers</td><td>Fan-out storm</td><td>Gateway fan-out, cursor caps, view-only, publish to web</td></tr>
<tr class="grp"><td colspan="3">Comments and mentions</td></tr>
<tr><td>Commented text deleted</td><td>Thread points nowhere</td><td>“Orphaned” with quoted text; undo restores it</td></tr>
<tr><td>Comment mark sent, POST lost</td><td>Highlight, no thread</td><td>Shared threadId; sweeper removes orphans after 24 h</td></tr>
<tr><td>Mentioned user lacks access</td><td>Email leaks the title</td><td>Check first; ask the author to share</td></tr>
<tr class="grp"><td colspan="3">Access, deploys and deletion</td></tr>
<tr><td>★ Access revoked while typing</td><td>User keeps editing</td><td>Owner sends <code>role</code>, rejects later ops; acked ops stay</td></tr>
<tr><td>Search right after a revoke</td><td>Stale index leaks the title</td><td>Top hits re-checked with a batch <code>check()</code></td></tr>
<tr><td>Old client after a deploy</td><td>Unknown op types</td><td>Protocol version in <code>hello</code>; owner accepts N−1</td></tr>
<tr><td>Doc trashed while open</td><td>Edits to a deleted doc</td><td><code>doc.lifecycle</code> → read-only; purge after 30 days</td></tr>
</table>

## 4.10 Scaling and bottlenecks

> **Remember:** the **op log’s write bill** hits its limit first (~2M WCU at peak), not our servers: group commit and the seal-record fence (1 WCU, not 4) cut it. One doc never outgrows one core, thanks to the 100-editor cap.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>WebSocket gateway</td><td>Sockets; reconnect storms</td><td>2,000 nodes; slow drains</td><td>One socket per device</td></tr>
<tr><td>Session owners</td><td>CPU/RAM</td><td>16k → 64k slices</td><td>A doc never outgrows one core (100-user cap)</td></tr>
<tr><td><b>Op log</b></td><td><b>WCU cost</b>; 1,000 WCU/s per hot partition</td><td>Group commit; seal-record fence (1 WCU, not 4)</td><td>Per-owner log segments, group commit across docs</td></tr>
<tr><td>Snapshot workers</td><td>Replay CPU</td><td>More partitions</td><td>Owner snapshots while idle</td></tr>
<tr><td>SQL / ACL checks</td><td>Check reads</td><td>Check caches, follower reads</td><td>Precomputed group index (Zanzibar’s Leopard)</td></tr>
<tr><td>Search</td><td>Index rate</td><td>Longer debounce</td><td>Hot and cold tiers</td></tr>
</table>

- **Hot doc:** 100 editors × ~2 msgs/s = 200 ops/s; group commit keeps it ≤ ~100 appends/s. **Hot ACL:** domain-wide shares cached on every Permissions server.
- **Caches:** IndexedDB · CDN · owner memory (DB read only on cold opens) · check cache · slice map.
- **Home region** per doc (creator’s, or tenant residency: EU stays in EU); remote users are forwarded (+100–150 ms; own typing instant).
- **DR, active-passive:** global-table replica (async, usually &lt; 1 s) + S3 replication; fence the home region before failover; RPO ≈ 1 s. Never write one doc in two regions: replicas check conditions locally and resolve conflicts last-writer-wins, forking the log. (Figma found global tables ≈ 6× the cost; it replicates S3 checkpoints.)
- **Cost:** op log WCU and storage (v2 tiers ops &gt; 7 days to S3), gateways, S3, search.

## 4.11 Failures and recovery

> **Remember:** an acked edit is never lost, because it is in the fenced log before the ack. An owner crash pauses other people’s edits for 10–15 s while your own typing goes on, and a stale owner is fenced out, not trusted. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">The real-time path</td></tr>
<tr><td>★ Session owner crashes</td><td>Remote edits pause 10–15 s; typing goes on</td><td>Lease expiry</td><td>Reassign slice; seal; snapshot + tail; clients resend</td></tr>
<tr><td>★ Stale owner (pause/partition)</td><td>Two writers</td><td>Fence hits</td><td>Appends fail; it drops the slice; alert</td></tr>
<tr><td>DynamoDB throttled/down</td><td>Acks stall</td><td>Append p99, throttles</td><td>Backoff; clients keep pending ops; long → read-only banner</td></tr>
<tr><td>Gateway crash/deploy</td><td>Reconnect in 1–3 s</td><td>Drop rate</td><td>Jittered backoff; join with lastRev; slow drains</td></tr>
<tr><td>etcd quorum lost</td><td>Nothing while owners live; no failover or rebalancing</td><td>Renewal errors</td><td>5 nodes / 3 zones; owners keep slices (fence keeps it safe); a crashed owner’s docs wait</td></tr>
<tr><td>10k open one doc at 9:00</td><td>Owner overload</td><td>Joins/s per doc</td><td>Single-flight load; snapshot via CDN URL; view-only</td></tr>
<tr class="grp"><td colspan="4">Services, data and regions</td></tr>
<tr><td>Kafka / snapshot lag</td><td>Slow cold opens, stale search</td><td>Consumer lag</td><td>Autoscale; owner requests a snapshot past 2,000 ops</td></tr>
<tr><td>Corrupt snapshot</td><td>Cold open fails</td><td>Checksum</td><td>Older snapshot + longer replay</td></tr>
<tr><td>Permissions down</td><td>New opens fail</td><td>Check errors</td><td>Fail closed for joins; cached roles 5 min</td></tr>
<tr><td>★ Region outage</td><td>Docs pause; ≤ ~1 s of acked edits lost</td><td>Synthetic edits</td><td>Fence it, promote replica; clients ahead reload, keep local text as a conflict copy</td></tr>
<tr><td>Email/push provider down</td><td>Late mentions</td><td>Retry-topic depth</td><td>Backoff, DLQ, second provider</td></tr>
<tr class="grp"><td colspan="4">Bad code and bad edits</td></tr>
<tr><td>Poison op</td><td>Owner crash loop</td><td>Repeat crash on one docId</td><td>Per-doc breaker: read-only, DLQ, fix, replay</td></tr>
<tr><td>★ Bad deploy, OT bug</td><td>Screens diverge</td><td>Client hash ≠ owner hash</td><td>Flag rollback; RESYNC; restore if needed</td></tr>
<tr><td>Valid ops wipe a doc</td><td>Content gone</td><td>Mass-delete anomaly</td><td>Restore (a <code>RESTORE</code> record, undoable)</td></tr>
</table>

## 4.12 Security, privacy and observability

> **Remember:** sockets use single-use tickets, Permissions is the only truth (a revoke reaches the owner within 1 s), and no doc text ever goes into logs.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Sign-in (AuthN)</td><td>SSO; 15-min JWT + refresh; sockets get a single-use 60 s ticket (no tokens in URLs or logs) and <code>reauth</code> before expiry.</td></tr>
<tr><td>Access (AuthZ)</td><td>Permissions is the only truth; the owner checks on join and caches. Ops and history need editor; comments and suggestions, commenter.</td></tr>
<tr><td>Revocation (≤ 1 s)</td><td>Tuple + outbox commit together; Permissions calls <code>Revoke</code> on the owner and the share dialog waits, so later typing never reaches the removed user; <code>acl.changed</code> is the backstop.</td></tr>
<tr><td>Encryption</td><td>Domain policies; per-tenant KMS keys (S3, DynamoDB); TLS 1.3 + mTLS; secrets in a vault.</td></tr>
<tr><td>Abuse</td><td>600 REST calls/min, 20 shares/min; 50 msgs/s and 1 MB/s per socket; upload malware scan; phishing checks on public docs; T&amp;S can kill link sharing at once.</td></tr>
<tr><td>Privacy</td><td>No doc text in logs; trash 30 days, exports 24 h. Account deletion transfers or trashes docs and pseudonymizes history; purge jobs clear every store; backups expire in 35 days; legal hold wins. Immutable audit log of shares, exports, restores, admin actions.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Ack to author</td><td>p95 &lt; 150 ms</td></tr>
<tr><td>Remote edit visible (client beacons)</td><td>p95 &lt; 200 ms</td></tr>
<tr><td>Open</td><td>p95 warm &lt; 300 ms, cold &lt; 1 s</td></tr>
<tr><td>Acked ops lost in-region</td><td>zero</td></tr>
<tr><td>Owner failover</td><td>p99 &lt; 15 s</td></tr>
</table>

Watch: ops/s per owner, append latency, fence hits, ops since snapshot (p99 &lt; 2,000), Kafka and compaction lag, check latency. Page on any hash mismatch. One trace id per op batch, 0.1% sampled.

## 4.13 Trade-offs and alternatives

> **Remember:** we accept a 10–15 s pause after an owner crash (instead of a Raft group per doc), and we ack only after the save, so “acked” always means “saved”.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Merge</td><td>OT + sequencer</td><td>CRDT</td><td>Online-first, server anyway</td></tr>
<tr><td>Ordering point</td><td>Owner + lease + fence</td><td>Raft per doc</td><td>3× cheaper; accept 10–15 s crash failover</td></tr>
<tr><td>Durability</td><td>Ack after append</td><td>Async journal (Figma: 95% saved within 600 ms)</td><td>“Acked = saved”; local echo hides ~10 ms</td></tr>
<tr><td>Fence</td><td>2-item transaction</td><td>Seal record</td><td>Obviously correct first; 4× cheaper later</td></tr>
<tr><td>Presence</td><td>Lossy relay</td><td>Through the log</td><td>Never slow real ops</td></tr>
<tr><td>Regions</td><td>Home region + async DR</td><td>Active-active per doc</td><td>Two writers would fork the log</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, etcd leases, fenced DynamoDB log, owner-written snapshots, Postgres for metadata/ACL/comments, title search, no offline</td><td>Slices + graceful handoff, a snapshot worker, Zanzibar permissions, anchored comments, offline, checkpoints, full-text search, home regions + DR, the seal-record fence, op tiering</td></tr>
</table>

## 4.14 Follow-ups to expect

> 8 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Undo with others editing?”</td><td>Invert your own last op, transform it past later ops, send it as new; gone text → no-op.</td></tr>
<tr><td>“When a CRDT?”</td><td>Offline-first, P2P or E2E; the owner then just orders and stores CRDT updates.</td></tr>
<tr><td>“Suggestion mode?”</td><td>Inserts carry <code>suggestion{id, author}</code>; deletes mark text instead of removing it. Accept/reject are ordinary ops, transformed like formatting.</td></tr>
<tr><td>“Tables and images?”</td><td>The tree flattens into one position space with structure markers, so the same transforms apply; an image is one embed → assetId.</td></tr>
<tr><td>“Catching OT bugs?”</td><td>Clients send a doc hash every 100 revs; a mismatch pages, forces RESYNC, saves the ops as a test. CI fuzzes every transform pair for TP1.</td></tr>
<tr><td>“Another continent?”</td><td>Own typing is instant; others’ edits cost one backbone round trip; teams that move get docs re-homed.</td></tr>
<tr><td>“End-to-end encryption?”</td><td>The server can’t transform ciphertext: use a CRDT; the server orders and stores blobs; search and export move to the client.</td></tr>
<tr><td>“Deploy owners without kicking users?”</td><td>Move slices one by one: flush, release, seal (~200 ms pause); sockets stay.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: collab\_editor](diagrams/case35_source_4_06.svg)

*Interview board: requirements, estimates and API on the left; architecture and edit flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Google Drive blog: OT in Google Docs](https://drive.googleblog.com/2010/09/whats-different-about-new-google-docs_22.html) · [Google Wave OT whitepaper (Jupiter)](https://svn.apache.org/repos/asf/incubator/wave/whitepapers/operational-transform/operational-transform.html) · [Figma: Making multiplayer more reliable](https://www.figma.com/blog/making-multiplayer-more-reliable/) · [Zanzibar (USENIX ATC ’19)](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/) · [DynamoDB transactions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html) · [DynamoDB TTL](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) · [Kleppmann: fencing tokens](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) · [Google Docs: 100 simultaneous users](https://support.google.com/a/users/answer/9305685?hl=en)

<!-- source-case-end:d-collab_editor -->

## 4.15 Additional practice checkpoints

### Whiteboard Rehearsal

Use the [shared rehearsal method](#diagram-reading-and-rehearsal). Put each client's pending
operations beside its local document, and mark the durable log acknowledgement before the
server's committed broadcast.

![Collaborative Editor (Google Docs) — whiteboard rehearsal sketch](diagrams/collab_editor_whiteboard.svg)

The retained sketch omits parts of client reconciliation and owner failover. Use the
editable sequence as the acceptance/recovery reference, not a broadcast-before-persist reading.

### Try It — lost ACK, undo, and an old offline client

A17 inserts X and commits at revision 8, but its ACK is lost. The client reconnects with
A17 still pending. Later, another user inserts Y beside X. Should a retry insert another X,
and should undo restore the whole document to revision 7?

<details>
<summary>Show worked answer</summary>

The same document/author/opId resolves to the already committed revision 8. Return that
result; do not insert X again. Undo expresses the inverse of **A's own operation**, transformed
through subsequent operations, so Y remains. Restoring the entire old document would erase
someone else's work.

**Changed requirement:** support clients offline for a month. A snapshot of today's text
is not enough to transform every old positional operation or recover every dedupe identity.
Retain the required history/metadata for that contract, or specify an explicit resync and
conflict-resolution path that preserves the client's pending work. A CRDT also needs an
offline-aware garbage-collection policy; deleting referenced metadata too early breaks merging.

</details>

---

---

<a id="cs31"></a>
<a id="d-live_comments"></a>

# Case 31 — Live Comments (Facebook Live)

> **Study focus:** Ch 35 · Real-time

> **In short:** Viewers type comments on a live video, and everyone watching sees them within a second or two. Hard parts: **fan-out** (one comment to a million screens), the **mega stream** (100M viewers, over 1M comments a second, unreadable), **reconnects** on flaky phones without gaps, and **moderation** that fits inside the 2-second budget.

> **In plain words:** Like the big screen at a stadium. Fans hand notes to the front desk (**Comment service**); one editor per match (**Mixer**) picks the best few each second and numbers them; runners (**Dispatcher**) carry copies only to the stands that have fans in them (**stream gateways**). If you looked away, you ask for the numbers you missed.

> **Say this first:** “Write once, cap per video, push only where watched. A comment is checked, saved to Kafka, then scored by a safety model. One **Mixer** per video numbers comments with a **seq**; over 3 a second, it keeps only the **best 3**. Dispatchers call only gateways with viewers, each viewer gets **at most one frame a second**, and a dropped phone replays missed seqs.”

### Words to know

| Term | Meaning |
|---|---|
| Seq | a number the Mixer stamps on each published item, 1, 2, 3… per video, so gaps show |
| Busy / quiet | busy: over 3 comments/s, so only the best 3 go out; quiet: all of them, every 250 ms |
| SSE | Server-Sent Events: a one-way HTTP stream from server to browser; the browser reconnects by itself |
| Owner epoch | a number that grows with each new Mixer owner; writes from an older owner are refused |
| Registry | for each video, the set of gateways that have viewers of it (Redis) |
| Tombstone | a “delete” item with its own seq; apps remove the comment it names |
| Last-Event-ID | the last seq an app saw; the browser sends it back on reconnect so missed items replay |
| Snapshot mode | for the biggest videos, apps poll a new numbered comments file from the CDN every 2 s |

## 31.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Post:</b> text comment on a live video (≤ 500 chars); the author sees it instantly</td><td><b>Scale:</b> 1M live videos and 50M viewers at peak · one event: <b>100M viewers on one video</b></td></tr>
<tr><td><b>Watch:</b> new comments appear while watching (push, not poll)</td><td><b>Speed</b> (post → other screens): p50 &lt; 0.5 s · p99 &lt; 2 s · busy videos p99 &lt; 4 s</td></tr>
<tr><td><b>History:</b> last 50 on join, scroll back; on replay, comments appear at the video time they were posted</td><td><b>Bursts:</b> over 1M comments/s on one video for a few seconds (Facebook’s own figure)</td></tr>
<tr><td><b>Reactions</b> (like, love…) and a live viewer count</td><td><b>Availability:</b> stream 99.95% · comment trouble never stops the video</td></tr>
<tr><td><b>Moderation:</b> creator delete, ban, slow mode, followers-only, blocked words; platform spam and hate filter</td><td><b>Safety:</b> bad content blocked before fan-out · a delete leaves all screens in &lt; 2 s</td></tr>
<tr><td><i>Nice:</i> pinned comment, friends’ comments first, translation</td><td><b>Data:</b> comments live as long as the video (Facebook removes live replays after 30 days) · GDPR erase ≤ 30 days</td></tr>
</table>

Out of scope: the video itself (ingest, encoding, CDN: <a href="#content/36_system_design_cases_search_media" data-case-target="d-video_streaming">#10 Video streaming</a>), threaded replies (normal post comments), “X is live” pushes ([#1](#d-notification)), ads. **Ask:** must every comment be shown, or is a readable sample fine? · biggest audience on one video? · replay with synced comments? · moderation before or after display?

## 31.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sockets</b></td><td>50M viewers ÷ 100k per box + 50% headroom ≈ <b>750 gateways</b></td><td>own gateway fleet; pre-scale for big events</td></tr>
<tr><td><b>Comments in</b></td><td>2% of viewers post each minute ≈ <b>17k/s</b> at peak; one hot video: &gt; 1M/s for seconds</td><td>Kafka absorbs bursts; a hot video’s key is split 32 ways</td></tr>
<tr><td><b>Reading speed</b></td><td>a person reads ~1 comment/s; Facebook pushes at most 1 per 2 s</td><td>cap: <b>1 frame/s per viewer</b>, carrying ≤ 3 comments; a video is busy above 3 accepted comments/s</td></tr>
<tr><td><b>Fan-out, no cap</b></td><td>10M viewers × 1,000 comments/s = <b>10B deliveries/s</b></td><td>impossible → rank and sample per video</td></tr>
<tr><td><b>Fan-out, capped</b></td><td>≤ 1 frame per viewer per second → <b>≤ 50M frames/s</b></td><td>cost grows with viewers, not comments</td></tr>
<tr><td><b>Dispatch</b></td><td>~10k items/s per region ÷ ~5k per node → <b>2 nodes</b> would do</td><td>we run ~20 per region: 10× burst headroom across zones</td></tr>
<tr><td><b>Joins</b></td><td>50M ÷ ~10-min sessions ≈ 83k/s; event start ≈ <b>330k/s</b> on one video</td><td>recent buffer in Redis; first page cached at the CDN for 1 s</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: storage, recent buffer, reactions, bytes…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Sockets</b></td><td>50M viewers ÷ 100k per box (LinkedIn’s measured number) = 500, + 50% headroom ≈ <b>750 gateways</b>; event day +100M</td><td>own gateway fleet; pre-scale for big events; CDN mode as overflow</td></tr>
<tr><td><b>Comments in</b></td><td>2% of viewers post each minute: 50M × 0.02 ÷ 60 ≈ <b>17k/s</b> at peak; the day averages half → ~700M/day · one hot video: &gt; 1M/s for seconds</td><td>Kafka absorbs bursts; hot videos use salted keys</td></tr>
<tr><td><b>Reading speed</b></td><td>a person reads ~1 comment/s; Facebook pushes at most 1 per 2 s</td><td>cap: <b>≤ 3 comments/s per video</b>, ≤ 1 frame/s per viewer</td></tr>
<tr><td><b>Fan-out, no cap</b></td><td>10M viewers × 1,000 comments/s = <b>10B deliveries/s</b> from one video</td><td>impossible → rank and sample per video</td></tr>
<tr><td><b>Fan-out, capped</b></td><td>≤ 1 frame/viewer/s → ≤ 50M frames/s; per gateway 100k × ~400 B ≈ 40 MB/s</td><td>cost grows with viewers, not comments</td></tr>
<tr><td><b>Dispatch</b></td><td>~10k published items/s per region ÷ ~5k events/s per node (LinkedIn) = 2 nodes</td><td>~20 per region: 10× headroom for mega-video bursts, spread over zones</td></tr>
<tr><td><b>Joins</b></td><td>50M ÷ ~10-min sessions ≈ 83k joins/s · event start: 100M in ~5 min ≈ 330k/s on one video</td><td>recent buffer in Redis; first page cached at the CDN for 1 s</td></tr>
<tr><td><b>Storage</b></td><td>700M × 300 B × 3 copies ≈ 630 GB/day; replays kept 30 days → ~20 TB · writes ≈ 17k × 2 tables + 10k published + 17k reaction rows (1M videos ÷ 60) ≈ 60k rows/s</td><td>Cassandra/ScyllaDB, ~20 nodes; a 10M-comment burst drains in ~1 min</td></tr>
<tr><td><b>Recent buffer</b></td><td>1M videos × ≤ 500 items × 300 B; most hold a few dozen → ~30 GB</td><td>Redis, ~8 shards per region</td></tr>
<tr><td><b>Reactions</b></td><td>10% of 50M tap ~1/s = 5M taps/s; sent in 5-s batches → ~1M small POSTs/s</td><td>own ingest; sum per second before Kafka</td></tr>
<tr><td><b>Bytes</b></td><td>50M × 400 B/s ≈ 160 Gbps vs video 50M × 2 Mbps = 100 Tbps</td><td>~0.2% of bytes: count sockets, not bytes</td></tr>
</table>

</details>

## 31.3 Approach — the key ideas

- **Writes and reads apart:** comments come in by HTTPS POST (rare); they go out over one SSE stream per viewer (constant). Different fleets, scaled separately.
- **Cap what a viewer gets:** at most one frame a second, holding ≤ 3 comments. Busy videos are **ranked**, so cost grows with viewers, not comments. All are still stored.
- **One owner per video:** the Mixer ranks, numbers (seq) and publishes. If an old owner wakes after a pause, Redis refuses it: its epoch is lower.
- **Two-level fan-out:** dispatcher → only gateways with viewers of that video (subscription registry) → each gateway’s in-memory map → sockets. A comment costs ≤ 750 calls, not 10M.
- **Best effort live, durable history:** the push may drop an item; gaps and reconnects are repaired from the Redis recent buffer. Facebook’s own live-comment system (Bladerunner) made the same call.
- **Moderate before fan-out,** retract after with tombstones. **Aggregate, never fan out per tap:** reactions and viewer counts become one stats item per video per second.

## 31.4 High-level design

![High-level design: live\_comments](diagrams/case35_source_31_01.svg)

*Read it left to right: write fast (①–②), check safety (③), cap and number per video (④), fan out only where people watch (⑤–⑥), catch up by seq (⑦). The red numbers match the walk-through below.*

**Example walk-through:** a football match is live as video `v77`. A goal goes in, and Asha types “What a goal!”. Thousands of others are typing too, so v77 is busy (over 3 comments a second).

1. **Asha’s app → Comment service:** shows “What a goal!” at once as “pending” and POSTs it; its `Idempotency-Key` makes a retry reuse the id.
2. **Comment service:** ban, slow mode and blocked-word checks pass. It adds an id, writes to Kafka, waits until every replica has it, and answers 202.
3. **Safety workers:** the model finds it fine and puts it on `comments.accepted`. The Persister saves it to Cassandra; the live path never waits.
4. **Mixer** (v77’s one owner): keeps the best 3 a second, Asha’s included. Redis gives it seq `8812`; only the current owner may do this.
5. **Dispatcher:** the registry lists the gateways with v77 viewers, such as gw-17. Every ~100 ms it sends each one batched call, not one per viewer.
6. **Gateway gw-17:** skips blocked authors per viewer and sends at most one frame a second, with id 8812. Asha’s app swaps “pending” for it.
7. **Catch up by seq:** Ravi’s dropped phone reconnects with `Last-Event-ID: 8790` and gets 8791–8812 replayed. New viewers open the stream, then fetch the newest 50.

<details>
<summary><strong>Every part in detail: the full diagram and a 24-part table</strong></summary>

![Live comments: write once, rank per video, fan out per gateway, cap what each viewer gets](diagrams/case35_source_31_02.svg)

*Writes: API gateway → Comment service → Kafka → Safety → Mixer (seq in Redis) → dispatchers → only the gateways with viewers. History reads Redis, then Cassandra.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Viewer app (SDK)</td><td>Opens one SSE stream per video and posts comments over HTTPS with a client id. Shows your own comment at once, merges stream and history by seq, drops duplicate ids, plays comments at a steady pace, and reconnects with the last seq it saw.</td><td>Makes retries and reconnects safe and hides network jitter from the person watching.</td><td>Browser EventSource · small SSE libraries on iOS/Android</td></tr>
<tr><td>Creator console</td><td>The broadcaster and their moderators delete or pin comments, ban people, set slow mode, followers-only and blocked words, and approve held comments.</td><td>Creators know their audience; most abuse is cleaned up by them in seconds.</td><td>Web and in-app tools · roles checked by Moderation</td></tr>
<tr><td>API gateway</td><td>Every POST and admin call enters here: TLS, JWT check, per-user and per-IP rate limits, routing.</td><td>One place for auth and abuse limits.</td><td>Envoy-style L7 · limits as in <a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a></td></tr>
<tr><td>CDN / edge PoPs</td><td>Serves history GETs and caches the first page of a busy video for 1 s. In snapshot mode it serves a small numbered JSON file of comments every 2 s.</td><td>100M people joining at once would otherwise all hit the History service.</td><td>The video CDN we already run</td></tr>
<tr><td>Stream gateways</td><td>Hold ~100k SSE connections per box, a map video → connections, and each video’s last 200 items. Register in the subscription registry on the first viewer of a video. Per viewer: skip blocked authors, send at most one frame a second (at once if the last was over a second ago), never wait on a slow socket.</td><td>Connection work stays apart from business logic, so this fleet scales by socket count alone.</td><td>Netty or Go · ~750 boxes at peak · ping every 15 s</td></tr>
<tr class="grp"><td colspan="4">Services: write, read, rules</td></tr>
<tr><td>Comment service</td><td>Checks the video is live and this person may comment (bans, followers-only, slow mode, blocked words). Gives the comment a time-sortable id and a video offset, appends it to Kafka, returns 202. A repeated idempotency key reuses the first id and appends again, in case the first append was lost.</td><td>The only door for writes. Cheap checks here stop most abuse before it costs ML time or fan-out.</td><td>Stateless · rules cached 1 s · ids as in <a data-case-target="d-unique_ids" href="#content/37_system_design_cases_scale_infra">#14</a></td></tr>
<tr><td>Live video service <i>(not ours)</i></td><td>Knows each video’s state (scheduled, live, ended), owner, privacy and exact start time.</td><td>The start time turns server time into a video offset, which replay needs.</td><td>Owned by the video team · cached 10 s</td></tr>
<tr><td>Reaction service</td><td>Takes batched taps from apps (<code>{like: 3, love: 1}</code> every 5 s), sums them per video per second in memory, and writes one record per video per second to Kafka.</td><td>A 10M-viewer video sends ~1M taps a second; after summing it costs one record per instance per second.</td><td>Stateless · in-memory combiner</td></tr>
<tr><td>Moderation service</td><td>Owns creator settings, bans and blocked words; keeps the held-comment queue; turns deletes, hides and bans into Kafka events; copies rules to Redis.</td><td>A ban or slow mode must apply within a second, and every action needs an audit trail.</td><td>PostgreSQL · Redis copy for the hot path</td></tr>
<tr><td>History service</td><td>Returns the newest 50 on join, older pages by cursor, and comments by video offset for replay. Reads the Redis recent buffer first, then Cassandra.</td><td>The live stream only carries the future; late joiners and replays need the past.</td><td>Stateless · behind the CDN</td></tr>
<tr><td>Social graph <i>(not drawn)</i></td><td>Gives each viewer’s block list (both directions) at connect time, and friend lists for ranking.</td><td>Two people who blocked each other must never see each other’s comments.</td><td>TAO-style graph · cached per connection</td></tr>
<tr class="grp"><td colspan="4">Pipeline: Kafka and workers</td></tr>
<tr><td>Kafka</td><td>Carries <code>comments.*</code> (raw, accepted, candidates, published, mod), <code>reactions.sec</code>, <code>viewers.sec</code> and <code>stats.sec</code>, keyed by video id. The Mixer’s inputs share one partition count and the range assignor, so one instance owns a video on all of them.</td><td>Absorbs 1M/s bursts, keeps per-video order, lets storage lag behind the live path.</td><td>~256 partitions · RF 3, <code>acks=all</code>, min ISR 2 · 3-day retention</td></tr>
<tr><td>Safety workers</td><td>Score each comment for spam, hate and quality, and apply creator rules. Accept with a score, hold for the creator, or reject (the author still sees it). On a busy video, score only comments that could be shown.</td><td>A bad comment must be stopped before it reaches a million screens.</td><td>CPU/GPU model serving · ~100 ms p50</td></tr>
<tr><td>Mixer</td><td>One owner per video. A quiet video publishes every accepted comment each 250 ms; a busy one keeps the best 3 per second plus creator and pinned items. A Redis Lua call stamps the seq and fences old owners; the batch goes to dispatchers in every region.</td><td>Caps fan-out at one frame per viewer per second and gives every item an order for gap repair.</td><td>Kafka consumer group · state in memory · two stages for hot videos</td></tr>
<tr><td>Stats aggregator</td><td>Sums reactions per video per second and viewer counts from gateways; gives the Mixer one stats item per video per second via <code>stats.sec</code>; writes one row per video per minute for replay.</td><td>People feel the room’s mood without one message per tap.</td><td>Flink keyed by video</td></tr>
<tr><td>Persister</td><td>Writes every accepted comment, status change and published item to Cassandra, plus the per-user index.</td><td>The durable copy for history, replay, moderation and GDPR.</td><td>Idempotent upserts by comment id or seq</td></tr>
<tr class="grp"><td colspan="4">Fan-out and data</td></tr>
<tr><td>Dispatcher</td><td>Takes a batch from a Mixer, finds which gateways in its region have viewers of that video, groups items per gateway for ~100 ms, and sends one RPC per gateway. Outside the home region it first copies the items into the local <code>recent:{v}</code> (same seqs; repeats skipped).</td><td>A comment costs one call per gateway (≤ 750), not one per viewer.</td><td>Stateless · ~20 per region · registry cached 1 s</td></tr>
<tr><td>Subscription registry</td><td>For each video, the set of gateways in this region with at least one viewer, plus a liveness key per gateway.</td><td>Without it, every comment goes to every gateway.</td><td>Own Redis cluster · gateways re-assert every 60 s</td></tr>
<tr><td>Redis (recent + rules)</td><td>Holds the last ~500 published items per video as a stream keyed by seq, the owner epoch, and hot-path rules: slow-mode keys, bans, idempotency keys.</td><td>Joins and reconnects need the recent past in under a millisecond, from any gateway.</td><td>~8 shards per region · TTL 24 h</td></tr>
<tr><td>Cassandra / ScyllaDB</td><td>All comments by (video, minute, shard); the published stream by (video, minute); reactions as one row per video per minute; a per-user index.</td><td>Append-heavy data read by video and time, with 1M/s bursts.</td><td>~20 nodes · RF 3</td></tr>
<tr><td>Analytics <i>(not drawn)</i></td><td>Comment rates, latency samples, moderation and ranking outcomes, fed from Kafka.</td><td>Tunes caps and models; spots abuse waves.</td><td>ClickHouse</td></tr>
<tr class="grp"><td colspan="4">Operations (not drawn)</td></tr>
<tr><td>Control plane</td><td>Per-video mode (normal, hot, snapshot), caps, salt counts, model versions, and a kill switch that turns comments off for one video.</td><td>Changes behaviour in seconds during a live event, without a deploy.</td><td>etcd + config service · audited</td></tr>
<tr><td>Background jobs</td><td>Delete comment partitions when a video is removed; GDPR erasure via the per-user index; re-score comments skipped on busy videos; sweep dead gateways from the registry.</td><td>They clean up what the live path skips.</td><td>Scheduled, idempotent</td></tr>
<tr><td>Observability</td><td>Canary viewers and commenters in every region measure post-to-screen time; metrics on gaps, drops, lag and sockets; traces sampled by comment id.</td><td>The only way to know a best-effort system really works.</td><td>Prometheus · OpenTelemetry</td></tr>
</table>

</details>

## 31.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>All comments, published stream, reactions per minute</td><td>Cassandra / ScyllaDB</td><td>Append-heavy, read by (video, time); bursts spread over shards. <i>Not DynamoDB:</i> 1,000 writes/s per partition means heavy salting, and 1M/s bursts are costly.</td></tr>
<tr><td>Recent buffer, seq, owner epoch</td><td>Redis Streams (per region)</td><td>Ordered by seq, capped, range reads for resume, atomic Lua for seq + fence. <i>Not Cassandra:</i> every join and reconnect would hit disk.</td></tr>
<tr><td>Subscription registry</td><td>Redis Cluster (own)</td><td>Sub-ms set ops; rebuilt by gateways. <i>Not etcd/ZooKeeper:</i> thousands of changes a second is too much for a consensus store.</td></tr>
<tr><td>Settings, bans, blocked words, audit</td><td>PostgreSQL + Redis copy</td><td>Small, relational, audited. <i>Not Cassandra:</i> the console needs constraints and joins.</td></tr>
<tr><td>Pipeline</td><td>Kafka</td><td>Absorbs bursts, keeps per-video order, lets storage lag. <i>Not Redis pub/sub:</i> at-most-once, no replay for the persister.</td></tr>
<tr><td>Analytics</td><td>ClickHouse</td><td>Fast GROUP BY over events.</td></tr>
</table>

**comments** · Cassandra

Partition `(video_id, minute, shard)` · sort `offset_ms ↓, comment_id` · shard 0, or hash(id) % 256 once hot

<table>
<tr><td>comment_id</td><td>Snowflake: unique, time-sortable</td></tr>
<tr><td>offset_ms</td><td>server time − live start: replay position</td></tr>
<tr><td>author_id, name</td><td>name copied at post time</td></tr>
<tr><td>text, score</td><td>≤ 500 chars · safety/quality 0–1</td></tr>
<tr><td>status</td><td>visible · held · hidden · deleted · rejected</td></tr>
</table>

Plus **comments\_by\_user** (`user_id`, newest first) for “your activity” and GDPR.

**published** · Cassandra

Partition `(video_id, minute)` · sort `seq ↓` · ≤ ~180 rows a minute

<table>
<tr><td>seq</td><td>publish order per video = SSE id</td></tr>
<tr><td>kind</td><td>comment · delete · pin</td></tr>
<tr><td>comment_id, text</td><td>what live viewers saw</td></tr>
<tr><td>offset_ms</td><td>position in the video</td></tr>
</table>

Scroll-back and replay read this, so a replay shows what the live room saw.

**reaction\_minutes** · Cassandra

Partition `video_id` · sort `minute` · one row a minute, written once

<table>
<tr><td>counts</td><td>60 per-second maps: like → 1203 …</td></tr>
<tr><td>viewers</td><td>60 per-second viewer counts</td></tr>
</table>

Replay floats the same hearts at the same moments. A row per second would be ~1M writes/s.

**recent:{v} · owner:{v}** · Redis

Stream ids `seq-0` · `MAXLEN ~ 500` · TTL 24 h · one copy per region

<table>
<tr><td>recent:{v}</td><td>last ~500 published items, by seq</td></tr>
<tr><td>owner:{v}</td><td>epoch of the Mixer that owns v (fence)</td></tr>
<tr><td>slow:v:{u}</td><td>slow mode: a key set only if absent, with an expiry; tagged by user, not video</td></tr>
<tr><td>idem:{u}:{key}</td><td>comment_id, 10 min</td></tr>
</table>

**subs:{v} · gw:alive:{gw}** · Redis

Own cluster per region · registry

<table>
<tr><td>subs:{v}</td><td>set of gateway ids with viewers of v</td></tr>
<tr><td>gw:alive:{gw}</td><td>TTL 15 s, refreshed every 5 s</td></tr>
<tr><td>gwsubs:{gw}</td><td>videos this gateway holds (cleanup)</td></tr>
</table>

**settings · bans · audit** · PostgreSQL

PK `video_id` · bans PK `(owner_id, user_id, video_id)`

<table>
<tr><td>comment_settings</td><td>on/off, who can comment, slow mode, hot_from_minute</td></tr>
<tr><td>bans</td><td>video or channel wide, until</td></tr>
<tr><td>blocked_words</td><td>per creator</td></tr>
<tr><td>mod_actions</td><td>append-only audit</td></tr>
</table>

**Sizes:** a row is ~300 B; a normal video’s minute is a few hundred KB. From `hot_from_minute` on, each minute spreads over 256 shards: a 10-s, 1M/s burst is ~12 MB per partition (Discord saw trouble past ~100 MB). A live video lasts ≤ 8 h (Facebook’s limit) → ≤ 480 minutes to delete. The id holds its time, so one comment’s row (minute, then shard) is found from its id alone.

<details>
<summary><strong>Show full schemas (Cassandra CQL, PostgreSQL DDL, Redis keys and the publish Lua)</strong></summary>

```
-- Cassandra / ScyllaDB · RF 3 · LOCAL_QUORUM in the home region
CREATE TABLE comments (
  video_id bigint, minute int, shard smallint,     -- minute = offset_ms / 60000; shard 0, or hash(id) % 256 once hot
  offset_ms bigint,                                -- the id's timestamp − live start
  comment_id bigint,                               -- Snowflake (#14): unique, time-sortable
  author_id bigint, author_name text, text text,
  status tinyint,                                  -- 0 visible, 1 held, 2 hidden, 3 deleted, 4 rejected
  score float, client_id text,
  PRIMARY KEY ((video_id, minute, shard), offset_ms, comment_id)
) WITH CLUSTERING ORDER BY (offset_ms DESC, comment_id DESC);

CREATE TABLE comments_by_user (
  user_id bigint, created_at timestamp, comment_id bigint,
  video_id bigint, minute int, shard smallint,     -- where the row lives in comments
  PRIMARY KEY ((user_id), created_at, comment_id)
) WITH CLUSTERING ORDER BY (created_at DESC, comment_id DESC);

CREATE TABLE published (
  video_id bigint, minute int, seq bigint,         -- seq: contiguous per video, from Redis
  kind tinyint,                                    -- 0 comment, 1 delete (tombstone), 2 pin
  comment_id bigint, author_id bigint, author_name text, text text, offset_ms bigint,
  PRIMARY KEY ((video_id, minute), seq)
) WITH CLUSTERING ORDER BY (seq DESC);
-- scroll back: SELECT * FROM published WHERE video_id=? AND minute=? AND seq < ? LIMIT 50;

CREATE TABLE reaction_minutes (
  video_id bigint, minute int,
  counts frozen<list<map<text, int>>>,            -- 60 entries, one per second; frozen = one cell, no tombstones
  viewers frozen<list<int>>,
  PRIMARY KEY ((video_id), minute));               -- ≤ 480 rows per video

-- PostgreSQL (Moderation service)
CREATE TABLE comment_settings (
  video_id bigint PRIMARY KEY, owner_id bigint NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  who_can_comment text NOT NULL DEFAULT 'everyone'
    CHECK (who_can_comment IN ('everyone', 'followers', 'followers_7d')),
  slow_mode_s int NOT NULL DEFAULT 0 CHECK (slow_mode_s BETWEEN 0 AND 300),
  hot_from_minute int,                             -- set by the control plane; NULL = never hot
  version int NOT NULL DEFAULT 1);                 -- If-Match for the console
CREATE TABLE bans (
  owner_id bigint, user_id bigint,
  video_id bigint NOT NULL DEFAULT 0,              -- 0 = all of this creator's videos
  until timestamptz, created_by bigint NOT NULL,
  PRIMARY KEY (owner_id, user_id, video_id));
CREATE TABLE blocked_words (owner_id bigint, word text, PRIMARY KEY (owner_id, word));
CREATE TABLE mod_actions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  video_id bigint NOT NULL, actor_id bigint NOT NULL,
  action text NOT NULL, target text NOT NULL, at timestamptz NOT NULL DEFAULT now());
```

```
XRANGE recent:{v77} (8790-0 + COUNT 200       # resume after Last-Event-ID 8790 ("(" = exclusive, Redis 6.2+)
XREVRANGE recent:{v77} + - COUNT 50           # newest 50 for a join
SADD subs:{v77} gw-17                         # registry (own cluster): first viewer of v77 on gw-17
SET gw:alive:gw-17 1 EX 15                    # refreshed every 5 s
SET slow:v77:{u42} 1 NX EX 10                 # slow mode 10 s; tag = user, so a hot video spreads: nil → 429
SET idem:u42:6c0e2f1a 7193822207016960 NX EX 600   # nil → key seen: reuse its id, append again
```

```
-- Mixer publish. KEYS[1] = owner:{v77}, KEYS[2] = recent:{v77} (same hash tag → same slot)
-- ARGV[1] = my epoch (the consumer-group generation; grows on every rebalance)
-- ARGV[2] = last seq this Mixer knows (a floor if Redis lost the stream), ARGV[3..n] = items as JSON
local cur = tonumber(redis.call('GET', KEYS[1]) or '0')
local mine = tonumber(ARGV[1])
if mine < cur then return -1 end                          -- a newer owner exists: fenced
if mine > cur then redis.call('SET', KEYS[1], ARGV[1], 'EX', 86400) end
local top = redis.call('XREVRANGE', KEYS[2], '+', '-', 'COUNT', 1)
local seq = tonumber(ARGV[2])
if #top > 0 then seq = math.max(seq, tonumber(string.match(top[1][1], '^(%d+)'))) end
for i = 3, #ARGV do
  seq = seq + 1                                           -- contiguous per video
  redis.call('XADD', KEYS[2], 'MAXLEN', '~', 500, seq .. '-0', 'c', ARGV[i])
end
redis.call('EXPIRE', KEYS[2], 86400)
return seq                                                -- last seq used
```

</details>

## 31.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Viewers (HTTPS, JWT)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{v}/comments</code></td><td>{text, client_id}; header <code>Idempotency-Key</code></td><td>202 {comment_id} · 403 banned · 429 slow mode + <code>Retry-After</code></td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/comments/{id}</code></td><td>Author deletes their own comment</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/videos/{v}/comments?limit=50</code></td><td>Newest page; then <code>?before=cursor</code> for older</td><td>200 {items, last_seq, cursor}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/videos/{v}/comments?from_offset=</code></td><td>Replay: one minute of video time</td><td>200 {items with offset_ms}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{v}/reactions</code></td><td>{like: 3, love: 1}, at most every 5 s</td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{v}/stream-ticket</code></td><td>60-s ticket for the SSE URL (EventSource can’t send headers)</td><td>200 {ticket}</td></tr>
<tr class="grp"><td colspan="3">Stream (SSE, server → viewer)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/videos/{v}/stream?ticket=</code></td><td>Opens the stream; <code>Last-Event-ID</code> on reconnect</td><td>200 <code>text/event-stream</code> · 204 video ended (stops reconnects)</td></tr>
<tr><td><span class="m ws">SSE</span><code>comments</code> · <code>delete</code> · <code>stats</code></td><td>↓ items with <code>id: seq</code> · tombstone ids · {viewers, reactions}</td><td>—</td></tr>
<tr><td><span class="m ws">SSE</span><code>settings</code> · <code>reset</code> · <code>mode</code></td><td>↓ slow mode on · “refetch history” · switch to CDN snapshots; <code>: ping</code> every 15 s</td><td>—</td></tr>
<tr class="grp"><td colspan="3">Creators and moderators</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/videos/{v}/comments/{id}</code></td><td>Hide for everyone; publishes a tombstone</td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{v}/bans</code></td><td>{user_id, scope: video | channel, until}</td><td>201</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/videos/{v}/comment-settings</code></td><td>slow_mode_s, who_can_comment, enabled; <code>If-Match</code></td><td>200 · 412 stale</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{v}/comments/{id}:pin</code></td><td>Pin; also <code>:approve</code> for held comments</td><td>200</td></tr>
</table>

```
POST /v1/videos/v77/comments
Idempotency-Key: 6c0e2f1a
{ "text": "What a goal!", "client_id": "c-91" }
→ 202 { "comment_id": "7193822207016960", "status": "pending" }   // same key again → same id
```

<details>
<summary><strong>Show the stream it opens (SSE frames)</strong></summary>

```
GET /v1/videos/v77/stream?ticket=…              (on reconnect the browser adds Last-Event-ID: 8790)
← retry: 3200                                     // this client's reconnect delay, picked at random
← id: 8812
  event: comments
  data: {"items":[{"id":"7193822207016960","author":"Asha","text":"What a goal!","offset_ms":5012345}]}
```

</details>

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>comments.raw</code></td><td>video_id (hot: video_id#0..31)</td><td>Comment service → Safety workers</td></tr>
<tr><td><code>comments.accepted</code></td><td>same as raw</td><td>Safety → Mixer, Persister, Analytics</td></tr>
<tr><td><code>comments.candidates</code></td><td>video_id</td><td>Hot video: 32 stage-1 Mixers → the owner</td></tr>
<tr><td><code>comments.published</code></td><td>video_id</td><td>Mixer → Persister (what viewers saw)</td></tr>
<tr><td><code>comments.mod</code></td><td>video_id</td><td>Moderation, late ML verdicts, reports → Mixer, Persister</td></tr>
<tr><td><code>reactions.sec</code> · <code>viewers.sec</code></td><td>video_id · gateway id</td><td>Reaction service, gateways → Stats aggregator</td></tr>
<tr><td><code>stats.sec</code></td><td>video_id</td><td>Stats aggregator → Mixer, 1 item/video/s</td></tr>
</table>

## 31.7 Flows, step by step

**A. Post a comment (main path)**

![Flow A: a comment from one viewer to everyone watching (quiet video)](diagrams/case35_source_31_03.svg)

*The author sees the comment at once; everyone else gets it after the safety check, the Mixer and one call per gateway.*

The same path as the walk-through above, plus three cases it skips:

- **A rule fails** → 403 or 429 with a reason.
- **Kafka down or a timeout** → the app retries with the same key, which reuses the id; consumers dedupe by id.
- **Other regions** → the dispatcher first copies the batch into the local recent buffer, with the same seqs.

<details>
<summary><strong>All 9 steps of flow A (gateway limits, held and rejected comments, the Persister, dead gateways…)</strong></summary>

1. **App:** shows the comment at once as “pending”, then POSTs it with `Idempotency-Key` and a client id.
2. **API gateway:** JWT check, per-user and per-IP limits.
3. **Comment service:** video live? comments on? Ban, followers-only, slow mode (`SET slow:… NX EX`), blocked words. Fails → 403 or 429 with a reason.
4. Gives a Snowflake id and the video offset; appends to `comments.raw` (`acks=all`); returns 202. Kafka down or a timeout → the app retries with the same key, which reuses the id and appends again; consumers dedupe by id.
5. **Safety workers:** score it → `comments.accepted`. Held → creator queue. Rejected → only the author sees it.
6. **Persister** writes `comments` and `comments_by_user`. The live path never waits for it.
7. **Mixer** (owner of the video): quiet → publish within 250 ms; busy → best 3 per second. The Lua call stamps seqs (fenced); the batch goes to `comments.published` and to dispatchers in every region.
8. **Dispatcher:** in other regions, first appends the batch to the local `recent:{v}` (same seqs). Gateways from `subs:{v}` (cached 1 s); one batched RPC per gateway every ~100 ms. A dead gateway is skipped; its viewers reconnect elsewhere.
9. **Gateway:** skips blocked authors per viewer; ≤ 1 frame/s; SSE `id: seq`. The author’s app matches its client id and swaps “pending” for the real comment.

</details>

<details>
<summary><strong>B. Join, reconnect, scroll back (read path)</strong></summary>

![Flow B: join or reconnect: open the stream first, then fill the gap](diagrams/case35_source_31_04.svg)

*Open the stream first, then fetch the page, then merge by seq, so nothing falls in between.*

1. **App** gets a 60-s stream ticket and opens SSE. On reconnect the browser adds `Last-Event-ID` by itself.
2. **Gateway:** checks the ticket and “may this viewer see this video?” (private lives), loads the block list, adds the connection to its map. First viewer of v here → `SADD subs:{v}`.
3. **Resume:** up to 200 items after lastSeq from the gateway’s own copy of the video, else `XRANGE recent:{v} (lastSeq`; then live. Older than the buffer → a `reset` event.
4. **Join:** once the stream is open, GET the newest 50 (CDN-cached 1 s on busy videos) → History reads `recent:{v}`, else `published`.
5. **App** merges stream and page by seq, drops duplicate comment ids, and applies tombstones from the stream to the page (a CDN copy can be 1 s stale).
6. **Scroll back:** cursor (minute, seq) → `published`, minute by minute, newest first.
7. **Replay:** the player asks for one minute of video time ahead, then shows each item at its `offset_ms`; hearts come from that minute’s `reaction_minutes` row.

</details>

<details>
<summary><strong>C. Moderation: delete, ban, late verdicts</strong></summary>

1. **Creator deletes** in the console → Moderation checks the role, writes `mod_actions`, emits a delete on `comments.mod`.
2. **Mixer** publishes a tombstone with its own seq (always passes the cap) → gateways → apps remove the comment. Persister sets `status = deleted`.
3. **Ban:** Postgres + Redis ban set → the next POST from that person gets 403 within ~1 s. “Remove their comments” → tombstones for their items still in `recent:{v}`.
4. **Settings** (slow mode, followers-only) reach Redis in ~1 s; a `settings` event tells apps to show “Slow mode: 10 s”.
5. **Late signals** (user reports, a second-pass model) take the same tombstone path.

</details>

<details>
<summary><strong>D. Reactions and viewer counts</strong></summary>

1. **App** counts taps locally; every 5 s it POSTs `{like: 3, love: 1}` (nothing if zero) and floats your own hearts at once.
2. **Reaction service** sums per video per second in memory → `reactions.sec`.
3. **Gateways** send one record every 5 s with their per-video viewer counts that changed → `viewers.sec`.
4. **Stats aggregator** sums both per video; each second the Mixer gets one stats item on `stats.sec` and adds it to the next batch (no seq: latest wins). Once a minute it writes a `reaction_minutes` row.

</details>

<details>
<summary><strong>E. Recovery: Mixer failover and a gateway crash</strong></summary>

![Flow E: Mixer failover: an epoch check in Redis fences the paused old owner](diagrams/case35_source_31_05.svg)

*The seq is assigned inside Redis and guarded by the owner epoch, so a paused old owner can never publish.*

1. **Mixer stalls** (GC pause, dead box). After the 10-s session timeout (Kafka’s default is 45 s), the group rebalances and a new instance gets its partitions with a higher generation id: that is the epoch.
2. **New owner** reads from the last committed offset and loads the last 500 published ids to skip comments already shown.
3. Its first publish sets `owner:{v}` to the new epoch; the seq continues from the stream top. Blip: ~10 s for the videos in that partition.
4. **Old owner wakes:** Lua returns −1 → it drops the partition and never publishes again.
5. **Gateway crash:** ~100k sockets close. Each app waits its own random `retry:` delay (1–5 s), reconnects to another gateway and resumes from Last-Event-ID. The dead gateway’s `gw:alive` expires in 15 s, so dispatchers skip it; a sweeper cleans `subs:{v}`.

</details>

## 31.8 Deep dives

<details>
<summary><strong>A. Fan-out: one comment to many viewers</strong></summary>

> **Example** Asha’s comment on v77 must reach viewers spread over hundreds of gateways. The dispatcher reads `subs:{v77}`, finds only the gateways that have v77 viewers (like `gw-17`), and sends each one batched RPC: at most ~750 calls, not 10M.

Viewers of one video are spread over hundreds of gateways. Each gateway must get the comments for its viewers’ videos, and nothing else.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Send every comment to every gateway</td><td>Trivial</td><td>750 × all comments; most are for videos a gateway doesn’t serve</td></tr>
<tr><td>Kafka: gateways consume comment partitions</td><td>Durable, replayable</td><td>Millions of per-video topics are impossible, so each gateway reads whole partitions; adding gateways doesn’t help (LinkedIn’s reason to skip it)</td></tr>
<tr><td>Redis sharded pub/sub, a channel per video</td><td>Registry for free; scales by shard (Redis 7.0+)</td><td>At-most-once; little control over batching, regions, metrics</td></tr>
<tr><td><b>Dispatcher + subscription registry ✓</b></td><td>Cost per gateway; batching; cross-region publish; per-video metrics</td><td>A service to run (Facebook’s Pylon, LinkedIn’s dispatcher)</td></tr>
<tr><td>Route a video’s viewers to the same gateways (L7 hash)</td><td>Fewer subscriptions</td><td>Breaks for mega videos and for apps that share one socket across features; hot spots</td></tr>
</table>

- **Registry:** a gateway adds itself to `subs:{v}` on its first viewer of v and leaves 30 s after the last (people flip back). It re-asserts every 60 s, so a lost registry heals itself.
- **Batching:** one RPC per gateway every ~100 ms carries items for many videos: ~20 dispatchers × 750 gateways × 10/s ≤ 150k RPC/s.
- **Regions:** the Mixer publishes to dispatchers in every region; each checks only its own registry. LinkedIn does the same (p90 75 ms publish → socket). Facebook’s Pylon replicates subscriber lists (CP); delivery stays best effort (AP).

</details>

<details>
<summary><strong>B. The mega stream: 100M viewers, over 1M comments a second</strong></summary>

> **Example** One event draws 100M viewers who post over 1M comments a second; pushing them all would be ~10¹⁴ deliveries a second. Instead 32 stage-1 Mixers each keep their best 3 per second, the owner merges the 32 × 3 candidates into the final 3, and every comment is still stored.

Facebook cites 100M viewers posting over a million comments a second at peak: unreadable, and ~10¹⁴ deliveries a second if all were pushed.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Random sample</td><td>Cheap, fair</td><td>Shows junk; misses the creator’s replies</td></tr>
<tr><td><b>Rank per video, publish the best 3/s ✓</b></td><td>Best comments; cost bounded by viewers</td><td>Most comments never shown live (all are stored)</td></tr>
<tr><td>Rank per viewer (Facebook’s ranked buffer per device)</td><td>Personal: friends first</td><td>State and work per connection</td></tr>
<tr><td>CDN snapshots every 2 s</td><td>The CDN does the fan-out, like video</td><td>+1–2 s; nothing personal</td></tr>
</table>

**Choice:** rank per video with a cap of 3 per second. Creator, moderator and pinned comments always pass; your own comment is shown by your app. CDN snapshots are the overflow when gateways run short.

```
import java.util.*;

/** One per live video, inside the Mixer. Each tick it releases at most `cap` comments:
 *  all of them when the video is quiet, the best-scored ones when it is busy. */
final class CommentMixer {
    record Comment(long id, String text, double score, boolean priority) {}

    private final int cap;                                    // comments a viewer can read per tick
    private final List<Comment> must = new ArrayList<>();     // creator, moderators, pinned
    private final PriorityQueue<Comment> best =               // min-heap: lowest score on top
        new PriorityQueue<>(Comparator.comparingDouble(Comment::score));

    CommentMixer(int cap) { this.cap = cap; }

    /** c has already passed the safety check and carries its quality score. */
    void offer(Comment c) {
        if (c.priority()) { must.add(c); return; }
        best.add(c);
        if (best.size() > cap) best.poll();                   // memory stays O(cap), even at 1M/s
    }

    /** Called every 250 ms (quiet video) or 1 s (busy). Returns what to publish, oldest first. */
    List<Comment> tick() {
        List<Comment> out = new ArrayList<>(must);
        List<Comment> top = new ArrayList<>(best);
        top.sort(Comparator.comparingDouble(Comment::score).reversed());
        int room = Math.max(0, cap - out.size());
        out.addAll(top.subList(0, Math.min(room, top.size())));
        out.sort(Comparator.comparingLong(Comment::id));      // ids are time-ordered
        must.clear();
        best.clear();                                         // the rest are stored, never shown live
        return out;
    }
}
```

Tested (javac --release 17): quiet → all, in time order; 100,000 random scores + 1 low-score creator comment → the creator’s + the 2 best, in time order; 5 priority comments → all 5; the window is empty after a tick.

- **Two stages:** one Kafka partition can’t carry 1M/s. A hot video’s raw comments use 32 salted keys; each stage-1 Mixer keeps its best 3 per second and sends them on `comments.candidates` to the video’s owner, which merges 32 × 3 candidates into the final 3.
- **Cheap filters first:** drop exact duplicates and emoji floods (shown as “🔥 × 12,345”), limit new accounts, then run the model only on likely candidates. Facebook’s servers pre-rank and drop low-ranked comments; ranking alone averaged ~1.8 s.
- **Write side:** every comment is still rule-checked and stored; Kafka holds the burst.
- **Snapshot mode:** the Mixer also writes `/live/{v}/c/{n}.json` every 2 s; files never change, so the CDN caches them; apps poll the next n. The control plane flips a video with a `mode` event, with hysteresis so it doesn’t flap.

</details>

<details>
<summary><strong>C. Transport: SSE, WebSocket or polling</strong></summary>

> **Example** Ravi’s phone switches networks and the SSE stream drops at seq 8790. The browser reconnects by itself after its random `retry:` delay (1–5 s) and sends `Last-Event-ID: 8790`; the gateway replays the missed items from `recent:{v77}`. With WebSocket we would have to build that resume ourselves.

Viewers mostly read: a comment a minute goes up, a frame a second comes down, and phones drop connections all the time.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Short polling every 1–2 s</td><td>Simple, cacheable</td><td>Facebook found 80% of polls returned nothing; adds up to a poll interval of delay</td></tr>
<tr><td>Long polling</td><td>Near real time</td><td>A new request after every message</td></tr>
<tr><td>WebSocket</td><td>Two-way, binary</td><td>Upstream isn’t needed; resume and reconnect are DIY; some firewalls block it (LinkedIn)</td></tr>
<tr><td><b>SSE over HTTP/2 ✓</b></td><td>Plain HTTP; built-in reconnect and <code>Last-Event-ID</code>; passes proxies (LinkedIn)</td><td>One-way; browser can’t set headers; 6-connection limit on HTTP/1.1</td></tr>
</table>

- **Resume:** each frame has `id: seq`; the browser sends it back as `Last-Event-ID`; the gateway replays from its own copy, else `recent:{v}`, so a reconnect storm on a hot video doesn’t land on one Redis key.
- **Storms:** the server sends `retry: <1000–5000 at random>`, so 100k clients of a dead gateway come back spread over seconds.
- **Keep-alive:** a `: ping` comment line every 15 s (the spec’s advice for proxies that drop idle connections); proxy buffering off; LB idle timeout &gt; 60 s.
- **Order and dedupe:** one owner stamps seq, so all regions see one order; gateways send in seq order and refill gaps from `recent:{v}`; apps dedupe by comment id, since a retried POST or batch can repeat one.
- **Slow clients:** a queue of ≤ 10 frames per connection; when full, drop the oldest comments but keep tombstones and stats; blocked for 30 s → close. Writes are fire-and-forget, as at LinkedIn.

</details>

<details>
<summary><strong>D. Moderation inside a 2-second budget</strong></summary>

> **Example** Someone posts a slur on a video with a million viewers. The layer-1 rules (≤ 10 ms) don’t catch it, but the model (~100 ms) rejects it before fan-out, so only the author sees it. If a bad comment does get through, the creator’s delete publishes a tombstone and it leaves every screen in &lt; 2 s.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Show first, remove later</td><td>Fastest</td><td>A slur sits on a million screens for seconds</td></tr>
<tr><td><b>Check before fan-out, retract after ✓</b></td><td>Bad content rarely shown</td><td>+100–300 ms; model capacity at bursts</td></tr>
<tr><td>Human approval first</td><td>Safest</td><td>Only for held comments, never the default</td></tr>
</table>

- **Layer 1, inline (≤ 10 ms):** bans, slow mode, followers-only, blocked words (an in-memory matcher), per-user limits, links only from an allow-list, new-account limits.
- **Layer 2, pipeline (~100 ms p50, 300 ms p99):** the spam/hate/quality model. Unsure → held for the creator, like YouTube’s “hold potentially inappropriate messages”.
- **Layer 3, after:** creator deletes, reports and a slower second model publish tombstones; screens update in &lt; 2 s.
- **Model down:** trusted accounts pass on rules alone; new accounts are held. A per-video kill switch turns comments off.
- **Budget (quiet video):** rules 10 ms + Kafka 20 + model 100 + half a Mixer tick 125 + half a batch 50 + push ~100 ≈ 0.4 s p50; full waits ≈ 1 s p99. A heavy ranker runs only on busy videos.

</details>

<details>
<summary><strong>E. Reactions and viewer counts: aggregate, never fan out per tap</strong></summary>

> **Example** A 10M-viewer video sends ~1M taps a second. Apps batch taps every 5 s (`{like: 3, love: 1}`), the Reaction service sums them per video per second, and viewers get one stats item a second riding the Mixer’s next frame, not one message per tap.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Fan out every tap</td><td>Exact</td><td>5M taps/s × viewers</td></tr>
<tr><td>Redis <code>INCR</code> per tap</td><td>Simple</td><td>5M writes/s on a few hot keys</td></tr>
<tr><td><b>Batch in the app + sum per second ✓</b></td><td>One stats item per video per second</td><td>Counts lag 1–5 s</td></tr>
</table>

- **Three sums:** app (5 s) → Reaction service (1 s per video, in memory) → Stats aggregator (keyed by video). Kafka sees at most one record per video per Reaction instance per second, not 5M taps.
- **Display:** stats ride the Mixer’s next frame; apps float ≤ ~20 icons a second, scaled by count; your own taps show at once.
- **Viewer count** = connections per video summed over gateways (each gateway counts a person once); shown rounded (“1.2M watching”).

</details>

## 31.9 Edge cases

> **Remember:** three ideas handle most of these: **resume by seq** from the Redis buffer, **dedupe by comment id**, and a **tombstone** for anything removed after it was shown. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Connections and reconnects</td></tr>
<tr><td>★ Network drop or app in background</td><td>Missed or stale comments</td><td>Last-Event-ID → replay ≤ 200 from <code>recent:{v}</code>; older → <code>reset</code>, “jump to live” + newest 50</td></tr>
<tr><td>★ Gateway crashes</td><td>100k reconnect at once</td><td>Random <code>retry:</code> 1–5 s; resume by seq; liveness key expires in 15 s</td></tr>
<tr><td>Viewer switches videos</td><td>Leaked subscriptions</td><td>Stream closed; gateway unsubscribes 30 s after its last viewer of that video</td></tr>
<tr><td>Slow client</td><td>Gateway memory grows</td><td>≤ 10 queued frames, drop oldest, close after 30 s</td></tr>
<tr><td>Many tabs</td><td>6-connection limit on HTTP/1.1; counted twice</td><td>HTTP/2; one shared stream via a SharedWorker; count a person once per gateway</td></tr>
<tr class="grp"><td colspan="3">Duplicates and order</td></tr>
<tr><td>★ POST retried after a timeout</td><td>Same comment twice, or none if the first append was lost</td><td>Idempotency key (10 min) → same comment_id, appended again; every consumer dedupes by id</td></tr>
<tr><td>Redis loses <code>recent:{v}</code></td><td>Seq restarts at 1</td><td>The Lua takes the Mixer’s last seq as a floor, so seq never goes back; a cold Mixer reads the floor from <code>published</code>; apps dedupe by comment id</td></tr>
<tr class="grp"><td colspan="3">Moderation and privacy</td></tr>
<tr><td>★ Comment deleted after broadcast</td><td>Stays on screens</td><td>Tombstone with its own seq; history and replay filter it</td></tr>
<tr><td>Creator bans a user mid-stream</td><td>They keep posting</td><td>Ban set in Redis → next POST 403 in ~1 s; optional tombstones for their recent comments</td></tr>
<tr><td>Two people blocked each other</td><td>See each other’s comments</td><td>Gateway filters both ways per viewer; block list refreshed on change</td></tr>
<tr><td>Private or friends-only live</td><td>Comments leak</td><td>Gateway checks “can view” at subscribe; History checks per request</td></tr>
<tr><td>User account deleted (GDPR)</td><td>Comments remain</td><td><code>comments_by_user</code> → delete rows + tombstones; replay filters them</td></tr>
<tr class="grp"><td colspan="3">Bursts and abuse</td></tr>
<tr><td>★ Goal scored: 100× burst</td><td>Lag, unreadable chat</td><td>Mixer switches to busy mode by measured rate; control plane salts keys; Kafka absorbs</td></tr>
<tr><td>Same text from 5,000 bots</td><td>Spam flood</td><td>Duplicate-text count per video, new-account limits, auto slow mode, collapse “🔥 × 1,203”</td></tr>
<tr class="grp"><td colspan="3">Video time and replay</td></tr>
<tr><td>Comments before the start</td><td>No video offset</td><td>Allowed in the waiting room; offset 0, shown first on replay</td></tr>
<tr><td>Comments after the end</td><td>Posts to a dead stream</td><td>30-s grace for in-flight ones; then 204 on the stream; new comments go to the normal post thread</td></tr>
<tr><td>Replay out of sync</td><td>Comments before the moment</td><td>Store <code>offset_ms</code> (id time − live start) and show each item at it; on seek, fetch that minute</td></tr>
</table>

## 31.10 Scaling and bottlenecks

> **Remember:** **sockets** break first, so the gateway fleet grows with viewers. Thanks to the cap, comment volume barely matters; for the biggest videos, switch to CDN snapshots.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>Stream gateways</b></td><td>Sockets, RAM, TLS handshakes</td><td>More boxes; HTTP/2; pre-scale for events</td><td>Snapshot mode for big videos; regional cells</td></tr>
<tr><td>Dispatchers</td><td>Items × gateways</td><td>Bigger batches</td><td>Relay per zone: one copy per zone, then local fan-out</td></tr>
<tr><td>Mixer</td><td>Rate on one video</td><td>Two stages, more salts</td><td>Pre-rank inside the Comment service</td></tr>
<tr><td>Safety model</td><td>GPU time in bursts</td><td>Score candidates only</td><td>Smaller first-pass model</td></tr>
<tr><td>Kafka · Cassandra</td><td>Burst throughput · disk</td><td>Partitions · nodes</td><td>Cluster per region</td></tr>
</table>

- **Hot keys:** a hot video gets 32 Kafka salts, 256 storage shards a minute and a 1-s CDN cache; in-memory rules and user-tagged slow-mode keys keep any one Redis key cool.
- **Caches:** app → CDN (1 s) → gateway memory → Redis recent buffer → Cassandra; gateways also cache block lists and “can view”.
- **Multi-region:** viewers use the nearest region. A video’s Mixer runs in its home region (the broadcaster’s); comments from elsewhere go there (~100 ms). The Mixer publishes to every region; each keeps its own gateways, registry and recent buffer (filled by its dispatchers). Cassandra replicates across regions.
- **Cost:** the gateway fleet and model GPUs; cut sockets (HTTP/2, snapshot mode), not payloads.

## 31.11 Failures and recovery

> **Remember:** the live push is best effort, so most failures mean a short pause, not lost comments: apps resume by seq, the epoch fences an old Mixer, and a slow Cassandra never touches the live path. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">The live path</td></tr>
<tr><td>★ A stream gateway dies</td><td>Comments pause a few seconds for ~100k</td><td>LB health checks, socket count drops</td><td>Jittered reconnect + resume by seq; liveness key expires</td></tr>
<tr><td>A dispatcher dies mid-batch</td><td>Some gateways miss items</td><td>RPC errors; seq gaps at gateways</td><td>Mixer retries another dispatcher; gateways fetch a missing seq from <code>recent:{v}</code></td></tr>
<tr><td>★ A Mixer stalls</td><td>A video’s comments pause ~10 s</td><td>Kafka lag per partition</td><td>Rebalance; epoch fences the old owner (flow E)</td></tr>
<tr><td>Registry shard lost</td><td>Gateways stop getting items</td><td>Delivery rate drops</td><td>For 60 s, dispatchers send that shard’s videos to every gateway (cheap: fan-out is capped); gateways re-assert</td></tr>
<tr><td>Recent-buffer shard lost</td><td>Reconnects can’t replay</td><td>Redis failover alert</td><td>Replica promoted; gaps fall back to <code>published</code></td></tr>
<tr class="grp"><td colspan="4">Pipeline and storage</td></tr>
<tr><td>Safety model slow or down</td><td>Comments wait</td><td>p99, queue depth</td><td>Time out → rules only for trusted accounts, hold new ones</td></tr>
<tr><td>Kafka lag or broker loss</td><td>Slower comments</td><td>Lag, under-replicated partitions</td><td>RF 3, <code>acks=all</code>; scale consumers; 3-day retention</td></tr>
<tr><td>★ Cassandra slow</td><td>History and replay slow; live fine</td><td>p99 latency</td><td>Live path never reads it; persister lags safely</td></tr>
<tr class="grp"><td colspan="4">Region and capacity</td></tr>
<tr><td>Region outage</td><td>Its viewers reconnect; its videos pause ~1 min</td><td>Health checks</td><td>GeoDNS to the next region; the control plane re-homes its videos with a higher home epoch; old-home batches are dropped</td></tr>
<tr><td>★ Event bigger than capacity</td><td>Connects refused</td><td>503 rate, socket count</td><td>Admission control; flip the video to snapshot mode</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad ranking model release</td><td>Junk, or nothing shown</td><td>Published rate, report rate</td><td>Canary by video size; roll back; fall back to newest-first</td></tr>
<tr><td>Bad gateway deploy</td><td>Reconnect storm</td><td>Connect rate, errors</td><td>Drain 5% per wave over minutes; auto-rollback</td></tr>
</table>

## 31.12 Security, privacy and observability

> **Remember:** the stream URL uses a 60-s ticket (EventSource can’t send headers), blocks hold both ways, and canary viewer/commenter pairs in every region prove the post-to-screen time.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Who you are (AuthN)</td><td>JWT for POSTs. EventSource can’t send headers, so the app gets a 60-s ticket bound to (user, video) for the stream URL; tickets are stripped from logs.</td></tr>
<tr><td>What you may do (AuthZ)</td><td>Who may comment (bans, followers-only, account age) at the Comment service; who may watch (private, group or age-gated lives) at the gateway and History; only owners and their moderators delete, ban or change settings.</td></tr>
<tr><td>Abuse</td><td>The layer-1 rules of deep dive D plus device limits; reports go to trust and safety.</td></tr>
<tr><td>Privacy</td><td>Blocks hold both ways; logs keep ids, not text; comments go with the video; GDPR erasure via the per-user index; moderator actions audited. TLS 1.3 outside, mTLS inside, encrypted at rest.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Post → other viewers’ screens (canary pairs per region)</td><td>p99 &lt; 2 s (busy &lt; 4 s)</td></tr>
<tr><td>Stream connects that succeed</td><td>≥ 99.95%</td></tr>
<tr><td>Delete → gone from screens</td><td>p99 &lt; 2 s</td></tr>
<tr><td>Accepted comments stored</td><td>100% (Kafka offsets vs rows)</td></tr>
</table>

Watch: sockets per gateway, gap replays per 1k connections, slow-client drops, Mixer and Kafka lag, model latency, held and report rates, mode per video. LinkedIn measured publish-to-socket time with a nearline Samza job; we do the same, plus 1% of client receipts.

## 31.13 Trade-offs and alternatives

> **Remember:** we give up “every viewer sees every comment, exactly once” to get a stream people can read and we can afford: best effort plus seq repair, ranked to ≤ 3 a second.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Transport</td><td>SSE + HTTPS POST</td><td>WebSocket</td><td>Viewers mostly read; plain HTTP, built-in resume</td></tr>
<tr><td>Fan-out</td><td>Dispatcher + registry</td><td>Redis pub/sub</td><td>Batching, regions, metrics (pub/sub is fine for v1)</td></tr>
<tr><td>Delivery</td><td>Best effort + seq repair</td><td>Acked per viewer</td><td>A missed comment matters less than per-viewer acks cost</td></tr>
<tr><td>What viewers see</td><td>Ranked, ≤ 3/s</td><td>Everything</td><td>Unreadable and unaffordable at scale</td></tr>
<tr><td>Moderation</td><td>Before fan-out</td><td>After</td><td>+100 ms beats a slur on a million screens</td></tr>
<tr><td>Store</td><td>Cassandra</td><td>DynamoDB</td><td>Per-partition write limits and burst cost</td></tr>
<tr><td>Order</td><td>Seq per video in Redis</td><td>Timestamps</td><td>Contiguous, so gaps are visible; fenced on failover</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region; Comment service writes Cassandra and publishes to a Redis sharded pub/sub channel per video; SSE gateways subscribe; newest-first, no ranking; slow mode as the only brake</td><td>Kafka, the safety model, the Mixer with ranking and seq, dispatchers + registry, reactions aggregation, snapshot mode and multi-region</td></tr>
</table>

## 31.14 Follow-ups to expect

> 8 likely questions, each with a short answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not WebSockets?”</td><td>Viewers almost never send. SSE is plain HTTP, reconnects by itself and resumes with Last-Event-ID. Apps with a shared socket can carry the same events.</td></tr>
<tr><td>“Does every viewer see every comment?”</td><td>On quiet videos, yes. On busy ones, the best 3 per second; every comment is stored, its author still sees it, and moderators see all in the console.</td></tr>
<tr><td>“Exactly once?”</td><td>No. Delivery is best effort; apps dedupe by comment id; seq gaps are refilled from the buffer.</td></tr>
<tr><td>“A Kafka topic per video?”</td><td>Millions of short-lived topics don’t work, and gateways would read whole partitions. Kafka is the write pipeline, not the fan-out.</td></tr>
<tr><td>“Friends’ comments first?”</td><td>Facebook sends top comments to <code>/LVC/VideoID</code> and the rest to per-author topics; each viewer’s server follows friends’ topics and keeps a ranked buffer per device. We’d add that buffer to gateways later.</td></tr>
<tr><td>“Comments synced on replay?”</td><td>Store <code>offset_ms</code>; the player fetches a minute ahead and shows each at its offset.</td></tr>
<tr><td>“How do YouTube and Twitch differ?”</td><td>YouTube’s API streams chat over a server-streaming call that starts with recent history and resumes from a page token. Twitch shows every message and leans on slow mode and limits (bots: 20 messages per 30 s).</td></tr>
<tr><td>“How do you know it works?”</td><td>Canary commenter/viewer pairs per region, gap and drop rates, sampled client receipts.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: live\_comments](diagrams/case35_source_31_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the path of one comment to every viewer in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Meta: Bladerunner (SOSP ’21), live video comments](https://www.eecg.utoronto.ca/~stumm/Papers/Barber-sosp-21.pdf) · [LinkedIn: streaming a million likes/second](https://www.infoq.com/presentations/linkedin-play-akka-distributed-systems/) · [WHATWG: server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html) · [MDN: EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) · [Redis pub/sub](https://redis.io/docs/latest/develop/pubsub/) · [Redis XADD](https://redis.io/docs/latest/commands/xadd/) · [Meta: live video storage policy](https://about.fb.com/news/2025/02/updating-our-facebook-live-video-storage-policy/) · [YouTube: liveChatMessages.streamList](https://developers.google.com/youtube/v3/live/docs/liveChatMessages/streamList)

<!-- source-case-end:d-live_comments -->

---

<a id="realtime-practice"></a>

## Practice checkpoints — connect the four cases

| Case | State that must be authoritative | Best-effort or derived state | Try without looking |
|------|---------------------------------|------------------------------|---------------------|
| Notification | Accepted request and durable delivery job | Provider analytics; live quota counters | Draw the crash between acceptance and publication. |
| Chat | Ordered accepted messages and device cursors | Connection registry, presence, history projection | Recover a lost live message while the socket remains open. |
| Video | Meeting authorization/configuration | Live packet buffers and transient membership routing | Rebudget a call when UDP is blocked. |
| Editor | Committed operation identity, revision, and snapshots | Local optimistic state and cursors | Merge same-position inserts, then retry a lost ACK. |

**Transfer question:** Redis disappears in all four systems. Must they all stop?

<details>
<summary>Reasoned answer</summary>

No: the answer follows from Redis's role, not its brand. A missing chat directory delays live
delivery but the durable log supports replay. A missing presence cache should not erase an
editor's committed work. A notification rate-limit failure requires an explicit bounded
fallback or deferral policy, while loss of its **acceptance authority** forbids a successful
acceptance response. A missing room registry may block new joins while established media
continues, depending on the design. State exactly which guarantee is affected.

</details>

<a id="realtime-takeaways"></a>

## Key Takeaways

- **Run the same loop every time (Part A).** Clarify → Estimate → API → Data → HLD →
  Deep-dive → Bottlenecks → Trade-offs. The method, not memorized architectures, is what
  passes the interview — and **always reach trade-offs**.
- **Estimate to *decide*, not to decorate.** A number is only useful if it forces a choice:
  "600 k writes/s ⇒ partition and benchmark the chosen append protocol"; "mesh upload
  exceeds our measured link budget ⇒ evaluate SFU." State logical versus replicated capacity.
- **The 4-layer skeleton is a checklist, not a mandatory fleet of services.** Keep required
  commits synchronous; make deferred work durable and observable.
- **Real-time breaks request/response — say so.** Persistent connections need a **connection
  registry** to route (chat); media needs a **separate UDP media plane** and an **SFU**
  (video); collaborative state needs an **op stream with convergence** (docs). None of these
  is "client → LB → service → DB."
- **Notifications:** commit request identity and outbox before ACK; dedupe owned effects;
  distinguish provider acceptance from delivery and preserve UNKNOWN outcomes.
- **Chat:** WebSockets + a **connection registry**; **per-conversation** ordering (not global);
  the **sent → delivered → read** state machine; a **contiguous per-device offset** for sync;
  fenced ordering ownership and shared-log fan-out for big groups.
- **Video:** **signaling ≠ media**; prefer **UDP/SRTP**, with TURN TCP/TLS fallback;
  **STUN/TURN** for NAT; **SFU beats MCU and mesh** because it keeps uplink flat at one
  simulcast stack with no server transcode; **simulcast** + jitter buffer adapt to bad networks.
- **Docs:** model edits as an **op stream with revisions**; **optimistic local apply** for
  instant typing; reconcile pending operations with a complete **OT** protocol or the chosen
  **CRDT** rules. Persist operation identity/revision before ACK; convergence is not magic intent preservation.
- **Name the guarantee at each boundary.** Chat ordering may pause accepted writes when
  its writer cannot commit; video spends latency budget on useful packet recovery; editors
  combine optimistic local typing with an ordered durable commit. CAP is relevant to some
  choices, not an explanation for every latency or UX trade-off.
- **These are assemblies, not new theory.** The primitives — WebSockets, CDN, and rate limiting
  (**Ch 23**); Kafka, consistent hashing, wide-column stores, CAP (**Ch 24**); webhooks and
  the Instagram worked example (**Ch 25**) — all live elsewhere. Master the playbook in **Part
  A** and reuse it on every "Design X" question (continued in **Ch 36** and **Ch 37**).
