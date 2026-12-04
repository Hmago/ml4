# Chapter 36 — System Design Case Studies — Part 2: Search, Geo, Feeds & Media

![Map infographic of Chapter 36's eight system-design cases in learning-path order — 12 URL Shortener (warm-up, start here), 5 Autocomplete, 6 Web Crawler, 7 Nearby, 8 Ride-Hailing, 9 News Feed, 10 Video Streaming, 11 File Sync — each with its LLD crux, plus the 11-step scaffold (framing to follow-ups), the baseline → bottleneck → invariant method, and a 'pick by question' table of recurring patterns (precompute, Bloom/sim-hash/HyperLogLog/count-min, in-memory last-write-wins vs durable atomic, CDN + immutable segments, region cover + refine).](diagrams/case36_info_chapter_map_ai.png)

Part 1 (Ch 35) tackled the **real-time and communication** systems — notifications,
chat, video conferencing, collaborative editing. This part takes on the systems that
**find, locate, rank, and stream**: the read-heavy, data-intensive workhorses of the
modern web. These are the interview questions where a single data-structure choice
(a **trie**, a **geohash**, a **Bloom filter**) or one architectural split (offline vs
online, push vs pull, metadata vs blocks) decides whether your design survives Google
scale or collapses at the first viral moment.

Each case study uses the same worked scaffold so you can
reason under interview pressure: framing → what's tested → clarify → estimate →
architecture → critical path → data model → scaling → failure modes → the LLD
(low-level design) crux → follow-ups. The URL shortener is a deliberately
tight **warm-up** that shows
the scaffold in miniature.

> These case studies use the universal "Design X" playbook from **Ch 35 Part A** — the
> 8-step framework, the clarify-script, the estimation refresher, and the 4-layer
> architecture mental model (EDGE → SERVICES → DATA → ASYNC). We apply it here; we do
> not re-teach it.

## What you'll learn

- How to fully work the **search / geo / feed / media** family of "Design X" questions.
- **Trie sharding + precomputed top-K** for sub-50 ms autocomplete, with the memory math.
- **URL frontier design** (politeness + priority) and **Bloom-filter dedupe** for a crawler.
- **Geohash vs quadtree vs S2 cells** — and how to answer "find within R km" with diagrams.
- **Real-time location grids** and **double-dispatch-safe matching** for ride-hailing.
- **Push vs pull vs hybrid fan-out** for timelines — with the follower-count arithmetic.
- **Transcoding pipelines** and **adaptive-bitrate (HLS/DASH)** streaming for video.
- **Chunking, content-hash dedupe, and delta-sync** for file storage.
- The **ID-generation + 301/302** scaffold every "shortener-like" design reuses.

## Table of Contents

| # | Case study | LLD crux (the deep-dive) |
|---|------------|--------------------------|
| 5 | [Search Autocomplete / Typeahead](#cs5) | Trie top-K + private reranking + snapshot memory |
| 6 | [Web Crawler](#cs6) | Host ownership + politeness + discovery/recrawl |
| 7 | [Proximity / Nearby](#cs7) | Region coverage + exact radius/k-NN stopping |
| 8 | [Ride-Hailing](#cs8) | Location grid + durable assignment transaction |
| 9 | [News Feed](#cs9) | Hybrid fan-out + stable pagination |
| 10 | [Video Streaming](#cs10) | Aligned transcode + durable publication + ABR |
| 11 | [File Sync & Storage](#cs11) | Delta-sync + conditional commit + safe GC |
| 12 | [URL Shortener — warm-up](#cs12) | Code allocation + explicit redirect caching |

**Learning path:** new to these designs? Start with [the shortener](#cs12), then
[autocomplete](#cs5) and [crawler](#cs6). Study [nearby](#cs7) immediately before
[ride-hailing](#cs8); finish with [feeds](#cs9), [video](#cs10), and [files](#cs11).
Use the [Ch 35 universal playbook and rehearsal guidance](#content/35_system_design_cases_realtime)
once rather than memorizing eight drawings. In each case, name the simple baseline, its
measured bottleneck, and the invariant the scaled design must preserve. Attempt the
**Predict / Solve / Check** prompts before opening their answers.

**Diagram policy:** the worked answers use the source document's SVG whiteboards. The opening map covers the original eight cases; the additional four cases and existing practice checkpoints follow below.

Priority/frequency labels and time budgets are editorial study guidance, not official
company scoring or measured interview frequencies. Workload estimates and capacity figures
are assumptions to explain a decision; revise them when the workload changes.

> **Note on what we reuse:** Ch 25 already sketched autocomplete, geo-indexes, the
> Twitter feed, and Dropbox as *building blocks*, and fully worked **Instagram**. Here we
> go several levels deeper and treat each as a complete, defensible design. Where a topic
> overlaps, we say so and focus on the part Ch 25 left out.

**Additional cases:**
- [CS28 — Food Delivery (Swiggy / Zomato / DoorDash)](#cs28)
- [CS29 — Photo Sharing (Instagram / Twitter)](#cs29)
- [CS30 — Post Search (Facebook / Twitter)](#cs30)
- [CS32 — Maps, Routing & ETA (Google Maps)](#cs32)

---

<a id="cs5"></a>
<a id="d-typeahead"></a>

# Case 5 — Search Autocomplete / Typeahead

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~40 min

> **Study focus:** Reported at MongoDB · Ch 36

> **In short:** Show the best 8 completions as you type, for your language and country, in ~100 ms. Hard parts: **answer from memory** (rank offline; each keystroke is a lookup), **stay fresh** (nightly rebuild, trends in minutes) and **stay safe and private**. MongoDB also asks the coding version: top-3 per prefix with a trie (deep dive A).

> **In plain words:** A help desk with a card box. Nightly, the back office (**Daily build**) writes a card for each way a search can start (“ho”, “how”…), listing its 10 most-asked searches. The desk (**Index shards**) just reads the right card. Copies of busy cards wait at the door (**CDN edge**); sticky notes for hot topics (**Trending**) go on within minutes.

> **Say this first:** “Every popular prefix already holds its ranked top 10, so a keystroke is one lookup in memory, never a search. A **daily build** ranks the search logs and drops rare or unsafe queries; a **Flink job** adds trends within minutes. The app’s cache and the **CDN** absorb most calls, and a bad index rolls back with one switch.”

### Words to know

| Term | Meaning |
|---|---|
| Debounce | wait for a short pause in typing (100 ms) before sending a request |
| etcd | a small, strongly consistent config store; shards watch it for the live index version |
| Overlay | a small, expiring list of trending queries per prefix, added on top of the daily index |
| k-anonymity | suggest a query only if ≥ 50 different people searched it, so it can’t point to one person |
| Hedged request | if one replica hasn’t answered in 5 ms, ask another too and use the first reply |
| Canary | try a new version on one replica for 15 min before switching everyone |
| FST | finite-state transducer: a compact, sorted, read-only map from each prefix to its list, stored as a file |
| Compacted topic | a Kafka topic that keeps only the latest value per key, here per prefix |

## 5.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Suggest:</b> up to 8 completions, ranked by popularity in the user’s market (language + country)</td><td><b>Scale:</b> 1B searches/day → ~175k suggest calls/s at peak</td></tr>
<tr><td><b>Trends:</b> appear within ~5 min of a spike</td><td><b>Server:</b> p99 ≤ 20 ms at the API gateway</td></tr>
<tr><td><b>History:</b> signed-in users see their own matching searches first; delete one or all</td><td><b>Client:</b> p95 ≤ 100 ms from request (after the debounce) to paint, on a round trip ≤ 50 ms; slower networks tracked apart</td></tr>
<tr><td><b>Safety:</b> no offensive, dangerous or legally removed predictions; takedowns live in ≤ 5 min (usually &lt; 2 min)</td><td><b>Availability:</b> 99.95%; on failure hide the dropdown, never block the search box</td></tr>
<tr><td><b>Logging:</b> record which suggestion was picked</td><td><b>Freshness:</b> base ≤ 36 h old; trends ≤ 5 min end to end, caches included</td></tr>
<tr><td><i>Nice:</i> typo tolerance, transliteration, mid-word matches, offline on mobile</td><td><b>Privacy:</b> suggest only queries from ≥ 50 distinct users; erase history within 24 h</td></tr>
</table>

Out of scope: results page, ads, entity cards, voice. **Ask:** past queries or catalog entities (need a catalog-fed index)? how many markets; country or city? personalization allowed? trends in minutes (news) or a day (shopping)? slow mobile networks?

## 5.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Searches</b></td><td>200M daily users × 5 = <b>1B/day</b> ≈ 11.6k/s</td><td>logging is analytics-sized</td></tr>
<tr><td><b>Suggest calls</b></td><td>~6 calls per search (after debounce and cache) → 6B/day, <b>175k/s</b> at peak</td><td>every read hop cacheable or stateless</td></tr>
<tr><td><b>CDN offload</b></td><td>short prefixes (40% of calls) hit ~95% of the time; ~50% overall → origin <b>≈ 90k/s</b></td><td>dozens of origin nodes; CDN fees top the bill</td></tr>
<tr><td><b>Kept queries</b></td><td>(market, query) pairs with ≥ 50 users in 30 days ≈ <b>100M</b></td><td>privacy rule also bounds memory</td></tr>
<tr><td><b>Index RAM</b></td><td>~300M prefixes × 45 B + 100M strings × 35 B ≈ 17 GB, +50% for regional lists ≈ <b>25–30 GB</b></td><td>each market group ≤ 10 GB, so a 32 GB node holds old + new</td></tr>
<tr><td><b>Index nodes</b></td><td>~10k lookups/s per node; en-US needs ≈ <b>18k/s</b> per region</td><td>3 replicas × 4 groups = 12 nodes per region: availability, not CPU</td></tr>
<tr><td><b>Logs</b></td><td>1B × 200 B = <b>200 GB/day</b>; 30 days as Parquet ≈ 1.2 TB</td><td>plain S3 lake</td></tr>
</table>

<details>
<summary><strong>The full maths (10 rows: daily build, history, bandwidth…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Searches</b></td><td>200M DAU × 5 = <b>1B/day ≈ 11.6k/s</b></td><td>logging is analytics-sized</td></tr>
<tr><td><b>Suggest calls</b></td><td>~6 per 20-char query (debounce + cache) → 6B/day ≈ 70k/s, ×2.5 = <b>175k/s</b> peak</td><td>every read hop cacheable or stateless</td></tr>
<tr><td><b>CDN offload</b></td><td>40% of calls are 1–3 chars (27³ ≈ 20k keys per Latin market) → ~95% hits; ~50% overall (assumed) → origin <b>≈ 90k/s</b></td><td>dozens of origin nodes; CDN fees (~180B requests/month) top the bill</td></tr>
<tr><td><b>Kept queries</b></td><td>~100M (market, query) pairs with ≥ 50 users in 30 days</td><td>privacy rule also bounds memory</td></tr>
<tr><td><b>Index RAM</b></td><td>100M strings × 35 B ≈ 3.5 GB + 300M prefixes × 45 B ≈ 13.5 GB, +50% regional → <b>25–30 GB</b>; full strings in every list: 300M × 10 × 25 B = 75 GB+</td><td>lists hold ≤ 10 four-byte ids; 4 market groups ≤ 10 GB, so a 32 GB node fits old + new</td></tr>
<tr><td><b>Index nodes</b></td><td>~10k lookups/s per 16-vCPU node (assumed); 3 regions, each sized for half of peak (45k/s); en-US (40%) → 18k/s</td><td>3 replicas (one per AZ) × 4 groups = 12 nodes/region: availability, not CPU</td></tr>
<tr><td><b>Logs</b></td><td>1B × 200 B = 200 GB/day ≈ 2.3 MB/s (6 peak); 40 GB/day Parquet; 30 days ≈ 1.2 TB</td><td>48 partitions, plain S3 lake</td></tr>
<tr><td><b>Daily build</b></td><td>100M queries × ~20 prefixes = 2B rows ≈ 100 GB shuffle</td><td>~200 Spark cores, &lt; 1 h</td></tr>
<tr><td><b>History</b></td><td>100M users × ~200 × 150 B ≈ 3 TB (90-day TTL); 7k upserts/s × 3 WCU (write units: 1 for the item &lt; 1 KB, 2 for the index) ≈ 21k WCU/s</td><td>DynamoDB on-demand; recency index reads the newest 50</td></tr>
<tr><td><b>Bandwidth</b></td><td>175k/s × 0.5 KB ≈ 90 MB/s</td><td>request count binds, not bandwidth</td></tr>
</table>

</details>

## 5.3 Approach — the key ideas

- **Precompute, don’t search:** rank offline, so a request is one RAM lookup; live ranking can’t fit 20 ms at 90k/s. Each prefix stores 10 so 8 survive blocking and dedupe.
- **Store a prefix only if it adds information:** a prefix with ≤ 10 completions lists them all, so longer prefixes just filter its list. ~300M keys, not billions.
- **Two refresh paths:** a checked daily base of read-only files, switched by one pointer in etcd, plus a small trending overlay that expires. Never edit the index in place.
- **Stop traffic before our servers (origin):** debounce, the app’s cache, filtering an earlier complete list on the device, then the CDN. Personal history is merged on the client.
- **Safety on both paths:** at build, k-anonymity (≥ 50 people searched it), PII (personal data) removal, a classifier and blocklist; at serve, blocklist again. Sensitive trends wait for review.

## 5.4 High-level design

![High-level design: typeahead](diagrams/case36_source_5_01.svg)

*Read it left to right: a keystroke is answered from RAM (①–③); every search is logged (④) and comes back as a trend within minutes (⑤) and as a new base every night (⑥). The red numbers match the walk-through below.*

**Example walk-through:** Maya, in the en-US market, types “how to b” and then searches “how to boil eggs”. That night the index moves from v17 to v18.

1. **Client → CDN:** the app waits for a 100 ms pause in typing, finds nothing in its own cache, and sends `GET /v1/suggest?q=how%20to%20b&m=en-US&k=8`.
2. **CDN:** short prefixes like “ho” usually hit here, about half of all calls. “how to b” misses, so the gateway passes it to the Suggestion service.
3. **Suggestion service → index shard:** one RAM lookup gives the stored top 10, plus trends like “how to buy bitcoin”, minus blocked items; the best 8 go back.
4. **Search service → Kafka:** Maya picks “how to boil eggs”. One event goes to `search.query.v1`, then into her DynamoDB history and, cleaned, the S3 lake.
5. **Trending (Flink):** “how to watch the eclipse” jumps to ≥ 100 users in 15 min, ≥ 5× normal. Once safe, it reaches every shard’s overlay in ~2 min.
6. **Every night:** Spark builds v18 from the lake. The Publisher checks it, tries it on one replica for 15 min, then flips etcd’s live version to v18.

<details>
<summary><strong>Every part in detail: the full diagram and a 22-part table</strong></summary>

![Typeahead: precomputed prefix -&amp;gt; top-k in RAM, daily base + streaming trends](diagrams/case36_source_5_02.svg)

*Read: client → CDN → gateway → suggestion service → shards (+ spell). Write: search → Kafka → sanitizer → trending → overlay → shards; Kafka also feeds lake, history, ClickHouse. Builder → S3 snapshots; publisher flips etcd; policy purges the CDN.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Client app</td><td>Normalizes each keystroke, waits for the IME (CJK input method) and a 100 ms pause, then answers from its cache or a shorter <code>complete</code> list if it can. Else it sends one call, drops stale replies and puts own history on top.</td><td>Most keystrokes never leave the device.</td><td>Shared SDK · LRU of 200 prefixes, 60 s</td></tr>
<tr><td>CDN edge cache</td><td>Caches public responses per (q, market) for 60 s; collapses identical misses, purges by tag, serves stale if origin fails.</td><td>Absorbs ~50% of all calls.</td><td>Fastly surrogate keys or Akamai cache tags</td></tr>
<tr><td>API gateway</td><td>Terminates TLS, checks the JWT on <code>/me/*</code>, rate-limits per device and IP, routes to the nearest healthy region.</td><td>One front door for auth and limits.</td><td>Envoy; local buckets, no Redis hop</td></tr>
<tr><td>Auth service <i>(not drawn)</i></td><td>The existing identity provider issues JWTs; the gateway checks them with cached keys (JWKS).</td><td>History is personal, so <code>/me/*</code> needs a verified user.</td><td>Existing OIDC provider</td></tr>
<tr class="grp"><td colspan="4">Serving</td></tr>
<tr><td>Suggestion service</td><td>Takes a CDN miss, re-normalizes, checks a 10 s hot cache, then calls the shard group (hedged) and spell if hits are few. Merges, cuts to 8, sets cache headers.</td><td>Keeps fan-out and merging out of the shards.</td><td>Java/Go, stateless, autoscaled</td></tr>
<tr><td>Prefix index shards</td><td>Hold one group’s read-only index in RAM. Per prefix: read its top-10 (or filter its stored ancestor), add the trending overlay, drop blocklisted items.</td><td>~50 µs lookups keep p99 ≤ 20 ms.</td><td>FST (finite-state transducer: a compact sorted map), mmap’d · replicas for QPS, groups for size</td></tr>
<tr><td>Query normalizer <i>(library, not drawn)</i></td><td>Applies NFKC (folds look-alike Unicode), case, whitespace and accent rules, identically on every path.</td><td>Otherwise keys miss and counts split.</td><td>Version stamped in the manifest</td></tr>
<tr><td>Spell / fuzzy service</td><td>Runs only when exact hits are &lt; 3. Fixes whole words (≤ 2 edits) and the half-typed last word (1 edit, first letter fixed, ≥ 3 letters).</td><td>Otherwise “amazn” shows nothing.</td><td>SymSpell deletes; Levenshtein automaton on a token FST (as Lucene’s FuzzySuggester) · ~5M tokens/market · 5–10% of calls</td></tr>
<tr><td>Search service <i>(existing)</i></td><td>Runs the search and logs one event with the suggestion context (prefix, picked position, source, index version).</td><td>A trusted record of searches and picks.</td><td>Existing</td></tr>
<tr><td>Personalization service</td><td>Serves the history API. Its writer consumes search events into DynamoDB; a sweeper finishes “delete all”.</td><td>One owner for user data and privacy.</td><td>Stateless · consumer per partition</td></tr>
<tr><td>Policy service + T&amp;S console</td><td>Trust &amp; Safety staff add rules (dry run, two approvers) and review sensitive trends; the service publishes the blocklist and purges the CDN.</td><td>Fast, audited takedowns, guarded against a bad rule.</td><td>PostgreSQL · 2 replicas</td></tr>
<tr class="grp"><td colspan="4">Data and log</td></tr>
<tr><td>Kafka</td><td>Carries raw and clean searches, served samples, the overlay, review decisions and a DLQ (dead-letter queue).</td><td>Replay; compaction (latest value per key) rebuilds the overlay.</td><td>7 days</td></tr>
<tr><td>etcd</td><td>Holds the shard map, index and blocklist versions, flags and experiment buckets; shards watch it.</td><td>Pushes changes; CAS and leases make flips safe.</td><td>3–5 voters (or ZooKeeper)</td></tr>
<tr><td>S3</td><td>Holds the Iceberg event lake (raw dropped after 30 d, compacted daily) and the last 7 index snapshots, kept by count, not age, so a stalled build can’t delete the live one.</td><td>Cheap, durable, versioned.</td><td>Parquet, FST files</td></tr>
<tr><td>DynamoDB</td><td>Stores each user’s search history.</td><td>Fast key reads by user, with TTL.</td><td>~3 TB · on-demand</td></tr>
<tr><td>PostgreSQL</td><td>Stores rules, the trend review queue and the audit log.</td><td>Needs constraints and transactions.</td><td>&lt; 1 GB · primary + replica</td></tr>
<tr><td>ClickHouse</td><td>Ingests clean and served events for CTR by position, zero-result rate and A/B readouts.</td><td>Fast GROUP BY over billions of rows.</td><td>90 days</td></tr>
<tr class="grp"><td colspan="4">Pipeline: stream and batch</td></tr>
<tr><td>Sanitizer (Flink)</td><td>Validates raw searches, normalizes, scrubs PII, drops bots and dedupes (user, query) for 30 min. Writes the clean topic, which lands in the lake hourly.</td><td>Trending sees clean data in seconds.</td><td>~2 GB dedupe state</td></tr>
<tr><td>Trending job (Flink)</td><td>Counts distinct users per (market, query) each minute against the baseline, checks safety, emits overlay upserts and tombstones.</td><td>Spikes go live in minutes; the base stays untouched.</td><td>Windows + checkpoints</td></tr>
<tr><td>Index builder (Spark, daily)</td><td>Applies decay, k-anonymity and safety, keeps the top 10 per prefix, and writes FST files, a manifest and the trending baseline.</td><td>Batch is cheaper and easier to validate.</td><td>Airflow-scheduled</td></tr>
<tr><td>Safety classifier <i>(model, not drawn)</i></td><td>Scores each query for hate, sexual, violent, dangerous or disparaging-a-person content.</td><td>One model in builder and trending job, so both judge alike.</td><td>Versioned, owned by T&amp;S</td></tr>
<tr><td>Index publisher</td><td>Validates a build, canaries it, flips the version in etcd, rolls back on demand.</td><td>A build isn’t trusted until checked.</td><td>Leader via etcd lease</td></tr>
</table>

</details>

## 5.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Serving index</td><td>Read-only FST files</td><td>Sub-ms, no network hop, atomic swap. <i>Elasticsearch completion suggester:</i> fine for v1, but a cluster on the hot path.</td></tr>
<tr><td>Snapshots, event lake</td><td>S3 + Parquet/Iceberg</td><td>Cheap, versioned, row-level deletes. <i>BigQuery/Snowflake:</i> fine if you live there; pay per scan.</td></tr>
<tr><td>Events</td><td>Kafka</td><td>Replay, many consumers. <i>Kinesis/Pub/Sub</i> equal on those clouds; classic RabbitMQ can’t replay.</td></tr>
<tr><td>Trending overlay</td><td>Kafka compacted → shard RAM</td><td>Pushed in seconds, rebuilt by replay. <i>Not Redis sorted sets:</i> a call per request (or a sync loop), another cluster.</td></tr>
<tr><td>Personal history</td><td>DynamoDB (or Cosmos DB)</td><td>Single-digit-ms key reads, TTL, no ops. <i>Not Cassandra:</i> you run it, and TTLs make tombstones.</td></tr>
<tr><td>Rules + audit</td><td>PostgreSQL</td><td>Constraints, transactions, reviewer queries. <i>Not DynamoDB:</i> no ad-hoc queries or multi-attribute uniqueness.</td></tr>
<tr><td>Versions, shard map, flags</td><td>etcd</td><td>Strongly consistent compare-and-swap (CAS), watches, leases. <i>Not a DB row:</i> shards would poll.</td></tr>
<tr><td>Analytics</td><td>ClickHouse</td><td>Fast aggregations. <i>Druid/Pinot</i> also good; <i>PostgreSQL</i> too slow.</td></tr>
</table>

**suggest-index/{market}/v{n}/** · S3 files

Immutable dir per market × version · live one = etcd `…/index/current`

<table>
<tr><td>prefix.fst</td><td>prefix → (offset into lists, <code>complete</code> bit)</td></tr>
<tr><td>lists.bin</td><td>≤ 10 qids (u32) per prefix, best first</td></tr>
<tr><td>strings.bin</td><td>qid → display text + flags</td></tr>
<tr><td>manifest.json</td><td>normalizer + blocklist versions, shard ranges, SHA-256s</td></tr>
<tr><td>baseline.parquet</td><td>expected users per 15 min, for trending</td></tr>
</table>

A prefix is stored only if ≤ 24 code points and its parent has &gt; 10 completions.

**suggest.overlay.v1** · Kafka

Key `market|prefix` · compacted · ~100k keys × ~200 B · null = tombstone

<table>
<tr><td>items</td><td>trending text <code>q</code> + score <code>s</code></td></tr>
<tr><td>expiresAt</td><td>ignored after this (now + 2 h, renewed while hot)</td></tr>
<tr><td>seq</td><td>last writer wins</td></tr>
</table>

**search\_history** · DynamoDB

PK `uid`, SK `Q#hash(normalized query)` · LSI `byRecent` (uid, lastAt) · TTL `expireAt`

<table>
<tr><td>q</td><td>display text; removed on delete-one</td></tr>
<tr><td>lastAt</td><td>newest search (ms); only moves forward</td></tr>
<tr><td>expireAt</td><td>lastAt + 90 d, slides on every search</td></tr>
<tr><td>deletedAt</td><td>tombstone after delete-one, kept 14 d</td></tr>
</table>

Plus a settings item (SK `S`): enabled, retentionDays, `clearedBefore`.

**policy\_rule** · PostgreSQL

PK `rule_id` · unique live (match\_type, pattern) · unique `idem_key`

<table>
<tr><td>match_type</td><td>exact / token / prefix / regex</td></tr>
<tr><td>pattern</td><td>text, already normalized</td></tr>
<tr><td>markets</td><td>where it applies; <code>*</code> = all</td></tr>
<tr><td>category</td><td>hate, legal, named_person…</td></tr>
<tr><td>approved_by</td><td>second person (also created_by, ticket)</td></tr>
</table>

Plus **policy\_audit** (insert-only) and **trend\_review** (unique market + query).

**Iceberg · ClickHouse** · mixed

`lake.query_scores` by market · `suggest_served` by day, TTL 90 d

<table>
<tr><td>score</td><td>decayed users/day per (market, q_norm)</td></tr>
<tr><td>users_30d</td><td>union of 30 daily HyperLogLogs (tiny distinct counters)</td></tr>
<tr><td>src_mask</td><td>served: which sources filled the list</td></tr>
<tr><td>n_items</td><td>served: how many items</td></tr>
<tr><td>experiment</td><td>A/B bucket</td></tr>
<tr><td>latency_us</td><td>server time</td></tr>
</table>

**Keys:** the raw topic is keyed by `uidHash`, so per-user bot checks and dedupe stay in one partition. DynamoDB by `uid`: even writes; each user’s ~30 KB is far below the LSI’s 10 GB item-collection cap. **Retention:** raw events 30 days, aggregates 13 months, history 90 days sliding (the user can shorten or disable it), 7 snapshots, audit 7 years.

<details>
<summary><strong>Show full schemas (S3 index layout, Kafka payloads, DynamoDB items, PostgreSQL / etcd / Iceberg / ClickHouse)</strong></summary>

```
s3://suggest-index/en-US/v2026111802/
  manifest.json  {"normalizer":"n7","blocklist":813,"ranges":[["","m"],["m","\uffff"]],
                  "files":[{"name":"prefix.fst","bytes":4100000000,"sha256":"…"}, …]}
  strings.bin    qid (u32) → display text + flags (trend-eligible, sensitive)
  lists.bin      [len u8][qid u32 × len]          up to 10 per prefix, best first
  prefix.fst     normalized prefix → (offset into lists.bin, complete bit)
  baseline.parquet  (qid, expected users per 15 min)   read by the trending job
# store prefix p only if ≤ 24 code points and its parent has > 10 completions; otherwise walk back to the
# longest stored ancestor and filter its list (exact, since that list holds every completion below it)

# Kafka payloads
search.query.v1        eventId, ts, uidHash, market, q, typed, sugPos, sugSrc, v, ipNet (/24; /48 for IPv6)
search.query.clean.v1  eventId, ts, market, qNorm, qDisplay, uidHash, botScore
suggest.served.v1      1% sample: prefixLen, nItems, srcMask, v, experiment, latencyUs
suggest.overlay.v1     items, expiresAt, seq; or a tombstone
suggest.review.v1      decision (approved / rejected), reviewer, ts
search.query.dlq       raw bytes + error, kept 14 days
```

```
// suggest.overlay.v1  key "en-US|how to w" (~200 B, ~100k live keys; null = tombstone)
{ "items": [ { "q": "how to watch the eclipse", "s": 412000 } ],
  "expiresAt": 1763500000, "seq": 88123 }   // ignored after expiresAt; last writer wins

// search_history   partition key uid, sort key sk; LSI byRecent = (uid, lastAt), projects q
{ "uid": "u_8f3a…", "sk": "Q#k3Jx9aQ2…",              // Q#{hash(normalized query)}: repeats upsert
  "q": "How to boil eggs", "lastAt": 1763491200123,    // epoch ms of the newest search
  "deletedAt": 1763400000000,                           // only after delete-one: a tombstone
  "expireAt": 1771267200 }                              // TTL (s): lastAt + 90 d, slides on every search
{ "uid": "u_8f3a…", "sk": "S", "enabled": true, "retentionDays": 90, "clearedBefore": 0 }
// write: UpdateItem SET q, lastAt = :ts, expireAt = :exp
//   IF (attribute_not_exists(lastAt) OR lastAt < :ts) AND (attribute_not_exists(deletedAt) OR deletedAt < :ts)
//   ConditionalCheckFailed = a replayed or older event → ack and skip (idempotent)
// read: Query byRecent uid = :u, ScanIndexForward=false, Limit=60, filter expireAt > :now
//   AND lastAt > :clearedBefore AND (attribute_not_exists(deletedAt) OR lastAt > deletedAt) → 50
// delete-one: SET deletedAt = :now, expireAt = :now + 14 d REMOVE q (tombstone keeps no text;
//   14 d outlives Kafka’s 7-day replay window)
```

```
CREATE TABLE policy_rule (
  rule_id BIGSERIAL PRIMARY KEY,
  match_type TEXT NOT NULL CHECK (match_type IN ('exact','token','prefix','regex')),
  pattern TEXT NOT NULL,                     -- already normalized by the shared library
  markets TEXT[] NOT NULL DEFAULT '{*}',
  category TEXT NOT NULL,                    -- hate, sexual, legal, named_person, pii ...
  ticket TEXT NOT NULL, created_by TEXT NOT NULL, approved_by TEXT,
  idem_key UUID UNIQUE,                      -- Idempotency-Key of the creating POST
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), active BOOLEAN NOT NULL DEFAULT true);
CREATE UNIQUE INDEX one_live_rule ON policy_rule (match_type, pattern) WHERE active;
CREATE TABLE policy_audit (audit_id BIGSERIAL PRIMARY KEY, rule_id BIGINT, action TEXT NOT NULL,
  actor TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now(), before JSONB, after JSONB);  -- INSERT-only role
CREATE TABLE trend_review (candidate_id BIGSERIAL PRIMARY KEY, market TEXT NOT NULL, query TEXT NOT NULL,
  model_score REAL, status TEXT NOT NULL DEFAULT 'pending', decided_by TEXT,
  UNIQUE (market, query));                   -- Flink retries: INSERT … ON CONFLICT DO NOTHING

-- etcd keys:  /suggest/markets/en-US/index/{current,canary}   /suggest/shardmap
--             /suggest/blocklist/current = 814   /suggest/flags/trending_overlay   /suggest/publisher/leader (lease)

-- Iceberg on S3 (Spark SQL); raw table lake.search_events_clean mirrors the clean topic, 30 days
CREATE TABLE lake.query_scores (market STRING, q_norm STRING, score DOUBLE,  -- decayed, carried day to day
  users_30d BIGINT)                -- union of 30 daily HyperLogLog sketches
  USING iceberg PARTITIONED BY (market);
-- ClickHouse
CREATE TABLE suggest_served (ts DateTime, market LowCardinality(String), prefix_len UInt8, n_items UInt8,
  src_mask UInt8, experiment LowCardinality(String), latency_us UInt32)
ENGINE = MergeTree PARTITION BY toDate(ts) ORDER BY (market, experiment, ts) TTL ts + INTERVAL 90 DAY;
```

</details>

## 5.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Public (anonymous, CDN-cached)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/suggest?q=…&amp;m=en-US&amp;k=8</code></td><td>Top-k for a prefix in a market; public for 60 s</td><td>200 · 400 bad UTF-8 or q &gt; 100 code points · 429 <code>Retry-After: 1</code> · 503 <code>no-store</code></td></tr>
<tr class="grp"><td colspan="3">Signed-in users (JWT; user id only from the token)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/me/history?limit=50&amp;cursor=…</code></td><td>Own recent searches; <code>private, no-store</code></td><td>200 {items:[{id,q}], next}</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/me/history/{id}</code></td><td>Delete one (id = hash of the normalized query); idempotent</td><td>204</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/me/history</code></td><td>Delete all: sets <code>clearedBefore</code></td><td>202 {clearedBefore}</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/me/history/settings</code></td><td><code>{"enabled":false,"retentionDays":90}</code></td><td>200</td></tr>
<tr class="grp"><td colspan="3">Admin (employee SSO, role trust_safety)</td></tr>
<tr><td><span class="m post">POST</span><code>/admin/v1/rules</code></td><td>Add a rule (match, pattern, markets, category, ticket); <code>Idempotency-Key</code></td><td>201 {ruleId, blocklistVersion, dryRunHidden} · 409 same live rule · 422 hides &gt; 0.1% of top-100k prefixes, no second approver</td></tr>
<tr><td><span class="m post">POST</span><code>/admin/v1/trends/{id}:approve</code></td><td>Also <code>:reject</code>: decide a held trend</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/admin/v1/markets/en-US/index:rollback</code></td><td><code>{"to":"v17"}</code>: back to an older index</td><td>202</td></tr>
</table>

```
GET /v1/suggest?q=how%20to%20b&m=en-US&k=8
→ 200 Cache-Control: public, max-age=60, s-maxage=60, stale-while-revalidate=30, stale-if-error=600
      Surrogate-Key: m:en-US p:9f2c41d0 q:7c1e40aa q:a90b13f2 …   // market, prefix, one per item
{ "q": "how to b", "v": "en-US.v2026111802", "complete": false,
  "items": [ {"text": "how to boil eggs", "src": "base"}, {"text": "how to buy bitcoin", "src": "trend"}, … ] }
```

The pick rides in the search request; retried searches are deduped by (user, query) within 30 min. Topic payloads are in the full schemas above.

<table>
<tr><th>Kafka topic</th><th>Key (partitions)</th><th>From → to</th></tr>
<tr><td><code>search.query.v1</code></td><td><code>uidHash</code> (48)</td><td>search service → sanitizer, history writer</td></tr>
<tr><td><code>search.query.clean.v1</code></td><td><code>hash(market, qNorm)</code> (48)</td><td>sanitizer → trending, lake, ClickHouse</td></tr>
<tr><td><code>suggest.served.v1</code></td><td>market (12)</td><td>suggestion service (1% sample) → ClickHouse</td></tr>
<tr><td><code>suggest.overlay.v1</code> (compacted)</td><td>market (key <code>market|prefix</code>)</td><td>trending → shards (<code>assign()</code>, read from the start)</td></tr>
<tr><td><code>suggest.review.v1</code> (compacted)</td><td><code>market|query</code> (6)</td><td>policy → trending (broadcast state)</td></tr>
<tr><td><code>search.query.dlq</code></td><td>—</td><td>sanitizer → on-call tooling (14 days)</td></tr>
</table>

## 5.7 Flows, step by step

**A. Serve a keystroke (main read path)**

1. **Client:** after `compositionend` and 100 ms idle, use the LRU or narrow a `complete` list; else abort the older call and send `GET /v1/suggest` with a sequence number.
2. **CDN:** hit → done (most 1–3 char prefixes); misses are collapsed and forwarded.
3. **Gateway:** buckets per device token (20 req/s, burst 40) and IP (2,000 req/s, for carrier NAT); nearest healthy region.
4. **Suggestion service:** re-normalize (never trust the client), hot LRU, shard map; call a replica, hedged after 5 ms. *All fail → 503 `no-store`: the CDN serves stale, never caches the error.*
5. **Shard:** lookup or ancestor filter, add overlay, drop blocklisted → 10 candidates, `complete` bit, version.
6. **Spell** if &lt; 3 candidates and prefix ≥ 4 chars; fixes are looked up and appended (8 ms timeout, else skipped).
7. **Suggestion service:** dedupe, top 8, 60 s cache headers with a surrogate key per item; async 1% sample to `suggest.served.v1`.
8. **Client:** drop stale sequence numbers, put ≤ 2 matching history items on top (loaded on focus), paint.

![Serve one keystroke (CDN hit or miss)](diagrams/case36_source_5_03.svg)

*Most short prefixes end at the CDN; a miss is one RAM lookup, plus spell only when matches are few.*

<details>
<summary><strong>B. A search becomes history and trends (main write path)</strong></summary>

1. **Search service →** `search.query.v1` (`acks=all`, idempotent). *Kafka down → buffer 1 min, then drop; never block the search.*
2. **History writer:** signed in, history on, newer than `clearedBefore` → conditional `UpdateItem` sets `lastAt`; replays fail the condition and are skipped.
3. **Sanitizer:** bad → DLQ; normalize; PII out of global counts; drop bots (known bot networks, &gt; 60 searches/min per user, edge bot score); dedupe 30 min → clean topic.
4. **Trending:** ≥ 100 distinct users in 15 min and ≥ 5× baseline; a new query needs ≥ 300 users from ≥ 50 networks.
5. **Safety:** model + blocklist. Named person + sensitive term → review; the decision returns on `suggest.review.v1`, and an approved query still hot goes out next tick. Else upsert the overlay per prefix (1–24 chars): expires in 2 h, renewed while hot, tombstoned when cool.
6. **Shards** apply it in seconds; **ClickHouse** ingests the clean and served topics.

![A spike becomes a suggestion in minutes](diagrams/case36_source_5_04.svg)

*Clean, count, check safety, then push a per-prefix overlay that every replica applies in memory.*

</details>

<details>
<summary><strong>C. Daily build and publish (background)</strong></summary>

1. **Builder** (02:00 UTC, once yesterday’s lake partition is in): `score = old × 0.906 + users_today`.
2. Keep ≥ 50 distinct users (HyperLogLog); blocklist + classifier; expand prefixes; top 10 by bounded heap; FST files + manifest → S3.
3. **Publisher** checks: size ±20%, golden prefixes non-empty, ≥ 70% top-10 overlap on the busiest 10k, clean blocklist rescan. *Any failure → keep the old version, page.*
4. **Canary:** one replica per group downloads, verifies checksums, loads beside the old version, warms, swaps a pointer.
5. **Promote** after 15 clean minutes: CAS `current` v17 → v18 in etcd; replicas roll one AZ at a time; v17 stays on disk.

![Daily build, canary and atomic version flip](diagrams/case36_source_5_05.svg)

*A build is only data until the publisher trusts it: validate, canary one replica, then one compare-and-swap moves them all.*

</details>

<details>
<summary><strong>D. Takedown and rollback (failure / recovery)</strong></summary>

1. **Console → Policy:** dry run on the top 100k prefixes (second approver if it hides &gt; 0.1%); rule + audit row in one transaction.
2. **Policy** compiles blocklist v814 (hash sets + prefix automaton) to S3 with a `blocklist/latest` pointer; sets the version in etcd.
3. **Shards** load it within 30 s; hot-LRU keys include the blocklist version, so they miss too.
4. **Hard-purge** CDN key `q:{hash(query)}` in affected markets: every cached list holding the item goes, incl. spell-corrected and transliterated keys. A soft purge would let `stale-while-revalidate` re-serve it. The next build excludes it.
5. **Bad index:** `index:rollback` flips `current` back; shards swap to on-disk files in seconds; a soft purge of `m:en-US` refreshes the CDN without a stampede.

</details>

<details>
<summary><strong>E. Delete my history (privacy)</strong></summary>

1. **Delete all** sets `clearedBefore = now`: reads hide old items at once; the writer skips older events.
2. **Sweeper,** an hour later (after in-flight events), deletes items with `lastAt ≤ clearedBefore` (`Query` + `BatchWriteItem`), well within 24 h.
3. The client clears its list. Lake rows go by Iceberg row-level delete within 7 days; k-anonymous aggregates identify no one and stay.

</details>

## 5.8 Deep dives

<details>
<summary><strong>A. Index data structure and memory</strong></summary>

> **Example** Keeping the full text of every completion in every prefix list would need 75 GB+ (300M prefixes × 10 × 25 B). The FST stores each prefix in ~45 B and points to up to 10 four-byte ids, with each string kept once, so the whole index is 25–30 GB and each market group (≤ 10 GB) fits twice on a 32 GB node: old and new version side by side.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Pointer trie, top-k per node</td><td>Classic; O(prefix length); the C5 answer</td><td>Billions of pointer nodes; hard to ship as a file</td></tr>
<tr><td>Hash map prefix → top-k strings</td><td>O(1)</td><td>Strings repeated in every list (75 GB+); unordered, so no range sharding</td></tr>
<tr><td>Search engine (completion suggester, edge n-grams)</td><td>Ready-made, fuzzy, near-real-time</td><td>A cluster on the hot path; costly to build, lives in memory (Elastic)</td></tr>
<tr><td><b>Read-only FST → 4-byte id lists ✓</b></td><td>~45 B per prefix; strings once; mmap; atomic swap</td><td>Read-only: needs rebuild + overlay</td></tr>
</table>

Lucene’s FST held 9.8M Wikipedia terms in 69 MB, far below a `TreeMap`. In production Spark computes the trie below (the C5 form) and freezes it into the FST.

```
import java.util.*;

/** Trie where every node caches its best K completions (the C5 coding variant). */
public class TopKTrie {
    static final int K = 3;
    static final class Node {
        final Map<Character, Node> kids = new HashMap<>();
        final List<String> top = new ArrayList<>();          // best K under this node
    }
    private final Node root = new Node();
    private final Map<String, Long> count = new HashMap<>();
    private final Comparator<String> rank = Comparator
        .comparing((String s) -> -count.get(s))                 // more searches first
        .thenComparing(Comparator.naturalOrder());              // tie: alphabetical

    /** Counts only grow, so a node's list stays correct by re-sorting just q. */
    public void add(String q, long times) {
        count.merge(q, times, Long::sum);
        Node n = root;
        for (char c : q.toCharArray()) {
            n = n.kids.computeIfAbsent(c, x -> new Node());
            if (!n.top.contains(q)) n.top.add(q);
            n.top.sort(rank);
            if (n.top.size() > K) n.top.remove(K);
        }
    }

    public List<String> suggest(String prefix) {
        Node n = root;
        for (char c : prefix.toCharArray()) {
            n = n.kids.get(c);
            if (n == null) return List.of();
        }
        return List.copyOf(n.top);
    }
}
```

</details>

<details>
<summary><strong>B. Build and refresh: daily batch + streaming overlay</strong></summary>

> **Example** “how to watch the eclipse” suddenly spikes. The daily base won’t know until tomorrow’s build, so the trending job (≥ 5× its baseline) adds it to the overlay and it shows within minutes. Tomorrow’s build ranks it properly, and the overlay simply expires.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Daily rebuild only</td><td>Simple, validated</td><td>Trends up to 24 h late</td></tr>
<tr><td>Shards re-rank the live index per search</td><td>Fresh in seconds</td><td>Writes on the read path; bots go live; replicas drift; no gate</td></tr>
<tr><td><b>Daily base + streaming overlay ✓</b></td><td>Fresh where it matters; base stays safe</td><td>Both paths must share normalizer and safety model</td></tr>
</table>

- **Incremental decay:** `score = old × 0.5^(1/7) + users_today` (7-day half-life): no 30-day rescan, no day to subtract when it leaves a window.
- **One unit, users/day:** a steady query’s score ≈ 10.6× its daily users (1 / (1 − 0.906)), so base rate = score × 0.094; trend rate = last 15 min × 96. Rank by the larger; ≤ 3 trend items, so a spike can’t push out evergreen completions. Comparing the raw score would make a spike need ~10× the traffic.
- **Hand-off:** the next build ranks the trend; the overlay just expires. Trending won’t emit under a normalizer version other than the manifest’s.

</details>

<details>
<summary><strong>C. Ranking: popularity, freshness, personalization</strong></summary>

> **Example** A script runs the same search 10,000 times: counted as distinct users, it counts once and can’t climb the list. Scores also fade smoothly (`score = old × 0.906 + users_today`, a 7-day half-life), so last month’s hit slides down instead of falling off a cliff on day 31.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Raw counts (all-time or 30-day window)</td><td>Simple</td><td>Old queries dominate, or a cliff on day 31; one bot counts many times</td></tr>
<tr><td><b>Decayed distinct users/day ✓</b> (per market and region)</td><td>Smooth, incremental, hard for one bot to push</td><td>Half-life tuned per market</td></tr>
<tr><td>Learned ranker (v2): boosted trees on popularity, CTR at position, freshness, locality</td><td>Best quality</td><td>Needs features and labels; run offline into the lists first</td></tr>
</table>

- **Distinct users:** a script running 10,000 searches counts once.
- **Market and region:** predictions depend on language and location (Google: “driving test” in California vs Ontario), so lists are per market, with regional diffs only where needed.
- **Personal:** like Facebook’s typeahead (connections loaded on focus), the client loads ≤ 50 recent searches once. Server-side re-ranking (v2) makes responses private: signed-in only.

</details>

<details>
<summary><strong>D. Sharding, hot prefixes and the latency budget</strong></summary>

> **Example** en-US carries ~40% of origin load, so its group gets more replicas and its prefix ranges are split by traffic. A CDN miss still fits the budget: client ↔ edge 20–40 ms + edge ↔ origin 10–30 ms + server ≤ 20 ms + render ~5 ms ≈ 95 ms at worst; a CDN hit ends in 30–45 ms.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Full copy everywhere</td><td>Simplest</td><td>Only while index ≤ ~⅓ RAM (swaps need 2×)</td></tr>
<tr><td><code>hash(prefix)</code></td><td>Even load</td><td>A query’s 20 prefixes on 20 shards; ancestor walk crosses shards</td></tr>
<tr><td><b>Market, then traffic-balanced prefix ranges ✓</b> (split points in the manifest)</td><td>Locality; per-market isolation and rollouts</td><td>Split map changes with builds (atomic with the index)</td></tr>
</table>

- **Split rule:** never inside a subtree whose list is `complete`, so an unstored prefix shares a shard with the ancestor it filters. Markets over ~10 GB split by range.
- **Hot prefixes, in layers:** client LRU → CDN collapsing → 10 s hot LRU with single-flight (one shard call per key; others wait) → power-of-two-choices replicas (pick the less loaded of two), hedged at ≈ p95 (5 ms).
- **Budget on a miss** (real-user monitoring): client ↔ edge 20–40 ms (anycast, HTTP/2–3) + edge ↔ origin 10–30 ms (warm pools) + server ≤ 20 ms (lookup ~50 µs; spell ≤ 8 ms on ≤ 10%) + render ~5 ms → worst ≈ 95 ms. A CDN hit (~1 ms) ends in 30–45 ms.

</details>

<details>
<summary><strong>E. Safety and privacy filtering</strong></summary>

> **Example** A trending query pairs a named person with a sensitive term: the trending job holds it for human review instead of publishing it. If a bad prediction is already live, a takedown rule reaches every shard in ≤ 30 s and a hard purge drops every cached CDN list holding it, so it is gone in under 2 minutes.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Build-time only</td><td>Zero serve cost</td><td>Takedowns wait for tomorrow</td></tr>
<tr><td>Serve-time only</td><td>Instant</td><td>A classifier per keystroke is slow and lacks context</td></tr>
<tr><td><b>Both + review for sensitive trends ✓</b></td><td>Instant removals, deep offline checks</td><td>Blocklist version kept in sync (manifest + etcd)</td></tr>
</table>

- **Categories** (after Google’s policy): dangerous, harassing, hateful, sexual, terrorist, violent, vulgar; elections, health claims, sensitive terms about named people. Rules match normalized tokens, as Google also removes “closely-related variations”.
- **k-anonymity + PII:** a one-person query can hold a name, address or diagnosis; ≥ 50 users plus PII patterns (emails, phones, Luhn-valid cards, long digit runs) keep it out.
- **Trends are the risky path** (unreviewed): sensitive ones wait for review; the rest publish behind a kill switch. **Removal** under 2 min: etcd ≤ 30 s + purge (seconds) + client LRU ≤ 60 s.

</details>

## 5.9 Edge cases

> **Remember:** most cases come down to **one shared normalizer** (the same text gives the same key everywhere), **never painting a stale reply**, and **safety checks on both the build and the live path**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Typing and the network</td></tr>
<tr><td>★ Empty or 1-char prefix</td><td>Hottest keys, weakest lists</td><td>Empty: own history, no call. 1 char: CDN (~95% hits), hot LRU</td></tr>
<tr><td>★ Out-of-order replies, slow network</td><td>“ho” paints over “how”</td><td>Sequence numbers, abort stale calls; 200 ms debounce on high RTT; filter the last list locally</td></tr>
<tr><td>Trailing space (“how to ”)</td><td>Suggests “how tomatoes grow”</td><td>Keep one trailing space (word boundary); collapse runs</td></tr>
<tr><td>Long input or paste</td><td>Huge keys, cache pollution</td><td>&gt; 100 code points → 400; past 24, filter the 24-char list (<code>complete</code>=false); <code>s-maxage=0</code></td></tr>
<tr><td>Typo (“amazn”) / no results</td><td>Empty dropdown</td><td>Spell if &lt; 3 hits; else <code>items: []</code> cached 60 s, hidden, zero-result rate tracked</td></tr>
<tr class="grp"><td colspan="3">Text, scripts and languages</td></tr>
<tr><td>★ “Café”, “cafe”, “CAFE”</td><td>Split keys and counts</td><td>NFKC, case and per-market accent folding; show the commonest spelling</td></tr>
<tr><td>Turkish dotted/dotless i</td><td>“I” lowercases to “ı”</td><td>Root-locale folding; Turkish rules only in tr markets</td></tr>
<tr><td>IME (Japanese, Chinese)</td><td>Calls for half-composed text</td><td>Wait for <code>compositionend</code>; kana/pinyin readings as keys</td></tr>
<tr><td>Transliteration (“kaise”)</td><td>No native-script match</td><td>Latin-script keys point to the same ids</td></tr>
<tr><td>Emoji, ZWJ, bad bytes</td><td>Cut mid-grapheme; invalid UTF-8</td><td>Cut on code points; bad UTF-8 → 400; strip zero-width chars outside emoji</td></tr>
<tr><td>“c++”, “c#”, “AT&amp;T”</td><td>“+” read as space, “#” as fragment</td><td>Client percent-encodes; normalizer tests cover them</td></tr>
<tr class="grp"><td colspan="3">Trends and abuse</td></tr>
<tr><td>Breaking news</td><td>Base up to a day old</td><td>Overlay ~2 min at origin; caches add &lt; 3 min (CDN 60 + 30 s, hot LRU 10 s, client 60 s)</td></tr>
<tr><td>★ Trending offensive or defamatory term</td><td>A spike lists it</td><td>Safety model, blocklist; named person → review; kill switch</td></tr>
<tr><td>Bots / SEO spam</td><td>Fake trend or popularity</td><td>Distinct users, dedupe, bot filters, ≥ 50 networks for new trends</td></tr>
<tr><td>Carrier NAT (many users, one IP)</td><td>Per-IP limit throttles a city</td><td>Device-token buckets; IP limit 2,000 req/s; CDN bot score</td></tr>
<tr class="grp"><td colspan="3">Privacy and removals</td></tr>
<tr><td>Query with a phone number</td><td>Leaks one person’s search</td><td>PII patterns drop it; k ≥ 50</td></tr>
<tr><td>User deletes history</td><td>Back via cache or late replay</td><td><code>clearedBefore</code>, tombstone, conditional writes (flow E); other devices reload on focus; never in the shared index</td></tr>
<tr><td>★ Takedown vs stale CDN copies</td><td><code>stale-*</code> re-serves it</td><td>Hard purge (flow D); client LRU ≤ 60 s</td></tr>
<tr><td>Legal removal in one country</td><td>Must vanish there only</td><td>Rules carry <code>markets</code>; purge only those keys</td></tr>
</table>

## 5.10 Scaling and bottlenecks

> **Remember:** the **CDN bill and Suggestion service CPU** break first, not the index, because the index grows with the number of markets, not with traffic.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Client + CDN</td><td>CDN cost per request</td><td>Longer client cache, more narrowing</td><td>Own PoPs; head index (top ~50k prefixes) in apps</td></tr>
<tr><td>Suggestion service</td><td>CPU (JSON, TLS)</td><td>Autoscale; binary protocol to shards</td><td>Aggregator in edge PoPs</td></tr>
<tr><td>Index shards</td><td>RAM for blue/green (2×)</td><td>More groups; split big markets by range</td><td>Hundreds of groups, replicas per group</td></tr>
<tr><td>Kafka + Flink</td><td>Trending keyed state</td><td>More partitions; heavy-hitter pre-filter</td><td>Count-Min + Space-Saving (<a data-case-target="d-top_k" href="#content/37_system_design_cases_scale_infra">#15 Top-K</a>)</td></tr>
<tr><td>Builder</td><td>Prefix shuffle</td><td>Incremental decay, no rescans</td><td>Rebuild only markets that moved</td></tr>
</table>

- **Hot spots:** en-US is ~40% of origin load, so more replicas; split points follow traffic, not only size.
- **Multi-region:** serving active-active in 3 regions, full copies, GeoDNS; build once, S3 replication copies snapshots. Events go to one pipeline region (active-passive), the overlay is mirrored back. EU raw events stay in the EU; only k-anonymous aggregates leave.
- **Cost:** CDN requests, index RAM (2× for swaps), the daily Spark job.

## 5.11 Failures and recovery

> **Remember:** suggestions are optional, so on any failure we **serve stale or hide the dropdown** and never block the search box; a bad index or rule is **one etcd write** from rollback. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Serving path</td></tr>
<tr><td>One shard replica</td><td>Nothing (hedged)</td><td>Health checks</td><td>Peers take over; a new node loads ~10 GB from S3 in ~2 min</td></tr>
<tr><td>★ All replicas of a group</td><td>No dropdown in that market</td><td>Group availability</td><td>503 <code>no-store</code> → CDN <code>stale-if-error</code> (≤ 10 min); reload last snapshot</td></tr>
<tr><td>Region outage</td><td>Slightly slower</td><td>Probes, GeoDNS</td><td>Traffic moves; regions sized for half of peak</td></tr>
<tr><td>★ CDN outage</td><td>Origin load doubles</td><td>CDN errors, QPS jump</td><td>DNS to a second CDN or origin; autoscale; shed prefixes &lt; 3 chars</td></tr>
<tr><td>Stampede after a purge</td><td>Origin latency spike</td><td>Origin QPS, p99</td><td>Collapsing, stale-while-revalidate, single-flight; purge by tag, never all</td></tr>
<tr><td>DynamoDB down</td><td>No history items</td><td><code>/me/history</code> errors</td><td>Global suggestions only; writer resumes from its Kafka offset (replays safe)</td></tr>
<tr class="grp"><td colspan="4">Index and pipeline</td></tr>
<tr><td>★ Bad build</td><td>Wrong suggestions</td><td>Publisher checks, canary</td><td>Not promoted; if live, <code>index:rollback</code> in seconds</td></tr>
<tr><td>Builder late or failed</td><td>Staler base</td><td>Index age &gt; 36 h</td><td>Serve last version; overlay keeps freshness; rerun from the lake</td></tr>
<tr><td>Corrupt snapshot file</td><td>Shard can’t load</td><td>SHA-256 mismatch</td><td>Keep the old version; rebuild from the lake</td></tr>
<tr><td>Kafka/Flink backlog</td><td>Late trends</td><td>Lag &gt; 2 min</td><td>Scale Flink; overlay TTL fades stale trends</td></tr>
<tr><td>★ Trending bug floods the overlay</td><td>Junk in many markets</td><td>Trend items per 1k, CTR drop</td><td>Flag <code>trending_overlay</code> off (seconds); fix, tombstone, re-emit</td></tr>
<tr><td>Poison event</td><td>Nothing</td><td>DLQ rate</td><td>Parked in the DLQ; fix, replay</td></tr>
<tr class="grp"><td colspan="4">Control plane and rules</td></tr>
<tr><td>etcd loses quorum</td><td>Nothing at first; flips stall</td><td>Failed watches</td><td>Shards keep versions, poll S3 <code>blocklist/latest</code> every 60 s, so takedowns still land; publishes wait</td></tr>
<tr><td>Two publishers / stale leader</td><td>Conflicting flips</td><td>Lease loss, CAS failures</td><td>etcd lease + CAS on the expected version: a stale write fails</td></tr>
<tr><td>Bad blocklist rule</td><td>Empty dropdowns</td><td>Blocked items per 1k jump</td><td>Dry-run gate, two approvers; back to v813 in one etcd write</td></tr>
</table>

## 5.12 Security, privacy and observability

> **Remember:** the public suggest call is anonymous and cacheable; only `/v1/me/*` is personal, and raw events keep just a salted user hash, for 30 days.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td><code>/v1/suggest</code> anonymous; <code>/v1/me/*</code> JWT, user id only from the token; admin via employee SSO with <code>trust_safety</code> or <code>suggest_oncall</code>.</td></tr>
<tr><td>Abuse</td><td>CDN WAF and bot score; buckets per device token, user and IP (IP set high for carrier NAT); 429 + <code>Retry-After</code>; scrapers throttled like any bot.</td></tr>
<tr><td>Encryption</td><td>TLS 1.3 at the edge, mTLS inside, KMS at rest, vault secrets, rotated.</td></tr>
<tr><td>Personal data</td><td>Raw events carry only a salted <code>uidHash</code> and a /24 (or /48) network, kept 30 days.</td></tr>
<tr><td>Audit</td><td>Rule changes, approvals, trend decisions and rollbacks go to the append-only audit table.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Server latency at the API gateway</td><td>p99 ≤ 20 ms</td></tr>
<tr><td>Client: request (after the debounce) to paint, on RTT ≤ 50 ms</td><td>p95 ≤ 100 ms</td></tr>
<tr><td>Availability</td><td>99.95%</td></tr>
<tr><td>Trend freshness, end to end, caches included</td><td>≤ 5 min</td></tr>
<tr><td>Index age (the daily base)</td><td>≤ 36 h, 99% of the time</td></tr>
</table>

Watch: QPS, CDN hit ratio, p50/p99 per group, zero-result rate, acceptance and keystrokes saved, version per replica, Kafka lag, DLQ, blocked items per 1k. Page on SLO burn, index age, version skew &gt; 1 h, lag &gt; 2 min. Traces (0.1% + all slow) carry index and blocklist versions.

## 5.13 Trade-offs and alternatives

> **Remember:** we **rank once a day, not 90k times a second**, and keep answers fresh with a small trending overlay instead of editing the index live.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Answering</td><td>Precomputed top-k per prefix</td><td>Search per keystroke</td><td>Rank once a day, not 90k times a second</td></tr>
<tr><td>Structure</td><td>Read-only FST + id lists</td><td>Pointer trie, hash map</td><td>~45 B per prefix; one file per version</td></tr>
<tr><td>Freshness</td><td>Daily base + streaming overlay</td><td>In-place live updates</td><td>No writes on the read path; nothing unvalidated</td></tr>
<tr><td>Sharding</td><td>Market, then prefix range</td><td><code>hash(prefix)</code></td><td>Subtrees stay together; markets isolated</td></tr>
<tr><td>Personalization</td><td>Merged on the client</td><td>Server-side</td><td>Responses stay public, so the CDN keeps ~50%</td></tr>
<tr><td>Overlay transport</td><td>Kafka compacted topic</td><td>Redis</td><td>No request-time hop; rebuilt by replay</td></tr>
<tr><td>CDN TTL</td><td>60 s + hard purge</td><td>300 s</td><td>Keeps the 5-min trend bound for a few points of hit rate</td></tr>
<tr><td>Privacy</td><td>k ≥ 50 users</td><td>Lower k</td><td>Missing a rare query is cheap; leaking one is not</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>Client debounce and cache, CDN, one region, a daily Spark build into an Elasticsearch completion suggester or an in-memory map, a blocklist, on-device history</td><td>FST shards with canary and rollback, trending overlay, spell, server-side history, regional variants, 3 active-active regions, a learned ranker with A/B tests, an on-device head index for offline mobile</td></tr>
</table>

## 5.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Code it” (C5)</td><td>The trie in deep dive A (K = 3, count then alphabetical); each typed character moves a cursor down, “#” adds the sentence with +1 and resets.</td></tr>
<tr><td>“Why not Elasticsearch or MongoDB Search?”</td><td>Yes for catalogs that change all day: <code>completion</code>, <code>search_as_you_type</code>, or MongoDB Search <code>autocomplete</code> (<code>edgeGram</code>). For query logs at 90k/s, an offline file keeps a cluster off the hot path.</td></tr>
<tr><td>“Mid-word (‘case’ → ‘iphone case’)?”</td><td>Prefix keys can’t. Add a key per word start offline (bounded per query), or search-engine n-grams, at more index space.</td></tr>
<tr><td>“Typos?”</td><td>The spell service (§4); “amzo” → “amazon” needs a fuzzy <i>prefix</i> match. Hot corrections are folded into the index offline.</td></tr>
<tr><td>“Test a ranking change?”</td><td>etcd user buckets and a variant index; compare acceptance, keystrokes saved and zero-result rate in ClickHouse. Keep experiments small: the bucket enters the CDN key.</td></tr>
<tr><td>“Fresher trends?”</td><td>Today under 5 min (§9, Breaking news). Faster: also purge each new trend’s prefixes (Fastly allows ~100k key purges an hour), at the cost of origin refills.</td></tr>
<tr><td>“What breaks at 10×?”</td><td>CDN cost and aggregator CPU, not the index: it grows with markets, not traffic.</td></tr>
<tr><td>“Why not ZINCRBY in Redis per search?”</td><td>~20 prefix lists per search, bots go live instantly, nothing validated. Fine for a small top-k (<a data-case-target="d-leaderboard" href="#content/37_system_design_cases_scale_infra">#16 Leaderboard</a>).</td></tr>
<tr><td>“Entity typeahead (LinkedIn, Facebook)?”</td><td>Results depend on the viewer’s network: fan out to a global and a per-user graph index, then privacy-check each hit (Facebook’s typeahead, LinkedIn’s Cleo).</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: typeahead](diagrams/case36_source_5_06.svg)

*Interview board: requirements, estimates and API on the left; architecture and the keystroke read path in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Google — How autocomplete predictions are generated](https://blog.google/products/search/how-google-autocomplete-predictions-work/) · [Google autocomplete policies](https://support.google.com/websearch/answer/7368877) · [Meta — The Life of a Typeahead Query](https://engineering.fb.com/2010/05/17/web/the-life-of-a-typeahead-query/) · [LinkedIn Cleo](https://github.com/LinkedInAttic/cleo) · [Elasticsearch completion suggester](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-suggesters) · [Using FSTs in Lucene](https://blog.mikemccandless.com/2010/12/using-finite-state-transducers-in.html) · [Kafka log compaction](https://kafka.apache.org/documentation/#compaction) · [MongoDB Search autocomplete](https://www.mongodb.com/docs/atlas/atlas-search/autocomplete/)

<!-- source-case-end:d-typeahead -->

## 5.15 Additional practice checkpoints

### Whiteboard Rehearsal

Draw the shared candidate cache separately from private reranking. On a miss, trace one
owning shard; only fuzzy variants or deliberately split prefix ranges need a merge.

![Search Autocomplete / Typeahead — whiteboard rehearsal sketch](diagrams/autocomplete_whiteboard.svg)

**Retained whiteboard caveat:** its "merge shards" miss arrow is not the default exact-prefix
path. Use the Mermaid in Deep Dive and the [shared rehearsal method](#content/35_system_design_cases_realtime).

### Try It — candidates, latency, and memory

At 12:00, snapshot v42 has `netflix:90`, `news:80`, `nest:50`, `new york:40`;
M=K=2. The `net` branch contributes `[netflix]`, `new` contributes `[news,new york]`,
and `nes` contributes `[nest]`. At 12:01 a user's private history favors `nest`.

**Predict:** what does node `ne` contain, and can reranking just those two return `nest`?

**Solve:** the last key is at t=0; debounce is 60 ms, request 35 ms, rendering 5 ms.
When are suggestions visible?

**Check:** a new replica snapshot fails validation during a three-replica double-buffered
rollout. What remains served, and what RAM budget does the 144 GB model require?

<details>
<summary>Show worked answer</summary>

`ne` contains `[netflix,news]`: no discarded phrase outranks its child's top two.
Reranking cannot recover `nest` from an absent candidate; increasing M or adding a private
history candidate source is a deliberate coverage/memory trade-off. Never cache that
user's reranked order under a global prefix key.

Visibility is **100 ms** after the last key (60+35+5), not 35 ms. Cancellation plus a
request sequence check prevents an old "n" response replacing a newer "ne" result.

The failed replica keeps v42; healthy replicas may serve validated v43. A request requiring
cross-shard merging stays version-pinned. All replicas simultaneously retaining both full
snapshots require **144×3×2 = 864 GB** before overhead; a rolling rollout changes the peak.

</details>

---

<a id="cs6"></a>
<a id="d-web_crawler"></a>

# Case 6 — Web Crawler

> **Google priority:** ★★ · **Difficulty:** Hard · **Frequency:** Common · **Time budget:** ~40 min

> **Study focus:** Reported at MongoDB · Ch 36

> **In short:** Fetch ~1B pages a month (400/s average, 1,000/s peak), follow links and keep copies fresh for a search indexer. Hard parts: **politeness at speed** (one request per site every few seconds, ≤ 4/s per shared IP), **no wasted budget** (one URL spelled ten ways, copies, traps) and **no loss on a crash**.

> **In plain words:** Like a newspaper sending reporters to every shop. The front desk (**URL router**) tidies each address and passes it to the editor for that street (**Frontier shard**). The editor sends a reporter (**Fetcher**) only if the shop allows it and wasn’t just visited; a reader (**Parser**) pulls new addresses from the notes and hands them back.

> **Say this first:** “It’s a loop: frontier → fetch → parse → new links → frontier. 400 pages a second is easy; politeness is hard, so I **shard by site:** one shard owns each site’s queue and next allowed time, with no locks. A fetcher gets a URL only after robots.txt, the site gap and the per-IP limit pass. Parsers drop copies; recrawl follows each page’s change rate.”

### Words to know

| Term | Meaning |
|---|---|
| Frontier | the to-do list of URLs, split into 256 shards; it decides what to fetch next and when |
| Bloom filter | a compact bit array: “definitely new” or “maybe seen” (wrong ~1% of the time); no disk read |
| Registered domain | the name you buy, e.g. example.co.uk (eTLD+1, found with the Public Suffix List) |
| Lease | a URL lent to a fetcher for 120 s; without a report in time, it is fetched again |
| SimHash | a 64-bit page fingerprint; near-identical pages differ in only a few bits |
| Conditional GET | a GET carrying the version we already have (ETag or date); an unchanged page answers a tiny 304 |
| WARC | the standard archive format for raw web responses; we append them into ~1 GB files on S3 |
| Epoch | a number that rises with each new shard owner; an ack with an older number is rejected |
| GCRA | a token bucket stored as one timestamp per IP in Redis; keeps each IP ≤ 4/s |

## 6.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Inputs:</b> start URLs (seeds), sitemaps, “page changed” pings from sites; HTML (and PDF) over HTTP/1.1 and HTTP/2</td><td><b>Scale:</b> 1B pages/month ≈ 400/s, peak 1,000/s; 10× without a redesign</td></tr>
<tr><td><b>Rules:</b> robots.txt (RFC 9309), page tags <code>noindex</code>/<code>nofollow</code> (don’t index, don’t follow links), per-site limits</td><td><b>Politeness:</b> 1 connection per host, ≥ 2 s apart; ≤ 4 req/s per IP (many sites can share one server); 0 disallowed fetches</td></tr>
<tr><td><b>Links:</b> extract, normalize; skip seen URLs and duplicate pages</td><td><b>Freshness:</b> top 1M pages within 1 day; most within 30 days</td></tr>
<tr><td><b>Output:</b> raw responses, per-URL state; new or changed pages to the indexer</td><td><b>Handoff:</b> fetch → indexer p95 &lt; 15 min</td></tr>
<tr><td><b>Control:</b> recrawl by change rate; ops pause a site, set its rate, take content down</td><td><b>Durability:</b> no admitted URL lost; duplicate fetches &lt; 1%</td></tr>
<tr><td><i>Nice:</i> render JS-only pages; important pages first; focused crawls</td><td><b>Waste:</b> &lt; 10% of fetches on traps, duplicates, errors</td></tr>
</table>

Out of scope: ranking, index and query serving, images, video, pages behind logins. **Ask:** whole web or focused (only scope rules change)? coverage or freshness (I’ll budget the split)? JS rendering (far more CPU)? honour `Crawl-delay` (not in RFC 9309; Google ignores it, Common Crawl obeys)?

## 6.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Rate</b></td><td>1B ÷ 2.6M s ≈ <b>400/s</b>, peak 1,000/s (Common Crawl runs ~1,800/s)</td><td>throughput is easy; politeness and waste drive the design</td></tr>
<tr><td><b>Size</b></td><td>~185 KB raw, ~40 KB gzipped per page</td><td><b>40 TB/month</b> to object storage</td></tr>
<tr><td><b>Bandwidth</b></td><td>~45 KB on the wire × 400/s ≈ <b>150 Mbps</b>; worst case 1.5 Gbps</td><td>a few 10 Gbps NICs cover 10×</td></tr>
<tr><td><b>Connections</b></td><td>1,000/s × ~2 s per fetch (incl. DNS, connect and TLS) ≈ <b>2,000</b> in flight</td><td>async I/O, ~10 fetcher nodes</td></tr>
<tr><td><b>Ready hosts</b></td><td>1,000/s × a 5–10 s gap per host (10 × a 0.5–1 s fetch) → <b>5,000–10,000</b></td><td>~3 host queues per fetch slot</td></tr>
<tr><td><b>Bloom</b></td><td>~10 bits per URL × 10B URLs ≈ <b>12 GB</b> (~47 MB per shard); says “seen” wrongly ~1% of the time</td><td>no disk read per link</td></tr>
<tr><td><b>URL state</b></td><td>10B known URLs × 300 B ≈ 3 TB → <b>9 TB</b> with 3 copies</td><td>+ SimHash 6 TB → ~15 Cassandra nodes</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: per-site cap, links, backlog, Kafka, robots and DNS…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Rate</b></td><td>1B ÷ (30 × 86,400 s) ≈ <b>400/s</b>, peak 1,000/s. Common Crawl Dec 2025: 2.16B in 14 days ≈ 1,790/s; IRLbot (2008): 1,789/s on one server</td><td>throughput is easy; politeness and waste drive the design</td></tr>
<tr><td><b>Size</b></td><td>that crawl: 364 TiB raw, 79 TiB gzipped WARC → 185 KB raw, 40 KB stored per page</td><td><b>40 TB/month</b> to object storage</td></tr>
<tr><td><b>Bandwidth</b></td><td>~45 KB on the wire × 400/s ≈ <b>150 Mbps</b>; worst 1,000 × 185 KB ≈ 1.5 Gbps</td><td>a few 10 Gbps NICs cover 10×</td></tr>
<tr><td><b>Connections</b></td><td>Little’s law: 1,000/s × ~2 s ≈ <b>2,000</b> in flight</td><td>async I/O, ~10 fetcher nodes</td></tr>
<tr><td><b>Ready hosts</b></td><td>gap = 10 × a 0.5–1 s fetch → a page per host every ~5–10 s → <b>5,000–10,000 ready hosts</b>. Common Crawl: 46M hosts, 36M domains</td><td>~3 host queues per fetch slot (Mercator)</td></tr>
<tr><td><b>Per-site cap</b></td><td>1 request / 2 s ≈ 1.3M pages/month</td><td>50M-page sites: sitemaps, agreed rate or dumps</td></tr>
<tr><td><b>Links</b></td><td>~50/page (assumption) → <b>20K/s</b></td><td>router drops repeats before Kafka</td></tr>
<tr><td><b>URL state</b></td><td>10B known (~4B fetched, assumption) × 300 B ≈ 3 TB, <b>9 TB</b> at RF 3; ~5K writes/s</td><td>+ SimHash 6 TB → ~15 Cassandra nodes, disk-bound</td></tr>
<tr><td><b>Bloom filter</b></td><td>“definitely new” or “maybe seen”; 1% errors: −ln 0.01 ÷ (ln 2)² ≈ 9.6 bits/URL, k = 7 → <b>12 GB</b> for 10B; 47 MB/shard</td><td>no disk read per link</td></tr>
<tr><td><b>Backlog</b></td><td>~2B pending × 150 B ≈ 300 GB (1.2 GB/shard)</td><td>queues on NVMe, heads in RAM</td></tr>
<tr><td><b>Kafka</b></td><td>400 × 40 KB = 16 MB/s; 3 days × RF 3 ≈ 12 TB</td><td>6 brokers; bodies &gt; 900 KB via S3 (max message ~1 MB)</td></tr>
<tr><td><b>robots, DNS</b></td><td>~20 robots fetches/s; tens of DNS misses/s</td><td>low volume, but latency stalls fetches</td></tr>
</table>

</details>

## 6.3 Approach — the key ideas

- **Shard by registered domain** (e.g. example.co.uk; each `*.blogspot.com` blog is its own site): one shard owns a whole site, so no fetch needs a lock.
- **Two kinds of queue** (Mercator, Heydon and Najork 1999): priority queues pick *what* to fetch; one queue per host plus a “next allowed time” heap pick *when*.
- **Check, then lend:** robots, site-gap and per-IP checks run before the lease, so fetchers stay stateless. **Kafka** links the stages, so each scales on its own.
- **Drop repeats twice:** URLs (tidy the spelling → Bloom filter → url\_state) and pages (exact SHA-256 hash → SimHash for near-copies).
- **Safe to repeat:** a URL may be fetched twice (at-least-once), but writes keyed by url\_hash and fetch\_id make the second one harmless.
- **Fair budgets, smart recrawl:** a site’s crawl budget grows only with links from *other* sites, so a link farm can’t inflate itself (IRLbot). Pages are recrawled by change rate.

## 6.4 High-level design

![High-level design: web\_crawler](diagrams/case36_source_6_01.svg)

*Read it left to right: seeds come in (①), the router sends each URL to the shard that owns its site (②), the shard checks before it leases (③), a fetcher gets the page (④) and publishes before it acks (⑤), the results are archived, parsed and saved (⑥), and new links loop back to the router (⑦), joined by pages due for a recrawl (Recrawl reads them from Cassandra). The red numbers match the walk-through below.*

**Example walk-through:** ops add the seed `https://example.com/` with priority 0.9. The site allows crawling, answers in about 0.5 s, and its home page links to ~50 other pages.

1. **Ops → Crawl API:** `POST /v1/seeds` with an idempotency key (a retry adds nothing). The API answers 202 and passes the URL to the router.
2. **URL router → Kafka:** tidies the URL and checks scope and trap rules. Keyed by domain, it reaches shard 17, the one that owns example.com.
3. **Frontier shard 17:** Bloom says “new”, so the URL is queued. At example.com’s turn, robots.txt, DNS and per-IP checks pass; a fetcher leases it for 120 s.
4. **Fetcher → example.com:** connects to the checked IP and sends a conditional GET (≤ 30 s, ≤ 5 MB); the page comes back `200`.
5. **Fetcher → Kafka:** publishes the page, then acks the lease; example.com’s next turn is 5 s later. A crash before the ack means a re-fetch.
6. **Archiver, Parser, State writer:** the page is archived (WARC on S3); the parser finds ~50 links and no copy, then feeds the indexer; Cassandra saves its state.
7. **Parser → URL router:** the ~50 links loop back; Bloom drops repeats. When due, Recrawl re-sends it; an unchanged page costs only a tiny `304`.

<details>
<summary><strong>Every part in detail: the full diagram and a 24-part table</strong></summary>

![Web crawler: polite frontier, stateless fetch, async processing, recrawl loop](diagrams/case36_source_6_02.svg)

*Router → owning shard → robots, DNS and per-IP checks → lease to a fetcher or renderer. Kafka feeds archiver, parser, dedupe and state writer; links loop back; batch jobs feed priorities and trap rules.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and control</td></tr>
<tr><td>Ops console</td><td>Ops add seeds, override or pause a site, file takedowns and look up URLs.</td><td>Complaints and takedowns need a fast, audited lever.</td><td>SSO web app, audited</td></tr>
<tr><td>API gateway</td><td>TLS, caller auth (SSO or mTLS), rate limits and routing; also hosts the public IndexNow endpoint.</td><td>One front door for auth and limits.</td><td>Envoy</td></tr>
<tr><td>Crawl API</td><td>Verifies seeds and IndexNow pings (site key file) and passes URLs to the router. Writes policies and takedowns to etcd; serves lookups.</td><td>Sole writer of ops config: one place to check and audit.</td><td>gRPC/REST, stateless</td></tr>
<tr><td>Config + shard map</td><td>Records shard owners (lease + epoch), site rules, trap blocks and kill switches. Routers and shards watch it.</td><td>One owner per shard; the epoch fences out a stale one.</td><td>etcd, 3–5 nodes</td></tr>
<tr class="grp"><td colspan="4">Frontier: what to fetch, and when</td></tr>
<tr><td>URL router</td><td>Normalizes links, seeds and recrawls, applies scope and trap rules, drops repeats, publishes to the owning shard.</td><td>Filters 20K links/s before they reach the frontier.</td><td>Kafka consumer, LRU</td></tr>
<tr><td>Frontier shards (256)</td><td>New URL → Bloom check → priority queue → per-host queue. When a host’s turn comes (ready heap), its next URL is leased.</td><td>One owner per site: no distributed locks.</td><td>RocksDB on NVMe, Bloom in RAM · 8 nodes at 1×</td></tr>
<tr><td>Politeness controller <i>(inside shards)</i></td><td>Before each lease: checks the host gap, backs off on 429/5xx, runs one Redis script for the per-IP cap.</td><td>Shared IPs span shards but must total ≤ 4/s.</td><td>RocksDB host state · Redis</td></tr>
<tr><td>Redis</td><td>Per-IP GCRA buckets (a token bucket stored as one timestamp) and parsed robots rules, with TTLs.</td><td>A sub-ms atomic check per lease.</td><td>Redis 7 · 3 shards + replicas</td></tr>
<tr><td>Recrawl scheduler</td><td>Hourly, re-sends each shard’s due URLs from Cassandra, with validators, to the router.</td><td>Otherwise pages are never refreshed.</td><td>Task per shard</td></tr>
<tr class="grp"><td colspan="4">Fetch</td></tr>
<tr><td>DNS resolvers</td><td>Cache lookups; prefetch IPs before a host’s turn.</td><td>Public resolvers throttle crawlers.</td><td>Own Unbound, a pair per zone</td></tr>
<tr><td>Robots service</td><td>Parses and caches robots.txt (fetched like any URL); answers allowed(authority, path).</td><td>Zero disallowed fetches.</td><td>RFC 9309 · Redis; last good copy in Cassandra</td></tr>
<tr><td>Fetcher fleet</td><td>Takes leases, sends a capped conditional GET to the given IP, publishes to Kafka, then acks. Bodies &gt; 900 KB go to S3; also fetches for renderers.</td><td>Stateless: a crash just lets the lease expire.</td><td>Async Netty/Go · ~10 nodes · published IPs</td></tr>
<tr><td>Renderer pool</td><td>Runs JavaScript for JS-only pages; subresources come via fetchers.</td><td>Some pages are empty without JS.</td><td>Headless Chromium, no direct internet</td></tr>
<tr class="grp"><td colspan="4">Process</td></tr>
<tr><td>Kafka</td><td>Carries fetch and parse results, archive pointers, indexer docs and dead letters.</td><td>Stages scale and replay alone.</td><td>RF 3, <code>acks=all</code>, 3–7 days</td></tr>
<tr><td>WARC archiver</td><td>Appends responses to ~1 GB WARC files; after upload, emits each record’s pointer.</td><td>Reprocess without re-fetching.</td><td>WARC (ISO 28500) on S3</td></tr>
<tr><td>Parser</td><td>Extracts links, canonical, meta robots and text; flags JS-only pages; publishes results and indexer docs.</td><td>Feeds the loop and the indexer.</td><td>Sandboxed HTML5 parser</td></tr>
<tr><td>Content dedupe</td><td>Claims the page’s SHA-256 (exact) and probes 10 SimHash tables (near); a hit sets <code>dup_of</code>.</td><td>Copies waste fetches and index space.</td><td>Manku et al. tables in Cassandra</td></tr>
<tr><td>Crawl-state writer</td><td>Sole writer of fetch outcomes: upserts url_state and the next due row.</td><td>Lease-time stamps stop late retries overwriting newer state.</td><td><code>USING TIMESTAMP</code> upserts</td></tr>
<tr class="grp"><td colspan="4">Data and batch</td></tr>
<tr><td>Cassandra</td><td>URL state, recrawl buckets, hashes, SimHash, budgets, robots copies.</td><td>10B rows of upserts with TTLs.</td><td>~15 TB at RF 3, ~15 nodes</td></tr>
<tr><td>Object storage</td><td>WARC files, checkpoints, Bloom snapshots, link graph.</td><td>Cheapest TB for 40 TB/month.</td><td>S3/GCS</td></tr>
<tr><td>Priority job</td><td>Weekly, turns the link graph into page scores and domain budgets.</td><td>Best pages first; link farms capped.</td><td>Spark PageRank</td></tr>
<tr><td>Trap + spam detector</td><td>Streams per-domain stats; over a threshold, writes a block rule or budget cut to etcd.</td><td>Catches traps the router’s caps miss.</td><td>Flink</td></tr>
<tr><td>Maintenance jobs <i>(not drawn)</i></td><td>Rebuild Bloom filters, rewrite WARCs after takedowns, expire dead URLs, clean checkpoints.</td><td>Blooms can’t delete; takedowns must reach stored copies.</td><td>Spark/cron, idempotent</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Metrics, traces by fetch_id, logs and a queryable per-fetch log.</td><td>Proves zero politeness violations.</td><td>Prometheus, OTel; ClickHouse 90 days</td></tr>
</table>

</details>

## 6.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>URL state (10B rows)</td><td>Cassandra / ScyllaDB</td><td>Linear upserts, TTLs, no transactions. <i>Bigtable:</i> as good (Google’s Webtable). <i>DynamoDB:</i> pay per write forever.</td></tr>
<tr><td>Recrawl schedule</td><td>Cassandra hour buckets</td><td>One read per shard-hour. <i>Not Redis ZSET:</i> RAM. <i>Not SQL:</i> one hot index.</td></tr>
<tr><td>Frontier queues</td><td>RocksDB, local NVMe</td><td>Sorted keys = queues; cheap checkpoints. <i>Not Redis:</i> 300 GB RAM. <i>Not Kafka:</i> can’t delay one host.</td></tr>
<tr><td>Seen URLs</td><td>Bloom + url_state</td><td>12 GB, no I/O. <i>Not a batched sorted disk set (IRLbot’s DRUM):</i> exact but complex.</td></tr>
<tr><td>Raw pages</td><td>Object storage (WARC)</td><td>Cheapest TB, byte-range reads. <i>Not DB blobs:</i> many times the cost.</td></tr>
<tr><td>Hashes, SimHash</td><td>Cassandra</td><td>10K prefix reads/s; a compare-and-set write (LWT) picks the canonical. <i>Not Redis:</i> 2 TB RAM. <i>Not Elasticsearch:</i> no bit-prefix probes.</td></tr>
<tr><td>IP buckets, robots cache</td><td>Redis 7</td><td>Atomic Lua, TTLs. <i>Not Cassandra LWT:</i> a Paxos round per lease.</td></tr>
<tr><td>Ownership, site rules</td><td>etcd</td><td>Leases, watches; revision = epoch. <i>Not ZooKeeper:</i> same, more to run.</td></tr>
<tr><td>Link graph · fetch log</td><td>Parquet + Spark · ClickHouse</td><td>50B-edge scans · group-bys. <i>Not Neo4j:</i> online graph queries we never run.</td></tr>
</table>

**url\_state** · Cassandra

PK `url_hash` (16 B of SHA-256 of the normalized URL) · ~10B rows × 300 B

<table>
<tr><td>url, reg_domain</td><td>≤ 2,048 chars · domain picks the shard</td></tr>
<tr><td>status, fail_count</td><td>last result; 0 = network error</td></tr>
<tr><td>etag, last_modified</td><td>for the next conditional GET</td></tr>
<tr><td>content_sha, simhash</td><td>exact and near-dup hashes</td></tr>
<tr><td>dup_of, warc_ptr</td><td>canonical copy · raw bytes in WARC</td></tr>
<tr><td>next_fetch_at</td><td>from change_rate and priority</td></tr>
</table>

Random key: no hot partitions; per-site scans are Spark jobs.

**recrawl\_due** · Cassandra

Partition `(shard, due_hour)` · sort `due_at, url_hash` · time-window compaction (TWCS) · TTL 60 days

<table>
<tr><td>url, etag, last_modified</td><td>all a conditional GET needs</td></tr>
<tr><td>priority</td><td>front-queue level</td></tr>
</table>

1B ÷ (256 × 720 h) ≈ 5,400 rows ≈ 1 MB per partition; every partition stays far below Cassandra’s ~100 MB guideline.

**content\_by\_sha · simhash\_index** · Cassandra

PK `content_sha` (LWT) · partition `(tbl, prefix)`

<table>
<tr><td>first_url</td><td>first claimer = canonical copy</td></tr>
<tr><td>tbl, prefix</td><td>table 0–9 · its 25–26 leading bits</td></tr>
<tr><td>fp, url_hash</td><td>full 64-bit SimHash · page</td></tr>
</table>

**domain\_budget** · Cassandra

Partition `shard`, sort `reg_domain` · weekly

<table>
<tr><td>rank</td><td>from the link graph</td></tr>
<tr><td>pages_per_month</td><td>over it → lowest queue</td></tr>
</table>

~400K rows ≈ 20 MB per shard partition.

**frontier shard** · RocksDB

One DB per shard on NVMe · S3 checkpoint every 5 min

<table>
<tr><td>f|prio|seq · q|host|seq</td><td>10 priority FIFOs · one FIFO per host</td></tr>
<tr><td>h|host</td><td>next allowed, in flight, backoff, IP</td></tr>
<tr><td>p|url_hash · l|lease_id</td><td>exact pending set · open leases</td></tr>
<tr><td>meta|offset</td><td>Kafka offset, same WriteBatch</td></tr>
</table>

Redis: `ipb:{ip}` GCRA time · `robots:{authority}` rules, TTL ≤ 24 h.

**Writes are safe to repeat:** each write carries its lease time, so a late retry can never overwrite newer state. (Clock, TTL and transaction rules are in the full schemas below.)

<details>
<summary><strong>Show full schemas (write rules, Cassandra CQL, RocksDB and Redis keys)</strong></summary>

- **Last write wins on our clock:** `USING TIMESTAMP` = lease time from a hybrid logical clock (max(wall clock, last + 1 µs)), checkpointed; a new owner starts above checkpoint + 5 min, so late retries never overwrite newer state. The priority job writes only its own cell.
- **TTL is per cell:** expire a dead URL by rewriting *every* column with the TTL.
- **No multi-partition transactions:** url\_state, then recrawl\_due, then the offset; stale due rows are skipped. The content\_by\_sha LWT (Paxos) is cheap at ~400/s and stops two mirrors both becoming canonical.

```
-- One row per URL fetched or tried: ~300 B, ~10B rows. Query: get/upsert by URL.
CREATE TABLE crawl.url_state (
  url_hash      blob,       -- first 16 bytes of SHA-256(normalized URL): even spread
  url           text,       -- normalized, ≤ 2,048 chars (longer = trap)
  reg_domain    text,       -- 'example.co.uk': picks the frontier shard
  status        smallint,   -- last HTTP status; 0 = network error
  fetched_at    timestamp,
  etag          text,       -- validators for the next conditional GET
  last_modified timestamp,
  content_sha   blob,       -- SHA-256 of the main text
  simhash       bigint,
  dup_of        blob,       -- canonical copy's url_hash, if a duplicate
  warc_ptr      text,       -- WARC file + offset + length
  priority      float,
  change_rate   float,      -- estimated changes per day
  next_fetch_at timestamp,
  fail_count    smallint,
  PRIMARY KEY (url_hash)
);

-- Due URLs per shard and hour: 1B/month ÷ (256 × 720 h) ≈ 5,400 rows ≈ 1 MB per partition.
CREATE TABLE crawl.recrawl_due (
  shard smallint, due_hour timestamp, due_at timestamp, url_hash blob,
  url text, etag text, last_modified timestamp, priority float,
  PRIMARY KEY ((shard, due_hour), due_at, url_hash)
) WITH compaction = {'class': 'TimeWindowCompactionStrategy',
                     'compaction_window_unit': 'DAYS', 'compaction_window_size': 2}
  AND default_time_to_live = 5184000;  -- 60 days = 30 windows; old SSTables drop whole

CREATE TABLE crawl.content_by_sha (     -- first URL to claim a hash is the canonical copy
  content_sha blob PRIMARY KEY, first_url blob, first_seen timestamp);

CREATE TABLE crawl.simhash_index (      -- Manku et al.: 10 tables, 2 of 5 blocks lead
  tbl tinyint, prefix int,              -- table 0..9; its 25-26 leading bits
  fp bigint, url_hash blob,             -- full 64-bit SimHash
  PRIMARY KEY ((tbl, prefix), fp, url_hash)
);

CREATE TABLE crawl.domain_budget (      -- weekly, from the priority job; a shard loads its one partition
  shard smallint, reg_domain text, rank float, pages_per_month int,
  PRIMARY KEY (shard, reg_domain)       -- ~100M domains ÷ 256 ≈ 400K rows ≈ 20 MB per partition
);
```

```
f|{prio 0-9}|{seq}   → url record        front queues (priority FIFOs)
q|{host}|{seq}       → url record        back queue: one FIFO per active host
h|{host}             → next_allowed_ms, in_flight, crawl_delay, backoff, ip, ip_expires, errors
p|{url_hash}         → 1                 exact pending set, for "maybe seen" checks
l|{lease_id}         → url_hash, host, epoch, deadline
meta|offset          → frontier-in offset, in the SAME WriteBatch as the queue changes
Redis: ipb:{ip} → GCRA timestamp (PX ≈ 1.5 s) · robots:{scheme://host:port} → parsed rules (TTL ≤ 24 h)
```

</details>

## 6.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Ops (SSO, via the gateway)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/seeds</code></td><td>Add seed URLs; <code>Idempotency-Key</code></td><td>202 {accepted, rejected}</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/hosts/{host}/policy</code></td><td>Set <code>maxRps</code>, pause, reason; <code>If-Match</code></td><td>200 · 409 changed · 422 over cap</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/takedowns</code></td><td>Block a URL prefix now, purge copies ≤ 30 days</td><td>202 {takedownId}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/urls?url=…</code></td><td>Status, next fetch, <code>dupOf</code></td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/fetches?host=…&amp;status=5xx&amp;cursor=…</code></td><td>Fetch log (ClickHouse), ≤ 500 per page</td><td>200 {items, nextCursor}</td></tr>
<tr class="grp"><td colspan="3">Public (site owners)</td></tr>
<tr><td><span class="m post">POST</span><code>/indexnow</code></td><td>IndexNow push (a site says these URLs changed), ≤ 10,000 URLs; held until the key-file check passes</td><td>200 · 202 pending · 403 bad key · 422 off-host · 429</td></tr>
<tr class="grp"><td colspan="3">Lease API (gRPC, fetcher ↔ shard)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Lease(fetcher_id, free_slots, kind)</code></td><td>Streams leases (url, IP, validators, epoch, 120 s deadline); FETCH or RENDER</td><td>stream</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Ack(lease_id, epoch, fetch_id, status, fetch_ms, retry_after_s)</code></td><td>Report the result; sets the host’s next turn</td><td>OK · STALE_EPOCH · UNKNOWN_LEASE</td></tr>
<tr><td><span class="m ws">gRPC</span><code>SubLease(shard, url)</code></td><td>Renderer subresource: robots + per-IP check</td><td>GRANT{ip} · DENY · WAIT(ms)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>PutRobots(authority, status, body, fetched_at)</code></td><td>Fetcher hands robots.txt (≤ 500 KiB) to the robots service</td><td>OK</td></tr>
</table>

Errors 400/401/403/404/409/422; 429 + `Retry-After`. A fetcher keeps one Lease stream per frontier node.

```
POST /v1/seeds
Idempotency-Key: 7c1e…
{ "urls": ["https://example.com/", "ftp://x"], "priority": 0.9 }
→ 202 { "accepted": 1, "rejected": [ { "url": "ftp://x", "reason": "scheme" } ] }
```

<table>
<tr><th>Kafka topic · key</th><th>From → to</th><th>Carries</th></tr>
<tr><td><code>frontier-in</code> · hash(reg_domain) mod 256</td><td>router → owning shard</td><td>url, priority, source, depth, hops, validators</td></tr>
<tr><td><code>fetch-results</code> · url_hash</td><td>fetchers, renderers → archiver, parser</td><td>fetch_id, status, headers, body ≤ 900 KB or s3_ref</td></tr>
<tr><td><code>parse-results</code> · url_hash</td><td>parser → state writer, router, trap detector, graph sink</td><td>links, score, canonical, robots meta, hashes, dup_of</td></tr>
<tr><td><code>archived</code> · url_hash</td><td>archiver → state writer</td><td>fetch_id, warc_ptr</td></tr>
<tr><td><code>crawled-docs</code> · url_hash</td><td>parser → indexer</td><td>url, text or s3_ref, lang, canonical, deleted</td></tr>
<tr><td><code>*.dlq</code></td><td>any consumer → ops</td><td>record, error, attempts</td></tr>
</table>

url\_hash keys keep a URL’s events in order. `fetch_id` = hash(url\_hash, lease\_ts), so replays reuse it: the archiver skips ids in its open file; other writes are upserts stamped with lease\_ts.

## 6.7 Flows, step by step

**A. Fetch one URL (main write path)**

1. **Fetcher → shard:** a lease per free slot (pull = back-pressure); the shard pops the ready heap’s top host (next allowed ≤ now).
2. **Robots** (cached): disallowed → drop; unknown → fetch `/robots.txt` first and park the URL; service down → no lease.
3. **DNS** (prefetched) → reject private IPs → per-IP GCRA in **Redis**; a wait re-heaps the host.
4. **Lease** (epoch, 120 s) saved in RocksDB; the fetcher connects to that IP (no second lookup, so DNS rebinding can’t swap in an internal IP) with a conditional GET: connect 10 s, total 30 s, 5 MB, ≥ 1 KB/s. A 3xx’s `Location` becomes a new URL (≤ 5 hops).
5. **Publish** to `fetch-results` (`acks=all`), then ack. Unknown outcome → no ack → lease expires → re-fetch; `fetch_id` absorbs the duplicate.
6. **Shard** sets the host’s next allowed time (gap rule in deep dive A).

![Fetch one URL: politeness checks, lease, conditional GET, ack](diagrams/case36_source_6_03.svg)

*Checks run before the lease; the ack follows Kafka’s write, so a crash means “fetch again”, never “lost”.*

<details>
<summary><strong>B. Process a page and discover links (async)</strong></summary>

1. **Archiver:** append to a ~1 GB WARC (records gzipped singly, readable by offset), upload, emit `archived`.
2. **Parser:** charset, links, `rel=canonical`, `meta robots`/`X-Robots-Tag`, text. Little text + big scripts → `needs_js` → renderer pool.
3. **Dedupe:** claim the SHA-256; probe 10 SimHash tables, ignoring the page’s own url\_hash.
4. **Publish** `parse-results`, plus `crawled-docs` unless `noindex` or duplicate; the **state writer** upserts url\_state and the due row.
5. **Router:** links (none if `nofollow`) → normalize, scope, traps, repeats → `frontier-in`.
6. **Shard:** Bloom-new → pending set + front queue. “Maybe seen” → drop, except seeds, sitemap URLs, redirect targets and top-page links (exact check).

A crash replays the record; writes are upserts or set-adds. Three failures → `*.dlq`.

![Process a page: parse, dedupe, update state, route new links home](diagrams/case36_source_6_04.svg)

*Links return to the shard owning their domain, so no distributed lock is needed.*

</details>

<details>
<summary><strong>C. Background loops: recrawl, priorities, trap rules</strong></summary>

1. **State writer:** change rate, `next_fetch_at` (deep dive D), the hour’s `recrawl_due` row.
2. **Scheduler**, hourly: due partition → router with validators, no Bloom check. Sitemap `lastmod` or IndexNow can pull a URL forward.
3. **Conditional fetch:** a `304` costs a few hundred bytes, no parsing.
4. **Priority job** (Spark, weekly): link graph (Parquet via a Kafka Connect S3 sink) → `url_state.priority`, `domain_budget`; shards demote over-budget domains. New links inherit part of their page’s score via `parse-results`.
5. **Trap detector** (Flink) on `parse-results`: over threshold → block rule or budget cut in etcd, live in seconds.

</details>

<details>
<summary><strong>D. Seeds in, documents out</strong></summary>

1. **Console → gateway → Crawl API → router:** seeds, IndexNow URLs and robots.txt `Sitemap:` lines take the found-link path; the parser expands sitemaps (≤ 50,000 URLs / 50 MB).
2. **Indexer** reads `crawled-docs` (text or `s3_ref`); raw bytes stay reachable via `warc_ptr`.

</details>

<details>
<summary><strong>E. Frontier shard failover (recovery)</strong></summary>

1. The owner holds an **etcd** lease (TTL 10 s) on `shard/17`; every 5 min it saves RocksDB + Bloom + Kafka offset to S3.
2. Owner dies → another node wins an etcd transaction; its revision is the new **epoch** (a fencing number: older holders are ignored). It loads the ~1.2 GB checkpoint, replays `frontier-in`, re-queues open leases.
3. Old-epoch acks get `STALE_EPOCH` (pages already in Kafka). A partitioned old owner stops leasing after missing keepalives for TTL/2 (self-fencing).

![Frontier shard failover: lease expiry, restore, replay, fencing](diagrams/case36_source_6_05.svg)

*Checkpoint + replay + fencing: at worst ~5 minutes of one shard’s URLs (~500–1,200) are re-fetched, never lost.*

</details>

## 6.8 Deep dives

<details>
<summary><strong>A. The frontier: priority, politeness and robots.txt</strong></summary>

> **Example** A big site answers in 0.5 s, so after each fetch its host waits max(2 s, 10 × 0.5 s) = 5 s; meanwhile ~3 host queues per fetch slot keep the fetchers busy with other sites. If the site answers `429` with `Retry-After: 120`, its next turn waits at least 120 s. A URL queued last week is checked against today’s robots.txt, because rules are checked at lease time.

Best pages first, yet one request per host every few seconds. A FIFO fails both: one big site fills the queue, so workers hammer it or idle.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Global FIFO (BFS)</td><td>Trivial</td><td>Hammers sites or idles; no priority</td></tr>
<tr><td>Priority queue + host locks</td><td>Priority</td><td>Churn; a distributed lock per host</td></tr>
<tr><td>Kafka partition per host</td><td>Durable</td><td>Millions of hosts ≫ partitions; can’t delay one</td></tr>
<tr><td><b>Mercator front + back queues per domain shard ✓</b></td><td>Priority and politeness separate, local, O(log n)</td><td>Shard load depends on its sites</td></tr>
</table>

- **Front queues:** 10 levels by score (rank, staleness, sitemap priority); over-budget domains go lowest. **Back queues:** ~3 per fetch slot, refilled from high levels first.
- **Gap** = max(2 s, Crawl-delay, 10 × fetch time, Retry-After): slow servers get fewer requests.
- **Per IP:** Redis GCRA bucket, 4 req/s, burst 2 (Lua in <a href="#content/37_system_design_cases_scale_infra" data-case-target="d-rate_limiter">#13</a>).
- **Skew:** a giant domain is rate-capped (disk, not CPU); cap its backlog (e.g. 20M URLs).

```
import java.util.*;

/** Mercator-style back queues: one FIFO per host + a heap of hosts keyed by next allowed fetch time. */
public class PoliteFrontier {
    record Slot(String host, long nextAllowedMs) {}
    private final Map<String, ArrayDeque<String>> queues = new HashMap<>();
    private final Map<String, Long> nextAllowed = new HashMap<>();  // kept even when a queue empties
    private final PriorityQueue<Slot> heap = new PriorityQueue<>(Comparator.comparingLong(Slot::nextAllowedMs));
    private final Set<String> inFlight = new HashSet<>();  // hosts with a URL out on lease
    private final long minGapMs;

    public PoliteFrontier(long minGapMs) { this.minGapMs = minGapMs; }

    // Invariant: a host is in the heap iff its queue is non-empty and it is not in flight.
    public synchronized void add(String host, String url, long nowMs) {
        ArrayDeque<String> q = queues.computeIfAbsent(host, h -> new ArrayDeque<>());
        if (q.isEmpty() && !inFlight.contains(host))
            heap.add(new Slot(host, Math.max(nowMs, nextAllowed.getOrDefault(host, 0L))));
        q.addLast(url);
    }

    /** A URL whose host may be fetched now, or null if no host is ready yet. */
    public synchronized String lease(long nowMs) {
        Slot top = heap.peek();
        if (top == null || top.nextAllowedMs() > nowMs) return null;
        heap.poll();
        inFlight.add(top.host());                 // one request per host at a time
        return queues.get(top.host()).pollFirst();
    }

    /** Fetch finished (or its lease expired): the host waits max(min gap, 10 x fetch time, Retry-After). */
    public synchronized void ack(String host, long fetchMs, long retryAfterMs, long nowMs) {
        inFlight.remove(host);
        long next = nowMs + Math.max(minGapMs, Math.max(10 * fetchMs, retryAfterMs));
        nextAllowed.put(host, next);              // a sweeper drops entries once next < now
        if (queues.get(host).isEmpty()) queues.remove(host);
        else heap.add(new Slot(host, next));
    }
}
```

**robots.txt (RFC 9309) is checked at lease time**, not discovery: URLs wait days, rules change.

<table>
<tr><th>robots.txt result</th><th>What we do</th></tr>
<tr><td>2xx</td><td>Parse ≥ 500 KiB (RFC minimum); our token’s group, else <code>*</code>; longest match wins, ties allow</td></tr>
<tr><td>3xx</td><td>≤ 5 redirects, even cross-host; rules apply to the original host</td></tr>
<tr><td>4xx except 429</td><td>“Unavailable”: crawl all</td></tr>
<tr><td>5xx, 429, timeout, DNS error</td><td>“Unreachable”: disallow all, retry (429 = 5xx, like Google); after 30 days, last good copy or unavailable</td></tr>
<tr><td>Cache</td><td>≤ 24 h unless unreachable; <code>Crawl-delay</code> (non-RFC) up to 60 s</td></tr>
</table>

</details>

<details>
<summary><strong>B. URLs: normalization, the seen-set and traps</strong></summary>

> **Example** `HTTP://Example.com:80/a/./b#top` and `http://example.com/a/b` become the same string after normalization, so only one is queued. An endless calendar (“next month” forever) makes new URLs with near-empty pages; the trap detector sees that domain’s new-URL rate and near-duplicate share jump and writes a block rule or budget cut to etcd.

Many spellings per page, endless URLs on some sites, and 20K links/s to check against 10B URLs without a DB read each.

- **Always safe** (RFC 3986 §6): lowercase scheme and host, punycode, drop default port and `#fragment`, resolve `./` `../`, normalize escapes (`%7E` → `~`), empty path → `/`.
- **Per site only** (order or case may matter): drop session/tracking params, sort params, trailing slash, www. Learned: if URLs differing only in param X share content hashes ≥ 95% of the time, drop X.

<table>
<tr><th>Seen-set option</th><th>Good</th><th>Bad</th></tr>
<tr><td>DB read per link</td><td>Exact</td><td>20K reads/s on the hottest path</td></tr>
<tr><td>Redis set (<code>SADD</code>)</td><td>Exact, fast</td><td>~400 GB of RAM</td></tr>
<tr><td>Batched sorted disk set (IRLbot’s DRUM)</td><td>Exact, little RAM</td><td>Batch delay, complex</td></tr>
<tr><td><b>Bloom per shard (7 probes) + exact check for key URLs ✓</b></td><td>12 GB, no I/O</td><td>~1% of new URLs wrongly skipped</td></tr>
</table>

- **False positives are permanent** (same bits each time), hence exact checks for key URLs (flow B6).
- **No delete or grow:** monthly rebuild from url\_state + pending, swapped in at the matching offset, with a new seed for the h1 + i·h2 probes, so old false positives and URLs dropped from capped backlogs get another chance.
- **Traps:** router caps (≤ 2,048 chars, depth ≤ 16, ≤ 3 repeated segments, ≤ 10 params) + hourly detector stats (new-URL rate vs fetched, near-dup and soft-404 share, URL “shapes” with digits masked) → block or budget cut.
- **Spam budgets** (IRLbot’s STAR): grow with the number of *other* registered domains linking in (none → ~1,000 pages/month); a farm’s 10,000 subdomains count once.

</details>

<details>
<summary><strong>C. Content dedupe: exact and near</strong></summary>

> **Example** A site serves one article at `/story/42` and as a print view at `/story/42?print=1`. Same main text, so the second page finds its SHA-256 already claimed and gets `dup_of`. A copy that differs only by a date line has a SimHash ≤ 3 bits away, found by probing the 10 tables; it is also marked `dup_of` and is not sent to the indexer.

Mirrors, print views and pages differing by a date or ad waste fetches; comparing all pairs is impossible.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>SHA-256 of raw bytes</td><td>Cheap</td><td>A timestamp breaks it</td></tr>
<tr><td>Shingles + MinHash LSH</td><td>Accurate Jaccard</td><td>~100 hashes per page; bigger tables</td></tr>
<tr><td><b>Main-text SHA-256 + 64-bit SimHash ✓</b></td><td>8 bytes per page</td><td>Needs permuted tables to search</td></tr>
</table>

- **Threshold:** Manku et al. (Google, 2007): 64 bits, k = 3, weighted features, 8B pages.
- **10 tables:** 5 blocks (13, 13, 13, 13, 12); ≤ 3 differing bits leave ≥ 2 blocks equal, so one table per block pair (C(5,2) = 10), keyed by 25–26 bits. At ~4B (2³²) pages a probe returns 64–128 candidates, checked by XOR + popcount.
- **Cost:** 10 reads + 10 writes per new page ≈ 10K ops/s; ~40B rows ≈ 2 TB unreplicated. Duplicates get `dup_of`, skip `crawled-docs`, and their links lose priority.
- **Changed page:** delete its 10 old rows first, or it matches its own past.
- **Quick check** (unweighted 3-word shingles, 800 words, 200 one-word edits): mean ~2 bits, worst 6, ~5% beyond k = 3; unrelated pages ~32 apart. Tune k on labelled pairs; weighting helps.

</details>

<details>
<summary><strong>D. Recrawl: freshness on a fixed budget</strong></summary>

> **Example** With the v1 rule, a blog post is first rechecked after 7 days. It changed, so the next check comes after 3.5 days; then it stops changing, so the gap grows × 1.5 each time (5.25, then ~7.9 days…) up to the 30-day cap. Each unchanged check is a `304`: a few hundred bytes and no parsing.

One 1B-fetch budget covers discovery and refresh; change rates range from minutes (news fronts) to never.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Uniform: every N days</td><td>Simple, strong baseline</td><td>Wastes fetches on static pages</td></tr>
<tr><td>Proportional to change rate</td><td>Intuitive</td><td>Worse than uniform (Cho and Garcia-Molina): fast changers eat the budget, stale anyway</td></tr>
<tr><td><b>Adaptive + push hints ✓</b>: more often up to a cap; give up on pages faster than we can return</td><td>Best freshness per fetch</td><td>Needs history</td></tr>
<tr><td>Push only (sitemaps, IndexNow)</td><td>Precise</td><td>Few sites send it; some lie</td></tr>
</table>

- **Change** = main-text hash differs (SimHash ≤ 3 bits = same); a 304 is a free “no”. Poisson rate λ: if X of the last n visits (I apart) saw a change, λ ≈ −ln((n − X + 0.5) ÷ (n + 0.5)) ÷ I. Naive X ÷ (n·I) under-counts: two changes look like one.
- **Schedule:** v1: start 7 days, × 0.5 on change, × 1.5 on none. v2: c ÷ λ below a cut-off rate, fixed above it (pure c ÷ λ = “proportional”); c and cut-off tuned weekly to budget; clamp \[1 h, 30 days\]; top pages ≤ 1 day.
- **Expect** (e − 1)/e ≈ 63% freshness for a weekly page fetched weekly: set targets per tier.
- **Budget split** refresh/discovery is an ops dial (60/40 to start, assumption); trust `lastmod` only from sites that were right before.

</details>

## 6.9 Edge cases

> **Remember:** three ideas handle most of these: **when in doubt, don’t fetch** (unreadable robots.txt = disallow all; private IPs blocked), **cap everything** (size, time, redirects, depth, budget per domain) and **make every step safe to repeat** (checkpoints, leases, upserts). ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">robots.txt and politeness</td></tr>
<tr><td>robots.txt 404/403</td><td>Site blocked by mistake</td><td>“Unavailable” → crawl all</td></tr>
<tr><td>★ robots.txt 5xx, timeout, DNS failure</td><td>Crawl against unread rules</td><td>Disallow all, retry; after 30 days, last good copy</td></tr>
<tr><td>★ 429/503 + <code>Retry-After</code></td><td>Overloading a site</td><td>Wait ≥ Retry-After, double the gap, pause after 5; not a page error</td></tr>
<tr><td>www vs bare, http vs https</td><td>Double load on one server</td><td>Politeness per host and IP (shared by both schemes); robots per authority (RFC 9309); alias rules</td></tr>
<tr class="grp"><td colspan="3">URLs, redirects and traps</td></tr>
<tr><td>Redirect chains, loops</td><td>Wasted fetches, loops</td><td>New URL per hop, max 5; Bloom breaks loops; site-wide redirects → alias rules</td></tr>
<tr><td><code>rel=canonical</code></td><td>Wrong copy indexed</td><td>Honour only if the target has the same SHA/SimHash</td></tr>
<tr><td>★ Infinite calendars, facets</td><td>Endless near-empty pages</td><td>Router caps, trap detector, budget</td></tr>
<tr><td>Session IDs, tracking params</td><td>One page, endless URLs</td><td>Global list (utm_*, gclid, jsessionid) + learned per-site params</td></tr>
<tr><td>IDN / punycode</td><td>One host, two hashes</td><td>ASCII host before hashing; lowercase the host only</td></tr>
<tr><td>Sitemaps</td><td>Huge, lying, cross-host</td><td>≤ 50,000 URLs / 50 MB; own host and path unless that host’s robots.txt lists it</td></tr>
<tr class="grp"><td colspan="3">Bad or hostile pages</td></tr>
<tr><td>Huge files, zip bombs</td><td>Memory blow-up</td><td>Check type and length first; 5 MB and 100:1 caps; truncate, mark</td></tr>
<tr><td>Slow tarpit</td><td>Slots tied up</td><td>30 s deadline, ≥ 1 KB/s; 10× rule slows the host</td></tr>
<tr><td>Soft 404 (200 + “not found”)</td><td>Junk indexed</td><td>Fetch a random path per host monthly; near-dups of it = 404</td></tr>
<tr><td>Unknown charset</td><td>Garbled text, wrong hashes</td><td>BOM → HTTP header → <code>meta</code> (first 1,024 bytes) → detector</td></tr>
<tr><td>★ Link to an internal IP (SSRF)</td><td>Reads cloud metadata, internal services</td><td>Block private, loopback, link-local (169.254.169.254), ULA after DNS; connect to that IP; re-check redirects</td></tr>
<tr class="grp"><td colspan="3">DNS and dead hosts</td></tr>
<tr><td>NXDOMAIN (no such name) vs SERVFAIL (resolver error)</td><td>A hiccup kills a site</td><td>NXDOMAIN → dead, retry in days; SERVFAIL → back off, serve stale (RFC 8767)</td></tr>
<tr><td>Host down for days</td><td>Good pages deleted</td><td>Backoff 1 min → 1 day; gone only after 404/410 or 30 days down</td></tr>
<tr class="grp"><td colspan="3">Crashes, clocks and deletes</td></tr>
<tr><td>★ Whole crawler restarts</td><td>Frontier, Bloom lost</td><td>Local RocksDB + 5-min S3 checkpoints + offsets; leases re-queue</td></tr>
<tr><td>Clock skew across frontier nodes</td><td>Post-failover writes lose last-write-wins</td><td>HLC lease times (§5); alert on NTP offset &gt; 100 ms</td></tr>
<tr><td>Canonical copy dies</td><td>Duplicates never indexed</td><td><code>DELETE … IF first_url = ?</code>; next duplicate claims it</td></tr>
<tr><td>Takedown / GDPR</td><td>Content kept illegally</td><td>etcd block now; delete url_state; indexer tombstone; WARC rewritten ≤ 30 days</td></tr>
</table>

## 6.10 Scaling and bottlenecks

> **Remember:** **politeness breaks first, not CPU**: at 10× (~4,000/s) we need 50K–100K hosts ready at once. The other tiers mostly grow by adding nodes, brokers or shards.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10× (~4,000/s)</th><th>Fix at 100×</th></tr>
<tr><td>Politeness</td><td>Ready hosts &lt; slots</td><td>50K–100K ready hosts; more back queues, discovery</td><td>~1M ready hosts; crawl from regions near sites</td></tr>
<tr><td>Fetchers</td><td>TLS CPU, sockets</td><td>~100 nodes; HTTP/2, keep-alive</td><td>Egress IP reputation: more published ranges</td></tr>
<tr><td>Frontier</td><td>RAM (heaps, Bloom)</td><td>~40 nodes; Bloom ~120 GB</td><td>Re-split to 4,096 shards via new topic + replay</td></tr>
<tr><td>Kafka</td><td>fetch-results bytes</td><td>More brokers; bodies to S3 sooner</td><td>A cluster per stage</td></tr>
<tr><td>Cassandra</td><td>Disk</td><td>~150 nodes</td><td>Cold url_state to Parquet</td></tr>
</table>

- **Hot spots:** giant domains are rate-capped; a spam domain flooding one `frontier-in` partition hits the router’s per-domain admission limit.
- **Caches:** DNS (serve-stale), robots, router LRU, keep-alive pools, renderer JS/CSS, Bloom.
- **Multi-region:** active-active; each domain lives in a home region near its servers; multi-DC Cassandra (`LOCAL_QUORUM`); WARC stays in-region where law requires.
- **Cost:** each month’s 40 TB adds ~<code>&#36;</code>0.9K/month at S3 Standard (<code>&#36;</code>0.023/GB): archive WARC after 90 days. Rendering is the top compute cost; NAT bills per GB, so fetchers use public egress IPs.

## 6.11 Failures and recovery

> **Remember:** nothing admitted is lost: a dead shard reloads its checkpoint and replays Kafka, an unacked lease just expires and the URL is fetched again, and when a safety check can’t run we **slow down or stop, never over-fetch**. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Crawler nodes</td></tr>
<tr><td>★ Frontier node dies</td><td>~32 shards’ domains pause 1–2 min</td><td>etcd lease expiry</td><td>Survivors load checkpoint + replay; ≤ ~1,200 re-fetches/shard</td></tr>
<tr><td>★ Fetcher crashes</td><td>~200 URLs stall</td><td>Lease expiries</td><td>Re-leased after 120 s; <code>fetch_id</code> dedupes</td></tr>
<tr><td>Split brain</td><td>Host hit by two owners</td><td>Two owners per shard</td><td>Self-fencing at TTL/2; epoch checks; HLC orders writes</td></tr>
<tr><td>Poison page</td><td>Partition stuck</td><td>Lag, crash loops</td><td>Time/memory limits; 3 tries → DLQ; replay after fix</td></tr>
<tr><td>Parsers fall behind</td><td>Indexer lag</td><td>Lag &gt; 10 min</td><td>Autoscale; fetchers lease less</td></tr>
<tr class="grp"><td colspan="4">Shared infrastructure</td></tr>
<tr><td>Kafka broker lost</td><td>Brief retries</td><td>Under-replicated partitions</td><td>RF 3, <code>min.insync.replicas=2</code>, idempotent producer</td></tr>
<tr><td>★ Redis down</td><td>No per-IP buckets</td><td>Script errors</td><td>Static split: each shard gives an IP 4 ÷ (shards hosting it, counted daily) req/s; unknown IPs 4 ÷ 256</td></tr>
<tr><td>Robots service down</td><td>Rules unconfirmed</td><td>Error SLO</td><td>Fail closed; shard-cached rules continue</td></tr>
<tr><td>DNS upstream outage</td><td>Fetches stall</td><td>SERVFAIL rate</td><td>Serve stale; never mark hosts dead on SERVFAIL</td></tr>
<tr><td>WARC upload fails or corrupts</td><td>Raw pages missing</td><td>Upload and digest audits</td><td>Offsets committed after upload; <code>WARC-Block-Digest</code>; re-fetch</td></tr>
<tr><td>Region outage</td><td>Its domains stop</td><td>Region health</td><td>Domains move after 10 min, from cross-region checkpoints</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad normalizer deploy</td><td>URL explosion; Bloom poisoned</td><td>New-URL rate vs canary</td><td>Canary shard + URL-corpus diff; rollback; Bloom from a pre-deploy checkpoint</td></tr>
<tr><td>★ Bad config (50 req/s on a small site)</td><td>Site overloaded</td><td>Audit, rate anomaly</td><td>Hard caps in code, two-person approval, etcd rollback</td></tr>
</table>

## 6.12 Security, privacy and observability

> **Remember:** **SSRF is the top risk** (a link to an internal IP), page content is untrusted (parsers run sandboxed), and the fetch log proves **zero politeness violations**.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>SSO roles viewer / operator (within caps) / admin (kill switches); two approvals per takedown; mTLS; Kafka ACLs per topic.</td></tr>
<tr><td>SSRF (the top risk)</td><td>Fetchers reach only the internet, Kafka, S3, frontier and robots service (see edge cases).</td></tr>
<tr><td>Untrusted content</td><td>Parsers (no network) and renderers (fetchers only) run in gVisor/seccomp; no cookies or credentials across sites.</td></tr>
<tr><td>Encryption</td><td>TLS everywhere, S3 SSE-KMS, encrypted disks, vaulted rotated secrets.</td></tr>
<tr><td>Identity</td><td>Honest user-agent with contact URL (<code>ExampleBot/1.0 (+https://example.com/bot)</code>), published IPs, reverse DNS; never dodge blocks.</td></tr>
<tr><td>Privacy</td><td>Honour robots and <code>noindex</code>; takedowns purged ≤ 30 days; WARC 13 months, fetch logs 90 days; append-only audit log.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Politeness and robots violations (from the fetch log)</td><td>0</td></tr>
<tr><td>Hourly fetch rate</td><td>≥ 95% of target</td></tr>
<tr><td>Fetch → <code>crawled-docs</code></td><td>p95 &lt; 15 min</td></tr>
<tr><td>Top-1M freshness · waste</td><td>≥ 95% · &lt; 10%</td></tr>
</table>

Watch: fetches/s by status, ready hosts vs slots, lag, backlog per shard, DNS errors, robots outcomes, duplicate share, new URLs per domain. Page on any politeness violation, lag &gt; 10 min or etcd lease flapping. 1%-sampled traces follow a fetch\_id end to end.

## 6.13 Trade-offs and alternatives

> **Remember:** shard by **registered domain**, not URL hash, so politeness and budgets stay local; and run politeness in the shard, so fetchers stay stateless.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Shard key</td><td>Registered domain</td><td>URL hash</td><td>Politeness and budgets stay local; skew is rate-capped</td></tr>
<tr><td>Politeness</td><td>In the shard, before the lease</td><td>In fetchers</td><td>Stateless fetchers; one place to reason about</td></tr>
<tr><td>Seen-set</td><td>Bloom + exact for key URLs</td><td>Exact per link</td><td>12 GB RAM vs a DB read per link</td></tr>
<tr><td>Frontier store</td><td>RocksDB + checkpoints</td><td>Redis or Kafka</td><td>Cheap, ordered; Redis costs RAM, Kafka can’t reorder</td></tr>
<tr><td>Redirects</td><td>New URL via router</td><td>Follow inline</td><td>Robots, politeness, dedupe on every hop</td></tr>
<tr><td>JavaScript</td><td>Render when needed</td><td>Render all (Google queues every 200 page)</td><td>Rendering is the top compute cost</td></tr>
<tr><td>Recrawl</td><td>Adaptive + push hints</td><td>Uniform</td><td>Fresher per fetch; uniform is the fallback</td></tr>
<tr><td>URL state</td><td>Cassandra</td><td>Bigtable, DynamoDB</td><td>Portable, cheap for steady writes; all work</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, 256 virtual shards on 4 nodes (Kafka never re-partitions), full politeness and Bloom from day one (non-negotiable), exact hash, fixed 7-day recrawl, WARC on S3, Cassandra, no rendering</td><td>SimHash, adaptive recrawl with sitemaps and IndexNow, budgets, trap detector, renderers, multi-region, ClickHouse</td></tr>
</table>

## 6.14 Follow-ups to expect

> 8 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Two machines on one site?”</td><td>Never: one shard owns each domain (etcd lease + epoch); shared IPs meet in the Redis bucket.</td></tr>
<tr><td>“Which pages first?”</td><td>Rank, remaining budget, staleness, sitemap priority; new pages inherit part of their linker’s score.</td></tr>
<tr><td>“JavaScript-heavy sites?”</td><td>Headless Chromium for flagged pages; subresources go through fetchers via <code>SubLease</code>, so robots and per-IP limits hold.</td></tr>
<tr><td>“Changed without downloading?”</td><td>Conditional GET → 304; sitemap <code>lastmod</code>; IndexNow. HEAD still costs a request.</td></tr>
<tr><td>“A site says we overload it.”</td><td>Verify it’s us (IP ranges, reverse DNS); override or pause in etcd within seconds; check the per-IP bucket (shared hosting is the usual cause).</td></tr>
<tr><td>“A 100M-page site?”</td><td>1.3M/month politely: sitemaps, an agreed rate, or dumps (Wikipedia).</td></tr>
<tr><td>“Exactly-once?”</td><td>No: at-least-once + idempotent writes (fetch_id, <code>USING TIMESTAMP</code>, LWT canonical); no transaction spans a web server.</td></tr>
<tr><td>“Coding-round version?”</td><td>One process: thread pool, <code>ConcurrentHashMap.newKeySet()</code> seen-set (<code>add()</code> is an atomic check-and-insert), same-host filter, in-flight counter to know when to stop.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: web\_crawler](diagrams/case36_source_6_06.svg)

*Interview board: requirements, estimates and API on the left; architecture and one URL’s trip around the loop in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [RFC 9309 (robots.txt)](https://www.rfc-editor.org/rfc/rfc9309.html) · [Manku et al., near-duplicates](http://infolab.stanford.edu/~anishds/publications/www2007/near-dup.pdf) · [Mercator URL frontier](https://nlp.stanford.edu/IR-book/html/htmledition/the-url-frontier-1.html) · [IRLbot](https://irl.cse.tamu.edu/people/hsin-tsang/papers/www2008-tr.pdf) · [Cho &amp; Garcia-Molina, refresh policies](http://ilpubs.stanford.edu/604/1/2003-44.pdf) · [Common Crawl Dec 2025](https://commoncrawl.org/blog/december-2025-crawl-archive-now-available) · [Google: HTTP status codes](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes) · [Sitemaps protocol](https://www.sitemaps.org/protocol.html)

<!-- source-case-end:d-web_crawler -->

## 6.15 Additional practice checkpoints

### Whiteboard Rehearsal

Trace two URLs for host A and one for host B. Mark A **busy**, not merely "next time +1.5 s";
then let A's first fetch take 3 seconds while B continues independently.

![Web Crawler (Googlebot) — whiteboard rehearsal sketch](diagrams/crawler_whiteboard.svg)

**Retained whiteboard caveat:** a host FIFO or heap alone does not show in-flight ownership.
Use the corrected admission/completion loop below, not queue order as a concurrency proof.

### Try It — a slow host is not an idle host

The queues contain `A/a`, `A/b`, and `B/home`. A starts `/a` at **10:00:00** and
finishes at **10:00:03**. B starts at **10:00:00.1**, finishes at **10:00:00.6**.
Our policy is one in-flight fetch per host plus **1.5 s after completion**.

**Predict:** may A start `/b` at 10:00:01.5? When are A and B next eligible?

**Solve:** `/b` starts at 10:00:04.5, then its worker crashes. Its bounded fetch deadline
is 10:00:09.5; assume cancellation is confirmed then and grace is zero. Earliest retry?

**Check:** `A/a` is due again at 11:00, but is in the seen set. Should we drop it?

<details>
<summary>Show worked answer</summary>

No: A is still **busy** at 01.5. A becomes eligible at **04.5**, B at **02.1**.
Independent hosts keep the fleet productive without overlapping A's fetches.

Recovery fences the old token and waits until the fetch is confirmed stopped at **09.5**;
the cooldown makes **11.0** the earliest retry. Real uncertain cancellation adds grace or
pauses the host. Simply expiring a queue lease does not prove the old HTTP request stopped.

Enqueue the **scheduled recrawl**, keyed by URL and due-generation to suppress duplicate
scheduler messages. The seen set blocks rediscovery loops, not freshness work.

</details>

---

<a id="cs7"></a>
<a id="d-proximity"></a>

# Case 7 — Proximity / Nearby

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~40 min

> **Study focus:** Ch 36 · Geo

> **In short:** “Restaurants near me” (Yelp, Google Maps): the best places in a radius, ranked by distance and quality. Hard parts: **no scan of 200M places**, **~18k searches/s at p99 &lt; 200 ms**, and **a fresh search index** while owners edit, users review and places close.

> **In plain words:** Like a city guidebook with one ready-made page per block. The records office (**PostgreSQL**) keeps the official list; every change is copied into the guidebook (**Elasticsearch**). Ask “what’s near me?” and the desk (**Search service**) hands you your block’s page (from **Redis**), not the whole book. When a shop shuts, a runner (**Freshness**) tells every desk at once.

> **Say this first:** “Places change rarely but are searched ~18k times a second, so I split writes from reads. **PostgreSQL** holds the truth, and every change is copied into **Elasticsearch** for search. A search snaps to its ~150 m cell, reads that cell’s cached list of ~300 nearby places from Redis, then checks exact distance and ranks. Closures skip the cache: a **suppress list** hides them in seconds.”

### Words to know

| Term | Meaning |
|---|---|
| Geohash cell | a map square named by a short string like dr5ru7v (~150 m); longer names, smaller squares |
| Cell blob | the cached list of ~300 nearby places for one cell, shared by every search in it |
| Suppress list | places to hide now (closed, removed, moved); every Search pod applies it, even to cached blobs |
| CQRS | write to one store (PostgreSQL); read from a query-shaped copy (Elasticsearch, the “read model”) |
| Outbox | a row written in the same transaction as the edit, so every committed change becomes an event |
| CDC | change data capture: Debezium reads PostgreSQL’s change log and publishes each change to Kafka |
| Bayesian rating | an average that starts from 10 imaginary 3.7★ reviews, so a few 5★ can’t beat many real ones |
| Version guard | an update skipped if Elasticsearch already has a newer version, so replays can’t go backwards |
| Haversine | the formula for exact distance between two points on a sphere |

## 7.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Search near a point:</b> 0.5–50 km; category, open-now, price filters; ranked, with distances</td><td><b>Scale:</b> 100M daily users, 500M searches/day, peak ~18k/s, 200M places</td></tr>
<tr><td><b>Map view</b> while panning; <b>place page</b> (hours, photos, rating, top reviews)</td><td><b>Speed</b> (server): search p50 &lt; 60 ms, p99 &lt; 200 ms; place page p99 &lt; 100 ms</td></tr>
<tr><td><b>Owners:</b> create, claim, edit (hours, holiday hours, pin, photos), close</td><td><b>Availability:</b> search 99.99% (≈ 53 min/year); owner writes 99.9%</td></tr>
<tr><td><b>Reviews:</b> one per user per place (1–5 stars + text); photos</td><td><b>Freshness:</b> takedown &lt; 60 s; new/edited place &lt; 10 min (p99); rating &lt; 15 min</td></tr>
<tr><td><i>Nice:</i> text search (“vegan ramen”), “open at 9 pm”, personalisation, delivery zones</td><td><b>Privacy, reach:</b> no precise location history; 3 regions; photos via CDN</td></tr>
</table>

Out of scope: map tiles, routing, ETA (bought), ads, reservations, moving objects like drivers ([#8](#d-ride_hailing)), “friends nearby”. **Ask:** free text too (assume yes; browse ≈ 80%)? static or moving (disk index + cache vs in-memory grid)? edit freshness (assume seconds for closures, minutes otherwise)? global (geo partitions, copies per region)? max radius and results (assume 50 km, 100, 20 per page)?

## 7.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Searches</b></td><td>100M users × 5/day ≈ 5.8k/s; dinner peak ×3 ≈ <b>18k/s</b></td><td>~1k QPS per pod: need 20, run 30</td></tr>
<tr><td><b>Place pages</b></td><td>100M × 3/day ≈ 3.5k/s, peak <b>~10k/s</b></td><td>serve cards from Redis (≥ 95% hits)</td></tr>
<tr><td><b>Places</b></td><td>200M × 2 KB ≈ <b>400 GB</b> + 200 GB indexes</td><td>one PostgreSQL primary + replicas</td></tr>
<tr><td><b>Place writes</b></td><td>~1% change a day ≈ <b>23/s</b>, peak ~100/s</td><td>the DB is idle; the pipeline sets freshness</td></tr>
<tr><td><b>Search index</b></td><td>200M docs × 1.5 KB = 300 GB ÷ 40 partitions ≈ <b>7.5 GB</b> each</td><td>1 shard per partition; replicas by QPS</td></tr>
<tr><td><b>Cell blob</b></td><td>~300 places × 48 B ≈ <b>14 KB</b>; 1M blobs ≈ 14 GB</td><td>Redis, 6 primaries; hot keys are the risk</td></tr>
<tr><td><b>Cell size</b></td><td>a geohash-7 cell ≈ <b>150 m</b> square; snapping moves the centre ≤ 108 m</td><td>pad each query by 108 m</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: signals, reviews, photos, analytics, world as points…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Searches</b></td><td>100M × 5/day ≈ 5.8k/s; dinner peak ×3 ≈ <b>18k/s</b></td><td>~1k QPS per 4-vCPU pod (assumed): 20, run 30</td></tr>
<tr><td><b>Place pages</b></td><td>100M × 3/day ≈ 3.5k/s, peak ~10k/s</td><td>Redis cards (≥ 95% hits); ≤ 500/s to PG replicas</td></tr>
<tr><td><b>Places</b></td><td>200M × 2 KB ≈ 400 GB + 200 GB indexes</td><td>one PG primary + replicas</td></tr>
<tr><td><b>Place writes</b></td><td>~1%/day ≈ 23/s, peak ~100/s</td><td>DB idle; pipeline sets freshness</td></tr>
<tr><td><b>Search index</b></td><td>1.5 KB/doc: 300 GB ÷ 40 ≈ 7.5 GB</td><td><b>1 shard per partition</b> (Elastic: 10–50 GB); replicas by QPS</td></tr>
<tr><td><b>Signals</b></td><td>reviews ≈ 6/s; daily popularity for all = 2.3k/s</td><td>push only changes &gt; 5% (~120/s)</td></tr>
<tr><td><b>Cell cache</b></td><td>300 × 48 B ≈ 14 KB; 1M entries ≈ 14 GB + 20 GB cards</td><td>Redis, 6 primaries; hot keys are the risk</td></tr>
<tr><td><b>Cell size</b></td><td>geohash-5 ≈ 4.9 × 4.9 km, 6 ≈ 1.22 km × 610 m, 7 ≈ 153 × 152 m; snapping moves the centre ≤ 108 m</td><td>pad queries (+11–48% area, §8A)</td></tr>
<tr><td><b>Reviews</b></td><td>2B × 1.5 KB ≈ 3 TB, +270 GB/year</td><td>DynamoDB, scales by key</td></tr>
<tr><td><b>Photos</b></td><td>1M/day × 3 MB ≈ 3 TB/day (1.1 PB/year)</td><td>S3 + CDN; colder after 90 days</td></tr>
<tr><td><b>Analytics</b></td><td>~600M rows/day ≈ 600 GB raw</td><td>ClickHouse (~10× compression), 30 days</td></tr>
<tr><td><b>World as points</b></td><td>200M × 40 B ≈ 8 GB</td><td>in-memory index fits at 100× (§10)</td></tr>
</table>

</details>

## 7.3 Approach — the key ideas

- **Cells, not scans:** a grid (geohash, S2, H3) maps points to cells; a radius search reads the covering cells, then checks exact distance.
- **CQRS:** PostgreSQL (+ PostGIS for geo) holds the truth; Elasticsearch is a search-shaped, versioned copy fed by the outbox and CDC.
- **Geo partitions:** ~40 equal-sized areas; a search usually touches one; busy areas get more replicas.
- **Two stages:** a shared cell blob (~300 places per cell), then per-user exact distance, filters and score.
- **Freshness by urgency:** edits wait out the 5-min cache; closures, moves and hours changes reach every Search pod in seconds (suppress list).
- **Local hours:** wall-clock minutes plus the IANA time zone (`America/New_York`); the tz database (tzdata) handles daylight-saving shifts (DST).

## 7.4 High-level design

![High-level design: proximity](diagrams/case36_source_7_01.svg)

*Read it left to right: ① app → Search; ② Search reads the cell blob from Redis (right; Elasticsearch only on a miss); ③ Ranking; ④ 20 Place cards. Underneath, ⑤–⑥ keep the index fresh via PostgreSQL and Kafka; reviews feed ratings the same way (not numbered). The red numbers match the walk-through below.*

**Example walk-through:** at 8 pm Asha is near Times Square (40.7580, −73.9855, GPS accuracy 35 m) and wants cheap restaurants that are open now, within 2 km. Later that evening, the owner of Ippudo (place 42) closes it for good.

1. **App → API gateway → Search:** `GET /v1/nearby`: her point, 2 km, open now, price 1–2. The gateway checks her token and rate limit.
2. **Search → Redis:** snaps her point to its ~150 m cell (`dr5ru7v`) and reads its blob: ~300 restaurants within 2 km (Elasticsearch only on a miss).
3. **Search → Ranking:** drops suppressed places, keeps those truly within 2 km and open now; Ranking scores distance, rating and popularity and keeps the top 100.
4. **Place service → App:** 20 cards come from Redis (200 OK). Asha sees Ippudo first: 312 m, 4.4★ from 3,010 reviews, open until 23:00.
5. **Owner → Business svc → PostgreSQL:** the owner closes place 42. One transaction saves the place (version 7 → 8) and an outbox row.
6. **CDC → Kafka → Freshness, Indexer:** the outbox row reaches Kafka. Freshness hides Ippudo on every Search pod in ~2–5 s; the Indexer updates Elasticsearch (version-guarded).

<details>
<summary><strong>Every part in detail: the full diagram and a 28-part table</strong></summary>

![Proximity: geo-partitioned search index, per-cell candidate cache, async index pipeline](diagrams/case36_source_7_02.svg)

*Reads: gateway → Search → Redis cell blobs (ES on a miss) → Ranking → Place cards. Writes: Business commits place + outbox to PostgreSQL; CDC and the DynamoDB stream feed Kafka → Indexer, Freshness worker, Rating aggregator, ClickHouse. Moderation acts via Business.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>User app</td><td>Sends lat/lng and GPS accuracy. Debounces map pans (300 ms). Retries writes with the same Idempotency-Key.</td><td>Accuracy widens vague searches; the key makes retries safe.</td><td>iOS, Android, web; location with consent</td></tr>
<tr><td>Owner portal</td><td>Owners claim, edit hours and pin, close, add photos, all through the public API.</td><td>No back door around the checks.</td><td>Web app</td></tr>
<tr><td>CDN</td><td>Serves photos and thumbnails from the edge.</td><td>Photo bytes skip our servers.</td><td>S3 origin, immutable URLs</td></tr>
<tr><td>API gateway <i>(+ GeoDNS, LB)</i></td><td>Ends TLS, checks JWTs with cached keys, rate-limits per user, IP and key, routes to the nearest region.</td><td>One front door; Auth stays off the hot path.</td><td>Envoy-class</td></tr>
<tr><td>Auth service</td><td>Logs users in (OIDC); issues 15-min tokens and signing keys (JWKS); holds owner and moderator roles.</td><td>Edits must know who may change what.</td><td>Standard OIDC</td></tr>
<tr><td>Geocoder <i>(3rd party)</i></td><td>Turns an address into lat/lng, and lat/lng into an IANA zone. Cached.</td><td>Search needs the pin, open-now the zone; owners confirm the pin.</td><td>Google / Mapbox / HERE</td></tr>
<tr class="grp"><td colspan="4">Services: read path and write path</td></tr>
<tr><td>Search service</td><td>Query in, ranked page out. Picks bucket, cell, partitions; reads the cell blob (one pod rebuilds a miss from ES); applies the suppress list; widens sparse results; saves a paging snapshot.</td><td>One blob serves a whole cell, so most searches skip ES.</td><td>Java/Go, stateless</td></tr>
<tr><td>Ranking service</td><td>Scores ~300 candidates, keeps ≤ 2 per chain, returns the top 100, logs features.</td><td>Ranking ships and A/B tests on its own.</td><td>gRPC; formula, later learning-to-rank</td></tr>
<tr><td>Place service</td><td>Serves cards and place pages from Redis; misses go to PG replicas.</td><td>~10k reads/s stay off the primary.</td><td>1 h TTL; pipelined GETs (MGET → CROSSSLOT)</td></tr>
<tr><td>Business service</td><td>Create, claim, edit, close. Validates, geocodes, checks duplicates and <code>If-Match</code>, writes place + outbox in <b>one transaction</b>.</td><td>An event exists only if the edit committed.</td><td>PostgreSQL, ~100 writes/s</td></tr>
<tr><td>Reviews service</td><td>Stores one review per user per place; lists them newest first.</td><td>A conditional put gives uniqueness without locks.</td><td>DynamoDB</td></tr>
<tr><td>Media service</td><td>Issues presigned S3 upload URLs; registers and lists photos.</td><td>3 TB/day of photos bypass us.</td><td>Metadata in DynamoDB</td></tr>
<tr><td>Image workers <i>(inside Media)</i></td><td>For each upload: strip EXIF GPS, make 4 WebP sizes, run the safety model.</td><td>Slow CPU work stays off the request path; no GPS leaks.</td><td>S3 events → queue</td></tr>
<tr><td>Moderation + ops console</td><td>Models flag fake listings and review rings for human queues. Takedowns go through Business, audited.</td><td>Fraud needs its own owners, SLAs and access.</td><td>Models + humans</td></tr>
<tr class="grp"><td colspan="4">Data stores</td></tr>
<tr><td>Elasticsearch</td><td>The read model: geo + filters + text + score in one query, over ~40 partition indices.</td><td>Finds nearby places among 200M without a scan.</td><td><code>geo_point</code> (BKD tree)</td></tr>
<tr><td>Redis Cluster</td><td>Holds cell blobs, cards, paging snapshots, rebuild locks; all expire.</td><td>Sub-ms reads; most searches skip ES.</td><td>Cache only</td></tr>
<tr><td>PostgreSQL + PostGIS</td><td>Holds places (the truth); runs the spatial duplicate check.</td><td>Constraints and transactions for claims and the outbox.</td><td>~600 GB, primary + replicas</td></tr>
<tr><td>DynamoDB</td><td>Holds reviews, rating stats, photo metadata.</td><td>2B reviews scale by key; Streams feed ratings.</td><td>~3 TB</td></tr>
<tr><td>S3</td><td>Holds original and resized photos.</td><td>Durable, cheap CDN origin.</td><td>~1 PB/year, lifecycle</td></tr>
<tr><td>ClickHouse</td><td>Holds search and tap events.</td><td>Fast GROUP BY for popularity, dashboards, training.</td><td>30 days raw</td></tr>
<tr class="grp"><td colspan="4">Async: Kafka and workers</td></tr>
<tr><td>Kafka</td><td>Carries place changes, reviews, stats, the suppress list, search events, DLQs.</td><td>Per-place order; replay rebuilds anything.</td><td>7 days, key <code>place_id</code></td></tr>
<tr><td>CDC relays <i>(CDC / stream arrows)</i></td><td>Debezium tails the PG WAL: outbox → <code>places.changes</code>. A bridge copies DynamoDB Streams → <code>reviews.events</code>.</td><td>An event exists if and only if a commit does.</td><td>Slot, checkpoints</td></tr>
<tr><td>Indexer</td><td>Builds ES docs from the event’s full row (never reads PG); version-guarded bulk upserts. A move leaves a tombstone in the old partition.</td><td>Replays can’t move the index backwards.</td><td>Per Kafka partition</td></tr>
<tr><td>Reindex + reconcile jobs <i>(inside Indexer)</i></td><td>Rebuild a partition, swap its alias; nightly PG-vs-ES diff; hourly <code>special_soon</code> refresh (holidays within 48 h); purge old outbox and idempotency rows.</td><td>Recover from bad deploys; catch drift.</td><td>Batch</td></tr>
<tr><td>Freshness worker</td><td>Sends urgent changes (closed, removed, moved, hours) to <code>places.suppress</code>; deletes their cards.</td><td>A slow ES never delays a takedown.</td><td>Tiny</td></tr>
<tr><td>Rating aggregator</td><td>Applies each review version once; Bayesian average → <code>places.stats</code>.</td><td>Ratings survive replays and edits.</td><td>DynamoDB transaction + dedupe item</td></tr>
<tr><td>Popularity job</td><td>Daily: 30-day taps per place → percentile; emits changes &gt; 5%.</td><td>Fresh signal without flooding the Indexer.</td><td>ClickHouse SQL, Airflow</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Shared platform <i>(not drawn)</i></td><td>Flags (weights, radius ladder, partition map), discovery, telemetry, event collector, Notification (<a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a>) for owners.</td><td>Change behaviour without a deploy.</td><td>Standard pieces</td></tr>
</table>

</details>

## 7.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Places, owners, outbox</td><td>PostgreSQL + PostGIS</td><td>Constraints; edit + outbox in one commit; spatial + fuzzy-name duplicate check. <i>Not DynamoDB/MongoDB:</i> no FKs or joins; 23 writes/s needs no scale-out.</td></tr>
<tr><td>Search read model</td><td>Elasticsearch</td><td>Geo + filters + text + <code>function_score</code> in one query; replicas per index; 1 s refresh (Yelp uses it). <i>Not PostGIS:</i> 18k scored text QPS needs many replicas. <i>Not MongoDB:</i> geo can’t be the shard key; <code>&#36;text</code> won’t mix with <code>&#36;near</code>.</td></tr>
<tr><td>Cache</td><td>Redis Cluster</td><td>Sub-ms, TTLs, atomic set-if-absent locks. <i>Not Memcached:</i> no replication.</td></tr>
<tr><td>Reviews, stats</td><td>DynamoDB</td><td>Key reads; conditional put = one per user; Streams. <i>Not Cassandra:</i> uniqueness needs Paxos LWTs (compare-and-set writes). <i>Not PG:</i> 2B rows need sharding.</td></tr>
<tr><td>Photos</td><td>S3 + CDN</td><td>Presigned PUT, lifecycle. <i>Not DB blobs:</i> costly.</td></tr>
<tr><td>Analytics</td><td>ClickHouse</td><td>Fast GROUP BY, TTL, reads Kafka. <i>BigQuery/Pinot:</i> fine; ClickHouse is cheaper for daily rollups.</td></tr>
<tr><td>Service events</td><td>Kafka</td><td>Order per key, replay, compaction. <i>Not SQS:</i> no replay; FIFO caps throughput.</td></tr>
</table>

**places** · PostgreSQL

PK `place_id` (never reused) · spatial index (GiST) on `geog` · fuzzy-name index (trigram GIN) on `name` · Citus (sharding) later

<table>
<tr><td>geog</td><td>point: longitude first</td></tr>
<tr><td>tz, hours</td><td>IANA zone; local minutes (end may pass 1440)</td></tr>
<tr><td>status</td><td>pending · active · closed_temp/perm · removed · merged</td></tr>
<tr><td>version</td><td>+1 per change: ES guard, If-Match</td></tr>
</table>

Kept forever. Plus **special\_hours**, **place\_owners**, **edit\_requests** (24 h), **outbox** (1 day).

**places\_p07** · Elasticsearch

Index per geo partition, alias `places_p07` · 1 shard · replicas by QPS

<table>
<tr><td>location</td><td><code>geo_point</code> (BKD tree)</td></tr>
<tr><td>hours_week</td><td>ranges of day·10000 + minute (§8D)</td></tr>
<tr><td>quality, pop_norm</td><td>rating, popularity: 0..1</td></tr>
</table>

**place\_v**, **stats\_v**, **pop\_v**: one version per producer.

**cand · place · res** · Redis

Key `cand:v3:{cell}:{cat}:{radius}` sets the slot · hot cells → per-pod cache

<table>
<tr><td>cand:…</td><td>~300 candidates · soft 300 s, hard 900 s</td></tr>
<tr><td>lock:cand:…</td><td>one rebuild per key, 2 s</td></tr>
<tr><td>place:{id}</td><td>~1 KB card · 1 h</td></tr>
<tr><td>res:{uuid}</td><td>top 100 ids for paging · 10 min</td></tr>
</table>

**reviews** · DynamoDB

PK `place_id`, SK `user_id`: the key *is* “one each” · local index by time (LSI) · global index by user (GSI)

<table>
<tr><td>stars, text</td><td>1–5; ≤ 5,000 chars</td></tr>
<tr><td>version, state</td><td>edits bump it; published / held</td></tr>
<tr><td>idem_key</td><td>retry (201) vs second review (409)</td></tr>
</table>

LSI caps a place at 10 GB (~3M reviews); a viral place stays far below 1,000 writes/s (WCU) per partition.

**rating\_stats** · DynamoDB

PK `place_id`, SK `STATS` | `APPLIED#review#version`

<table>
<tr><td>n, sum, hist</td><td>count, star total, histogram</td></tr>
<tr><td>stats_v</td><td>version for the ES guard</td></tr>
<tr><td>APPLIED#…</td><td>dedupe marker, TTL 30 days</td></tr>
</table>

**search\_events** · ClickHouse

Partition by day · TTL 30 days · no raw lat/lng

<table>
<tr><td>cell6</td><td>geohash-6 (~1 km), not the point</td></tr>
<tr><td>place_ids, position</td><td>shown, tapped</td></tr>
<tr><td>ranker</td><td>version, for A/B</td></tr>
</table>

<details>
<summary><strong>Show full schemas (PostgreSQL, Elasticsearch, Redis, DynamoDB, ClickHouse)</strong></summary>

```
CREATE TABLE places (
  place_id    BIGINT PRIMARY KEY,               -- Snowflake-style id (#14), never reused
  chain_id    BIGINT,                           -- brand with many locations
  name        TEXT NOT NULL,
  categories  TEXT[] NOT NULL,
  geog        GEOGRAPHY(POINT, 4326) NOT NULL,  -- ST_MakePoint(lng, lat): longitude first
  tz          TEXT NOT NULL,                    -- IANA zone
  hours       JSONB NOT NULL,                   -- {"FRI":[[1080,1560]]} local minutes, end may pass 1440
  price_level SMALLINT,
  status      TEXT NOT NULL CHECK (status IN ('pending','active','closed_temp','closed_perm','removed','merged')),
  merged_into BIGINT REFERENCES places,
  version     BIGINT NOT NULL DEFAULT 1,        -- +1 per change: ES guard and If-Match
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);                                              -- ~2 KB/row, kept forever (tombstones)
CREATE INDEX ON places USING GIST (geog);                  -- duplicate check: within 50 m
CREATE INDEX ON places USING GIN (name gin_trgm_ops);      -- duplicate check: similar name
CREATE INDEX ON places (updated_at);                       -- reconciler
-- also: special_hours(place_id, day), place_owners(place_id, user_id, role, verified_at),
--       edit_requests(idempotency_key PK, response; 24 h), outbox(id, place_id, type, payload; 1 day)

BEGIN;                                                      -- owner closes 42, If-Match: 7
INSERT INTO edit_requests (idempotency_key, place_id) VALUES ($1, 42)
  ON CONFLICT DO NOTHING;            -- 0 rows = retry: ROLLBACK, return stored response
WITH u AS (
  UPDATE places SET status = 'closed_perm', version = version + 1, updated_at = now()
   WHERE place_id = 42 AND version = 7 RETURNING *)       -- 0 rows → ROLLBACK, 412
INSERT INTO outbox (place_id, type, payload)               -- the full new row: the Indexer never reads
SELECT place_id, 'PlaceUpdated', to_jsonb(u) FROM u;       -- a (possibly lagging) replica
UPDATE edit_requests SET response = '{"version":8}' WHERE idempotency_key = $1;
COMMIT;

SELECT place_id, similarity(name, $1) AS sim FROM places    -- duplicate check on create
 WHERE ST_DWithin(geog, ST_MakePoint($2, $3)::geography, 50) AND name % $1
 ORDER BY sim DESC LIMIT 5;
```

```
PUT places_p07_v12        // alias places_p07; ~5M places; 1 shard; replicas by QPS (New York: 5)
{ "settings": { "number_of_shards": 1, "number_of_replicas": 5,
                "refresh_interval": "1s" },     // explicit, so idle partitions still refresh
  "mappings": { "dynamic": "strict", "properties": {
    "name": { "type": "text" }, "categories": { "type": "keyword" }, "status": { "type": "keyword" },
    "location":     { "type": "geo_point" },    // BKD tree
    "price": { "type": "byte" }, "attrs": { "type": "keyword" }, "chain_id": { "type": "keyword" },
    "tz": { "type": "keyword" },
    "hours_week":   { "type": "integer_range" },// day*10000 + minute (§8D)
    "special_soon": { "type": "boolean" },      // holiday hours in the next 48 h
    "quality":      { "type": "half_float" },   // (Bayesian avg - 1) / 4
    "pop_norm":     { "type": "half_float" },   // popularity percentile, 0..1
    "place_v": { "type": "long" }, "stats_v": { "type": "long" }, "pop_v": { "type": "long" } } } }

// Cache miss for cell dr5ru7v (centre 40.7586,-73.9854): 2 km bucket + 108 m padding
GET places_p07/_search
{ "size": 300,
  "query": { "function_score": {
    "query": { "bool": { "filter": [
      { "geo_distance": { "distance": "2108m", "location": "40.7586,-73.9854" } },
      { "term": { "categories": "restaurants" } }, { "terms": { "status": ["active", "closed_temp"] } } ] } },
    "functions": [
      { "gauss": { "location": { "origin": "40.7586,-73.9854", "scale": "1km", "offset": "100m", "decay": 0.5 } }, "weight": 0.45 },
      { "field_value_factor": { "field": "quality",  "missing": 0.5 }, "weight": 0.35 },
      { "field_value_factor": { "field": "pop_norm", "missing": 0 },   "weight": 0.20 } ],
    "score_mode": "sum", "boost_mode": "replace" } } }
```

```
SET    cand:v3:dr5ru7v:restaurants:2000  <~14 KB blob, soft TTL 300 s inside>  EX 900
SET    lock:cand:v3:dr5ru7v:restaurants:2000  <pod>  NX PX 2000      # one rebuild per key
SET    place:42  <~1 KB protobuf card: name, rating, n, photo, hours>  EX 3600
       # cards are strings, read with pipelined GETs that the cluster client groups by node;
       # one MGET over 20 cards would span many hash slots → CROSSSLOT error
SET    res:8f2c…  "42,17,903,…"  EX 600                                 # top 100 ids for paging
```

```
// reviews: PK place_id, SK user_id → "one review per user per place" is the key itself
{ "place_id": "42", "user_id": "u_9001", "review_id": "r_7f3a", "stars": 5, "text": "…",   // ≤ 5,000 chars ≪ 400 KB
  "created_at": "2026-11-18T19:05:00Z", "version": 1, "state": "published", "idem_key": "9b1f…" }
// Put … ConditionExpression attribute_not_exists(user_id). Fails → same idem_key = retry (201), else 409
// LSI by_time (place_id, created_at): newest first; with an LSI one place is capped at 10 GB including
//   index entries (~3M reviews with an ALL projection; the busiest real places have tens of thousands)
// GSI by_user (user_id, created_at): "my reviews", eventually consistent

// rating_stats: PK place_id, SK "STATS" | "APPLIED#<review_id>#<version>" (dedupe marker, TTL 30 days)
{ "place_id": "42", "sk": "STATS", "n": 3010, "sum": 13390, "hist": [40, 60, 210, 900, 1800], "stats_v": 5123 }
```

```
-- ClickHouse: search_events (ts, event, session_hash, cell6, partition, category, place_ids, position, ranker)
--   PARTITION BY toDate(ts) · TTL 30 days · raw lat/lng never stored
```

</details>

## 7.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Public clients (JWT; anonymous = device token, lower limits)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/nearby</code></td><td>Search near a point: <code>lat, lng, accuracy_m, radius_m, category, open_now, price</code></td><td>200 {items, radius_used_m, next_cursor} · 400 · 429/503 + Retry-After</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/nearby?cursor=…</code></td><td>Next 20, same snapshot (max 100)</td><td>200 · 410 expired</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/nearby?q=vegan+ramen</code></td><td>Text + location; skips the cell cache</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/viewport?bbox=…&amp;zoom=15</code></td><td>≤ 300 pins, or clusters per map tile</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/places/{id}</code></td><td>Place page</td><td>200 + ETag · 301 merged · 410 removed</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/places/{id}/reviews</code></td><td><code>Idempotency-Key</code>; stars 1–5, text</td><td>201 · 409 already reviewed</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/places/{id}/photos:upload-url</code></td><td>Presigned PUT, 15 min</td><td>{photo_id, upload_url}</td></tr>
<tr class="grp"><td colspan="3">Owners</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/places</code></td><td><code>Idempotency-Key</code>; name, address, categories, hours, pin</td><td>202 pending_review · 409 possible duplicates (resend with <code>confirm_new</code>)</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/places/{id}</code></td><td><code>Idempotency-Key</code>, <code>If-Match: "7"</code>; hours, special_hours, status, pin</td><td>200 {version: 8} · 403 not owner · 412 stale · 422 bad hours</td></tr>
<tr class="grp"><td colspan="3">Internal (gRPC)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Ranking.Rank</code></td><td>≤ 300 candidates</td><td>[{id, score}]</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Place.BatchGet</code></td><td>≤ 20 ids</td><td>cards</td></tr>
</table>

```
GET /v1/nearby?lat=40.7580&lng=-73.9855&accuracy_m=35&radius_m=2000&category=restaurants&open_now=true&price=1,2
→ 200 { "items": [{ "place_id": "42", "name": "Ippudo", "distance_m": 312, "rating": 4.4,
                    "review_count": 3010, "open_now": true, "closes_at": "23:00", "photo": "…" }],
        "radius_used_m": 2000, "approximate_location": false, "next_cursor": "c3Mx…" }
// headers: X-RateLimit-Limit / -Remaining / -Reset
```

<table>
<tr><th>Kafka topic (key)</th><th>From → to</th><th>Payload</th></tr>
<tr><td><code>places.changes</code> (place_id)</td><td>Debezium → Indexer, Freshness, Moderation</td><td>full new row, version, changed fields, prev_partition</td></tr>
<tr><td><code>reviews.events</code> (place_id)</td><td>Streams bridge → Aggregator, Moderation, Notification</td><td>stars, old_stars, state, version</td></tr>
<tr><td><code>places.stats</code> (place_id)</td><td>Aggregator, Popularity → Indexer</td><td>quality + stats_v, or pop_norm + pop_v</td></tr>
<tr><td><code>places.suppress</code> (compacted)</td><td>Freshness → every Search pod</td><td>hide, or patch lat/lng/hours; expires_at</td></tr>
<tr><td><code>search.events</code> (session)</td><td>Search, Place, collector → ClickHouse</td><td>cell6, place_ids, position, ranker</td></tr>
<tr><td><code>*.dlq</code></td><td>Any consumer after 5 tries → on-call</td><td>event + error</td></tr>
</table>

## 7.7 Flows, step by step

**A. Search “restaurants near me” (read path)**

1. **App:** lat/lng + accuracy 35 m. Poor accuracy (1.5 km indoors) → wider radius, flagged approximate.
2. **Gateway:** JWT (cached keys), token bucket (429), nearest region.
3. **Search:** 2 km bucket, cell `dr5ru7v`, partition `p07`.
4. **Redis:** fresh (&lt; 300 s) → 6; stale (≤ 900 s) → serve, refresh behind; missing → 5.
5. **Miss:** one pod wins a 2 s lock (set if absent); it queries ES (§5) and stores the blob; others re-read in 30 ms. ES &gt; 150 ms → stale or 503.
6. **Filter:** suppress map, exact haversine ≤ 2 km, open-now, price. Truncated blob (&gt; 300 matched), &lt; 100 left → filtered ES query, cached by filters.
7. **Rank:** top 100; Ranking down → the blob’s ES order.
8. **Sparse:** &lt; 10 from a complete set → 5 km bucket, max twice; report `radius_used_m`.
9. **Page:** top 100 kept in `res:{uuid}`; 20 cards via `BatchGet` (pipelined GETs, PG replica on a miss).
10. **200**, one `search.events` row (cell6 only). Hit ≈ 20–30 ms; a miss adds 30–120 ms.

![Search &amp;#x27;restaurants near me&amp;#x27; (cache hit and miss)](diagrams/case36_source_7_03.svg)

*One blob serves the whole ~150 m cell; ranking uses exact distance; one pod rebuilds a missing blob.*

<details>
<summary><strong>B. An owner closes a place (write path)</strong></summary>

1. **Owner:** `PATCH /v1/places/42 {status: closed_perm}`, `If-Match: "7"`, Idempotency-Key.
2. **Business:** verified owner (else 403); §5 transaction (0 rows → 412). New address → Geocoder (down → keep pin, retry). The owner reads here, so sees it at once.
3. **Debezium** (0.1–1 s): outbox row → `places.changes`, key 42.
4. **Freshness worker:** `places.suppress {42, hide}`, DEL `place:42`; pods hide it in ~2–5 s, cached blobs too.
5. **Indexer:** version-guarded upsert (§8E): searchable in ~3–5 s (batch + 1 s refresh); blobs expire in 5 min. The suppress entry stays 20 min past ES showing the new `place_v` (checked each minute), outliving older blobs’ 15-min hard TTL.
6. **Errors:** retries, DLQ after 5; lag &gt; 60 s pages on-call.

![Owner closes a place: hidden from search within 60 s](diagrams/case36_source_7_04.svg)

*One transaction writes place + outbox; suppress hides it in seconds; the Indexer updates ES with a version guard.*

</details>

<details>
<summary><strong>C. Ranking signals (async)</strong></summary>

1. **Reviews → DynamoDB:** Put if `attribute_not_exists(user_id)`, with the Idempotency-Key. Fails → same key = retry (201), else 409.
2. **Streams bridge** → `reviews.events`.
3. **Aggregator:** one `TransactWriteItems`: Put `APPLIED#r_7f3a#1` if absent + Update `STATS`; a replay fails the condition. Emits `places.stats`.
4. **Indexer** sets `quality` if `stats_v` is newer. Moderation hides a review → new version → delta reversed. Notification (#1) tells the owner.
5. **Daily:** Popularity job: 30-day taps (ClickHouse) → percentile per partition → changes &gt; 5% to `places.stats`.

![A review updates the rating used for ranking](diagrams/case36_source_7_05.svg)

*The conditional put allows one review per user; the APPLIED# marker makes replays harmless.*

</details>

<details>
<summary><strong>D. New listing with photos</strong></summary>

1. **Business** geocodes, gets the zone, checks duplicates (50 m + similar name) → 409 with candidates.
2. Saved `pending` (indexed, hidden). Moderation (auto if low risk) → `active`: searchable in seconds, cached cells ≤ 5 min.
3. **Photos:** presigned PUT → S3 → worker strips EXIF GPS, makes 4 sizes, safety check → CDN.

</details>

<details>
<summary><strong>E. Recovery: rebuild a partition</strong></summary>

1. Create `places_p07_v13`; note Kafka offsets from 5 min ago (above replica lag). Keyset-scan a PG replica (<code>WHERE place_id &gt; &#36;last ORDER BY place_id LIMIT 5000</code>), add stats, bulk-index with versions.
2. Replay Kafka from the offsets (guards absorb overlap); compare counts and samples; swap the alias atomically (`_aliases`); keep v12 24 h.
3. **Redis lost?** ES takes the load behind single-flight, per-pod caches and shed map pans.

</details>

## 7.8 Deep dives

<details>
<summary><strong>A. Which spatial index, and cell boundaries</strong></summary>

> **Example** Asha is at the edge of cell `dr5ru7v`, and the nearest café is just across the line, in the next cell. Her cell’s blob covers 2 km plus 108 m of padding (half the cell’s diagonal), so the café is still in it and exact distance ranks it correctly; at 2 km the padding costs only 11% extra area.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Geohash: interleaved lng/lat bits</td><td>Any B-tree/KV scans a prefix</td><td>Narrow off the equator; neighbours may share no prefix</td></tr>
<tr><td>Quadtree: split until ≤ N per leaf</td><td>Adapts to density</td><td>Custom tree to shard, rebuild</td></tr>
<tr><td>S2: cube faces, Hilbert ids, levels 0–30</td><td>Correct on a sphere; tight coverings</td><td>Library everywhere; opaque ids</td></tr>
<tr><td>H3: hexagons, 16 resolutions</td><td>Equal-distance neighbours; heatmaps</td><td>Inexact nesting; 12 pentagons each</td></tr>
<tr><td><b>BKD / R-tree in the store ✓</b> ES <code>geo_point</code> (Lucene’s disk k-d tree); PostGIS GiST</td><td>Circles, KNN, filters, score in one query</td><td>Tied to the engine; not for 100k+ updates/s</td></tr>
<tr><td>Redis GEO: 52-bit geohash sorted set, searches 9 areas</td><td>In memory; moving objects</td><td>No filters or scoring; lat ±85.05°</td></tr>
</table>

Geohash strings are only keys (cache, partition map); H3 only for ClickHouse heatmaps. Points 10 m apart can share no prefix (London at 0°: `gcp…` west, `u10…` east), so a cell query covers radius + half the cell diagonal (or cell + 8 neighbours when cell ≥ radius):

<table>
<tr><th>Radius bucket</th><th>Cache cell</th><th>Padding</th><th>Extra area fetched</th></tr>
<tr><td>0.5 / 1 / 2 km</td><td>geohash-7 (153 × 152 m)</td><td>108 m</td><td>+48% / +23% / +11%</td></tr>
<tr><td>5 / 10 km</td><td>geohash-6 (1.22 km × 610 m)</td><td>684 m</td><td>+29% / +14%</td></tr>
<tr><td>25 / 50 km</td><td>geohash-5 (4.9 × 4.9 km)</td><td>3.46 km</td><td>+30% / +14%</td></tr>
</table>

Equator sizes; cells narrow northwards (geohash-7 ≈ 116 m wide in New York), so padding is an upper bound.

</details>

<details>
<summary><strong>B. Geo partitions and density (Manhattan vs rural)</strong></summary>

> **Example** Midtown has ~1,300 restaurants within 1 km, while a rural search may find 0–2 in 2 km. A Times Square search touches only partition `p07` (New York, 5 replicas) and starts at a 1 km radius; a rural one starts at 25 km and steps up at most twice, to 50 km at most.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Hash-sharded single index</td><td>Even data</td><td>Fans out: 40× shard work; p99 = slowest shard</td></tr>
<tr><td>Index per country</td><td>Legal alignment</td><td>US huge, Monaco tiny; border metros split</td></tr>
<tr><td>Custom <code>_routing</code> (<code>routing_partition_size</code>)</td><td>One index</td><td>New York can’t get more replicas than Nebraska</td></tr>
<tr><td><b>Index per balanced partition ✓</b> (sets of geohash prefixes)</td><td>1 partition per query; replicas per area; rebuild one at a time</td><td>Moving a border reindexes two</td></tr>
</table>

- **Map:** offline, split 2–4 char prefixes until each partition ≤ ~6M places; never split a metro. Versioned; longest-prefix lookup.
- **Routing:** geohash-4 cover of the padded circle, usually one partition; at a border, both (`places_p07,places_p08`), deduped by id (as Yelp’s legacy geo shards).
- **Hot areas:** replicas follow QPS (New York 5, rural 1); adaptive replica selection picks the least-busy copy.
- **Density:** default radius per partition (Manhattan 1 km, suburbs 5, rural 25); &lt; 10 results → step up, max twice, ≤ 50 km. Midtown: ~1,300 restaurants in 1 km (assumed); the 300 cap keeps the best. Recall@20 (true top 20 returned) &lt; 95% → shrink radius or raise cap.

</details>

<details>
<summary><strong>C. The per-cell candidate cache</strong></summary>

> **Example** On New Year’s Eve 5k searches/s hit the Times Square cell. Each of the 30 Search pods keeps that ~14 KB blob in memory for 2 s, so Redis sees only ~15 reads/s for the key, and the same ~300 candidates serve every user in the cell, each re-ranked by their own exact distance.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Cache final responses</td><td>Exact</td><td>~0% hits</td></tr>
<tr><td>Top 20 per cell</td><td>Shared</td><td>Wrong at cell edges; filters multiply keys</td></tr>
<tr><td><b>Superset per (cell, category, bucket) ✓</b></td><td>Shared; exact distance; filters in memory</td><td>14 KB/entry; approximate in very dense cells</td></tr>
<tr><td>No cache</td><td>Fresh, simple</td><td>Several × more ES nodes; worse p99</td></tr>
</table>

- **Correct:** the blob holds every place within r + h of the centre; users in the cell are ≤ h away, so nothing within r is missed. Over 300 matches → “best 300”, flagged; selective filters then go to ES.
- **Blob:** packed ids, lat/lng, signals, attribute bits, chain, zone, hours (+ next 48 h specials). The key has no location, open-now or price; `v3` retires old formats.
- **Expiry:** soft 300 s, hard 900 s (only while ES is unhealthy), ±10% jitter.
- **Hot keys:** per-pod LRU (1,000 blobs, 2 s): 5k QPS on Times Square at New Year → ~15 Redis reads/s (30 pods ÷ 2 s).
- **Suppress list, not deletes:** a place sits in ~1,900 (cell, bucket) keys per category, so a few thousand urgent changes patch blobs on read instead. Pods read every partition (manual assign), ready once caught up; expiry tombstones keep the compacted topic small.

</details>

<details>
<summary><strong>D. Ranking, open-now and time zones</strong></summary>

> **Example** In a 2 km search, a place 300 m away with 4.6★ from 3,000 reviews (popularity 0.6) scores 0.872; one 1.5 km away with just two 5★ reviews (Bayesian 3.92, popularity 0.9) scores 0.551, so two lucky reviews can’t win.<br>**Time zones:** a New York bar open Sat 20:00–Sun 02:30 shows “open” at 01:45 and “closed” at 03:15 on the night the clocks change.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Distance only</td><td>Simple</td><td>Mediocre places win by 50 m</td></tr>
<tr><td>Average rating</td><td>Rewards quality</td><td>2 × 5.0 beats 3,000 × 4.6</td></tr>
<tr><td><b>Weighted blend ✓</b></td><td>Tunable; same formula in ES and Ranking</td><td>Hand-tuned; not personal</td></tr>
<tr><td>Learning-to-rank</td><td>Best relevance</td><td>Needs training, guardrails (v2)</td></tr>
</table>

- **score** = 0.45·closeness + 0.35·quality + 0.20·popularity; closed ×0.5 unless filtering open-now; ≤ 2 per chain.
- **Closeness:** Gaussian, 1.0 within 100 m, 0.5 at 100 m + radius/2 (ES `gauss`). **Popularity:** 30-day tap percentile.
- **Quality** = (Bayesian − 1)/4; Bayesian = (C·m + Σstars)/(C + n), m = 3.7, C = 10: 2 × 5.0 → 3.92; 3,000 × 4.6 → 4.60. At 2 km: 300 m, 4.6★, pop 0.6 → 0.872; 1.5 km, 3.92★, pop 0.9 → 0.551.

**Open now:** shifts are local minutes from the start day’s midnight (overnight runs past 1440); a holiday replaces its day. In the place’s zone, test today at m and yesterday at 1440 + m:

```
import java.time.*;
import java.util.*;

/** Open-now check. Hours are wall-clock minutes from the local midnight of the day a shift starts. */
public final class OpenNow {
    record Shift(int start, int end) {}            // end may pass 1440: Fri 18:00-02:00 = (1080, 1560)

    static boolean isOpen(Map<DayOfWeek, List<Shift>> weekly, Map<LocalDate, List<Shift>> special,
                          ZoneId tz, Instant now) {
        LocalDateTime t = LocalDateTime.ofInstant(now, tz);       // DST is applied here, by tzdata
        int minute = t.getHour() * 60 + t.getMinute();
        for (int back = 0; back <= 1; back++) {                    // today's shifts + yesterday's overnight ones
            LocalDate day = t.toLocalDate().minusDays(back);
            List<Shift> shifts = special.containsKey(day)          // a holiday replaces that day's weekly hours
                    ? special.get(day)
                    : weekly.getOrDefault(day.getDayOfWeek(), List.of());
            int m = back * 1440 + minute;                          // minutes since that day's local midnight
            for (Shift s : shifts) if (s.start() <= m && m < s.end()) return true;
        }
        return false;
    }
}
```

Tested on 2026 US DST days: a New York bar open Sat 20:00–Sun 02:30 is open at 01:45 EST, closed at 03:15 EDT on 8 March; on 1 November 01:30 is open both times; a Saturday holiday cancels Saturday’s shift, not Friday’s overnight one.

- **ES pre-filter** (miss path): `hours_week` ranges of day·10000 + minute; match D·10000 + m, (D−1)·10000 + 1440 + m, or `special_soon`. A superset; Java decides.
- **Cache:** blobs ignore open-now; at 3 a.m., with few open, the pre-filtered query is cached per quarter hour (`…:open:Sat0315`).

</details>

<details>
<summary><strong>E. Keeping the index fresh</strong></summary>

> **Example** Closing place 42 bumps it to version 8. If Kafka later redelivers an older version-7 event, the Indexer’s script sees that `place_v` 8 is newer and does nothing (`noop`), so the index never goes backwards. And because the outbox row commits with the edit, a crash can’t leave PostgreSQL and Elasticsearch silently different.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Dual write: PG, then ES</td><td>Simple</td><td>Crash between → silent drift</td></tr>
<tr><td>Hourly reindex</td><td>Self-healing</td><td>Closed shops visible an hour</td></tr>
<tr><td>LISTEN/NOTIFY</td><td>No new infra</td><td>Lost if nobody listens</td></tr>
<tr><td><b>Outbox + CDC → Kafka ✓</b></td><td>Event iff commit; replay; per-place order</td><td>More parts; WAL to watch</td></tr>
</table>

```
POST places_p07/_update/42?retry_on_conflict=3     // console syntax; stats use the same pattern with stats_v / pop_v
{ "scripted_upsert": true, "upsert": {},
  "script": { "params": { "v": 8, "doc": { "status": "closed_perm" } },
    "source": """
      if (ctx._source.place_v == null || ctx._source.place_v < params.v) {
        ctx._source.putAll(params.doc); ctx._source.place_v = params.v;
      } else { ctx.op = 'noop'; }      // older or duplicate event: change nothing
    """ } }
```

- **Order:** older events → `noop`; early stats create a stub. A move leaves a tombstone (`status: moved`, same `place_v`) in `prev_partition`, so old replays can’t revive it; reindexes drop tombstones.
- **Reconciler:** nightly (id, version) diff of a PG replica vs ES (point-in-time + `search_after`); re-emit drift; alert above 100.
- **WAL:** a stopped Debezium’s slot pins WAL; `max_slot_wal_keep_size` (default −1 = unlimited) caps it, then reindex `WHERE updated_at > last_good`. A `failover = true` slot (PG 17+, `sync_replication_slots` on the standby) survives failover.

</details>

## 7.9 Edge cases

> **Remember:** three ideas handle most of these: **pad the cell, then check the real distance**; **version every change**, so an old event can’t win; and keep hours as **local time + zone**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Cells, borders and the globe</td></tr>
<tr><td>★ User at a cell edge</td><td>Nearest café in the next cell</td><td>Blob covers radius + half-diagonal; real distance</td></tr>
<tr><td>Prefix boundary (London, 0°)</td><td>Neighbours share no prefix</td><td>Prefixes never mean “near”; one partition owns both</td></tr>
<tr><td>Antimeridian (Fiji, ±180°)</td><td>Box spans the globe</td><td>Wrapping maths; boxes split at ±180°; tested at Taveuni (−16.8, 179.98)</td></tr>
<tr><td>Near the poles</td><td>Thin cells; Redis GEO stops at 85.05°</td><td>Great-circle maths; big buckets; no Redis GEO</td></tr>
<tr><td>Cross-border (Detroit–Windsor)</td><td>Two partitions, two laws</td><td>Query both aliases; takedowns as suppress rules by viewer country</td></tr>
<tr class="grp"><td colspan="3">Too few or too many places</td></tr>
<tr><td>★ Sparse area</td><td>0–2 results in 2 km</td><td>Default radius per partition; ladder to 50 km; <code>radius_used_m</code></td></tr>
<tr><td>Dense area (Midtown)</td><td>~1,300 in 1 km; cap truncates</td><td>Cap by score; recall@20 tracked; 100 max</td></tr>
<tr><td>Chain with 400 sites</td><td>One brand fills the page</td><td>≤ 2 per chain per page; bulk edit = one outbox event each</td></tr>
<tr><td>Paging during changes</td><td>Repeats, skips</td><td>Top 100 frozen 10 min; then 410, rerun</td></tr>
<tr class="grp"><td colspan="3">Places that change</td></tr>
<tr><td>★ Closed (perm / temp)</td><td>Wasted trip</td><td>Perm hidden &lt; 60 s; temp labelled, fails open-now; tombstone page</td></tr>
<tr><td>Business moves</td><td>Old spot shown</td><td>Suppress patches lat/lng; upsert new partition, tombstone old</td></tr>
<tr><td>Duplicate listing</td><td>Split reviews, two pins</td><td>Check on create; merge (reviews re-pointed), 301</td></tr>
<tr><td>Retried edit; two managers</td><td>Double apply; lost update</td><td>Idempotency row in the transaction; <code>If-Match</code> → 412</td></tr>
<tr><td>★ Events out of order</td><td>Index goes backwards</td><td>Version-guarded upserts</td></tr>
<tr class="grp"><td colspan="3">Opening hours and time zones</td></tr>
<tr><td>★ DST change</td><td>UTC offsets → “open” at 03:15</td><td>Local minutes + IANA zone (tested)</td></tr>
<tr><td>Overnight shift, Sun → Mon</td><td>“Closed” at 01:00</td><td>Shift belongs to its start day; check yesterday</td></tr>
<tr><td>Holidays</td><td>Open on 25 December</td><td><code>special_hours</code> replaces the day; <code>special_soon</code> in the pre-filter</td></tr>
<tr><td>Zone border, tzdata change</td><td>Wrong open-now</td><td>Zone from pin, owner-fixable; tzdata via release; no reindex</td></tr>
<tr class="grp"><td colspan="3">Where the user really is</td></tr>
<tr><td>Poor GPS / IP only</td><td>Wrong area</td><td>accuracy &gt; radius/2 → widen, flag approximate; manual location</td></tr>
<tr><td>User driving</td><td>Results behind; re-query storm</td><td>&gt; 20 km/h: centre ~1 km ahead, bigger bucket; re-query after 25% of radius</td></tr>
<tr class="grp"><td colspan="3">Abuse and privacy</td></tr>
<tr><td>Fake listings (locksmiths)</td><td>Scam calls</td><td>Pending until phone/postcard check; limits; models; takedown &lt; 60 s</td></tr>
<tr><td>Review bombing</td><td>Unfair rating crash</td><td>Velocity alarm → held out of stats; page notice</td></tr>
<tr><td>GDPR erasure of a reviewer</td><td>Ratings must stay right</td><td>Stream → reverse delta; S3 delete + CDN purge</td></tr>
<tr><td>Scrapers sweeping a city</td><td>Data copied, load</td><td>Key/IP/device limits; 100 cap; grid-sweep detection</td></tr>
</table>

## 7.10 Scaling and bottlenecks

> **Remember:** **Elasticsearch misses in busy partitions** break first. At 10× (180k/s): more replicas there and precomputed hot cells; at 100×: an in-memory browse index (8 GB per replica), with ES kept for text.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Search + Ranking</td><td>CPU</td><td>More pods</td><td>Rank in-process</td></tr>
<tr><td>Redis</td><td>Hot-key network</td><td>Shards, L1, replicas</td><td>Push precomputed blobs</td></tr>
<tr><td><b>Elasticsearch</b></td><td>Miss QPS in busy partitions</td><td>Replicas there; precompute top 10k cells × 20 categories every 5 min</td><td>In-memory geo index for browse (8 GB/replica); ES for text</td></tr>
<tr><td>PostgreSQL</td><td>Card misses</td><td>Replicas, longer TTL</td><td>Citus by <code>place_id</code></td></tr>
<tr><td>Kafka</td><td><code>search.events</code> ~7k/s (peak ~20k/s); Indexer sees ~150/s</td><td>More partitions</td><td>Separate analytics cluster</td></tr>
</table>

- **Caches:** CDN → pod L1 (2 s) → Redis (blobs 5 min, cards 1 h) → ES → PG replicas.
- **Regions:** 3 read regions, each with full ES (places are public), own Indexer (Kafka mirrored by MirrorMaker 2) and Redis. Writes: one PG primary region + async replica; ~100 writes/s isn’t worth multi-primary.
- **Reviews:** DynamoDB global tables (last writer wins); writes go to the user’s home region, so the conditional put holds. One aggregator, in the primary region: two would double-apply before `APPLIED#` replicates. Stats are mirrored out.
- **Residency, cost:** PII stays home. ES × 3 regions costs most, then CDN, geocoding, Redis; levers: hit ratio, fewer night replicas, photo tiers.

## 7.11 Failures and recovery

> **Remember:** search keeps answering: **stale blobs** (up to 15 min) cover a sick Elasticsearch, Elasticsearch is sized for 50% misses if Redis goes, and **Kafka replay + the reconciler** repair the index. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Caches and the search index</td></tr>
<tr><td>★ Redis shard or cluster</td><td>Slower search</td><td>Hit ratio drop</td><td>Promote replica; L1; single-flight; shed map pans; ES sized for 50% misses</td></tr>
<tr><td>ES partition red</td><td>That area fails</td><td>5xx by partition</td><td>Replicas; stale blobs ≤ 15 min; other region</td></tr>
<tr><td>★ ES slow (GC, merges)</td><td>p99 &gt; 200 ms</td><td>p99 per node</td><td>150 ms timeout; hedge after p95; stale fallback</td></tr>
<tr><td>Hot-cell stampede</td><td>ES burst</td><td>Rebuilds per key</td><td>Soft TTL, <code>SET NX</code> lock, jitter</td></tr>
<tr class="grp"><td colspan="4">The write pipeline</td></tr>
<tr><td>PG primary fails</td><td>Edits fail ~30 s</td><td>Health checks</td><td>Managed failover; synced slot lets Debezium resume; retries reuse the key</td></tr>
<tr><td>★ Debezium stops</td><td>Stale index; WAL grows</td><td>CDC lag, WAL size</td><td>Restart from slot; alert at 10 GB; cap + incremental reindex</td></tr>
<tr><td>Poison message</td><td>One place stuck</td><td>Lag, errors</td><td>5 retries → DLQ; replay</td></tr>
<tr><td>Kafka broker lost</td><td>Brief errors</td><td>Under-replication</td><td>RF 3, <code>min.insync.replicas=2</code>, <code>acks=all</code>, idempotent producers</td></tr>
<tr><td>Pod lags on suppress</td><td>Closed place shown</td><td>Suppress lag</td><td>Not ready above 30 s → drained</td></tr>
<tr><td>Aggregator drift; bridge down &gt; 24 h (Streams retention)</td><td>Ratings off</td><td>Nightly sample recompute; bridge lag</td><td>Recompute from reviews; write <code>stats_v + 1</code></td></tr>
<tr class="grp"><td colspan="4">Regions and outside providers</td></tr>
<tr><td>★ Region outage</td><td>Region’s users</td><td>Probes</td><td>GeoDNS failover; promote PG replica (RPO seconds)</td></tr>
<tr><td>Geocoder down</td><td>Listings stuck</td><td>5xx/429</td><td>Owner’s pin; retries; second provider</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad ranking weights</td><td>Worse results</td><td>Canary CTR, zero results</td><td>Versioned flags, 1% canary, auto-rollback</td></tr>
<tr><td>Bad Indexer deploy</td><td>Wrong results</td><td>Reconciler</td><td>Roll back; rebuild (Flow E)</td></tr>
</table>

## 7.12 Security, privacy and observability

> **Remember:** a user’s **precise location lives only in memory**, for one request (logs keep a ~1 km cell); only verified owners edit a place; and the numbers to watch are search p99, takedown freshness and suppress lag.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Who can do what</td><td>OIDC, 15-min JWTs, rotating refresh tokens; anonymous = device token. Services check ownership (verified <code>place_owners</code> row; authors edit own reviews); moderators: RBAC + just-in-time elevation; mTLS inside.</td></tr>
<tr><td>Abuse</td><td>Search 20 req/s burst, 5,000/day per user; anonymous 5 req/s per device + IP; 3 listings/day, 10 edits/hour; partner keys; bot scoring.</td></tr>
<tr><td>Encryption and keys</td><td>TLS 1.3; KMS at rest (PG, DynamoDB, S3, ES snapshots); rotated vault keys.</td></tr>
<tr><td>Location and personal data</td><td>Precise location only in memory, per request; logs keep geohash-6 and rotating hashes; EXIF GPS stripped; erasure removes reviews (stats reversed), photos, account.</td></tr>
<tr><td>Audit</td><td>Edits, claims, moderation: append-only, 2 years (S3 object lock).</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Search availability</td><td>99.99% / 30 days · alert: burn rate 14× over 1 h</td></tr>
<tr><td>Search latency</td><td>p50 &lt; 60 ms, p99 &lt; 200 ms · alert: p99 breach 10 min</td></tr>
<tr><td>Takedown freshness</td><td>p99 &lt; 60 s · alert: &gt; 60 s for 5 min</td></tr>
<tr><td>Index lag</td><td>p99 &lt; 30 s · alert: lag &gt; 60 s</td></tr>
<tr><td>Cache hit ratio</td><td>≥ 80% at metro peak · alert: &lt; 60% for 15 min</td></tr>
<tr><td>Zero-result rate</td><td>&lt; 2% · alert: +50% week over week</td></tr>
</table>

Watch: ES p99 per partition, hot keys, suppress lag, DLQ, retained WAL, CTR and calls by ranker. Traces from the gateway: keep 1%, all errors, all &gt; 300 ms.

## 7.13 Trade-offs and alternatives

> **Remember:** we keep **one simple source of truth** (PostgreSQL) and pay for a second, query-shaped copy (Elasticsearch + the cell cache), because ~18k searches/s dwarf ~100 writes/s.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Read model</td><td>ES geo partitions</td><td>PostGIS replicas</td><td>Geo + text + score in one engine at 18k QPS</td></tr>
<tr><td>Source of truth</td><td>PostgreSQL</td><td>DynamoDB</td><td>Constraints + outbox; tiny write volume</td></tr>
<tr><td>Cache unit</td><td>Superset per cell</td><td>Final page per query</td><td>Shared by the cell; correct after re-rank</td></tr>
<tr><td>Freshness</td><td>5-min TTL + suppress list</td><td>Delete affected keys</td><td>Thousands of keys per edit vs a tiny list</td></tr>
<tr><td>Grid</td><td>Geohash keys</td><td>S2 / H3</td><td>Readable; ES does exact geometry</td></tr>
<tr><td>Hours</td><td>Local minutes + zone</td><td>UTC intervals</td><td>DST-proof</td></tr>
<tr><td>Ranking</td><td>Own service</td><td>Inside ES (plugin, as Yelp)</td><td>Independent deploys and A/B</td></tr>
<tr><td>Write regions</td><td>Single primary</td><td>Multi-primary</td><td>~100 writes/s; no conflicts</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, PostGIS for places and reviews, one ES index, outbox → Kafka → Indexer, 5-min Redis blobs, ranking library, manual moderation</td><td>~40 partitions, 3 regions, DynamoDB reviews, suppress list, learning-to-rank, Popularity job, reconciler, fraud models; at 100×, an in-memory browse index</td></tr>
</table>

## 7.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not just PostGIS?”</td><td><code>ST_DWithin</code> + GiST and <code>&lt;-&gt;</code> KNN are excellent (we use them for duplicates), but 18k scored text QPS needs many replicas and hand-made ranking.</td></tr>
<tr><td>“Why not Redis GEO?”</td><td><code>GEOSEARCH</code> suits moving objects (#8) but can’t filter by category, price or hours, or score by rating.</td></tr>
<tr><td>“Text plus location?”</td><td>ES <code>bool</code>: <code>multi_match</code> + <code>geo_distance</code> filter + <code>function_score</code>. MongoDB needs Atlas Search for this.</td></tr>
<tr><td>“Map panning?”</td><td><code>geo_bounding_box</code>; zoomed out, <code>geotile_grid</code> counts per tile, cached per (tile, category).</td></tr>
<tr><td>“Who delivers to me?”</td><td>Zones as <code>geo_shape</code> polygons intersecting the user’s point.</td></tr>
<tr><td>“When is a new place visible?”</td><td>~5 s in ES after approval; ≤ 5 min in cached cells; to the owner at once.</td></tr>
<tr><td>“How do you judge ranking?”</td><td>Offline NDCG@10 (rewards clicked places near the top); online A/B on CTR, calls, directions; guardrails on zero results and latency.</td></tr>
<tr><td>“At 100×?”</td><td>Precomputed hot-cell blobs, then an in-memory browse index (8 GB per replica, sorted by cell id); ES keeps text.</td></tr>
<tr><td>“Where does MongoDB fit?”</td><td>v1: 2dsphere + <code>&#36;geoNear</code> (first pipeline stage). Geo can’t be the shard key, so shard by region; zone sharding (Atlas Global Clusters) pins data to local servers.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: proximity](diagrams/case36_source_7_06.svg)

*Interview board: requirements, estimates, API on the left; architecture and search flow in the middle; data, deep dives, failures on the right.*

</details>

Sources: [Yelp: business search on Elasticsearch](https://engineeringblog.yelp.com/2017/06/moving-yelps-core-business-search-to-elasticsearch.html) · [Elastic: geohash cell sizes](https://www.elastic.co/docs/reference/aggregations/search-aggregations-bucket-geohashgrid-aggregation) · [Elastic: function\_score decay](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-function-score-query) · [Elastic: range fields](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/range) · [Redis GEOADD](https://redis.io/docs/latest/commands/geoadd/) · [PostGIS ST\_DWithin](https://postgis.net/docs/ST_DWithin.html) · [H3 resolutions](https://h3geo.org/docs/core-library/restable/) · [Debezium outbox router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)

<!-- source-case-end:d-proximity -->

## 7.15 Additional practice checkpoints

### Whiteboard Rehearsal

Put the query point against a cell boundary. Draw the entire circle before choosing cells;
then point to one candidate inside a covered cell but outside the circle.

![Proximity / Nearby (Maps / Yelp) — whiteboard rehearsal sketch](diagrams/proximity_whiteboard.svg)

**Retained whiteboard caveat:** a center-plus-neighbors sketch illustrates boundaries,
not a proof that nine cells cover every radius or every adaptive index.

### Try It — cover first, then prove nearestness

In a small planar example (kilometres), the query is `(-0.01,0)` beside the cell
boundary `x=0`. Coffee shops are A=`(-0.41,0)`, B=`(0.01,0)`, C=`(1.80,0)`,
D=`(2.19,0)`. A coarse cover includes all four.

**Predict:** which shops belong to a 2 km query, in distance order?

**Solve:** a k=2 search first discovers A and C. An unvisited cell has lower bound
0.02 km. May it stop? What if the next unvisited lower bound later becomes 0.8 km?

**Check:** the user changes the radius to 3 km. Can you keep the old nine-cell cover?

<details>
<summary>Show worked answer</summary>

Distances are B=**0.02**, A=**0.40**, C=**1.81**, D=**2.20 km**. Return B,A,C.
The across-boundary B must not be missed; D demonstrates why cell membership is not
the distance test.

Do not stop at A,C: the unvisited bound 0.02 can beat the current kth distance 1.81.
After visiting B, the best two are B,A and kth=0.40. A smallest remaining bound of
0.8 proves no other point is closer, so stopping is valid.

Recompute coverage. A nine-cell count says nothing without cell dimensions and query
position. If its union contains the entire new circle it remains valid; otherwise expand.
D now qualifies. On Earth use the chosen spherical metric, not this local planar shortcut.

</details>

---

<a id="cs8"></a>
<a id="d-ride_hailing"></a>

# Case 8 — Ride-Hailing (Uber / Lyft)

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~45 min

> **Study focus:** Ch 36 · Geo

> **In short:** Match a rider with a nearby driver in seconds, track the trip live, and charge once. Hard parts: **300k location pings/s** into a searchable map index, **matching by road time** that never gives a driver two trips, and **one consistent trip record** while rider, driver and matcher all act on it.

> **In plain words:** Like a taxi radio office. Each cab radios its position every few seconds; its pin on the wall map (**Redis GEO**) is moved, never written down. Every two seconds the dispatcher (**Dispatch**) offers each waiting fare to one nearby cab. A fare counts only once the one clerk (**Trip service**) writes it in the ledger (**Spanner**).

> **Say this first:** “**Positions are soft:** each 4-second ping overwrites the driver’s point in Redis GEO. **Trips, offers and driver state are hard:** only the Trip service writes them, in Spanner. Every ~2 s, **Dispatch** matches waiting riders to drivers by road time. Two transactions stop double booking: the **offer** gives a driver to one trip, and the **accept** checks the offer is still live.”

### Words to know

| Term | Meaning |
|---|---|
| Redis GEO | Redis’s built-in map index: “which drivers are within 3 km?” in milliseconds |
| Spanner | Google’s SQL database that stays consistent across regions; one transaction can change many rows |
| Soft / hard state | soft = cheap to lose, rebuilt in seconds (positions); hard = never lost (trips, money) |
| RPO 0 | zero data loss: a failure loses no committed write |
| H3 cell | a hexagon on Uber’s H3 grid: res-5 ≈ 253 km² (search), res-7 ≈ 5 km² (surge) |
| Lua call | a small script Redis runs as one step, so its writes can’t be split |
| Txn | transaction: all its writes commit together, or none do |
| Outbox | events saved in the same txn as the change; a relay then publishes them to Kafka |
| PSP | payment service provider: the outside company that charges the card |

## 8.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Browse:</b> nearby cars, upfront price, pickup ETA</td><td><b>Scale:</b> 20M trips/day, peak ~600 requests/s · <b>1.2M drivers online</b>, ping every 4 s</td></tr>
<tr><td><b>Match:</b> a nearby driver accepts; both see each other live</td><td><b>Speed:</b> first offer p99 &lt; 3 s · quote p99 &lt; 300 ms · map ≤ 5 s old</td></tr>
<tr><td><b>Trip:</b> arrive, start, end · cancel (fee after a grace period)</td><td><b>Never</b> two trips per driver or two drivers per trip · no committed trip or payment is ever lost (RPO 0)</td></tr>
<tr><td><b>After:</b> charge, receipt, history, two-way ratings · <b>Driver:</b> online/offline, accept/decline</td><td><b>Availability:</b> request/match 99.99% · losing a region = minutes, not hours</td></tr>
<tr><td><i>Nice:</i> scheduled/shared rides, multi-stop, airport queues, SOS, share-my-trip, masked calls</td><td><b>May lag:</b> positions, surge, ETAs, history, analytics · data stays in its country</td></tr>
</table>

Out of scope: onboarding, maps and geocoding (bought), food delivery, payment internals (<a href="#content/37_system_design_cases_scale_infra" data-case-target="d-payments">#19</a>), ML models. **Ask:** products? upfront fare (assumed)? shared/scheduled in v1? cash? residency? one rider’s match or the average wait?

## 8.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Trips</b></td><td>20M/day ≈ 230/s → <b>peak 600/s</b>, with 10× local spikes (stadium, New Year)</td><td>low QPS; contention is per area</td></tr>
<tr><td><b>Drivers</b></td><td>~900k busy at peak ÷ ~75% busy → <b>1.2M online</b></td><td>index 1.2M moving points</td></tr>
<tr><td><b>Pings</b></td><td>1.2M ÷ 4 s = <b>300k/s</b></td><td>no DB row per ping</td></tr>
<tr><td><b>Geo index</b></td><td>2 Redis ops per ping → <b>600k ops/s</b>; all points fit in 360 MB</td><td>~6 primaries → run 12 + replicas</td></tr>
<tr><td><b>Live streams</b></td><td>1.2M drivers + 0.9M riders ≈ <b>2M open streams</b>; 225k map pushes/s out</td><td>~40 nodes at 50k (~60 with headroom)</td></tr>
<tr><td><b>Trip writes</b></td><td>600/s × ~10 txns × ~3 rows ≈ <b>20k rows/s</b></td><td>~1,200 rows/s per node at a safe 45% CPU → ~17 Spanner nodes</td></tr>
<tr><td><b>History</b></td><td>20M trips × 6 KB ≈ <b>120 GB/day</b> (~45 TB/yr)</td><td>wide-column store, cheap disks</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: ping stream, live map, quotes and ETAs, trails…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Trips</b></td><td>20M/day ≈ 230/s, <b>peak 600/s</b>, 10× local spikes (stadium, New Year)</td><td>low QPS; contention is per area</td></tr>
<tr><td><b>Drivers</b></td><td>600/s × 25 min ≈ 900k busy ÷ ~75% busy → <b>1.2M online</b></td><td>index 1.2M moving points</td></tr>
<tr><td><b>Pings</b></td><td>1.2M ÷ 4 s = <b>300k/s</b></td><td>no DB row per ping</td></tr>
<tr><td><b>Geo index</b></td><td>2 ops per ping = 600k ops/s ÷ ~100k per primary (benchmark it) · 1.2M × 300 B = 360 MB</td><td>~6 primaries → run 12 + replicas; CPU-bound</td></tr>
<tr><td><b>Ping stream</b></td><td>30 MB/s ≈ 1.3 TB/day; 3 days × RF 3 ≈ 12 TB</td><td>~12 brokers, 128 partitions</td></tr>
<tr><td><b>Live map</b></td><td>900k riders × 1 point / 4 s = 225k pushes/s</td><td>outbound ≈ inbound</td></tr>
<tr><td><b>Streams</b></td><td>1.2M drivers + 0.9M riders ≈ 2M</td><td>~40 nodes at 50k (~60 with headroom)</td></tr>
<tr><td><b>Quotes, ETAs</b></td><td>5 quotes/trip ≈ 3k/s · 600 × 50 candidates = 30k ETAs/s</td><td>own routing (100M+ paid calls/day = six figures a day)</td></tr>
<tr><td><b>Trip writes</b></td><td>600/s × ~10 txns × ~3 rows + online/offline ≈ <b>20k rows/s</b></td><td>~2,700/s per multi-region node at 100% CPU; keep ≤ 45% → <b>~17 Spanner nodes</b></td></tr>
<tr><td><b>History</b></td><td>20M × 6 KB (row + polyline) ≈ 120 GB/day ≈ 45 TB/yr before ×3</td><td>wide-column store, cheap disks</td></tr>
<tr><td><b>Trails</b></td><td>7.5B points/day ≈ 200k writes/s at one row per point</td><td>15 points per trip-minute row → 15k/s; keep 30 days</td></tr>
</table>

</details>

## 8.3 Approach — the key ideas

- **Soft vs hard state:** positions go stale in 30 s, so they live only in Redis; trips and money must be exact, so they live in Spanner.
- **One map key per hexagon:** drivers are grouped by H3 res-5 cell (~253 km²); a search reads the pickup cell plus its 6 neighbours.
- **One driver per offer** for 15 s. The offer txn stops two trips grabbing one driver; the accept txn stops a late or cancelled accept.
- **Fixed price:** a signed quote holds the fare for 5 min; surge is per small res-7 hexagon (~5 km²). **Each city has a home region.**

## 8.4 High-level design

![High-level design: ride\_hailing](diagrams/case36_source_8_01.svg)

*Read it left to right: drivers’ pings keep the geo index fresh (①); the rider books and the trip is saved first (②–③); Dispatch matches in batches (④); an offer transaction holds one driver, then the accept transaction confirms (⑤); Kafka fans the events out (⑥). The red numbers match the walk-through below.*

**Example walk-through:** rider `r_17` in Gurugram books an UberX while surge is 1.4. Driver `d_93` is online and free nearby.

1. **Driver app → Realtime gateway → Location service:** `d_93` pings every 4 s. One Lua call moves its point in Redis GEO; a copy goes to Kafka.
2. **Rider app → API gateway → Trip service:** `r_17` books with an idempotency key and her signed quote from Pricing: surge 1.4, valid 5 min.
3. **Trip service → Spanner:** one transaction saves trip `t_8f2c` (DISPATCHING) and an outbox event, which later asks Payments to hold the fare. Retries get the same trip.
4. **Dispatch:** every ~2 s it pairs the area’s waiting trips with nearby free drivers by road ETA (from Routing), for the lowest total pickup time. It only proposes `d_93`.
5. **Offer and accept:** an offer transaction holds `d_93` for this trip alone (15 s). The driver taps accept; the accept transaction checks the offer is still live.
6. **Outbox → Kafka `trip-events`:** Notifications push “driver arriving”. After the trip, Payments captures the fare once and the archiver saves the history to Cassandra.

<details>
<summary><strong>Every part in detail: the full diagram and a 29-part table</strong></summary>

![Ride-hailing: live locations, batched dispatch, one source of truth for trips](diagrams/case36_source_8_02.svg)

*Pings: Realtime gateway → Location → Redis geo + Kafka. Requests: API gateway → Trip service (Spanner) → Dispatch → offer over the driver’s stream. Blue dashed = pushes to apps.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Rider app</td><td>Gets quotes, books, cancels, shows the live map, rates. Retries reuse the <code>Idempotency-Key</code>.</td><td>A retry must never book two rides.</td><td>Maps SDK · stream only on a trip</td></tr>
<tr><td>Driver app</td><td>Goes online, sends GPS every 4 s, takes offers, reports arrive/start/end. Queues points while offline.</td><td>Source of every position and accept.</td><td>Attestation · slower GPS when parked</td></tr>
<tr><td>API gateway</td><td>Takes every REST call (behind GeoDNS + load balancers): checks the JWT, rate-limits, routes.</td><td>Drops junk before services see it.</td><td>Envoy-style · counters in Redis</td></tr>
<tr><td>Identity <i>(not drawn)</i></td><td>Logs users in (OTP); issues and revokes 15-min JWTs and refresh tokens.</td><td>Tokens are checked locally: no call per request.</td><td>OIDC · PostgreSQL</td></tr>
<tr><td>Realtime gateway</td><td>Keeps a stream to every app: pings come in; offers, trip updates and the car’s position go out. Records which node holds each user.</td><td>Offers reach a phone in ~1 s, without polling.</td><td>WebSocket/gRPC (Uber’s choice) · 50k streams per node</td></tr>
<tr class="grp"><td colspan="4">Services</td></tr>
<tr><td>Pricing / quote</td><td>Turns pickup + dropoff into a route, nearby cars’ ETA and surge; returns a signed fare. Recomputes the final fare if the route changed.</td><td>The rider pays what was shown; no lookup at booking.</td><td>Stateless · HMAC token, 5 min</td></tr>
<tr><td>Routing / ETA</td><td>Returns routes and ETA matrices (drivers → pickup) on the road graph with live speeds.</td><td>Straight-line distance picks drivers far away by road.</td><td>OSRM-style MLD + ML correction</td></tr>
<tr><td>Dispatch</td><td>Owns an area (a set of res-5 cells). Every ~2 s it pairs waiting trips with nearby free drivers by ETA and asks the Trip service to offer.</td><td>Batching cuts the average wait. It proposes; it never writes.</td><td>In memory · etcd lease per area</td></tr>
<tr><td>Trip service</td><td>The only writer of trips, offers, driver sessions and timers: one Spanner txn + an outbox row per change.</td><td>One writer + one txn: no driver gets two trips.</td><td>Stateless</td></tr>
<tr><td>Location service</td><td>Filters each ping, updates the geo index (one Lua call), publishes to Kafka, forwards in-trip points to the rider.</td><td>Keeps 300k writes/s out of databases.</td><td>Stateless, by driverId</td></tr>
<tr><td>Geofence <i>(not drawn)</i></td><td>Maps a point to its city, zone or airport and that city’s rules.</td><td>Pricing, dispatch and queues all ask “where is this?”.</td><td>Polygons in memory (Uber’s Go service: 170k QPS)</td></tr>
<tr><td>Contact proxy <i>(not drawn)</i></td><td>Connects masked calls and chat between rider and driver.</td><td>Neither side sees the other’s number.</td><td>Telephony number masking</td></tr>
<tr><td>Profiles <i>(not drawn)</i></td><td>Stores profiles, vehicles and documents.</td><td>Relational rules (unique plate).</td><td>PostgreSQL + cache</td></tr>
<tr><td>Ratings <i>(not drawn)</i></td><td>Takes two-way stars, checks abuse, averages the last 500 (Uber’s rule).</td><td>Flags bad actors.</td><td>Trip-event consumer</td></tr>
<tr class="grp"><td colspan="4">Stores and log</td></tr>
<tr><td>Redis geo index</td><td>Holds each online driver’s latest point, one GEO key per H3 res-5 cell; answers radius searches.</td><td>Millisecond search; pings refill it in 4 s if lost.</td><td>Redis Cluster</td></tr>
<tr><td>Redis KV</td><td>Holds surge, the user → gateway-node registry, rate limits, airport queues, profile cache.</td><td>Apart from geo, so pings can’t slow pricing.</td><td>TTL keys</td></tr>
<tr><td>Spanner</td><td>Stores live trips, offers, sessions, timers and the outbox (open + 30 days).</td><td>Trip, offer and driver change in one ACID commit; multi-region, RPO 0.</td><td>One instance per continent</td></tr>
<tr><td>Outbox relay + Kafka</td><td>The relay publishes committed outbox rows in order; Kafka also carries every ping.</td><td>No lost events from dual writes; replay.</td><td>Per-key order</td></tr>
<tr class="grp"><td colspan="4">Async and history</td></tr>
<tr><td>Surge job</td><td>Each minute, per res-7 hexagon, turns demand ÷ supply into a multiplier in Redis KV.</td><td>A stadium surges, not the whole city.</td><td>Flink (Uber: Kafka → Flink → KV)</td></tr>
<tr><td>Payments (<a data-case-target="d-payments" href="#content/37_system_design_cases_scale_infra">#19</a>)</td><td>Holds on request, captures after the trip, refunds, pays drivers, via a PSP (payment provider).</td><td>Charges once, even when PSP calls time out.</td><td>PostgreSQL ledger · key = tripId + operation</td></tr>
<tr><td>Notifications</td><td>Sends push, SMS and email: “driver arriving”, receipts.</td><td>Reaches closed apps.</td><td>APNs, FCM, SMS (<a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a>) · dedupe by eventId</td></tr>
<tr><td>Safety service</td><td>Flags route deviation, long stops, crash hints; sends SOS to safety agents.</td><td>SOS must skip every queue.</td><td>Stream jobs, RideCheck-style rules</td></tr>
<tr><td>Fraud / risk <i>(inside “Safety + fraud”)</i></td><td>Scores signups and requests for fake GPS, collusion and card risk.</td><td>Stops surge farming and stolen cards.</td><td>Rules, then models</td></tr>
<tr><td>Trip archiver</td><td>Reads Kafka; writes trails and final trip records.</td><td>Moves cold history off costly Spanner.</td><td>Upserts: replay-safe</td></tr>
<tr><td>Cassandra</td><td>Stores trip history, receipts and 30-day trails.</td><td>Append-heavy, read by key + time.</td><td>~45 TB/yr (×3 replicas)</td></tr>
<tr><td>Data lake + Pinot</td><td>Keeps events for forecasts and ETA/fraud training; Pinot serves live ops dashboards per hexagon.</td><td>ML needs history; ops needs fresh numbers.</td><td>Parquet · Pinot (real-time OLAP)</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Timer sweeper <i>(not drawn)</i></td><td>Each second, per shard, fires due timers a crashed Dispatch lost (offer expiry, no driver, no-show, stuck); re-checks state in a txn.</td><td>No trip waits forever.</td><td><code>timers</code> table · 64 shards</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Holds flags, fare rules, surge caps, the city → region map and leases.</td><td>Per-city changes in seconds, with canaries.</td><td>etcd + config</td></tr>
<tr><td>Ops console <i>(not drawn)</i></td><td>Lets support look up trips, refund, edit geofences, suspend accounts.</td><td>People fix edge cases; all audited.</td><td>RBAC + just-in-time access</td></tr>
</table>

</details>

## 8.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Trips, offers, sessions, timers, outbox</td><td><b>Spanner</b>, multi-region</td><td>Atomic trip + offer + driver, RPO 0 (Uber moved here from Cassandra + sagas, i.e. step-by-step writes with undo steps). <i>Not Postgres per city:</i> manual failover. <i>Not DynamoDB:</i> ACID only in the writing region.</td></tr>
<tr><td>Latest driver points</td><td><b>Redis GEO</b></td><td>300k overwrites/s, radius search. <i>Not PostGIS:</i> durable writes for 30-s data (fits places, <a href="#d-proximity">#7</a>).</td></tr>
<tr><td>Surge, registry, limits</td><td><b>Redis KV</b></td><td>Sub-ms, TTL. <i>Not DynamoDB/Cosmos:</i> ms latency, cost per read.</td></tr>
<tr><td>History, trails</td><td><b>Cassandra</b></td><td>Append-only, TTL. <i>Not Spanner:</i> costly for cold data (DynamoDB on AWS).</td></tr>
<tr><td>Profiles, payments ledger</td><td><b>PostgreSQL</b></td><td>Constraints, double-entry; a sync replica = RPO 0. <i>Not MongoDB:</i> no documents needed.</td></tr>
<tr><td>Events · analytics</td><td><b>Kafka</b> · <b>Parquet + Pinot</b></td><td>Order, replay · scans, fresh dashboards. <i>Or</i> Kinesis/Pulsar · ClickHouse/Druid.</td></tr>
</table>

**trips** · Spanner

PK `trip_id` (UUIDv4: no hot range) · TTL 30 days after `closed_at` · indexes by rider, by driver, `dispatching_by_cell`

<table>
<tr><td>status, version</td><td>+1 per change; apps drop older updates</td></tr>
<tr><td>pickup_cell</td><td>H3 res-5: matcher areas are sets of cells</td></tr>
<tr><td>quote</td><td>locked fare, surge, expiry</td></tr>
<tr><td>dispatching_since</td><td>set only while searching</td></tr>
</table>

~2 KB per trip · ~1M open at peak · 30 days ≈ 1.2 TB.

**offers · driver\_sessions** · Spanner

offers `(trip_id, offer_id)` stored inside their trip (interleaved) · sessions PK `driver_id`

<table>
<tr><td>offers.status</td><td>PENDING → ACCEPTED / DECLINED / EXPIRED / REVOKED · 15 s</td></tr>
<tr><td>state</td><td>OFFLINE · AVAILABLE · OFFERED · EN_ROUTE · ON_TRIP</td></tr>
<tr><td>current_offer_id</td><td>the one offer a driver may hold</td></tr>
<tr><td>next_trip_id</td><td>v2: a back-to-back trip</td></tr>
</table>

**small Spanner tables** · Spanner

<table>
<tr><td>rider_active_trip</td><td>one open trip per rider</td></tr>
<tr><td>idempotency_keys</td><td>(rider, key) → trip · 1 day</td></tr>
<tr><td>timers, outbox</td><td>PK (shard, time, id), 64 shards: no hot time key; one trip’s events in order</td></tr>
</table>

**Redis keys** · Redis

`{cell}` hash tag puts geo + seen in one slot: one Lua call writes both

<table>
<tr><td>geo:{cell}</td><td>GEO set of drivers, per res-5 cell</td></tr>
<tr><td>seen:{cell}</td><td>last ping ms → sweeper</td></tr>
<tr><td>drv:{id}</td><td>cell, state, version, rider · 60 s</td></tr>
<tr><td>surge:{cell}</td><td>multiplier per res-7 hexagon (~5 km²) · 180 s</td></tr>
<tr><td>conn:{user}</td><td>gateway node · 60 s</td></tr>
<tr><td>aq:{airport}</td><td>FIFO queue</td></tr>
</table>

`drv` is a filter, not the truth: a stale one costs one failed offer; the next ping heals it.

**trips\_by\_rider · \_by\_driver · trip\_trail** · Cassandra

`(rider_id, year)` · `(driver_id, month)` · `trip_id` · newest first

<table>
<tr><td>fare, addresses</td><td>copied in for receipts</td></tr>
<tr><td>route_polyline</td><td>3–5 KB, rider table only</td></tr>
<tr><td>points</td><td>15 per minute-row · TTL 30 days</td></tr>
</table>

Archiver upserts; time-window compaction drops whole files.

<details>
<summary><strong>Show full schemas (Spanner DDL, Redis keys, Cassandra CQL)</strong></summary>

```
-- Spanner: only the Trip service writes it
CREATE TABLE trips (
  trip_id STRING(36) NOT NULL,          -- UUIDv4: random keys, no hot range
  city_id INT64 NOT NULL, rider_id STRING(36) NOT NULL,
  pickup_cell INT64 NOT NULL,           -- H3 res-5 cell: matcher areas are sets of these
  driver_id STRING(36),                 -- set on accept
  product STRING(16) NOT NULL, status STRING(16) NOT NULL,
  version INT64 NOT NULL,               -- +1 per change; apps drop older updates
  pickup JSON NOT NULL, dropoff JSON NOT NULL,
  quote JSON NOT NULL,                  -- locked {fareMinor, currency, surge, expiresAt}
  payment_hold_id STRING(64),
  dispatching_since TIMESTAMP,          -- non-NULL only while searching
  requested_at TIMESTAMP NOT NULL OPTIONS (allow_commit_timestamp = true),
  closed_at TIMESTAMP,                  -- NULL while open: TTL never deletes it
) PRIMARY KEY (trip_id),
  ROW DELETION POLICY (OLDER_THAN(closed_at, INTERVAL 30 DAY));

CREATE TABLE offers (
  trip_id STRING(36) NOT NULL, offer_id STRING(36) NOT NULL, driver_id STRING(36) NOT NULL,
  status STRING(12) NOT NULL,           -- PENDING | ACCEPTED | DECLINED | EXPIRED | REVOKED
  expires_at TIMESTAMP NOT NULL,        -- sent + 15 s
) PRIMARY KEY (trip_id, offer_id), INTERLEAVE IN PARENT trips ON DELETE CASCADE;

CREATE TABLE driver_sessions (
  driver_id STRING(36) NOT NULL, city_id INT64 NOT NULL,
  state STRING(12) NOT NULL,            -- OFFLINE | AVAILABLE | OFFERED | EN_ROUTE | ON_TRIP
  current_offer_id STRING(36), current_trip_id STRING(36), version INT64 NOT NULL,
  next_trip_id STRING(36),              -- v2 back-to-back: one queued trip near drop-off
  updated_at TIMESTAMP NOT NULL OPTIONS (allow_commit_timestamp = true),
) PRIMARY KEY (driver_id);

-- Small tables (same style):
--   rider_active_trip  PK (rider_id)                      one open trip per rider
--   idempotency_keys   PK (rider_id, idem_key) → trip_id   TTL 1 day
--   timers             PK (shard, due_at, timer_id)        shard = hash(trip_id) % 64 spreads time keys
--   outbox             PK (shard, created_at, event_id)    shard = hash(msg_key) % 64: one trip’s events stay in order

CREATE INDEX trips_by_rider ON trips (rider_id, requested_at DESC);                -- rider's recent trips
CREATE NULL_FILTERED INDEX trips_by_driver ON trips (driver_id, requested_at DESC); -- today's earnings
CREATE NULL_FILTERED INDEX dispatching_by_cell ON trips (pickup_cell, dispatching_since); -- matcher reload; not per city: no hot tail
-- NULL_FILTERED keeps the sparse indexes tiny (assigned trips; trips still searching)
```

```
# Redis. One GEO key per H3 res-5 cell. The {cell} hash tag puts geo:{c} and seen:{c} in one slot,
# so one Lua script may touch both (otherwise Redis Cluster answers CROSSSLOT).
geo:{853da11bfffffff}   GEO (a sorted set)   member = driverId
seen:{853da11bfffffff}  ZSET                 member = driverId, score = last ping ms
drv:d_93                HASH  cell 853da11bfffffff  st AVAILABLE  ver 41  prod uberx  rider -   EX 60
GEOSEARCH geo:{853da11bfffffff} FROMLONLAT 77.03 28.46 BYRADIUS 3 km ASC COUNT 50 WITHDIST
surge:873da11a1ffffff   "1.4"  EX 180          # res-7 cell → multiplier (KV cluster)
conn:r_17               "rtgw-in-07"  EX 60    # gateway node holding this user's stream
aq:{DEL-T3}             ZSET driverId → time joined   # airport FIFO queue

# drv:{id} sits in another slot on purpose. The Trip service sets st, ver, rider after each commit
# (older ver ignored); the Location service sets cell and refreshes the TTL. It is a filter for Dispatch,
# never the truth (driver_sessions is): a lost write costs one failed offer, and it heals because each
# ping carries the app's session version and a mismatch makes the Location service re-read driver_sessions.
```

```
-- Cassandra: written only by the Trip archiver; upserts, so replays are safe
CREATE TABLE trips_by_rider (
  rider_id uuid, year smallint,           -- one partition per rider-year (≤ ~1k rows)
  requested_at timestamp, trip_id uuid, status text, fare_minor bigint, currency text,
  pickup_addr text, dropoff_addr text, driver_name text,   -- denormalised for receipts
  route_polyline blob,                    -- compressed trail, ~3–5 KB, kept for years
  PRIMARY KEY ((rider_id, year), requested_at, trip_id)
) WITH CLUSTERING ORDER BY (requested_at DESC, trip_id ASC);
-- trips_by_driver: PRIMARY KEY ((driver_id, month), requested_at, trip_id), no polyline (~1 KB rows)

CREATE TABLE trip_trail (
  trip_id uuid, minute timestamp, points blob,   -- ~15 delta-encoded points per row
  PRIMARY KEY ((trip_id), minute)
) WITH default_time_to_live = 2592000           -- 30 days
  AND compaction = {'class': 'TimeWindowCompactionStrategy',
                    'compaction_window_unit': 'DAYS', 'compaction_window_size': 1};
-- No cross-partition transactions needed; time-window compaction drops whole expired files.
```

</details>

## 8.6 API

JWT on every call · `Idempotency-Key` on writes · 429 + `Retry-After`, `X-RateLimit-Remaining`.

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Rider app</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/quotes</code></td><td>Pickup, dropoff, product → signed fare, pickup ETA</td><td>200 · 422 unserved · 429</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/trips</code></td><td>Book with a quote token</td><td>201 · 200 replay · 409 quote expired / active trip · 402 unpaid</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/trips/active</code></td><td>State + version after a restart</td><td>200 · 204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/trips/{id}/cancel</code></td><td>Returns the fee</td><td>200 · 409</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/me/trips?cursor=…</code></td><td>History, 20 per page</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/trips/{id}/ratings</code></td><td>Stars, tags</td><td>201</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/trips/{id}/sos</code></td><td>Never rate-limited</td><td>201</td></tr>
<tr class="grp"><td colspan="3">Driver app</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/drivers/me/session</code></td><td>Online/offline, vehicle</td><td>200 · 403 docs expired</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/offers/{offerId}/accept</code></td><td>Also <code>/decline</code>; offerId is the key → <code>{tripId, pickup}</code></td><td>200 · 409 OFFER_GONE</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/trips/{id}/arrive</code></td><td>Also <code>/start</code>, <code>/complete</code>; lat/lng → <code>{status, version}</code></td><td>200 · 409 wrong state</td></tr>
<tr class="grp"><td colspan="3">Streams (WebSocket / gRPC)</td></tr>
<tr><td><span class="m ws">WS</span><code>loc</code></td><td>↑ <code>{seq, sv, pts[]}</code> every 4 s; <code>sv</code> = session version</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>offer</code> · <code>ack</code></td><td>↓ offer (15 s) · ↑ ack; none in 3 s → next driver</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>trip</code> · <code>driver_loc</code></td><td>↓ rider: status + version · car position</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>hb</code></td><td>Every 4 s; silent 7 s → reconnect, replay from <code>lastVersion</code></td><td>—</td></tr>
</table>

```
POST /v1/trips
Idempotency-Key: 6f1c2a90-…
{ "quoteToken": "q1.eyJ…", "paymentMethodId": "pm_4" }
→ 201 { "tripId": "t_8f2c", "status": "DISPATCHING", "version": 1 }   // same key again → 200, same trip
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th><th>Partitions · kept</th></tr>
<tr><td><code>driver-locations</code></td><td>driverId</td><td>Location → archiver, surge, traffic, safety, lake</td><td>128 · 3 days</td></tr>
<tr><td><code>trip-events</code></td><td>tripId</td><td>Outbox → payments, notifications, archiver, safety, ratings, lake</td><td>64 · 7 days</td></tr>
<tr><td><code>demand-signals</code></td><td>res-7 cell</td><td>Pricing, Trip service → surge</td><td>32 · 1 day</td></tr>
<tr><td><code>payment-events</code></td><td>tripId</td><td>Payments → Trip service, notifications</td><td>32 · 7 days</td></tr>
<tr><td><code>*.retry</code>, <code>*.dlq</code></td><td>same</td><td>After 3 failed attempts</td><td>14 days</td></tr>
</table>

## 8.7 Flows, step by step

**A. Get a quote (read path)**

1. **Rider → gateway → Pricing;** a per-rider limit (e.g. 30/min) stops scrapers.
2. **Pricing:** geofence (unserved → 422), 5 nearest cars, route + ETAs, surge (missing → local copy &lt; 10 min old, else 1.0).
3. **Fare** × surge + fees, signed for 5 min; “quote seen” → `demand-signals`.

**B. Request → match → accept (main write path)**

![Request a ride: create trip, batch match, offer, accept](diagrams/case36_source_8_03.svg)

*The trip is durable before matching. Dispatch proposes; Spanner transactions decide.*

1. **Check the quote:** signature, expiry, pickup within 200 m (expired → 409).
2. **One txn:** idempotency key, one open trip per rider, trip DISPATCHING, 90-s timer, outbox → 201.
3. **Enqueue** in the area batch.
4. **Every ~2 s:** 7 cells, 3 km, top 50; dedupe by driverId; keep AVAILABLE, fresh, right product; ETA matrix; solve.
5. **Offer txn** (one PENDING per trip): driver OFFERED, offer expires in 15 s; else next candidate.
6. **Push** via `conn:{driverId}`; no ack in 3 s → next driver.
7. **Accept txn** checks trip + offer + driver → ACCEPTED, EN\_ROUTE; else 409.
8. **Rider** sees driver, car, ETA; the payment hold ran in parallel (declined → cancel).
9. **Decline/timeout:** next batch without that driver; 90 s → NO\_DRIVER, hold released.

<details>
<summary><strong>C. Driver location ping (high-volume write + live map)</strong></summary>

![Driver location ping: index, stream, live map](diagrams/case36_source_8_04.svg)

*One ping = one Lua call + one Kafka record; the index heals every 4 s.*

1. **Driver → Realtime gw → Location**, by driverId (taken from the authenticated stream, not the body).
2. **Drop** old `seq`, jumps &gt; 200 km/h, accuracy worse than 50 m.
3. **`ping.lua`;** new cell → add first, then `ZREM` the old (a duplicate beats a gap).
4. **→ Kafka** async; if slow, drop the oldest.
5. **On a trip** → `driver_loc` to the rider.
6. **Sweeper** (10 s): silent 30 s → unsearchable; 60 s → OFFLINE unless on a trip.

</details>

<details>
<summary><strong>D. Complete → pay → receipt → history (async)</strong></summary>

![Complete the trip, charge once, notify, archive](diagrams/case36_source_8_05.svg)

*One transaction, then events; every consumer is idempotent on tripId.*

1. **Fare** = locked quote (recomputed on a big route change). **Txn:** COMPLETED, driver AVAILABLE (or next trip), free `rider_active_trip`, outbox.
2. **Relay** may publish twice; consumers dedupe by (tripId, version).
3. **Capture** with key `tripId:capture`; timeout → same key. Above the hold → charge the rest. Declined → debt, next request 402; trip never reopens.
4. **Receipt**, rating prompt; history to Cassandra; Spanner row deleted after 30 days.

</details>

<details>
<summary><strong>E. Recovery: matcher, gateway or region dies</strong></summary>

1. **Dispatch:** leases expire in ~5 s; the new owner (higher fencing epoch, so stale owners are refused) reloads via `dispatching_by_cell`; accepts still work.
2. **Its timers:** the sweeper fires due ones each second (expire offer, free driver, re-enqueue).
3. **Gateway:** ~50k apps reconnect with jitter + `lastVersion`; state replays.
4. **Region:** its cities move home; Spanner lost nothing (RPO 0); geo refills in 4–8 s.

</details>

## 8.8 Deep dives

<details>
<summary><strong>A. The geo index at 300k writes/s</strong></summary>

> **Example** Driver `d_93` pings every 4 s: one Lua call writes its point into `geo:{853da11bfffffff}` and its time into `seen:{853da11bfffffff}` (one slot, thanks to the `{cell}` hash tag). A 3 km search reads that cell and its 6 neighbours: at most 7 keys. If the phone goes silent for 30 s, the sweeper removes the point; if a Redis shard is lost, the next pings rebuild it within 4 s.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>Redis GEO per H3 res-5 cell ✓</b></td><td>Exact radius search; O(log N) writes; spread over slots</td><td>Members never expire; a cell change touches 2 keys</td></tr>
<tr><td>One GEO key per city</td><td>Simplest</td><td>60k drivers = 15k writes/s + every search on one thread</td></tr>
<tr><td>Custom in-memory H3 index (Uber used S2 cells + Ringpop)</td><td>Fastest; “soon free” drivers; can live in Dispatch</td><td>You build sharding and failover</td></tr>
</table>

```
-- ping.lua   KEYS = geo:{c}, seen:{c}   ARGV = lng, lat, driverId, nowMs
redis.call('GEOADD', KEYS[1], ARGV[1], ARGV[2], ARGV[3])
redis.call('ZADD', KEYS[2], ARGV[4], ARGV[3])

-- sweep.lua  same KEYS; ARGV[1] = nowMs - 30000. GEO members never expire on their own.
local stale = redis.call('ZRANGE', KEYS[2], '-inf', ARGV[1], 'BYSCORE', 'LIMIT', 0, 500)
if #stale > 0 then
  redis.call('ZREM', KEYS[1], unpack(stale))   -- GEO is a sorted set: ZREM removes members
  redis.call('ZREM', KEYS[2], unpack(stale))
end
return #stale
```

- **Why res 5:** `gridDisk(cell, 1)` covers ≥ one edge length (9.85 km avg, ~7.7 km min) around any point, so searches ≤ 7 km read ≤ 7 keys. Res 7 (edge 1.41 km) would need 19 keys for 3 km, 37 for 5 km. 10k drivers in one cell = 2.5k writes/s: fine.
- **Search cost:** `GEOSEARCH` is O(N + log M), N = members in the bounding box; without `ANY` it sorts all matches. Map view: `COUNT 10 ANY`.

</details>

<details>
<summary><strong>B. Matching, offers, and never double-booking</strong></summary>

> **Example** Two riders, two drivers, pickup ETAs R1–D1 2 min, R1–D2 3, R2–D1 3, R2–D2 10. Greedy gives D1 to R1 first and leaves R2 waiting 10 min (12 in total); the ~2 s batch swaps them to R1–D2 + R2–D1 = 6 min. If two matchers still pick the same driver, the offer transaction lets only one of them commit.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Greedy by ETA, per request</td><td>Instant</td><td>Steals the only close driver from the rider who asks 1 s later</td></tr>
<tr><td><b>Batch every ~2 s, minimise total ETA ✓</b></td><td>Lower average wait (Uber’s published approach)</td><td>Up to ~2 s added; solver cost</td></tr>
</table>

```
import java.util.*;

/** One batch (~2 s) for one area: assign waiting riders to free drivers, keeping total pickup ETA low. */
public final class BatchMatcher {
    public record Pair(String rider, String driver, int etaSec) {}

    public static Map<String, String> match(List<Pair> pairs, int maxEtaSec) {
        Map<String, Integer> eta = new HashMap<>();
        for (Pair p : pairs) if (p.etaSec() <= maxEtaSec) eta.put(p.rider() + "|" + p.driver(), p.etaSec());
        List<Pair> sorted = new ArrayList<>(pairs);
        sorted.sort(Comparator.comparingInt(Pair::etaSec).thenComparing(Pair::rider).thenComparing(Pair::driver));
        Map<String, String> m = new LinkedHashMap<>();             // rider -> driver
        Set<String> used = new HashSet<>();
        for (Pair p : sorted) {                                     // 1) greedy: shortest ETA first
            if (p.etaSec() > maxEtaSec || m.containsKey(p.rider()) || used.contains(p.driver())) continue;
            m.put(p.rider(), p.driver());
            used.add(p.driver());
        }
        boolean improved = true;                                    // 2) 2-swap: undo greedy's bad picks
        while (improved) {
            improved = false;
            List<String> riders = new ArrayList<>(m.keySet());
            for (int i = 0; i < riders.size(); i++)
                for (int j = i + 1; j < riders.size(); j++) {
                    String a = riders.get(i), b = riders.get(j), da = m.get(a), db = m.get(b);
                    Integer ab = eta.get(a + "|" + db), ba = eta.get(b + "|" + da);
                    if (ab == null || ba == null) continue;         // not a candidate pair
                    if (ab + ba < eta.get(a + "|" + da) + eta.get(b + "|" + db)) {
                        m.put(a, db); m.put(b, da); improved = true;
                    }
                }
        }
        return m;   // unmatched riders go to the next batch with a wider radius
    }
}
```

- **Why the swap:** R1–D1 2, R1–D2 3, R2–D1 3, R2–D2 10 min: greedy 12, one swap 6. Each swap lowers the total, so it ends.
- **Its limit:** local search (R1 can use D1 or D2, R2 only D1 → greedy strands R2). Production runs an exact min-cost assignment (Hungarian, O(n³), ms per area) with an “unmatched” penalty; this code is the time-out fallback.
- **Back-to-back (v2):** drivers ≤ ~2 min from drop-off get their next trip early.
- **No double booking:** an offer needs the driver AVAILABLE (or ON\_TRIP, no next trip) with no current offer; accept needs this offer current and the trip DISPATCHING. Racing matchers → one commit.

</details>

<details>
<summary><strong>C. Trip state machine and consistency</strong></summary>

> **Example** `r_17` cancels at the moment `d_93` taps accept. Both transactions lock the trip row, so Spanner runs them one after the other: if accept commits first, the cancel sees ACCEPTED (a fee only past the grace period) and frees the driver in the same transaction; if the cancel commits first, the accept gets `409 OFFER_GONE`.

**States:** a trip moves DISPATCHING → ACCEPTED → ARRIVED → IN\_PROGRESS → COMPLETED, or ends as NO\_DRIVER or CANCELLED; a driver moves AVAILABLE → OFFERED → EN\_ROUTE → ON\_TRIP. (Full state machines in the fold below.)

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>Spanner / CockroachDB ✓</b></td><td>Serializable; trip + offer + driver in one commit; multi-region</td><td>Cost; cross-region commits add tens of ms</td></tr>
<tr><td>PostgreSQL per city</td><td>Cheap; accept is single-shard</td><td>Manual failover; async copies (RPO &gt; 0)</td></tr>
<tr><td>Cassandra + LWT (Paxos)</td><td>Huge write scale</td><td>One partition per LWT → sagas (Uber’s old pain)</td></tr>
</table>

<details>
<summary><strong>Show the full state machines and the accept transaction (Spanner SQL)</strong></summary>

```
DISPATCHING ─accept─▶ ACCEPTED ─arrive─▶ ARRIVED ─start─▶ IN_PROGRESS ─complete─▶ COMPLETED
DISPATCHING ─NO_DRIVER timer (90 s)─▶ NO_DRIVER
ACCEPTED ─driver cancels─▶ DISPATCHING (re-matched first; rider never re-requests)
DISPATCHING | ACCEPTED | ARRIVED ─rider cancels, or no-show timer at ARRIVED─▶ CANCELLED
Driver: OFFLINE ⇄ AVAILABLE → OFFERED → EN_ROUTE → ON_TRIP → AVAILABLE   (OFFERED → AVAILABLE on decline/expiry)
```

```
-- accept: one read-write transaction (reads lock); any failed check → rollback → 409 OFFER_GONE
SELECT status FROM trips WHERE trip_id = @t;                                  -- 'DISPATCHING'
SELECT status, driver_id, expires_at FROM offers WHERE trip_id = @t AND offer_id = @o;
SELECT state, current_offer_id FROM driver_sessions WHERE driver_id = @d;     -- 'OFFERED', @o
UPDATE offers SET status = 'ACCEPTED' WHERE trip_id = @t AND offer_id = @o;
UPDATE trips SET status = 'ACCEPTED', driver_id = @d, dispatching_since = NULL, version = version + 1
 WHERE trip_id = @t;
UPDATE driver_sessions SET state = 'EN_ROUTE', current_trip_id = @t, current_offer_id = NULL,
       version = version + 1, updated_at = PENDING_COMMIT_TIMESTAMP() WHERE driver_id = @d;
INSERT INTO outbox (shard, created_at, event_id, topic, msg_key, payload)
VALUES (@shard, PENDING_COMMIT_TIMESTAMP(), @eventId, 'trip-events', @t, @driverAssigned);
```

</details>

- **Cancel vs accept:** both lock the trip row; first wins. Accept first → cancel fee past the grace period; driver freed in the same txn.
- **Outbox, not dual writes** (or change streams). Every event carries `version`; older ones are ignored.

</details>

<details>
<summary><strong>D. Surge pricing and the upfront quote</strong></summary>

> **Example** A concert ends and one res-7 hexagon suddenly has far more requests than free drivers. Every 60 s its multiplier is recomputed, smoothed with its 6 neighbours and allowed to move at most 0.3 per step, so a suburb across town is not affected. `r_17`’s fare at surge 1.4 is locked in her signed quote for 5 minutes, even if surge rises after.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>One multiplier per city</td><td>Simple</td><td>A stadium surges the suburbs</td></tr>
<tr><td><b>H3 res-7 hexagons ✓</b> (~5 km², 6 equal neighbours)</td><td>Uniform, easy smoothing; Uber computes surge per hexagon</td><td>Needs smoothing at edges</td></tr>
</table>

```
every 60 s per res-7 cell c, last 5 min (Flink keyed by cell):
  D = requests + 0.3 × quotes seen            S = distinct AVAILABLE drivers in c (+ soon-free)
  m = clamp(1 + k × (D / max(S,1) − 1), 1.0, cityCap)
  m = 0.5 × m + 0.5 × avg(m over gridDisk(c, 1))      # no cliff at a street
  m = prev + clamp(m − prev, −0.3, +0.3)               # no flapping
  SET surge:{c} m EX 180   (only if |m − prev| ≥ 0.1)
```

- Illustrative; Uber runs surge as ML in Flink (Kafka in, KV out, active-active Kafka for DR).
- **Quote token:** rider, product, rounded places, fare, surge, expiry + HMAC-SHA256 (keys rotate in KMS). City caps; kill switch → 1.0.

</details>

<details>
<summary><strong>E. ETA and routing</strong></summary>

> **Example** For each request Dispatch asks Routing for one ETA matrix (up to 50 candidates → 1 call), not one call per driver. That is still ~30k ETAs/s, which is why we run our own road graph (MLD + live traffic, with DeepETA correcting its error) instead of paying a third-party API. If Routing is down, Dispatch uses straight-line distance × a city factor.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Third-party API</td><td>No graph to run</td><td>Cost and latency at 30k/s</td></tr>
<tr><td>Contraction Hierarchies</td><td>Fastest queries</td><td>New traffic weights = re-contract</td></tr>
<tr><td><b>MLD (Multi-Level Dijkstra) + live traffic + ML ✓</b></td><td>New road weights via a fast “customize” step; a model fixes the error</td><td>Slightly slower queries; a model to run</td></tr>
</table>

- **Graph:** OpenStreetMap + our fixes, in RAM; speeds from a Flink job that map-matches in-trip pings.
- **ML:** DeepETA (Uber’s highest-QPS model) predicts the routing ETA’s error.
- **Calls:** ≤ 50 → 1 per request; quote routes cached per res-9 cell pair (5 min); routing down → straight line × city factor.

</details>

## 8.9 Edge cases

> **Remember:** two ideas handle most of these: **Spanner transactions settle every race** (one key → one trip, one commit per driver), and **positions are only hints** that the next ping, a filter or a timer corrects. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Retries and races</td></tr>
<tr><td>★ Double tap / retry</td><td>Two trips</td><td>Same key → same trip; new key while open → 409</td></tr>
<tr><td>★ Two matchers, one driver</td><td>Two offers</td><td>Offer txn needs AVAILABLE; loser tries its next candidate</td></tr>
<tr><td>★ Rider cancels as driver accepts</td><td>Driver drives to nobody</td><td>Both lock the trip row; first wins, other gets 409</td></tr>
<tr><td>Driver goes offline during an offer</td><td>Offer to someone gone</td><td>Both write <code>driver_sessions</code>, so Spanner orders them: the offer fails or is declined</td></tr>
<tr><td>Accept commits, reply lost</td><td>Driver unsure</td><td>Same offerId → 200 + trip</td></tr>
<tr><td>Offer call times out</td><td>Second driver offered</td><td>Idempotent on (tripId, attempt); one PENDING offer per trip</td></tr>
<tr class="grp"><td colspan="3">Finding a driver</td></tr>
<tr><td>★ No drivers nearby</td><td>Endless wait</td><td>Widen 3 → 5 → 7 km, add soon-free, cap ETA; 90 s → NO_DRIVER</td></tr>
<tr><td>Driver cancels after accepting</td><td>Rider stranded</td><td>Back to DISPATCHING, re-matched first; cancel rate tracked</td></tr>
<tr><td>Airport</td><td>Nearest-first is unfair</td><td>Staging-lot geofence → FIFO <code>aq:{airport}</code></td></tr>
<tr><td>Stadium: 20k requests in 15 min</td><td>Hot area</td><td>Surge, batching, waiting line, split the area, pre-position</td></tr>
<tr class="grp"><td colspan="3">GPS, phones and apps</td></tr>
<tr><td>Late or duplicate pings</td><td>Car jumps back</td><td>Per-driver <code>seq</code>; Kafka key driverId</td></tr>
<tr><td>GPS jump, tunnel</td><td>Wrong match or fare</td><td>Filters, map matching, trail uploaded later; else fare = planned route</td></tr>
<tr><td>Fake GPS</td><td>Surge or queue fraud</td><td>Attestation, mock-location flag, impossible speeds → fraud score</td></tr>
<tr><td>Wrong phone clock</td><td>Fresh pings look stale</td><td>Freshness by server time; device time only orders points</td></tr>
<tr><td>★ Phone dies mid-trip</td><td>Trip never ends</td><td>Rider sees “updated 40 s ago”; STUCK timer (3× duration) alerts support</td></tr>
<tr><td>App restarted</td><td>Lost state</td><td><code>GET /trips/active</code> + replay; PENDING offer re-sent</td></tr>
<tr class="grp"><td colspan="3">Money, rules and data</td></tr>
<tr><td>Surge rises after the quote</td><td>Overcharge</td><td>Fare locked 5 min; then a new quote</td></tr>
<tr><td>★ Payment fails after the trip</td><td>Free ride</td><td>Trip stays done; retries, backup card, debt blocks next request; driver paid</td></tr>
<tr><td>Trip crosses a border</td><td>Whose rules?</td><td>Pickup city owns it; driver searchable in the new city at once</td></tr>
<tr><td>GDPR deletion</td><td>PII everywhere</td><td>Pseudonymise; history keeps fare/tax only; trails expire; lake crypto-shredded</td></tr>
</table>

## 8.10 Scaling and bottlenecks

> **Remember:** the load is **pings and pushes** (300k/s in, ~225k/s out), not trips (600/s at peak). Each tier scales by adding nodes, or by splitting hot cells and areas into smaller ones.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Realtime gateways</td><td>Conns, fan-out</td><td>~400 nodes; shard the registry</td><td>Regional cells; QUIC; fewer far updates</td></tr>
<tr><td>Location + geo</td><td>Redis CPU</td><td>~60 primaries; split hot cells to res-6</td><td>H3 index inside Dispatch</td></tr>
<tr><td>Dispatch</td><td>Solver time</td><td>Smaller areas; ~10 candidates per rider</td><td>Hierarchical, min-cost-flow solvers</td></tr>
<tr><td>Spanner</td><td>Write CPU (≤ 45%)</td><td>Add nodes (linear)</td><td>More continental instances</td></tr>
<tr><td>Kafka, Routing</td><td>Disk; matrix CPU</td><td>Brokers, tiered storage; replicas</td><td>Regional + aggregate clusters; caches</td></tr>
</table>

- **Hot spots:** stadium (split the key), New Year (pre-scale), airport (FIFO); Kafka keyed by driverId/tripId.
- **Caches:** map cars per res-8 cell (2 s), surge in Pricing (5 s), quote routes, profiles.
- **Multi-region:** active-active, a home region per city; a Spanner instance per continent, leader near its cities.
- **Cost:** compute, Spanner nodes, Kafka storage, maps calls, SMS and masked calls.

## 8.11 Failures and recovery

> **Remember:** losing soft state is cheap (pings rebuild the geo index in 4 s; a new matcher takes over in ~5 s), and hard state is never lost (Spanner is multi-region with RPO 0, so trips wait safely). ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Real-time path (soft state)</td></tr>
<tr><td>★ Redis geo shard or cluster</td><td>Missing drivers; ~5–10 s no matches if all lost</td><td>Failover; members vs sessions</td><td>Replica promoted; pings rebuild it in 4 s; trips wait in Spanner</td></tr>
<tr><td>Gateway crash, reconnect storm</td><td>50k apps drop</td><td>Conn drops</td><td>Jittered backoff 0.5 → 30 s; admission control; open trips first</td></tr>
<tr><td>★ Dispatch dies or hangs</td><td>Trips stuck searching</td><td>Lease heartbeats; first-offer p99</td><td>Lease expires (5 s); reload via index; sweeper</td></tr>
<tr><td>Split-brain matchers</td><td>Duplicate offers</td><td>Epoch mismatches</td><td>Offer txn rejects the loser</td></tr>
<tr><td>Routing/ETA down</td><td>Worse matches</td><td>Errors, p99</td><td>Straight line × factor; cached routes</td></tr>
<tr><td>Redis KV restart</td><td>Postgres overloaded</td><td>Hit ratio, DB CPU</td><td>Single-flight, jittered TTLs, slow warm-up</td></tr>
<tr class="grp"><td colspan="4">Trip store and event log</td></tr>
<tr><td>★ Spanner region outage</td><td>Writes pause seconds</td><td>Commit latency</td><td>Multi-region, RPO 0; same-key retries</td></tr>
<tr><td>Kafka degraded</td><td>Receipts, surge lag</td><td>Consumer lag</td><td>Outbox holds events; pings dropped; surge decays to 1.0</td></tr>
<tr><td>Poison event</td><td>One consumer stuck</td><td>Same offset failing</td><td>3 retries → DLQ; replay after fix</td></tr>
<tr class="grp"><td colspan="4">Outside providers</td></tr>
<tr><td>★ PSP outage</td><td>Holds/captures late</td><td>PSP errors</td><td>Same-key retries; backup PSP; low-risk riders skip the hold</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Surge job garbage</td><td>Price spikes</td><td>Distribution alerts</td><td>Caps; kill switch → 1.0; issued quotes unaffected</td></tr>
<tr><td>Bad deploy / fare config</td><td>Wrong prices</td><td>Canary city, anomaly job</td><td>Per-city rollout; rollback; refund</td></tr>
<tr><td>Bug corrupts trips</td><td>Wrong states or fares</td><td>Nightly reconciliation</td><td>Spanner point-in-time recovery (≤ 7 days) + replay <code>trip-events</code></td></tr>
</table>

## 8.12 Security, privacy and observability

> **Remember:** each side sees the other only while the trip needs it (the exact pickup after accept, the driver until drop-off, masked phone numbers), and SOS is never rate-limited.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>OIDC, 15-min JWTs, rotating refresh tokens, device attestation, mTLS. Riders see their trips; drivers accept only their offers; ops use RBAC + just-in-time access.</td></tr>
<tr><td>Privacy</td><td>The rider sees the driver only from accept to drop-off; the driver sees the exact pickup only after accepting; map cars jittered, no ids; numbers masked.</td></tr>
<tr><td>Data</td><td>TLS 1.3, KMS at rest; PSP tokens only (small PCI scope); audit log for refunds, suspensions, surge caps.</td></tr>
<tr><td>Abuse</td><td>Rate limits on quotes and requests; fraud scores; SOS never limited.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Request → first offer · offer → app ack</td><td>p99 &lt; 3 s · p99 &lt; 1 s</td></tr>
<tr><td>Age of a point in the index</td><td>p99 &lt; 8 s</td></tr>
<tr><td>Quote latency · trip-write availability</td><td>p99 &lt; 300 ms · 99.99%/month</td></tr>
<tr><td>Captured within 24 h</td><td>≥ 99.5%</td></tr>
</table>

Watch: sessions vs index members, NO\_DRIVER rate per city, offer accept/expire rates, ETA error, Kafka lag, Spanner aborts, reconnects, surge distribution. Traces carry tripId.

## 8.13 Trade-offs and alternatives

> **Remember:** we pay for Spanner so that trip, offer and driver change in one commit, and we keep positions in Redis because they are stale in 30 s anyway.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Geo index</td><td>Redis GEO per res-5 cell</td><td>Custom H3 service</td><td>Proven now; switch when Redis CPU hurts</td></tr>
<tr><td>Trip store</td><td>Spanner</td><td>Postgres per city</td><td>Atomic across regions (Postgres for one region)</td></tr>
<tr><td>Matching</td><td>~2 s batches</td><td>Instant greedy</td><td>Lower average wait; sparse areas skip the wait</td></tr>
<tr><td>Offers</td><td>One driver at a time</td><td>Broadcast</td><td>Fair, no “taken” churn; declines cost seconds</td></tr>
<tr><td>Pings</td><td>Stream, every 4 s</td><td>HTTPS POST, every 1 s</td><td>4× less load and battery; POST as fallback</td></tr>
<tr><td>Quote</td><td>Signed token</td><td>DB row</td><td>No lookup; expires in 5 min</td></tr>
<tr><td>Events · timers</td><td>Outbox · timers table</td><td>Dual write · Cadence/Temporal</td><td>No lost events · same txn; workflows later</td></tr>
<tr><td>ETA</td><td>Own engine + ML</td><td>Third-party API</td><td>Cost and latency at 30k/s</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>A few cities, one region, PostgreSQL, Redis GEO per city, greedy matching, bought routing, no surge</td><td>Spanner, H3-cell keys, batching, own routing + ML, Flink surge, outbox consumers, Cassandra, safety/fraud streams, home regions</td></tr>
</table>

## 8.14 Follow-ups to expect

> 8 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Cars on the map?”</td><td><code>GEOSEARCH … COUNT 10 ANY</code>, cached per res-8 cell for 2 s, jittered, no ids.</td></tr>
<tr><td>“Shared rides?”</td><td>Add drivers heading the same way; cost = capped detour; matching becomes per-vehicle routing.</td></tr>
<tr><td>“Scheduled rides?”</td><td>A reservation + timer; it enters dispatch ~15 min before, with priority.</td></tr>
<tr><td>“Why not Cassandra for trips?”</td><td>LWT is single-partition: trip and driver can’t change together.</td></tr>
<tr><td>“Charge exactly once?”</td><td>PSP key <code>tripId:capture</code> + a unique (tripId, type) in the ledger.</td></tr>
<tr><td>“A city grows 10×?”</td><td>Split its res-5 keys to res-6 and its area over more matchers; add Spanner nodes.</td></tr>
<tr><td>“Test a new matcher?”</td><td>Simulator replay, then switchback tests (alternate algorithms per city by time window), because riders in one city affect each other.</td></tr>
<tr><td>“Drivers log off to trigger surge?”</td><td>Supply counts recently-online drivers; smoothing limits jumps; fraud models flag it.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: ride\_hailing](diagrams/case36_source_8_06.svg)

*Interview board: requirements, estimates, API left; architecture and the request flow middle; data, deep dives, failures right.*

</details>

Sources: [Uber: Fulfillment re-architecture](https://www.uber.com/blog/fulfillment-platform-rearchitecture/) · [Uber: Fulfillment on Cloud Spanner](https://www.uber.com/blog/building-ubers-fulfillment-platform/) · [Uber: H3](https://www.uber.com/blog/h3/) · [H3 resolution tables](https://h3geo.org/docs/core-library/restable/) · [Uber: batched matching](https://www.uber.com/us/en/marketplace/matching/) · [Real-time Data Infrastructure at Uber](https://arxiv.org/abs/2104.00087) · [Uber: DeepETA](https://www.uber.com/blog/deepeta-how-uber-predicts-arrival-times/) · [Redis GEOSEARCH](https://redis.io/docs/latest/commands/geosearch/)

<!-- source-case-end:d-ride_hailing -->

## 8.15 Additional practice checkpoints

### Whiteboard Rehearsal

Draw a dotted line from the disposable location grid to candidate selection, then a solid
line to the driver-and-trip transaction. Ask "which write lets us promise this driver?"

![Ride-Hailing (Uber / Lyft) — whiteboard rehearsal sketch](diagrams/ride_hailing_whiteboard.svg)

**Retained whiteboard caveat:** "atomic claim" must mean the authoritative transition below.
The simplified SVG does not establish ownership merely by naming dispatch and Trip Service.

### Try It — delayed acceptance after expiry

| Time | Event for driver D |
|---|---|
| 0 s | Trip A receives offer epoch 41, expires at 15 s. |
| 14 s | A's acceptance handler receives the message, then pauses **before the transaction**. |
| 15 s | The unaccepted offer expires. |
| 16 s | Trip B reserves D with epoch 42. |
| 17 s | B's acceptance transaction commits D=ASSIGNED(B), B=MATCHED. |
| 18 s | A's old handler resumes with epoch 41; its old timeout callback also runs. |

**Predict:** what would unconditional "accept then persist" and `DEL` do at 18 s?

**Solve:** apply `accept` and `releaseOffer` above to A's epoch 41. What changes?

**Check:** the first offer was dispatched in 3 s; it times out after 15 s, then a second
offer takes 2 s to dispatch and 4 s to accept. What is final-match latency?

<details>
<summary>Show worked answer</summary>

The old code could overwrite D's assignment and delete a newer cache lease despite both
original `SET NX` calls succeeding. Lease exclusivity had already ended.

Both of A's operations fail their **owner/state/epoch** predicates. B remains assigned;
A must re-enter matching. Even epoch 41 still present after its expiry cannot be accepted.
An already committed duplicate match returns its existing result, not a second match event.

Final match takes **3+15+2+4 = 24 s**. A 2–5 s first-offer SLO does not promise a
2–5 s completed match. Show "still looking" and enforce a separate overall deadline.

</details>

---

<a id="cs9"></a>
<a id="d-news_feed"></a>

# Case 9 — News Feed

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~40 min

> **Study focus:** Ch 36 · Feeds

> **In short:** Show each user a ranked, scrollable list of posts from people they follow, at ~200k page reads/s. Hard parts: **fan-out** (one post may reach 100M followers), **RAM cost**, **ranking** hundreds of posts in tens of ms, and **deletes, blocks and privacy changes** that must apply to ids already copied into thousands of feeds.

> **In plain words:** Like a mailroom. The front desk (**Post service**) files each post once; a clerk (**Fan-out workers**) drops a numbered slip into each active follower’s mailbox (**Feed cache**). Celebrity posts go on one notice board. When you look, an editor (**Feed service**) picks the best slips, fetches those posts and drops any you may no longer see.

> **Say this first:** “Reads beat writes ~60 to 1, so I **precompute feeds**. A post is saved once in MySQL; a Kafka event tells workers to **push its id** into each active follower’s Redis inbox. Accounts with **100k+ followers are pulled** from Feed’s memory instead. On open, Feed merges ~800 ids, filters to ~600, Ranking keeps 150, and 20 are shown after a **delete-and-block check**.”

### Words to know

| Term | Meaning |
|---|---|
| Fan-out | copying a new post’s id into each follower’s inbox (“push”) |
| Inbox | a user’s ready-made feed: a Redis list of the newest 500 post ids |
| Hydrate | turn post ids into full posts by reading the cache |
| Outbox | an event row saved in the same transaction as the post, so no event is lost |
| CDC | change data capture: a relay reads MySQL’s change log (binlog) and publishes outbox rows to Kafka |
| Pass 0 | Ranking’s cheap first pass: a simple score cuts ~600 candidates to 150 |
| Snapshot | the 150 ranked ids, saved 30 min so page 2 continues the same list |
| Vitess | a layer that shards MySQL across many servers |
| TAO-style | like Facebook’s TAO: graph edges in sharded MySQL behind a big cache |

## 9.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Posts:</b> text + ≤ 10 photos; edit, delete, change audience (public / followers / close friends)</td><td><b>Scale:</b> 600M monthly / 300M daily active users (assumed) · 200 follows avg, 5,000 max · some accounts 100M+ followers</td></tr>
<tr><td><b>Graph:</b> follow (requests for private accounts), unfollow, block, mute</td><td><b>Latency</b> (p99, server-side): page 1 ≤ 250 ms · later pages ≤ 120 ms · publish ≤ 300 ms</td></tr>
<tr><td><b>Feed:</b> ranked, infinite scroll · chronological Following tab · “new posts” pill · profile page</td><td><b>Freshness:</b> in followers’ feeds within p99 10 s</td></tr>
<tr><td><b>Likes:</b> like / unlike, like and comment counts, “I liked this”</td><td><b>Correctness:</b> deleted, hidden or re-scoped posts gone in p99 5 s · blocks apply on the next request · counts lag ≤ ~5 s, then exact</td></tr>
<tr><td><i>Nice:</i> alerts for chosen authors · suggested posts for new users · demote seen posts</td><td><b>Availability:</b> reads 99.95% · durable once 201 returns · multi-region reads</td></tr>
</table>

Out of scope: ads, search (an indexer would read `post.events`), comment threads, DMs, stories, video ([#10](#d-video_streaming)), the ranking model (a separate AI design, <a href="#content/41_system_design_cases_ai" data-case-target="d-recommendation_feed">AI3</a>). **Ask:** ranked, chronological or both (I assume both)? one-way follows (→ 100M-follower accounts) or mutual friends? follow limits (X: 400/day, slows after 5,000)? how fast must posts, deletes and blocks apply? recommendations in v1? data residency?

## 9.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Feed pages</b></td><td>300M daily users × 20 pages ≈ 69k/s → peak ×3 ≈ <b>210k/s</b></td><td>serve from memory</td></tr>
<tr><td><b>Ranked page 1s</b></td><td>one per session: 3B/day ≈ 35k/s, peak <b>~105k/s</b></td><td>a cheap first pass (pass 0) cuts ~600 to 150, so the model scores only 150</td></tr>
<tr><td><b>Posts</b></td><td>100M/day ≈ <b>1.2k/s</b> (peak 3.5k/s)</td><td>easy for sharded SQL</td></tr>
<tr><td><b>Fan-out</b></td><td>1.2k posts/s × 200 followers ≈ <b>240k inbox writes/s</b>; one 100M-follower post = 100M writes</td><td>pull authors above ~100k</td></tr>
<tr><td><b>Inbox RAM</b></td><td>400M active users × 9 KB (500 ids) ≈ <b>3.6 TB</b></td><td>ids only, not posts (200 TB)</td></tr>
<tr><td><b>Hydration</b></td><td>210k pages/s × ~30 posts ≈ <b>6M lookups/s</b></td><td>~30 Memcached nodes per region</td></tr>
<tr><td><b>Media</b></td><td>6B pages × 20 posts × 20% photos × 150 KB ≈ <b>330 Gbps</b> out</td><td>CDN; hit rate and image format are the top cost lever</td></tr>
</table>

<details>
<summary><strong>The full maths (13 rows: author timelines, side state, posts DB, graph, likes, impressions…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Feed pages</b></td><td>300M DAU × 10 sessions × 2 pages = 6B/day ≈ <b>69k/s</b>, peak ×3 ≈ <b>210k/s</b></td><td>serve from memory</td></tr>
<tr><td><b>Ranked page 1s</b></td><td>3B/day ≈ 35k/s, peak ~105k/s</td><td>model scores only ~150; cheap pass 0 first</td></tr>
<tr><td><b>Posts</b></td><td>100M/day ≈ <b>1.2k/s</b>, peak 3.5k/s</td><td>easy for sharded SQL</td></tr>
<tr><td><b>Fan-out</b></td><td>× 200 followers ≈ <b>240k writes/s</b>, peak 700k/s; one 100M-follower post = 100M writes (Twitter: up to 5 min for 31M)</td><td>pull authors above ~100k</td></tr>
<tr><td><b>Inbox RAM</b></td><td>400M 7-day-active users × (500 × ~18 B + ~150 B key ≈ 9 KB) ≈ <b>3.6 TB</b> (7.2 replicated)</td><td>ids only (posts: 200 TB); cap 500; skip inactive; ~90 primaries × 40 GB</td></tr>
<tr><td><b>Author timelines</b></td><td>~150M recent authors × ~30 ids (cap 100) ≈ <b>70 GB</b>; ~60k celebrities = 48 MB</td><td>small cluster; celebrities in every Feed server</td></tr>
<tr><td><b>Side state</b></td><td>snapshots 80 GB + Bloom filters 1.2 KB × 300M ≈ 360 GB + like sets ~2 KB × ~200M ≈ 400 GB ≈ <b>0.85 TB</b></td><td>2nd cluster, ~22 primaries; ~9 TB Redis/region replicated</td></tr>
<tr><td><b>Hydration</b></td><td>210k pages/s × ~30 posts ≈ <b>6M lookups/s</b></td><td>~30 Memcached nodes/region (~200k keys/s each, assumed), 7 days ≈ 700 GB</td></tr>
<tr><td><b>Posts DB</b></td><td>100M × ~1 KB = 100 GB/day ≈ 36 TB/year</td><td>8,192 logical shards, 64 MySQL clusters, day one</td></tr>
<tr><td><b>Graph</b></td><td>120B edges × 2 directions × ~80 B ≈ <b>20 TB</b></td><td>shard by user; graph cache</td></tr>
<tr><td><b>Likes</b></td><td>3B/day ≈ <b>35k/s</b>, peak 100k/s</td><td>KV store keyed by liker; aggregated counts</td></tr>
<tr><td><b>Media</b></td><td>~20 TB/day stored; 6B pages × 20 posts × 20% photos × 150 KB ≈ 3.6 PB/day ≈ <b>330 Gbps</b></td><td>pre-signed upload + CDN; hit rate, AVIF/WebP = top cost lever</td></tr>
<tr><td><b>Impressions</b></td><td>120B/day ≈ 1.4M/s, client-batched, ~7 TB/day</td><td>own topic → lake, OLAP</td></tr>
</table>

</details>

## 9.3 Approach — the key ideas

- **Hybrid fan-out:** push ids for normal authors; pull authors with ≥ 100k followers at read time (Twitter’s fix after celebrity fan-outs took minutes).
- **Active users only:** the push skips anyone unseen for 7 days (no inbox); pulling rebuilds their feed when they return.
- **Ids, not posts:** inboxes hold 16-byte entries (post id + author id); posts are fetched (hydrated) from cache, so edits show at once.
- **Truth vs derived:** MySQL is the truth; inboxes and caches are rebuilt from outbox → CDC → Kafka.
- **Correct on read:** every page passes the Visibility check, so deletes and blocks never wait for a purge; purges only save work.
- **Staged ranking + snapshot:** cheap pass, then model, then diversity rules; the result is saved per session, so scrolling never repeats.
- **Counts off the hot path:** a like is written only if absent (double taps are harmless); a stream job writes totals every 2 s.

## 9.4 High-level design

![High-level design: news\_feed](diagrams/case36_source_9_01.svg)

*Read it in two rows, each left to right: the write path commits once and pushes ids into inboxes (①–④); the read path merges, ranks, hydrates and checks every page (⑤–⑦). The red numbers match the walk-through below.*

**Example walk-through:** Maya (user 7, ~200 followers, far below the 100k celebrity line) posts a trip photo to her followers. A minute later her follower Ravi (user 42), who also follows a few celebrities, opens the app.

1. **Maya’s app → Post service:** `POST /v1/posts` with an idempotency key, her text and the photo id. The photo was already uploaded and is READY.
2. **Post service → Posts DB:** one MySQL transaction saves the post, its outbox row and the idempotency key. A retry gets the same post id.
3. **CDC → Kafka:** a relay reads the outbox row from MySQL’s change log and publishes `post.created`. Cache sync, Moderation, Notifications and Analytics read the same event.
4. **Fan-out workers:** Maya has under 100k followers, so they push the post id to the front of each active follower’s inbox, keeping the newest 500.
5. **Ravi → Feed service:** Feed merges his inbox (Maya’s post is there) with his celebrities’ posts from memory, then drops seen, muted and blocked ones (~800 → ~600).
6. **Ranking:** pass 0 cuts ~600 to 150; the model and diversity rules order them in 40 ms. A 30-min snapshot keeps page 2 from repeating.
7. **Hydrate + Visibility:** Feed fetches ~30 posts from Memcached; Visibility drops deleted, re-scoped or blocked ones. Ravi sees 20; if Maya deletes hers, his next page drops it.

<details>
<summary><strong>Every part in detail: the full diagram and a 24-part table</strong></summary>

![News feed: hybrid fan-out, ids in Redis, ranked and checked on read](diagrams/case36_source_9_02.svg)

*Write: Post service → MySQL (post + outbox) → CDC → Kafka → fan-out → Redis inboxes. Read: Feed → inbox + celebrity timelines → Ranking → Memcached → Visibility. Async consumers on the right.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Client app</td><td>Renders the feed, polls the new-post count, uploads media directly and batches impressions. Posts carry an Idempotency-Key; retries back off with jitter.</td><td>A retry never doubles a post.</td><td>Native SDK · offline post queue</td></tr>
<tr><td>GeoDNS + L7 LB <i>(not drawn)</i></td><td>Routes each user to the nearest healthy region and ends TLS 1.3.</td><td>Low latency; survives a region loss.</td><td>Route 53 / Cloud DNS + Envoy</td></tr>
<tr><td>CDN</td><td>Serves photo and video renditions, cached by immutable key.</td><td>~330 Gbps of media skips our services.</td><td>Any CDN · signed URLs if non-public</td></tr>
<tr><td>API gateway</td><td>Checks the JWT locally, rate-limits per user/IP/device, routes the call.</td><td>One front door for auth and limits.</td><td>Envoy/Kong · Redis counters (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>Auth service <i>(not drawn)</i></td><td>Logs users in; issues and revokes 15-min JWTs and refresh tokens.</td><td>The gateway checks tokens with public keys, so auth stays off the hot path.</td><td>OIDC · accounts in SQL</td></tr>
<tr class="grp"><td colspan="4">Services: write, read, rank, check</td></tr>
<tr><td>Media service</td><td>Hands out pre-signed upload URLs; workers resize, strip GPS EXIF, scan, then mark the media READY.</td><td>Publish never waits on an upload; posts use only checked media.</td><td>S3/GCS/Blob · video → <a href="#d-video_streaming">#10</a></td></tr>
<tr><td>Post service</td><td>Creates, edits, deletes and re-scopes posts. Dedupes on the key, assigns the id, commits post + outbox together, then deletes the cache key.</td><td>Source of truth; one transaction = no lost or phantom events.</td><td>MySQL 8 + Vitess, sharded by author</td></tr>
<tr><td>Graph service</td><td>Writes follows (and requests), blocks, mutes and close friends; keeps counts and the celebrity flag.</td><td>Owns graph writes; readers use the graph cache directly, as TAO clients do.</td><td>TAO-style store, sharded</td></tr>
<tr><td>Feed service</td><td>Merges inbox + celebrity timelines, pre-filters, snapshots the ranking, hydrates, checks visibility, returns a cursor; also the Following tab and new-post count.</td><td>Builds each page from memory within 250 ms.</td><td>Java/Go, ~210k req/s, deadlines · celebrity timelines + hot posts (1 s) in process</td></tr>
<tr><td>Ranking service</td><td>Pass 0 (~600 → 150), pass 1 model, pass 2 diversity. Returns the pass-0 order if pass 1 is late.</td><td>CPU/GPU-bound, so it scales apart from the I/O-bound Feed.</td><td>GBDT (gradient-boosted trees) or a small multitask net (<a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a>)</td></tr>
<tr><td>Visibility service</td><td>Filters a viewer’s batch of posts to those allowed now (status, audience, blocks both ways, private account, geo).</td><td>Privacy in one place no path skips; fails closed.</td><td>One batched call per page</td></tr>
<tr><td>Engagement service</td><td>Records a like or unlike once per (user, post), then updates <code>liked:{u}</code>.</td><td>Double taps and retries are harmless.</td><td>DynamoDB / Cosmos DB conditional writes</td></tr>
<tr class="grp"><td colspan="4">Data: caches and stores</td></tr>
<tr><td>Feed cache</td><td>Holds inboxes (main cluster), author timelines (small cluster), and snapshots, served filters and like sets (side cluster).</td><td>Reads come from RAM; all derived, so rebuildable.</td><td>Redis 7 Cluster · ~90 + ~22 primaries · RedisBloom (in Redis 8)</td></tr>
<tr><td>Post cache</td><td>Holds posts, counts and tombstones (“deleted” markers) as <code>p:{id}</code>, <code>c:{id}</code>.</td><td>6M lookups/s can’t reach MySQL; leases give one refill per miss, and a delete voids a stale refill.</td><td>Memcached · ~30 nodes/region</td></tr>
<tr><td>Feature store</td><td>Serves online features: post rates, author stats, viewer → author affinity.</td><td>Fresh in ms; same definitions online and offline.</td><td>Feast-style · Redis + ScyllaDB</td></tr>
<tr class="grp"><td colspan="4">Async: events and workers</td></tr>
<tr><td>CDC relay</td><td>Tails outbox rows from each MySQL binlog into Kafka, at least once.</td><td>No dual writes: events exist only for committed transactions.</td><td>Debezium outbox router · one connector (one task) per cluster</td></tr>
<tr><td>Kafka</td><td>Carries events from sync writes to async work (topics in §6).</td><td>Absorbs bursts; per-key order; replay after cache loss.</td><td>7-day retention</td></tr>
<tr><td>Fan-out workers</td><td>Per post event, choose push or pull. Push splits followers into 5,000-id tasks and pipelines <code>LPUSHX</code> + <code>LTRIM</code>; celebrity posts go to <code>celeb.posts</code>; held posts are skipped.</td><td>~200 inbox writes per post, off the publish path.</td><td>Java, Redis pipelining · 2 lanes, autoscale on lag</td></tr>
<tr><td>Cache sync workers</td><td>Invalidate posts, purge ids from inboxes, backfill after a follow.</td><td>Tailing the <i>local</i> replica’s binlog, they never invalidate before it has the change.</td><td>Like Facebook’s mcsqueal · per region</td></tr>
<tr><td>Stream jobs (Flink)</td><td>Run two jobs: counters (totals every 2 s) and features (rates, affinity).</td><td>No hot rows; exactly-once state, so replays don’t double count.</td><td>Checkpointed RocksDB state</td></tr>
<tr><td>Moderation</td><td>Classifies new posts, queues some for human review, hides posts via the Post service.</td><td>Async keeps publish fast; held posts aren’t fanned out.</td><td>ML + reviewers · PostgreSQL cases, audit log</td></tr>
<tr><td>Notifications</td><td>Sends “X posted” alerts, mentions and batched like alerts.</td><td>Users hear about posts they care about.</td><td>APNs / FCM · prefs, caps (<a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a>)</td></tr>
<tr><td>Analytics</td><td>Builds dashboards, A/B results and training data.</td><td>Ranking is trained and judged on logs.</td><td>ClickHouse (90 days) + S3/Iceberg</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Config and flags <i>(not drawn)</i></td><td>Holds the celebrity threshold, model version, kill switches and rollouts; staged per region.</td><td>Change behaviour in seconds; instant rollback.</td><td>etcd-backed, cached per service</td></tr>
</table>

</details>

## 9.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Posts, idempotency, outbox</td><td>MySQL 8 + Vitess</td><td>One local ACID transaction; edits are updates. <i>Not Cassandra:</i> no outbox transaction; edit tombstones.</td></tr>
<tr><td>Follow graph, blocks</td><td>TAO-style MySQL + cache</td><td>One-hop queries, near-total cache hits (Facebook). <i>Not Neo4j:</i> multi-hop is offline-only; 120B edges resist sharding.</td></tr>
<tr><td>Inboxes, timelines, sessions</td><td>Redis 7 Cluster</td><td>Sub-ms, O(1) push, compact. <i>Not ScyllaDB:</i> ms reads, a tombstone per trim.</td></tr>
<tr><td>Post and count cache</td><td>Memcached</td><td>Multithreaded multiget, stampede control. <i>Redis</i> works; no structures needed.</td></tr>
<tr><td>Likes, post counts</td><td>DynamoDB / Cosmos DB</td><td>Conditional put = idempotent like; the stream has each change once. <i>Not Cassandra:</i> insert-if-absent needs Paxos; counters double count on retry.</td></tr>
<tr><td>Online features</td><td>Redis + ScyllaDB</td><td>Hot post features (<code>pf:{post}</code>) in RAM; 1.4 TB of <code>user_features</code> on disk, not RAM.</td></tr>
<tr><td>Media</td><td>Object storage + CDN</td><td>Cheap, durable. <i>DB blobs:</i> costly, slow.</td></tr>
<tr><td>Events</td><td>Kafka</td><td>Per-key order, 7-day replay. <i>SQS:</i> no replay (Kinesis/Pulsar fine).</td></tr>
<tr><td>Impressions, training data</td><td>ClickHouse + S3/Iceberg</td><td>Columnar scans, 120B rows/day. <i>Druid/Pinot</i> for real-time.</td></tr>
<tr><td>Moderation, audit</td><td>PostgreSQL</td><td>Small transactional workflow.</td></tr>
</table>

**posts** · MySQL · Vitess

PK `post_id` (41 bits ms · 13 shard · 10 seq) · index `(author_id, post_id DESC)` · shard = author

<table>
<tr><td>author_id</td><td>hashed authors spread writes</td></tr>
<tr><td>body, media</td><td>≤ 5,000 chars · photo refs (JSON)</td></tr>
<tr><td>audience</td><td>public / followers / close_friends</td></tr>
<tr><td>status, version</td><td>active, held, hidden, deleted · +1 per change</td></tr>
</table>

Same shard: **post\_idempotency** (24 h), **outbox** (1 day) → one local transaction. Author shard bits: no hot “newest” shard.

**assoc** · MySQL · TAO-style

PK `(id1, atype, id2)` on id1’s shard · index `(id1, atype, created_at DESC)`

<table>
<tr><td>atype</td><td>FOLLOWS, FOLLOWED_BY, BLOCKS, BLOCKED_BY, MUTES, CLOSE_FRIEND</td></tr>
<tr><td>state</td><td>active / requested (private account)</td></tr>
<tr><td>created_at</td><td>newest-first lists</td></tr>
</table>

Plus **assoc\_count**. Inverse edges are separate writes; a repair job fixes misses.

**inbox:{u} · user\_tl:{a}** · Redis

LIST · inbox ≤ 500, TTL 7 days (reset on read) · user\_tl ≤ 100, 30 days

<table>
<tr><td>entry</td><td>post_id 8 B + author_id 8 B</td></tr>
<tr><td>LPUSHX + LTRIM</td><td>fan-out; no-op for inactive users</td></tr>
<tr><td>LRANGE 0 499</td><td>read; Feed dedupes and sorts</td></tr>
</table>

**fsess · served · liked** · Redis side

Hash tag `{u}` keeps one user’s keys on the same Redis shard, so multi-key calls never fail (no CROSSSLOT)

<table>
<tr><td>fsess:{u}:{sid}</td><td>150 ranked ids, 30 min</td></tr>
<tr><td>served:{u}</td><td>Bloom filter, 1,000 ids, 1% error, daily</td></tr>
<tr><td>liked:{u}</td><td>sorted set: newest 100 likes</td></tr>
</table>

One replica plus an hourly snapshot to disk (RDB); no write log (AOF), because it can all be rebuilt.

**likes** · DynamoDB

PK `user_id` (liker), SK `post_id` · ~50 B · Streams on

<table>
<tr><td>liked_at</td><td>when</td></tr>
<tr><td>like / unlike</td><td>put if absent / delete if present</td></tr>
</table>

Keyed by liker, so a viral post spreads out.

**post\_counts** · DynamoDB

PK `post_id` · written every 2 s

<table>
<tr><td>likes, comments</td><td>absolute totals</td></tr>
<tr><td>v</td><td>changes applied; write only if higher</td></tr>
</table>

<details>
<summary><strong>Show full schemas (MySQL DDL, Redis commands, DynamoDB items, ScyllaDB)</strong></summary>

```
-- Posts DB: MySQL 8 + Vitess, sharded by author
-- post_id (Instagram-style): 41 bits ms | 13 bits logical shard = hash(author_id) mod 8192 | 10 bits sequence
-- A custom Vitess vindex (routing function) maps the 13 shard bits to a shard: reads by id need no lookup table.
-- Sequence bits come from a per-instance counter; a rare clash (same ms, same shard) fails the PK, rolls back, retries.
-- The generator refuses ids if the clock steps back (#14 Unique IDs). ~1 KB per post; deleted rows hard-deleted after 30 days.
-- post_idempotency + outbox share the author's shard, so publish is one local ACID transaction.
CREATE TABLE posts (
  post_id    BIGINT UNSIGNED PRIMARY KEY,                -- time-sortable; shard bits route by-id reads
  author_id  BIGINT UNSIGNED NOT NULL,
  body       VARCHAR(5000) NOT NULL,
  media      JSON NULL,                                  -- [{"mediaId":"m_91","w":1080,"h":1350}]
  audience   ENUM('public','followers','close_friends') NOT NULL,
  status     ENUM('active','held','hidden','deleted') NOT NULL DEFAULT 'active',
  version    INT UNSIGNED NOT NULL DEFAULT 1,            -- +1 on edit, delete, audience change
  created_at DATETIME(3) NOT NULL,
  KEY by_author (author_id, post_id DESC)                -- profile page; rebuilding user_tl
);
CREATE TABLE post_idempotency (author_id BIGINT UNSIGNED, idem_key CHAR(36), req_hash BINARY(32) NOT NULL,
  post_id BIGINT UNSIGNED NOT NULL, created_at DATETIME(3) NOT NULL,
  PRIMARY KEY (author_id, idem_key));    -- purged after 24 h; same key + different req_hash → 422
CREATE TABLE outbox (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, post_id BIGINT UNSIGNED NOT NULL,
  event_type VARCHAR(32) NOT NULL, payload JSON NOT NULL, created_at DATETIME(3) NOT NULL);  -- pruned after 1 day

BEGIN;                                                   -- publish: one single-shard transaction
INSERT INTO post_idempotency VALUES (:author, :key, :hash, :pid, NOW(3));   -- duplicate key → roll back, return stored post_id
INSERT INTO posts (post_id, author_id, body, media, audience, created_at) VALUES (:pid, :author, :body, :media, :aud, NOW(3));
INSERT INTO outbox (post_id, event_type, payload, created_at) VALUES (:pid, 'post.created', :json, NOW(3));
COMMIT;

-- Graph store, TAO-style (Facebook: typed edges on sharded MySQL behind a graph cache)
-- FOLLOWS lives on the follower's shard, FOLLOWED_BY on the followee's. As in TAO the two writes are NOT atomic;
-- a repair job driven by graph.events fixes a missing inverse. Blocks are stored both ways so Visibility reads
-- "who blocked me" from one shard; the Graph service commits both block rows (retrying) before it returns 204.
CREATE TABLE assoc (                     -- stored on the shard of id1 (the owner of the list)
  id1 BIGINT UNSIGNED NOT NULL,
  atype SMALLINT NOT NULL,               -- 1 FOLLOWS, 2 FOLLOWED_BY, 3 BLOCKS, 4 BLOCKED_BY, 5 MUTES, 6 CLOSE_FRIEND
  id2 BIGINT UNSIGNED NOT NULL,
  state TINYINT NOT NULL DEFAULT 1,      -- 1 active, 2 requested (private account)
  created_at DATETIME(3) NOT NULL,
  PRIMARY KEY (id1, atype, id2),         -- "does A follow / block B?"; fan-out pages followers by id2
  KEY by_time (id1, atype, created_at DESC));  -- follower/following lists in the app, newest first
CREATE TABLE assoc_count (id1 BIGINT UNSIGNED, atype SMALLINT, cnt BIGINT NOT NULL,
  PRIMARY KEY (id1, atype));             -- updated in the same shard txn as the edge

-- ScyllaDB (online features): frozen, so the daily rewrite leaves no collection tombstones; ~3 KB per partition
CREATE TABLE user_features (user_id bigint PRIMARY KEY, affinity frozen<map<bigint,float>>, embedding blob);
```

```
# Feed cache: Redis 7 Cluster. Keys hash to one of 16,384 slots; {42} keeps one user's keys in one slot.
LPUSHX inbox:{42} <post_id 8B + author_id 8B>   # fan-out: no-op if the inbox doesn't exist (inactive user)
LTRIM  inbox:{42} 0 499                          # keep 500 newest arrivals
LRANGE inbox:{42} 0 499                          # read; Feed service dedupes and sorts by post_id
EXPIRE inbox:{42} 604800                         # refreshed on each read: 7 idle days frees the RAM
LPUSH  user_tl:{7} <post_id>  +  LTRIM user_tl:{7} 0 99  +  EXPIRE ... 2592000   # author timeline (own cluster)
RPUSH  fsess:{42}:9f3a <150 ranked ids>  +  EXPIRE ... 1800  # session snapshot; next page = LRANGE from cursor offset
BF.INSERT served:{42} CAPACITY 1000 ERROR 0.01 ITEMS <ids>  +  EXPIRE served:{42} 86400 NX   # ~1.2 KB; TTL set once → resets daily
BF.MEXISTS served:{42} <p1> ... <p600>     # pre-filter; a 1% false positive only skips one unseen post
ZADD   liked:{42} <ts> <post_id>  +  ZREMRANGEBYRANK liked:{42} 0 -101   # newest 100: stays a compact listpack
ZMSCORE liked:{42} <p1> ... <p20>            # nil and post newer than the oldest entry = not liked; else BatchGetItem
HSET   pf:{post_id} like_rate … hide_rate …  +  EXPIRE ... 259200                    # post features, 3 days
# Memcached: p:{id} (~1 KB, TTL 24 h; a deleted post is cached as a tombstone) · c:{id} (set every ~2 s)
```

```
// likes · partition key user_id (the liker) · sort key post_id · ~50 B
{ "user_id": "u42", "post_id": 7318349394477056, "liked_at": "2026-11-18T09:30:00Z" }
// like:   PutItem    ConditionExpression "attribute_not_exists(post_id)"    unlike: DeleteItem "attribute_exists(post_id)"
// Streams (NEW_AND_OLD_IMAGES) → Flink counter job; a write that changes nothing emits no record
// Cosmos DB: a create fails with 409 if the item exists; read the change feed in "all versions and deletes" mode
//   (the default mode skips deletes and merges quick changes)
// No GSI on post_id: it would concentrate a hot post, and a throttled GSI throttles base-table writes.
// "Who liked this" is built by the stream job into a bucketed table.

// post_counts · partition key post_id · v = change records applied so far (restored with Flink state)
{ "post_id": 7318349394477056, "likes": 15230, "comments": 482, "v": 9031 }
// UpdateItem SET likes=:n, comments=:c, v=:v  ConditionExpression "attribute_not_exists(v) OR v < :v"
// items are far below DynamoDB's 400 KB limit · comment counts arrive the same way from the comments service's stream
```

</details>

## 9.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Apps (Bearer JWT · any call: 429 + Retry-After)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/media/uploads</code></td><td>Pre-signed URL; the client PUTs the bytes</td><td>201 {mediaId, uploadUrl, expiresAt}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/posts</code></td><td><code>{body, mediaIds[], audience}</code> + <code>Idempotency-Key</code></td><td>201 {postId} (same key → same) · 409 MEDIA_NOT_READY · 422 policy or key reused</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/posts/{id}</code></td><td>Edit body or audience; <code>If-Match: "3"</code></td><td>200 {version: 4} · 412 stale</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/posts/{id}</code></td><td>Delete; repeats are safe</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/feed?cursor=…</code></td><td>Ranked page of 20: post, author, counts, viewerLiked</td><td>200 {items, nextCursor}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/feed/following</code></td><td>Newest first; keyset <code>?before={postId}</code></td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/feed/new-count</code></td><td><code>?since={topPostId}</code>, for the pill</td><td>200 {count: 7}</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/users/{id}/follow</code></td><td>DELETE unfollows; also <code>…/block</code>, <code>…/mute</code></td><td>200 {state: following | requested} · 204</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/posts/{id}/like</code></td><td>Idempotent; DELETE unlikes</td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/feed/impressions</code></td><td>Batched <code>{postId, position, dwellMs, ts}</code></td><td>202</td></tr>
<tr class="grp"><td colspan="3">Internal (gRPC)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Ranking.Rank</code></td><td>Viewer + ~600 candidates (≤ 800); 40 ms deadline</td><td>150 ids</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Visibility.Filter</code></td><td>Viewer + ≤ 40 posts; 15 ms deadline</td><td>visible ids</td></tr>
</table>

```
GET /v1/feed?limit=20&cursor=eyJzIjoiOWYzYSIsIm8iOjIwfQ.k3Jx   // base64 {sessionId, offset} + HMAC
→ 200 { "items": [ { "post": {…}, "author": {…}, "counts": { "likes": "15.2K" }, "viewerLiked": true } ],
        "nextCursor": "eyJzIjoiOWYzYSIsIm8iOjQzfQ.Qm7a" }   // offset = next unserved index; 23 used to show 20
```

HMAC stops forged cursors; expired snapshot → new session skipping served ids. Also 400, 403, `Retry-After: 1` on 409, `RateLimit-Policy` / `RateLimit` headers (IETF draft).

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>post.events</code></td><td>author_id</td><td>CDC → fan-out, cache sync, moderation, notifications, analytics</td></tr>
<tr><td><code>fanout.tasks</code> (2 lanes)</td><td>post_id + page</td><td>Planner → fan-out workers (≤ 5,000 follower ids per task)</td></tr>
<tr><td><code>celeb.posts</code></td><td>author_id</td><td>Fan-out → every Feed server (own group each); a few msg/s</td></tr>
<tr><td><code>graph.events</code></td><td>actor id</td><td>CDC → cache sync, graph repair, notifications</td></tr>
<tr><td><code>engagement.events</code></td><td>post_id</td><td>Counter job → features, notifications, analytics</td></tr>
<tr><td><code>feed.impressions</code></td><td>viewer_id</td><td>Feed API → feature job, analytics</td></tr>
<tr><td><code>*.retry.1m</code>, <code>*.dlq</code></td><td>same</td><td>Any consumer after 3 failures</td></tr>
</table>

<details>
<summary><strong>Show event payloads</strong></summary>

```
post.events        { type, postId, authorId, version, audience, status, ts }
fanout.tasks       { postId, authorId, fromFollowerId, toFollowerId }      // ≤ 5,000 ids
celeb.posts        { postId, authorId, ts }                                // also celebrity flips
graph.events       { type, actor, target, ts }
engagement.events  { type, postId, userId, ts }
feed.impressions   { viewerId, postId, position, dwellMs }
*.retry.1m, *.dlq  event + error
```

</details>

## 9.7 Flows, step by step

**A. Publish (write path)**

1. **Media:** pre-signed URL → PUT photo to object storage; READY in ~1–3 s.
2. **Gateway** (JWT, rate limit) **→ Post service:** `POST /v1/posts` + Idempotency-Key.
3. **Posts DB:** media not READY → 409; one transaction: key + post + outbox (low-trust author → `held`). Unknown outcome → retry, same key, same id.
4. **201**; the author sees it at once.
5. **CDC → Kafka** `post.created` (key: author) → fan-out, Moderation, Notifications, Analytics. Relay down → events wait in the binlog.
6. **Fan-out:** skip `held` (`post.approved` restarts it); add the id to the author’s own timeline (`user_tl`); ≥ 100k followers → `celeb.posts` and stop.
7. **Else:** the planner pages followers (5,000, by primary key) into `fanout.tasks`; workers push the id into each active inbox and trim it to 500, in pipelined batches; close friends use the CLOSE\_FRIEND list. Redelivery duplicates are dropped on read.

![Publish: commit post + outbox, then fan out ids asynchronously](diagrams/case36_source_9_03.svg)

*Publish: one MySQL transaction is the only synchronous work; fan-out skips celebrities and inactive followers.*

<details>
<summary><strong>B. Read the home feed (read path)</strong></summary>

1. **Gateway → Feed:** `GET /v1/feed`.
2. **Graph** (cached): followees, blocks, mutes; followees ∩ celebrity set = authors to pull.
3. **Inbox** `LRANGE`. Missing (away &gt; 7 days) → create key, merge top 1,000 followees’ `user_tl` (~20–50 ms once, rate-limited per shard).
4. **Merge** in-memory celebrity timelines + own `user_tl` (posts from another device).
5. **Pre-filter:** dedupe; drop unfollowed, muted, blocked and `served:{u}` (~800 → ~600).
6. **Ranking** + features: three passes → 150 in 40 ms. Pass 1 late → pass-0 order; down → newest first.
7. **Snapshot** the 150 ids in `fsess:{u}:{sid}` (30 min).
8. **Hydrate** ~30 from Memcached; misses read MySQL, one refill per key.
9. **Visibility** keeps 20. Hearts: `ZMSCORE liked:{u}`; older posts, one `BatchGetItem`.
10. **Return** 20 + signed cursor; ids → `served:{u}`; images via CDN; impressions batched. Page 2+: snapshot slice → hydrate → Visibility.

![Read page 1: candidates, rank, snapshot, hydrate, visibility](diagrams/case36_source_9_04.svg)

*Page 1: one inbox read, in-memory celebrities, three ranking passes, hydrate, visibility. Later pages read only the snapshot.*

</details>

<details>
<summary><strong>C. Like and count (async)</strong></summary>

1. **Engagement:** `PUT …/like`; the heart fills at once.
2. **Likes store:** conditional put; a repeat fails it and still gets 204. `ZADD liked:{u}` (unlike: `ZREM`).
3. **Stream → Flink:** total per post; every 2 s → `post_counts` (version-guarded) + `c:{post}`; a restart rewinds offsets and state together.
4. `engagement.events` → features, Notifications (“Ana and 23 others…”), Analytics.

</details>

<details>
<summary><strong>D. Delete, hide, re-scope, block, unfollow, follow</strong></summary>

1. **Post service:** status = deleted, version + 1, outbox in one transaction; delete `p:{id}`; 204. Hides, audience changes: same path.
2. **Cache sync** (CDC): delete `p:{id}` again (crash after commit, racing stale refill); best-effort `LREM` of the 16-byte entry; per region, from the local replica.
3. **Readers holding the id:** miss → deleted row → tombstone → Visibility drops it, page refilled; within CDC lag (p99 ≤ 5 s).
4. **Block:** both rows committed (retrying) before 204; Visibility reads them every page. **Unfollow/mute:** pre-filter now, purge later. **Follow:** backfill the last ~20 posts (3 days) after re-checking the edge.

![Delete: fast cache delete, async purge, read-time check is the guarantee](diagrams/case36_source_9_05.svg)

*Delete: cache deletes and the purge make it fast; the read-time check makes it correct.*

</details>

<details>
<summary><strong>E. Recovery: a feed-cache shard is lost</strong></summary>

1. **Primary dies:** replica promoted after `cluster-node-timeout` (15 s default); pushes retry from `fanout.tasks.retry.1m`.
2. **Both copies lost:** load the hourly RDB (≤ 1 h missing); Feed marks the slots “recovering” and merges `user_tl` pulls for their ~1/90 of users (limited; overflow → unstored pull-only feed of top 200 followees).
3. **Replay** `post.events` from snapshot time (Kafka keeps 7 days) to those slots; clear the flag once hit ratio &gt; 97%.

</details>

## 9.8 Deep dives

<details>
<summary><strong>A. Push, pull or hybrid, and the celebrity line</strong></summary>

> **Example** An author with 10M followers posts. Pushing would mean ~1M inbox writes/s for ~10 s, stalling every post behind it. Instead it is one write to her own timeline and one message on `celeb.posts`; every Feed server keeps the ~60k celebrities’ timelines in memory (48 MB) and merges them when a follower reads.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Push: id into every follower’s inbox</td><td>A read is one list read</td><td>100M writes per celebrity post; wasted on inactive users</td></tr>
<tr><td>Pull: merge ~200 (≤ 5,000) followee timelines per read</td><td>Cheap writes, always fresh</td><td>Hundreds of keys per page 1 at 105k req/s</td></tr>
<tr><td><b>Hybrid ✓</b>: push below 100k, to active users; pull celebrities</td><td>Bounded write bursts and read cost</td><td>Two paths, a threshold to tune</td></tr>
</table>

- **Why 100k?** Push costs a write per post per follower; pull, a lookup per read. Authors post a few times a day and followers read ~20 pages, so push is usually cheaper. Pull is for *bursts*: 100k followers = 20 tasks ≈ 0.1 s (assumed ~50k pushes/s per worker); 10M = ~1M writes/s for ~10 s, stalling everything behind.
- **In RAM:** ~60k celebrities (assumed) = 48 MB per Feed server, kept current by `celeb.posts`, so a pull costs no network call (polling Redis would be 60k reads/s per server).
- **Hysteresis:** pull from 100k, push again below 80k; keep pulling 3 days after a flip; dedupe by id.
- **Lanes, flag:** 10k–100k authors get their own lane; lower the threshold flag in a backlog to shed writes in seconds.

</details>

<details>
<summary><strong>B. Feed storage and sizing</strong></summary>

> **Example** Ravi’s inbox is a Redis list of at most 500 entries of 16 bytes (post id + author id), about 9 KB with overhead. Across 400M users active in the last 7 days that is ~3.6 TB; storing whole posts instead would be ~200 TB. If he unfollows someone, the author id in each entry lets Feed drop that author’s posts before hydrating.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>Redis LIST ✓</b>: 16-byte entries, LPUSHX + LTRIM</td><td>~18 B per entry; O(1) push</td><td>Feed must dedupe and sort</td></tr>
<tr><td>Redis sorted set, score = time</td><td>Sorted, idempotent</td><td>Past 128 members it leaves listpack (<code>zset-max-listpack-entries</code>): several × the RAM</td></tr>
<tr><td>ScyllaDB row per user, TTL</td><td>Durable, cheap per GB</td><td>ms reads; every trim leaves tombstones</td></tr>
</table>

- **Size:** Twitter kept 800 entries for 30-day-active users; we pick 500 and 7 days (flags).
- **Author id in the entry:** drop unfollowed or blocked authors before hydrating; purge by author (Twitter also stored author id + flag bits).
- **Empty inbox:** Redis deletes empty lists, so LPUSHX would skip the user forever: keep a placeholder.
- **Rebuild race:** create the key first, then one Lua script unions pulled ids with new arrivals (sort, dedupe, trim); else a post pushed mid-rebuild is lost.

</details>

<details>
<summary><strong>C. Ranking pipeline and stable pagination</strong></summary>

> **Example** Ravi opens the app with ~600 candidates. Pass 0 keeps 150 in 3 ms, the model scores them in 25 ms, and pass 2 allows at most 2 posts in a row per author. The 150 ids are saved in `fsess:{42}:9f3a`, so when new posts arrive while he scrolls, page 2 continues from the cursor in the same list (no repeats, no gaps) and the new posts only raise the “new posts” pill.

**Budget (p99):** inbox 500 + celebrities ≤ 300 → pre-filter ~600 (Feed, 6 ms) → **pass 0:** recency decay × affinity × like rate (one batched feature read) → 150 (3 ms) → **pass 1:** model predicts P(like), P(comment), P(share), P(hide); score = Σ w·P, hide negative (25 ms) → **pass 2:** ≤ 2 in a row per author, mixed media, fresh posts lifted (1 ms) → hydrate + Visibility, 30 → 20 (20 ms).

Mirrors Meta (light pass 0 picks ~500 of 1,000+; multitask nets; contextual pass) and X’s 2023 open-sourced ranker (~1,500 candidates, ~48M-parameter net). Log features at serving time so training sees what serving saw. Pass 2:

```
import java.util.ArrayList;
import java.util.List;

record Scored(long postId, long authorId, double score) {}

final class DiversityPass {
    /** Keep score order, but never more than maxRun posts in a row from one author. */
    static List<Scored> rerank(List<Scored> byScoreDesc, int maxRun) {
        List<Scored> pending = new ArrayList<>(byScoreDesc);
        List<Scored> out = new ArrayList<>(pending.size());
        long lastAuthor = Long.MIN_VALUE;
        int run = 0;
        while (!pending.isEmpty()) {
            int pick = 0;                                   // best remaining post
            if (run >= maxRun) {                            // must switch: best post by another author
                pick = -1;
                for (int i = 0; i < pending.size() && pick < 0; i++) {
                    if (pending.get(i).authorId() != lastAuthor) pick = i;
                }
                if (pick < 0) pick = 0;                     // only this author is left
            }
            Scored s = pending.remove(pick);
            run = (s.authorId() == lastAuthor) ? run + 1 : 1;
            lastAuthor = s.authorId();
            out.add(s);
        }
        return out;                                         // O(n^2) worst case; n = 150 is microseconds
    }
}
```

<table>
<tr><th>Pagination</th><th>Good</th><th>Bad</th></tr>
<tr><td>Offset: re-rank, skip 20 × page</td><td>Trivial</td><td>New posts shift the list: duplicates, gaps</td></tr>
<tr><td>Keyset: <code>post_id &lt; before</code></td><td>Stable, stateless</td><td>Time order only (Following tab)</td></tr>
<tr><td><b>Session snapshot ✓</b>: 150 ranked ids; cursor = signed {sid, offset}</td><td>Stable; later pages skip ranking</td><td>~60M live × 1.3 KB ≈ 80 GB of Redis</td></tr>
</table>

After 150 posts or 30 min, rank again, skipping `served:{u}` (a false positive hides one unseen post, still in Following). Unseen ranked posts stay eligible (Meta’s “unread bumping”); new posts only raise the pill.

</details>

<details>
<summary><strong>D. Counters at scale</strong></summary>

> **Example** A viral post gets 50k likes/s. Each like is a conditional put keyed by the liker, so a double tap changes nothing. The Flink job adds up the change stream and writes one absolute total to `post_counts` and `c:{post}` every 2 s: one count write per 2 s instead of 50k row updates per second.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><code>likes = likes + 1</code> per like</td><td>Exact</td><td>Viral post = one locked hot row; each update is a CDC event that invalidates the cache</td></tr>
<tr><td>Redis INCR (N keys if hot)</td><td>Fast</td><td>Not idempotent; no dedupe; wrong after failover</td></tr>
<tr><td><b>Conditional like + change stream + Flink ✓</b></td><td>Exact, replay-safe, ≤ 1 write per post per 2 s</td><td>~2 s lag; Flink to run</td></tr>
</table>

- **Exactly once:** the condition blocks a second like; Streams holds each change once, in item order; Flink checkpoints position + state together; the sink writes absolute totals guarded by `v`, so a repeat flush is ignored.
- **Hot post:** 50k likes/s is still one count write + one cache set per 2 s; reads hit the 1 s in-process cache; its ~50k msg/s (~5 MB/s) fits one `engagement.events` partition.
- **Safety net:** Flink holds totals for posts liked in 7 days (~28 GB), older ones load from `post_counts`; a daily recount (DynamoDB export → S3 → Spark) fixes drift. Show “15.2K”.

</details>

<details>
<summary><strong>E. Propagating deletes, privacy changes and blocks</strong></summary>

> **Example** Maya deletes a post that is already in 100k inboxes and some snapshots. The Post service marks it deleted (version + 1) and deletes `p:{id}`; the next page that holds the id finds the tombstone, Visibility drops it and the page is refilled, within CDC lag (p99 ≤ 5 s). The purge from inboxes is only best effort.

An id may sit in 100k inboxes, snapshots, client caches and CDN edges: reads must be correct *before* purges finish.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Sync purge before the 204</td><td>Easy to explain</td><td>100k writes per delete; still misses snapshots, clients, CDN</td></tr>
<tr><td>TTL only</td><td>No work</td><td>Deleted or private posts visible for days</td></tr>
<tr><td><b>Read-time check + invalidation + async purge ✓</b></td><td>Correct once invalidation lands</td><td>~10 ms per page; seconds of CDC lag</td></tr>
</table>

- **Delete, hide, edit, narrowed audience:** flow D; Visibility checks audience against CLOSE\_FRIEND edges. The author sees it at once, everyone within p99 5 s.
- **Block, unfollow, mute:** synchronous edges (read-after-write via the graph cache) + pre-filter → next request.
- **Media:** object deleted + CDN purge; non-public media only via 1-hour signed URLs, so a copied URL dies within 1 h.

> **Never say “deletes are instant”.** Say: checked on every read, cache invalidated twice, purge best effort, bounded by CDC lag (p99 ≤ 5 s).

</details>

## 9.9 Edge cases

> **Remember:** three ideas handle most of these: **pull big accounts** instead of pushing, **re-check every page on read** (deletes, blocks, audience), and **store ids, not copies** (edits show at once; duplicates are dropped by id). ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Big accounts and fan-out</td></tr>
<tr><td>★ Celebrity with 100M followers posts</td><td>100M writes, minutes of lag</td><td>Not pushed; one LPUSH to <code>user_tl</code>; merged from Feed memory</td></tr>
<tr><td>Account crosses 100k (or falls back)</td><td>Posts vanish or repeat</td><td>100k/80k hysteresis, 3-day pull grace, dedupe by id</td></tr>
<tr><td>User follows 5,000 accounts</td><td>Inbox overflows; rebuild touches 5,000 timelines</td><td>Newest 500 kept; rebuild pulls top 1,000 by affinity; ≤ 100 celebrities</td></tr>
<tr class="grp"><td colspan="3">Missing or empty feeds</td></tr>
<tr><td>User returns after 30 days</td><td>No inbox</td><td>Rebuild on read, key created first</td></tr>
<tr><td>New user follows nobody</td><td>Empty feed</td><td>Suggested accounts; popular regional posts until ~10 follows</td></tr>
<tr><td>Author on a second device right after posting</td><td>Own post missing (no fan-out to self)</td><td>Page 1 merges the viewer’s own <code>user_tl</code></td></tr>
<tr class="grp"><td colspan="3">Deletes, edits and audience</td></tr>
<tr><td>★ Deleted post in 100k inboxes and snapshots</td><td>Still shown</td><td>Hydration sees the status; Visibility drops it; async purge</td></tr>
<tr><td>Audience narrowed after fan-out</td><td>Others still see it</td><td>Version bump invalidates cache; Visibility checks audience</td></tr>
<tr><td>Edit after fan-out</td><td>Old text</td><td>Inboxes hold ids; next hydration reads the new version</td></tr>
<tr><td>Delete while fan-out runs</td><td>Late tasks re-insert the id</td><td>Tasks check status first; Visibility catches the rest</td></tr>
<tr class="grp"><td colspan="3">Follows and blocks</td></tr>
<tr><td>★ Block, either direction</td><td>Blocked user seen</td><td>Sync edges; Visibility checks both ways on every page, snapshots too</td></tr>
<tr><td>Unfollow</td><td>Author keeps showing</td><td>Pre-filter by current followees; async purge by author</td></tr>
<tr><td>Follow then unfollow within a second</td><td>Backfill lands after the purge</td><td><code>graph.events</code> keyed by actor keeps order; backfill re-checks the edge</td></tr>
<tr class="grp"><td colspan="3">Retries and scrolling</td></tr>
<tr><td>★ Double tap / unknown outcome</td><td>Two posts</td><td>Idempotency-Key per author → same post id</td></tr>
<tr><td>★ New posts while scrolling</td><td>Repeats or gaps</td><td>Cursor points into the snapshot; new posts raise the pill</td></tr>
<tr class="grp"><td colspan="3">Likes and counts</td></tr>
<tr><td>★ Viral post, 50k likes/s</td><td>Hot row or partition</td><td>Likes keyed by liker; 1 count write per 2 s; in-process cache</td></tr>
<tr><td>Like/unlike race on two devices</td><td>Wrong heart or count</td><td>Conditional writes per (user, post); counts follow per-item order</td></tr>
<tr class="grp"><td colspan="3">Abuse and account deletion</td></tr>
<tr><td>Spam bots post and mass-follow</td><td>Junk fan-out</td><td>50 posts/h, 400 follows/day, trust score; low-trust posts held</td></tr>
<tr><td>Account deletion (GDPR)</td><td>Data lingers in caches, lake</td><td>Posts take the delete path; likes, edges removed; hard delete ≤ 30 days; lake rows by user id</td></tr>
</table>

## 9.10 Scaling and bottlenecks

> **Remember:** **feed-cache RAM** and **fan-out bursts** break first. The fixes are shorter inboxes, more pull (a lower celebrity threshold) and more partitions and shards; celebrities and hot posts stay in Feed memory.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Feed cache</td><td>RAM (3.6 TB)</td><td>200 entries for light users, 3-day TTL</td><td>Newest ~50 in Redis, rest in ScyllaDB</td></tr>
<tr><td>Fan-out</td><td>Bursts, Kafka lag</td><td>More partitions; threshold → 50k</td><td>Threshold → 10k, more pull</td></tr>
<tr><td>Feed + Ranking</td><td>Pass-1 CPU</td><td>Pass 0 keeps 100; GPU batching</td><td>Precompute for heavy users</td></tr>
<tr><td>Post cache</td><td>Hot keys, 6M lookups/s</td><td>In-process cache; copies <code>p:{id}#k</code></td><td>Replica per AZ</td></tr>
<tr><td>Graph store</td><td>Follower paging</td><td>Split shards; cache followee lists 60 s</td><td>Follower-list replicas for fan-out</td></tr>
<tr><td>Posts DB</td><td>Storage (36 TB/yr)</td><td>Vitess resharding</td><td>Archive &gt; 2 years, read-through</td></tr>
<tr><td>Kafka / CDN</td><td>Impressions; egress</td><td>Own impressions cluster; AVIF</td><td>Sample impressions; ISP caches</td></tr>
</table>

- **Hot keys:** celebrity timelines and viral posts sit in Feed memory; likes are keyed by liker; celebrity follower lists are never paged (`assoc_count`).
- **Cache layers:** client → CDN → in-process (1 s) → Redis → Memcached → graph cache → MySQL.
- **Multi-region:** home region per user; one primary region per MySQL shard, async replicas (like TAO). Each region fans out the mirrored `post.events` to its own inboxes and syncs caches from its local replica. Region loss → GeoDNS, promote primaries (RPO, the data-loss window: seconds), rebuild on read; PII stays home.
- **Cost:** CDN egress, Redis RAM (~9 TB/region), ranking, impressions.

## 9.11 Failures and recovery

> **Remember:** inboxes and caches are **derived**, so a lost shard is rebuilt from MySQL plus a Kafka replay; Ranking falls back to a simpler order, and Visibility **fails closed**. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Caches</td></tr>
<tr><td>Feed-cache primary dies</td><td>~1/90 of feeds slow ~15 s</td><td>Cluster detection</td><td>Replica promoted; pushes retried</td></tr>
<tr><td>★ Both copies of a shard lost</td><td>≤ 1 h of posts missing, ~1/90</td><td>Hit ratio &lt; 97%</td><td>Snapshot + “recovering” pulls + replay (flow E)</td></tr>
<tr><td>Post-cache stampede</td><td>DB spike, slow pages</td><td>Miss rate, DB QPS</td><td>Lease / meta “win” flag (one refill per key), serve stale, gutter pool</td></tr>
<tr class="grp"><td colspan="4">Pipeline: CDC, Kafka and workers</td></tr>
<tr><td>★ Fan-out backlog</td><td>Late posts</td><td>Publish → inbox p99 &gt; 10 s</td><td>Autoscale; lanes; lower the threshold</td></tr>
<tr><td>Poison message</td><td>Partition stuck</td><td>Same offset fails</td><td>3 retries → DLQ + alert; replay after fix</td></tr>
<tr><td>CDC relay stalls</td><td>Stale feeds</td><td>Outbox age &gt; 30 s</td><td>Resume from binlog position</td></tr>
<tr><td>Flink counter down for hours</td><td>Counts freeze; stream keeps 24 h</td><td>Iterator age &gt; 1 h</td><td>Restart from checkpoint; past 24 h, recount from an export</td></tr>
<tr><td>Feed server lags on <code>celeb.posts</code></td><td>Late celebrity posts</td><td>Lag per server</td><td>Reload on start; lag &gt; 5 s → LB drains it</td></tr>
<tr class="grp"><td colspan="4">Databases and services</td></tr>
<tr><td>Posts DB primary fails</td><td>1/64 of authors can’t post, ~10–30 s</td><td>Vitess health checks</td><td>Promote semi-sync replica; the key makes retries safe</td></tr>
<tr><td>Graph store degraded</td><td>Fan-out stalls, follows fail</td><td>Latency SLO</td><td>Pause fan-out; 60 s cached lists; 503 + Retry-After</td></tr>
<tr><td>★ Ranking slow or down</td><td>Weaker order</td><td>Fallback rate</td><td>Pass-0 order; down (40 ms deadline, breaker) → newest first</td></tr>
<tr><td>★ Visibility down</td><td>Privacy unverifiable</td><td>Error rate</td><td>Fail closed: public posts from non-blocked authors only</td></tr>
<tr class="grp"><td colspan="4">Regions, people and code</td></tr>
<tr><td>Region outage</td><td>Slower first feed</td><td>Health checks</td><td>GeoDNS; promote primaries; rebuild on read</td></tr>
<tr><td>Bad deploy or config</td><td>Fan-out storm, bad ranking</td><td>Canary metrics</td><td>Staged rollout, auto-rollback; threshold only 10k–1M</td></tr>
<tr><td>Data corruption</td><td>Wrong posts in feeds</td><td>Inbox-vs-graph sampler</td><td>Derived: rebuild + replay · MySQL: point-in-time restore, re-emit outbox</td></tr>
</table>

## 9.12 Security, privacy and observability

> **Remember:** only **Visibility** decides who sees a post, personal data stays in the account store (events carry only ids), and three p99 SLOs matter most: page 1 ≤ 250 ms, a new post in feeds ≤ 10 s, a delete gone ≤ 5 s.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>OIDC, 15-min JWTs checked at the gateway; only authors (or audited moderators) edit or delete; only Visibility decides who sees a post; mTLS + allow-lists between services.</td></tr>
<tr><td>Abuse</td><td>Per user/device limits (posts 50/h, follows 400/day, likes 1,000/h), stricter for new accounts; spam classifier, trust score.</td></tr>
<tr><td>Encryption and media</td><td>TLS 1.3, AES-256 at rest (KMS), secrets in a vault; unguessable media keys, 1-hour signed URLs, GPS EXIF stripped.</td></tr>
<tr><td>Personal data</td><td>PII only in the account store; events carry ids.</td></tr>
<tr><td>Retention</td><td>Deletes purge within 30 days across caches, ClickHouse and the lake; backups 35 days; raw impressions 90 days; append-only admin audit log.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Feed page 1 latency</td><td>p99 ≤ 250 ms</td></tr>
<tr><td>Feed availability · publish success</td><td>99.95% · 99.99%</td></tr>
<tr><td>Publish → in followers’ inboxes</td><td>p99 ≤ 10 s</td></tr>
<tr><td>Delete → no longer served</td><td>p99 ≤ 5 s</td></tr>
</table>

Watch: inbox hit ratio, fan-out lag per lane, post-cache hit ratio, ranking fallbacks, Visibility drops, CDC lag, count freshness, empty feeds. Page on SLO burn; ticket on DLQ &gt; 0 or outbox age &gt; 60 s. Trace ids in Kafka headers follow one post from POST to its last fan-out task (Twitter did this with Zipkin).

## 9.13 Trade-offs and alternatives

> **Remember:** we accept ~10 s of lag for new posts and ~2 s for counts, so publishing stays one transaction and every read comes from memory.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Fan-out</td><td>Hybrid at 100k</td><td>Pure push / pull</td><td>Bounded bursts and reads</td></tr>
<tr><td>Inbox content</td><td>16-byte ids</td><td>Full posts</td><td>3.6 vs 200 TB; edits in one place</td></tr>
<tr><td>Served filter</td><td>Daily Bloom filter</td><td>Exact id set</td><td>~1.2 vs ~3 KB per user</td></tr>
<tr><td>Inbox store</td><td>Redis</td><td>ScyllaDB</td><td>Sub-ms; data is derived</td></tr>
<tr><td>Deletes, privacy</td><td>Read-time check + async purge</td><td>Sync purge</td><td>No 100k writes per delete</td></tr>
<tr><td>Ranking</td><td>Pass 0 → model → rules + snapshot</td><td>One big model / chronological</td><td>Fits 105k req/s; stable paging</td></tr>
<tr><td>Events</td><td>Outbox + CDC</td><td>Publish after commit</td><td>No lost or phantom events</td></tr>
<tr><td>Counts</td><td>Stream aggregation</td><td>INCR per like</td><td>Exact, no hot rows; ~2 s lag</td></tr>
<tr><td>Graph</td><td>TAO-style MySQL</td><td>Neo4j</td><td>One hop; shardable</td></tr>
<tr><td>Freshness</td><td>Eventual ≤ 10 s</td><td>Sync fan-out</td><td>Publish = one transaction</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One Postgres (posts, follows, likes with a unique key), pull-based chronological feed, 60 s per-user Redis cache, keyset paging, batched counts</td><td>Outbox + Kafka + push fan-out, post cache, Visibility; then celebrity pull, sharded MySQL + TAO graph, DynamoDB + Flink counts, staged ranking, multi-region</td></tr>
</table>

## 9.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“How do you pick the threshold?”</td><td>One fan-out must finish well inside the freshness SLO, and celebrities must fit in every Feed server: ~100k. A flag, with hysteresis.</td></tr>
<tr><td>“Follows 5,000, 300 of them celebrities?”</td><td>Merge ≤ 100 celebrities by affinity; the Following tab merges all by time.</td></tr>
<tr><td>“Pill without WebSockets?”</td><td>Poll <code>new-count</code> every 60 s: ~6M open feeds → ~100k cheap req/s (<code>LRANGE 0 49</code> + in-memory celebrities), or reuse an existing socket.</td></tr>
<tr><td>“Ads or recommended posts?”</td><td>Another candidate source (<a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a>), slot rules in pass 2 (≤ 1 ad per 5 posts), an ads service for pacing.</td></tr>
<tr><td>“Is fan-out exactly once?”</td><td>No: at-least-once tasks and a non-idempotent LPUSHX can add a duplicate; Feed dedupes on read.</td></tr>
<tr><td>“Redis fully down?”</td><td>Chronological fallback: newest posts of the top 50 followees from MySQL <code>by_author</code>, strictly rate-limited.</td></tr>
<tr><td>“Testing a ranking change?”</td><td>Offline AUC, then a 1% A/B behind a flag with guardrails (hides, reports, latency) and auto-rollback.</td></tr>
<tr><td>“Why not Cassandra for posts?”</td><td>Post + key + outbox commit atomically and posts are edited; 1.2k writes/s doesn’t need it.</td></tr>
<tr><td>“How does Facebook differ?”</td><td>Its published feed is pull-based: an aggregator queries in-memory leaf servers and ranks 1,000+ candidates in passes, buying no write amplification with a big RAM tier.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: news\_feed](diagrams/case36_source_9_06.svg)

*Interview board: requirements, estimates and API on the left; architecture and the publish-then-read flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Twitter timelines at scale](https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/) · [TAO (USENIX ATC ’13)](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson) · [Scaling Memcache at Facebook (NSDI ’13)](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) · [Facebook News Feed ranking](https://engineering.fb.com/2021/01/26/core-infra/news-feed-ranking/) · [Sharding &amp; IDs at Instagram](https://instagram-engineering.com/sharding-ids-at-instagram-1cf5a71e5a5c) · [Cosmos DB change feed modes](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes) · [DynamoDB Streams](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html) · [X’s open-sourced ranking (InfoQ)](https://www.infoq.com/news/2023/04/twitter-algorithm/)

<!-- source-case-end:d-news_feed -->

## 9.15 Additional practice checkpoints

### Whiteboard Rehearsal

Draw two ordinary authors and one celebrity. Cross out the celebrity's million-reader
push arrow, then add one pull arrow at read time. Freeze page order before drawing page two.

![News Feed (Twitter / Facebook) — whiteboard rehearsal sketch](diagrams/news_feed_whiteboard.svg)

**Retained whiteboard caveat:** live push and feed-cache writes are derived delivery paths,
not durable post storage. A ranking box alone does not specify stable pagination.

### Try It — one new post between two pages

Reader R follows ordinary authors A/B and celebrity C. Candidate posts are
`100:A@10:00:01`, `101:A@10:00:02`, `102:B@10:00:03`, `103:C@10:00:03`.
At 10:00:04 R freezes a chronological snapshot, page size 2. After page one,
`104:A@10:00:05` arrives and engagement scores change.

**Predict:** what are page one's ids? How does a time-only continuation lose a tied post
if page size were 1?

**Solve:** what does page two return using a live rank offset versus the frozen snapshot?

**Check:** the celebrity cache disappears. Where do C's posts come from, and when should
104 appear in this scrolling session?

<details>
<summary>Show worked answer</summary>

Order is **103,102,101,100**, breaking equal timestamps by post id descending. With page
size 1, `time < 10:00:03` would skip 102; the tuple `(10:00:03,103)` retains it.

The live list becomes `[104,103,102,101,100]`; offset 2 returns `[102,101]`, repeating
102. The fixed snapshot returns **101,100**. Recomputed relevance scores could cause both
skips and duplicates, so the ranked variant also freezes ordering.

Read C's durable `(authorId,createdAt,postId)` stream and refill its cache. Snapshot R
does not gain 104 mid-scroll; refresh creates a new snapshot containing it. Live push may
display a "new posts" indication separately. Losing a derived cache must not lose posts.

</details>

---

<a id="cs10"></a>
<a id="d-video_streaming"></a>

# Case 10 — Video Streaming (YouTube / Netflix)

> **Google priority:** ★★★ · **Difficulty:** Hard · **Frequency:** Very common · **Time budget:** ~45 min

> **Study focus:** Ch 36 · Media

> **In short:** Creators upload huge files over flaky networks; each becomes a ladder of qualities within minutes. ~1 EB a day reaches viewers, ~99% from caches (95% at the edge, most of the rest at the shield). Hard parts: **parallel encoding**, **edge delivery**, **adaptive quality** and **honest view counts**.

> **In plain words:** Like a film distributor. The director drops the master reel straight into the vault (**Object storage**) with a pass from the front desk (**Upload service**); the lab (**Media pipeline**) cuts it into short reels, making every size at once. Cinemas near viewers (**CDN + ISP caches**) keep copies; the box office (**Playback service**) only checks tickets.

> **Say this first:** “**Upload** is a pipeline; **playback** is caching. Parts go straight to object storage; a per-video workflow encodes chunks at every quality in parallel on spot VMs, then packages 4-s segments once for HLS and DASH. Playback only checks access and signs a cookie; nearby caches serve ~99% of bytes; the player picks each segment's quality. Views and resume points come later, from beacons.”

### Words to know

| Term | Meaning |
|---|---|
| Ladder, rung | a video's set of qualities, each one a rung, e.g. 6 rungs from 144p to 1080p, plus audio |
| Chunk | a 32-s piece of the upload; each chunk × rung is one encode task |
| Spot VM | a cheap cloud machine that can be reclaimed anytime; then only its chunk is redone |
| Segment | a 4-s piece of video that the player downloads |
| HLS / DASH | the two streaming formats: HLS (Apple) and DASH (most others); both play the same segments |
| Signed cookie | a pass the CDN checks itself, with no call to us; opens one video's files for ~30 min |
| CMAF | fragmented-MP4 segments that HLS and DASH both read, so we store one copy |
| ABR | adaptive bitrate: the player picks each segment's rung from speed and buffer |
| CAS | compare-and-set: change a status only if it still has the expected value; retries do nothing |

## 10.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Upload:</b> resumable, ≤ 256 GB or 12 h (YouTube's limit), with status</td><td><b>Safety:</b> an acked upload is never lost; upload API 99.9%</td></tr>
<tr><td><b>Formats:</b> many qualities, HLS + DASH, web, mobile, TV</td><td><b>Processing:</b> 360p/720p ≤ 5 min (p95) after a 10-min upload; full ladder ≤ 30 min</td></tr>
<tr><td><b>Playback:</b> adaptive, fast seek, captions, extra audio</td><td><b>Quality:</b> starts in &lt; 2 s (p95); stalls &lt; 0.5% of watch time; 99.99% up</td></tr>
<tr><td><b>Access:</b> public, unlisted, private, scheduled; per-country rights; DRM (only licensed devices can decrypt) for premium</td><td><b>Control:</b> unguessable unlisted links; takedown stops new plays &lt; 1 min, cached bytes &lt; 15 min</td></tr>
<tr><td><b>Viewer:</b> resume anywhere, deletable history, view counts, search</td><td><b>Freshness:</b> resume point ~1 min old; view counts may lag, fraud-filtered</td></tr>
<tr><td><i>Nice:</i> comments, likes, subscriber alerts, creator analytics, live</td><td><b>Scale:</b> 500 h uploaded/min; 1B h watched/day; cost per watched hour tracked</td></tr>
</table>

Out of scope: ad auctions and insertion, offline downloads (both follow-ups), ranking (<a href="#content/41_system_design_cases_ai" data-case-target="d-recommendation_feed">AI3</a>), payouts, live chat. **Ask:** long-tail uploads (YouTube) or a premium catalog (Netflix)? (sets push vs pull caching, and DRM) · live latency: 30 s, 5 s, &lt; 2 s? · devices? (TVs: DASH + PlayReady/Widevine; Apple: HLS + FairPlay) · do views drive money? (audit-grade counts)

## 10.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Streams</b></td><td>1B watch-hours/day ÷ 24 → <b>42M at once</b>, 85M at peak</td><td>stateless, cache-served play path</td></tr>
<tr><td><b>Egress</b></td><td>42M × 2.5 Mbps ≈ <b>105 Tbps</b>, 210 at peak (1.1 EB/day)</td><td>even 95% from the edge leaves ~10 Tbps: ISP caches, CDN <i>and</i> shield</td></tr>
<tr><td><b>Play starts</b></td><td>6B plays/day → <b>140k/s</b> at peak</td><td>~1M Redis ops/s → 32 shards; the DB sees only misses</td></tr>
<tr><td><b>Beacons</b></td><td>1 per 30 s per stream → <b>2.8M/s</b> at peak</td><td>256 Kafka partitions; resume point saved once a minute</td></tr>
<tr><td><b>Uploads</b></td><td>500 h/min ≈ 50 videos/s at 8 Mbps → <b>30 GB/s</b> in</td><td>bytes go straight to object storage</td></tr>
<tr><td><b>Encode</b></td><td>~3 core-hours per video-hour → <b>~90k cores</b></td><td>spot VMs; costly AV1 only for popular videos</td></tr>
<tr><td><b>Storage</b></td><td>all rungs + originals ≈ <b>5.8 PB/day</b> (2.1 EB/yr)</td><td>move cold files to cheaper tiers</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: segment GETs, objects, metadata, history…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Streams</b></td><td>1B h/day (YouTube, 2017) ÷ 24 ≈ <b>42M concurrent</b>, 85M peak</td><td>stateless, cache-served play path</td></tr>
<tr><td><b>Egress</b></td><td>42M × 2.5 Mbps (assumed) ≈ <b>105 Tbps</b>, 210 peak; 1.1 EB/day</td><td>even 95% edge hits leave ~10 Tbps: ISP caches, CDN <i>and</i> shield</td></tr>
<tr><td><b>Play starts</b></td><td>10-min average view (assumed) → 6B/day ≈ 70k/s, 140k/s peak</td><td>~3 Redis ops per play ≈ 420k/s + ≤ 0.7M/s screen refreshes ≈ 1.1M ops/s → 32 shards; DB sees misses only</td></tr>
<tr><td><b>Segment GETs</b></td><td>0.5/s per stream (4-s audio + video) → <b>~40M/s</b> peak</td><td>access checked at the edge, never by us</td></tr>
<tr><td><b>Beacons</b></td><td>1 per 30 s → 1.4M/s, 2.8M/s peak × 300 B ≈ 0.85 GB/s</td><td>≥ 85 partitions at 10 MB/s, so 256; resume coalesced to 1/min (~0.7M/s) in Cassandra</td></tr>
<tr><td><b>Uploads</b></td><td>500 h/min = 720k h/day ≈ 4.3M ten-minute videos ≈ 50/s</td><td>tiny metadata: sharded SQL</td></tr>
<tr><td><b>Ingest</b></td><td>8 Mbps ≈ 3.6 GB/h → 2.6 PB/day ≈ <b>30 GB/s</b></td><td>straight to object storage</td></tr>
<tr><td><b>Encode</b></td><td>~3 core-h per video-hour, H.264 (assumed) → 2.2M core-h/day ≈ <b>90k cores</b></td><td>spot VMs; AV1 (several × CPU) only for popular videos. YouTube's Argos chip is 20–33× more efficient</td></tr>
<tr><td><b>Storage</b></td><td>ladder ≈ 10 Mbps ≈ 4.4 GB/video-hour → 3.2 PB/day + 2.6 PB originals ≈ <b>5.8 PB/day, 2.1 EB/yr</b></td><td>tiering required</td></tr>
<tr><td><b>Objects</b></td><td>4-s files × 7 renditions ≈ 6,300 per video-hour ≈ 4.5B/day</td><td>v2: one file per rendition, byte ranges</td></tr>
<tr><td><b>Metadata</b></td><td>4.3M × 3 KB ≈ 13 GB/day ≈ 5 TB/yr</td><td>32 MySQL shards, ~150 GB each after a year</td></tr>
<tr><td><b>History</b></td><td>6B plays × 100 B ≈ 600 GB/day ≈ 220 TB/yr, before 3× replication</td><td>wide-column by user-month, TTL</td></tr>
</table>

</details>

## 10.3 Approach — the key ideas

- **Bytes bypass our servers:** the app uploads resumable parts straight to storage with signed part URLs.
- **A durable workflow (DAG of steps) per video:** chunk × rung encodes run in parallel, low qualities first; a safety check gates READY.
- **Package once:** CMAF segments, encrypted once in `cbcs` mode (all current DRMs read it), shared by HLS and DASH.
- **The edge does the work:** files never change (a new version gets a new path), so caches keep them; the edge checks the signed cookie.
- **The player adapts:** ABR picks each segment's quality from download speed and buffer.
- **After play, all async:** Kafka → Flink turns beacons into deduped, fraud-filtered counts, resume points and quality (QoE) stats; a nightly batch reconciles.

## 10.4 High-level design

![High-level design: video\_streaming](diagrams/case36_source_10_01.svg)

*Top half, left to right: upload and process (①–④). Right side, down: storage → shield → CDN → player (⑥), after Playback authorizes once (⑤). Bottom, right to left: beacons → Kafka → stream jobs (⑦). The red numbers match the walk-through below.*

**Example walk-through:** Asha uploads a 10-minute 1080p cooking video (~600 MB at 8 Mbps). Later Ravi watches it on his phone.

1. **Creator app → Upload service:** creates the video as UPLOADING (a retry gets the same one), then signs ~36 part URLs of 16 MiB each.
2. **App → Object storage:** 4–8 parts at a time go straight to storage. Her Wi-Fi drops at 70%; she sends only the missing parts.
3. **Complete → Catalog DB → Kafka:** storage joins the parts; one transaction sets UPLOADED (a CAS) with an outbox row, sent to Kafka as `video.uploaded`.
4. **Media pipeline:** 19 chunks × 6 rungs = 114 parallel encode tasks on spot VMs, 360p/720p first, with safety and copyright checks. READY in ~1.5–2 min.
5. **Ravi's player → Playback service:** checks READY, country rights, age, plan and screen limit, then returns playlist links, his resume point and 3 signed cookies.
6. **CDN + ISP caches → player:** 4-s segments, starting at 240p. The edge checks the cookie; misses hit the origin shield. ABR climbs to 720p.
7. **Player → Kafka → Stream jobs:** beacons every 30 s. Flink counts the view (fraud-filtered), saves his resume point and tracks quality (QoE) per CDN.

<details>
<summary><strong>Every part in detail: the full diagram and a 33-part table</strong></summary>

![Video streaming: upload, transcode, package, deliver from the edge, count](diagrams/case36_source_10_02.svg)

*Write: parts go straight to storage; CDC of the outbox starts the per-video DAG, which marks READY. Read: Playback authorizes; segments come from ISP caches/CDN → shield → storage. Beacons: collector → Kafka → Flink.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients</td></tr>
<tr><td>Creator app</td><td>Uploads 16–32 MiB parts, 4–8 in parallel, straight to storage, each with a signed SHA-256. After a drop it sends only the missing parts.</td><td>Huge uploads survive flaky networks.</td><td>S3-style multipart, Idempotency-Key</td></tr>
<tr><td>Player</td><td>Picks each segment's quality (ABR) with 30–60 s buffered; decrypts premium video in the device's DRM module (CDM); sends beacons; fails over between CDNs.</td><td>Only the client sees its network and buffer.</td><td>ExoPlayer, AVPlayer, Shaka</td></tr>
<tr class="grp"><td colspan="4">Edge and delivery</td></tr>
<tr><td>API gateway</td><td>GeoDNS and the load balancer pick the nearest healthy region; the gateway ends TLS, checks JWTs with cached keys, rate-limits per user/IP.</td><td>One front door; no auth call per request.</td><td>Envoy, limits in Redis</td></tr>
<tr><td>CDN + ISP caches</td><td>Serve manifests and segments from PoPs and our appliances inside ISPs, checking the signed cookie on every request.</td><td>~99% of bytes are served near users.</td><td>Own appliances for the head (Open Connect-style), CDNs for the rest</td></tr>
<tr><td>Origin shield</td><td>A regional cache in front of storage: concurrent misses for one file become one origin read.</td><td>A viral video's misses don't all hit storage.</td><td>CDN shield or own Varnish</td></tr>
<tr><td>Fill planner</td><td>Nightly pushes each cache site's likely files; adds out-of-cycle fills for launches and viral videos.</td><td>Off-peak fills are cheap; peak misses are not.</td><td>Spark over the lake + Druid</td></tr>
<tr class="grp"><td colspan="4">Services</td></tr>
<tr><td>Auth service <i>(not drawn)</i></td><td>Logs users in (OIDC), issues 15-min JWTs, tracks devices and screen limits; TVs use the device-code flow.</td><td>Services trust its tokens without calling it.</td><td>OAuth 2.0, SQL</td></tr>
<tr><td>Upload service</td><td>Creates the draft and session, signs 1-h part URLs, lists missing parts, completes the upload, enforces quotas.</td><td>Grants writes; the bytes never pass through it.</td><td>~150 req/s, local signing</td></tr>
<tr><td>Catalog service</td><td>Owns the video record (status by compare-and-set, visibility, If-Match edits, rights, renditions); writes an outbox row in the same transaction.</td><td>One source of truth; its events drive pipeline, search and caches.</td><td>MySQL on Vitess, cached reads</td></tr>
<tr><td>Playback service</td><td>On play: checks entitlement, filters the ladder for the device, returns manifests, signed cookie, DRM URL and resume point. Stateless.</td><td>Authorizes once, so ~40M segment GETs/s never reach us.</td><td>~140k req/s; 10-s local + Redis cache</td></tr>
<tr><td>CDN steering</td><td>Ranks CDNs and cache sites per session by health, quality, cost and file presence.</td><td>Moves viewers off a bad CDN.</td><td>Control plane; static fallback map</td></tr>
<tr><td>DRM license + key server</td><td>Gives per-video, per-tier keys (KMS-wrapped) to the packager (CPIX/SPEKE); issues Widevine, FairPlay and PlayReady licenses.</td><td>HD keys reach only trusted devices.</td><td>Multi-DRM, active-active, ~10% of plays</td></tr>
<tr><td>Watch-history service</td><td>Serves resume points and history; users can pause or delete history.</td><td>“Continue watching” on any device.</td><td>Cassandra (Netflix's choice)</td></tr>
<tr><td>Engagement service <i>(not drawn)</i></td><td>Stores comments and one like row per user and video; emits like events for the counters.</td><td>No hot counter row.</td><td>Cassandra, by (video, day)</td></tr>
<tr><td>Event collector</td><td>Validates beacons, adds server time, country and network (ASN), writes them to Kafka.</td><td>A thin sink for 2.8M events/s.</td><td>Stateless, <code>acks=all</code></td></tr>
<tr><td>Search indexer + API</td><td>Indexes public READY videos from Kafka; queries filter by country and safety.</td><td>Hides private, blocked and unfinished videos.</td><td>OpenSearch</td></tr>
<tr class="grp"><td colspan="4">Data and Kafka</td></tr>
<tr><td>Catalog DB</td><td>Stores catalog tables and the outbox; CDC (change data capture from the binlog) ships outbox rows to Kafka.</td><td>A status change and its event commit together.</td><td>MySQL + Vitess: 32 shards, online resharding, ~5 TB/yr</td></tr>
<tr><td>Redis cluster</td><td>Holds hot video meta, view totals, streams per account and idempotency keys.</td><td>Sub-ms at ~1M ops/s.</td><td>Redis 7, 32 shards, Lua</td></tr>
<tr><td>Cassandra cluster</td><td>Holds resume points, history, view and like totals, comments.</td><td>~0.7M writes/s across regions.</td><td>Multi-DC; ~220 TB/yr history</td></tr>
<tr><td>Kafka</td><td>Carries lifecycle, beacon and engagement topics plus DLQs; feeds Notification (<a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a>) and Recs (<a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a>).</td><td>Decouples writers from readers; replay.</td><td>3–7 days retention</td></tr>
<tr><td>Druid + data lake</td><td>Druid serves real-time QoE (quality of experience: start time, stalls, bitrate) and creator analytics; the lake keeps raw Parquet.</td><td>A bad CDN shows within a minute; counts can be recomputed.</td><td>Druid (Netflix uses it for QoE)</td></tr>
<tr class="grp"><td colspan="4">Async: media pipeline and stream jobs</td></tr>
<tr><td>Pipeline orchestrator</td><td>Runs one durable workflow per video (id <code>videoId-v{n}</code>): retries, timeouts, the safety gate, cancel on delete.</td><td>Crashes resume; duplicate events can't start two runs.</td><td>Temporal, ~50 starts/s</td></tr>
<tr><td>Inspector + splitter <i>(inside Encode workers)</i></td><td>Probes codec, rotation, HDR and corruption; plans 32-s chunks on 4-s marks; extracts audio.</td><td>Bad input fails fast, with a reason.</td><td>ffprobe/FFmpeg, sandboxed</td></tr>
<tr><td>Encode workers</td><td>Take one (chunk, rendition, codec) task from a lease queue and write a fixed output key.</td><td>Minutes, not hours; a lost spot VM costs one chunk.</td><td>x264/SVT-AV1 on spot VMs and GPUs, scaled on queue age</td></tr>
<tr><td>Packager</td><td>Stitches chunks, muxes CMAF, writes HLS + DASH manifests, encrypts with <code>cbcs</code>.</td><td>One file set serves every device.</td><td>Shaka Packager-style, IO-bound</td></tr>
<tr><td>Thumbnail + caption workers <i>(inside Encode workers)</i></td><td>Make posters, seek sprites and speech-to-text captions; check uploaded WebVTT.</td><td>Scrub previews and accessibility.</td><td>FFmpeg, ASR model</td></tr>
<tr><td>Safety + Content ID</td><td>Matches fingerprints against rights holders and runs ML classifiers; sets per-country block, monetize or track.</td><td>Publish waits for its verdict.</td><td>Hash index on wide-column, GPUs</td></tr>
<tr><td>Moderation console <i>(not drawn)</i></td><td>Reviewers handle takedowns, appeals and legal holds; every action is audited.</td><td>Some calls need a person.</td><td>Role-based internal app</td></tr>
<tr><td>Stream jobs</td><td>Three Flink jobs: view/like counter with fraud filter; session writer (resume, history, screen heartbeats); QoE sessionizer → Druid.</td><td>Events become counts and state, replay-safe.</td><td>Flink: exactly-once state, idempotent sinks</td></tr>
<tr><td>Object storage</td><td>Holds originals and all media; lifecycle rules tier cold data.</td><td>Cheapest durable bytes; the CDN origin.</td><td>S3/GCS/Blob, 11 nines</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Cleanup jobs <i>(not drawn)</i></td><td>Abort stale uploads, purge deleted videos, erase GDPR data, restart stuck workflows, fire publish timers, tier storage, backfill AV1.</td><td>Finish what the main paths leave behind.</td><td>Job scheduler (<a data-case-target="d-job_scheduler" href="#content/37_system_design_cases_scale_infra">#18</a>)</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Serves flags and config (ladders, ABR knobs, CDN weights), discovery and secrets.</td><td>Change behaviour without a deploy.</td><td>etcd-style, staged rollouts</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Collects metrics, logs and traces keyed by playback session.</td><td>Follow one bad session end to end.</td><td>OpenTelemetry; client metrics in Druid</td></tr>
</table>

</details>

## 10.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Catalog, rights, upload sessions</td><td>MySQL + Vitess</td><td>CAS + outbox in one transaction; YouTube built Vitess for this. <i>Spanner</i> only for multi-region writes; <i>DynamoDB:</i> clumsier outbox and multi-item updates.</td></tr>
<tr><td>Video bytes</td><td>Object storage</td><td>11 nines, cheapest per GB, tiers, CDN origin. <i>Custom blob store:</i> hyperscale only.</td></tr>
<tr><td>Resume points, history</td><td>Cassandra</td><td>~0.7M writes/s, time order, multi-region, TTL. <i>DynamoDB:</i> costly at 1M WCU/s.</td></tr>
<tr><td>Totals, comments</td><td>Cassandra</td><td>Write-heavy, idempotent overwrites. <i>SQL counter row:</i> hot-row locks.</td></tr>
<tr><td>Hot meta, screen limits</td><td>Redis</td><td>Sub-ms, TTL, Lua. <i>Memcached:</i> no sorted sets or scripts.</td></tr>
<tr><td>Search</td><td>OpenSearch</td><td>Per-language full text, filters. <i>SQL full-text:</i> weak ranking.</td></tr>
<tr><td>QoE, creator analytics</td><td>Druid</td><td>Sub-second on fresh Kafka data. <i>ClickHouse:</i> equally good.</td></tr>
<tr><td>Raw events</td><td>Kafka 72 h → Parquet lake</td><td>Replay, recompute, ML. <i>Druid only:</i> rollups lose raw rows.</td></tr>
<tr><td>Workflow state</td><td>Temporal (on Cassandra or SQL)</td><td>Durable timers and retries. <i>Runner-up:</i> hand-rolled SQL + queues.</td></tr>
<tr><td>DRM keys</td><td>Key server, KMS/HSM-wrapped</td><td>Tiny, sensitive, audited. <i>Catalog DB:</i> blast radius too big.</td></tr>
</table>

**videos** · MySQL · Vitess

PK = shard key `video_id`: random 64-bit, unguessable · index `(status, updated_at)`

<table>
<tr><td>status</td><td>UPLOADING → UPLOADED → PROCESSING → READY, or FAILED / BLOCKED / DELETED</td></tr>
<tr><td>publish_at</td><td>SCHEDULED is public once passed; a timer emits <code>video.published</code></td></tr>
<tr><td>media_version</td><td><code>v{n}/</code> prefix; <code>master_name</code> changes when rungs are added</td></tr>
<tr><td>drm_key_id</td><td>NULL = clear stream (most uploads)</td></tr>
<tr><td>version</td><td>optimistic concurrency (If-Match)</td></tr>
</table>

Same shard: renditions, video\_rights, upload\_sessions, outbox. Channel pages read **channel\_videos** (sharded by channel, via CDC), so mega-channels make no hot shard.

**media/{videoId}/v{n}/** · Object storage

Immutable, cached 1 year · random ids spread load over prefixes (S3: 3,500 writes, 5,500 reads/s each)

<table>
<tr><td>raw-{region}/…</td><td>original source; archive after 30 days</td></tr>
<tr><td>master_1.m3u8</td><td>HLS master; DASH is <code>manifest_1.mpd</code></td></tr>
<tr><td>h264_720p/seg_N.m4s</td><td>CMAF, 4 s, ~1.25 MB at 2.5 Mbps</td></tr>
<tr><td>aac_128k/ text/ thumbs/</td><td>audio, captions, seek sprites</td></tr>
</table>

**resume\_points · watch\_history** · Cassandra

Partition `user_id` / `(user_id, month)` · RF 3, `LOCAL_QUORUM`

<table>
<tr><td>position_ms</td><td>one row per (user, video)</td></tr>
<tr><td>USING TIMESTAMP</td><td>receive time: a late, older heartbeat loses</td></tr>
<tr><td>TTL</td><td>the user's auto-delete (e.g. 3 years)</td></tr>
<tr><td>watched_at DESC</td><td>month caps a partition (~150 KB)</td></tr>
</table>

**video\_stats** · Cassandra

PK `video_id` · two writers, separate cells

<table>
<tr><td>base_views</td><td>nightly batch: reconciled total up to <code>base_through</code></td></tr>
<tr><td>day_views map</td><td>Flink: absolute count per UTC day, TTL 3 days</td></tr>
<tr><td>likes</td><td>Flink, from like/unlike transitions</td></tr>
</table>

Shown = base + later days. No counter columns: a retried increment double counts.

**likes\_by\_user · comments\_by\_video** · Cassandra

`((user_id), video_id)` · `((video_id, bucket), comment_id DESC)`

<table>
<tr><td>liked_at</td><td>“did I like it?”; idempotent PUT/DELETE</td></tr>
<tr><td>bucket</td><td>day; &gt; ~300k comments/day → 16 hash sub-buckets</td></tr>
<tr><td>parent_id, body</td><td>threaded comment</td></tr>
</table>

Partitions stay well under ~100 MB; each write touches one.

**Redis · OpenSearch · Druid** · mixed

<table>
<tr><td>vmeta:{videoId}</td><td>Redis hash: status, visibility, version, rights; TTL 300 s ±10%, deleted on lifecycle events</td></tr>
<tr><td>views:{videoId}</td><td>Redis: base + recent days (Flink, every 10 s)</td></tr>
<tr><td>streams:{accountId}</td><td>Redis ZSET: session → last heartbeat</td></tr>
<tr><td>idem:{userId}:{key}</td><td>Redis SET NX, 24 h → videoId</td></tr>
<tr><td>videos index</td><td>PUBLIC + READY only; 1B × 2 KB ≈ 2 TB, 64 primary shards; <code>blockedCountries</code> filtered per query</td></tr>
<tr><td>Druid rollups</td><td>1-min QoE by country, ASN, CDN, device, rendition; the lake keeps raw hourly Parquet</td></tr>
</table>

**Screen limit:** at play start, one atomic Redis script counts the account's live sessions and refuses the 3rd on a 2-screen plan. (Lua script in the full schemas below.)

<details>
<summary><strong>Show full schemas (MySQL DDL, object layout, Cassandra CQL, Redis keys, screen-limit Lua)</strong></summary>

```
-- Screen limit, atomic. KEYS[1]=streams:{accountId}  ARGV: now_ms, session_id, max_screens, stale_ms (300000)
local now, stale = tonumber(ARGV[1]), tonumber(ARGV[4])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - stale)   -- drop sessions with no heartbeat
if redis.call('ZSCORE', KEYS[1], ARGV[2]) or
   redis.call('ZCARD', KEYS[1]) < tonumber(ARGV[3]) then
  redis.call('ZADD', KEYS[1], now, ARGV[2])
  redis.call('PEXPIRE', KEYS[1], stale)
  return 1
end
return 0                                                       -- 429 TOO_MANY_STREAMS
```

```
-- MySQL on Vitess, 32 shards, shard key video_id. video_id is a RANDOM 64-bit id (public form: 11-char
-- base64url): unguessable, so unlisted videos stay private, and evenly spread over shards and prefixes.
CREATE TABLE videos (
  video_id      BIGINT UNSIGNED PRIMARY KEY,
  channel_id    BIGINT UNSIGNED NOT NULL,
  title         VARCHAR(100) NOT NULL,
  status        ENUM('UPLOADING','UPLOADED','PROCESSING','READY','FAILED','BLOCKED','DELETED') NOT NULL,
  visibility    ENUM('PUBLIC','UNLISTED','PRIVATE','SCHEDULED') NOT NULL,
  publish_at    DATETIME(3) NULL,                      -- UTC
  media_version SMALLINT UNSIGNED NOT NULL DEFAULT 0,  -- prefix v{n}/; a re-encode writes v{n+1}
  master_name   VARCHAR(32) NULL,                      -- 'master_2.m3u8': new name when rungs are added
  drm_key_id    BINARY(16) NULL,                       -- NULL = clear stream (most uploads)
  version       INT UNSIGNED NOT NULL DEFAULT 1,       -- optimistic concurrency (If-Match)
  updated_at    DATETIME(3) NOT NULL,
  KEY ix_status_updated (status, updated_at)           -- sweeper: stuck UPLOADED/PROCESSING
);
CREATE TABLE renditions (video_id BIGINT UNSIGNED, name VARCHAR(24),  -- 'h264_720p','aac_128k','vtt_en'
  kbps INT UNSIGNED, status ENUM('PENDING','READY','FAILED'), PRIMARY KEY (video_id, name));
CREATE TABLE video_rights (video_id BIGINT UNSIGNED, country CHAR(2),  -- 'ZZ' = all countries
  source ENUM('LICENSE','CONTENT_ID','LEGAL'), action ENUM('ALLOW','BLOCK','MONETIZE','TRACK'),
  starts_at DATETIME(3), ends_at DATETIME(3), PRIMARY KEY (video_id, country, source));
CREATE TABLE upload_sessions (video_id BIGINT UNSIGNED PRIMARY KEY, s3_upload_id VARCHAR(255),
  size_bytes BIGINT UNSIGNED, part_size INT UNSIGNED, state ENUM('OPEN','COMPLETED','ABORTED'),
  expires_at DATETIME(3));                             -- 7 days, same as the bucket's abort rule
-- outbox(video_id, seq, type, payload JSON): same transaction; CDC ships it to Kafka.
-- channel_videos(channel_id, published_at, video_id): sharded by channel, filled by CDC (seconds of lag is fine).

-- Every status change is a compare-and-set: a retried or late step updates 0 rows.
UPDATE videos SET status='READY', media_version=3, master_name='master_1.m3u8',
       version=version+1, updated_at=NOW(3)
 WHERE video_id=? AND status='PROCESSING';
```

```
raw-{region}/{videoId}/source                  original → archive class after 30 days
media/{videoId}/v{n}/master_1.m3u8, manifest_1.mpd     HLS + DASH (DASH SegmentTemplate keeps 12-h MPDs small)
media/{videoId}/v{n}/h264_720p/init.mp4, seg_00001.m4s …   CMAF, 4 s (~1.25 MB at 2.5 Mbps)
media/{videoId}/v{n}/aac_128k/…  text/en.vtt  thumbs/sprite_001.jpg
Every object is immutable: Cache-Control max-age=31536000, immutable.
Lifecycle rules are age-based: abort incomplete multipart uploads after 7 d · originals → archive after 30 d.
Renditions sit in an access-based class (S3 Intelligent-Tiering: untouched 30 d → 40% cheaper, 90 d → 68%;
objects < 128 KB stay put) · a yearly job drops 1080p+ of zero-view videos
```

```
-- Cassandra, RF 3 per region, LOCAL_QUORUM
CREATE TABLE resume_points (user_id uuid, video_id bigint, position_ms int, device text,
  PRIMARY KEY ((user_id), video_id));            -- "where was I?" = one row
-- Stamped with the collector's receive time (µs): a late, older heartbeat loses (last write wins).
INSERT INTO resume_points (user_id, video_id, position_ms, device) VALUES (?, ?, ?, ?)
  USING TIMESTAMP ? AND TTL 94608000;            -- TTL = user's auto-delete (here 3 years)

CREATE TABLE watch_history (user_id uuid, month int, watched_at timestamp, video_id bigint,
  PRIMARY KEY ((user_id, month), watched_at, video_id))   -- month caps the partition (heavy user ~150 KB)
  WITH CLUSTERING ORDER BY (watched_at DESC, video_id ASC);

-- Two writers, separate cells: the nightly batch owns base_*, Flink owns one absolute count per UTC day.
CREATE TABLE video_stats (video_id bigint PRIMARY KEY,
  base_views bigint, base_through date,  -- reconciled total for all days up to base_through
  day_views map<date, bigint>,          -- Flink: UPDATE ... USING TTL 259200 SET day_views[?] = ?
  likes bigint);                         -- Flink counts like/unlike transitions per (user, video)
-- shown = base_views + day_views after base_through. No counter columns: retried increments double count.
CREATE TABLE likes_by_user (user_id uuid, video_id bigint, liked_at timestamp,
  PRIMARY KEY ((user_id), video_id));    -- "did I like it?"; PUT/DELETE like are idempotent

CREATE TABLE comments_by_video (video_id bigint, bucket int, comment_id timeuuid,
  author_id uuid, parent_id timeuuid, body text,
  PRIMARY KEY ((video_id, bucket), comment_id)) WITH CLUSTERING ORDER BY (comment_id DESC);
-- bucket = day; above ~300k comments/day a video adds 16 hash sub-buckets (readers merge them)
```

```
vmeta:{videoId}      HASH status, visibility, mediaVersion, masterName, drmKeyId, rights; TTL 300 s ±10%
                     (DEL by a cache-invalidation consumer on each video.lifecycle event; TTL bounds it)
views:{videoId}      HASH base, through (nightly batch) + one field per recent UTC day (Flink, every 10 s)
streams:{accountId}  ZSET sessionId → last heartbeat ms (screen limit). Playback adds at start; the
                     session writer runs ZADD XX GT + PEXPIRE every 2 min; an "end" beacon runs ZREM
idem:{userId}:{key}  SET NX EX 86400 → videoId (a retried "create upload" resumes the same draft)
```

</details>

## 10.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Creator app (JWT)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/uploads</code></td><td><code>Idempotency-Key</code>; {fileName, sizeBytes, contentType, title, visibility}</td><td>201 {videoId, partSize, partCount, expiresAt} · 400 · 403 length cap (unverified) · 413 &gt; 256 GB · 429 quota</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/uploads/{id}/part-urls</code></td><td>{parts:[{n, sha256}]}: 1-h URLs, checksum signed in</td><td>200 {urls}</td></tr>
<tr><td><span class="m put">PUT</span><code>&lt;pre-signed URL&gt;</code></td><td>Part straight to storage, with <code>x-amz-checksum-sha256</code></td><td>200 ETag</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/uploads/{id}</code></td><td>Landed parts, to resume</td><td>200 {state, doneParts, expiresAt}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/uploads/{id}/complete</code></td><td><code>Idempotency-Key</code>; {parts:[{n, etag}]}; a repeat gets the same 202</td><td>202 · 409 {missingParts}</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/videos/{id}</code></td><td>Title, visibility, publishAt; <code>If-Match: "7"</code></td><td>200 ETag "8" · 412</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/videos/{id}</code></td><td>Delete</td><td>202</td></tr>
<tr class="grp"><td colspan="3">Viewers and player (JWT)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/videos/{id}</code></td><td>Details</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search?q=…&amp;cursor=…</code></td><td>Also <code>/v1/channels/{id}/videos</code></td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{id}/playback</code></td><td>Start a play (example below)</td><td>200 + 3 cookies · 403 NOT_ENTITLED, GEO_BLOCKED, AGE_GATE · 404 · 409 NOT_READY · 429 TOO_MANY_STREAMS</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/playback/{sid}/refresh</code></td><td>New cookie, ~every 25 min</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/drm/{keySystem}/license</code></td><td>DRM license</td><td>200 binary</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/beacons</code></td><td>[{sessionId, seq, type, posMs, kbps, bufferMs}]; type: start, heartbeat, seek, stall, error, end</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/me/history</code></td><td>History by cursor; DELETE clears it</td><td>200 · 202</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/videos/{id}/comments</code></td><td>With <code>Idempotency-Key</code></td><td>201</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/videos/{id}/like</code></td><td>Like; DELETE unlikes</td><td>204</td></tr>
</table>

Bearer JWT; 429 + Retry-After; opaque cursors. Every unsafe call is idempotent: Idempotency-Key, If-Match, beacon `(sessionId, seq)`, PUT for likes.

```
POST /v1/videos/dQw4w9WgXcQ/playback
{ "device": { "drm": ["widevine-L1"], "codecs": ["av1", "h264"], "maxHeight": 2160 } }
→ 200 { "sessionId": "ps_7f3c…", "manifests": { "hls": "…/master_1.m3u8", "dash": "…/manifest_1.mpd" },
        "cdnFallbacks": […], "drm": { "licenseUrl": "…", "keySystem": "widevine" },
        "resumeAtMs": 754000, "tokenExpiresIn": 1800 }
  + Set-Cookie ×3: signed policy for /v/{id}/v{n}/*
```

<table>
<tr><th>Topic / queue</th><th>Key</th><th>Size, retention</th><th>Consumers</th></tr>
<tr><td>Kafka <code>video.lifecycle</code></td><td>videoId: per-video order</td><td>64 partitions, 7 d</td><td>workflow starter, indexer, cache invalidator, cleanup, Notification, Recs</td></tr>
<tr><td>Kafka <code>playback.beacons</code></td><td>sessionId: no viral hot spot</td><td>256 partitions, 72 h</td><td>stream jobs</td></tr>
<tr><td>Kafka <code>engagement.events</code></td><td>userId</td><td>32 partitions, 7 d</td><td>like counter, Recs</td></tr>
<tr><td>Lease queues <code>enc.h264.cpu</code>, <code>enc.gpu</code>…</td><td>one task each</td><td>visibility timeout 2× task time; 3 tries → DLQ</td><td>encode workers: a slow task never blocks a partition</td></tr>
</table>

<details>
<summary><strong>Show event payloads</strong></summary>

```
video.lifecycle    {eventId, type, videoId, mediaVersion, version, ts}
playback.beacons   {sessionId, seq, viewerId, videoId, type, posMs, kbps, stallMs, cdn, asn, recvTs}
engagement.events  {eventId, userId, videoId, type: like|unlike|comment, ts}
enc.* tasks        {videoId, mediaVersion, chunk, rendition, srcKey, dstKey}
```

</details>

## 10.7 Flows, step by step

**A. Upload → process → publish**

![Upload → transcode → publish (main write path)](diagrams/case36_source_10_03.svg)

*Bytes bypass our servers; every state change is a CAS plus an outbox event.*

1. **App → Upload:** `SET idem:… NX` binds the key to a new random videoId; Catalog inserts it (UPLOADING); multipart upload opens in the nearest region. Part size = max(16 MiB, size ÷ 10,000), rounded up to a power of two.
2. **App → storage:** parallel part PUTs; after a drop, `GET /uploads/{id}` lists landed parts. Abandoned uploads abort after 7 days.
3. **Complete:** CompleteMultipartUpload, then `CAS UPLOADING → UPLOADED` + outbox, one transaction. Retries get the same 202.
4. **CDC** → `video.uploaded` → `start(workflowId = videoId-v{n})` (reuse: failed runs only); step one, `CAS UPLOADED → PROCESSING`, makes redelivery a no-op.
5. **Encode:** inspect, plan chunks on 4-s marks, audio once, then chunk × rendition: 360p/720p, 1080p+, 4K/AV1.
6. **In parallel:** Safety + Content ID, thumbnails, captions. Publish waits for safety.
7. **Package:** CMAF + manifests under `v{n}/`; premium gets DRM keys and `cbcs`.
8. **READY:** `CAS PROCESSING → READY` + outbox. Deleted meanwhile → 0 rows; the workflow cancels, cleanup removes outputs.
9. **Consumers** index it, delete `vmeta:{id}`, notify subscribers. Later rungs add a `master_k`; segments never change.

<details>
<summary><strong>B. Press play → first frame → ABR</strong></summary>

![Press play → first frame → adaptive bitrate (main read path)](diagrams/case36_source_10_04.svg)

*One call to our API (plus a license call for premium); the edge serves and authorizes every segment.*

1. **Player → gateway → Playback** with device capabilities.
2. **Meta:** 10-s local cache, then Redis `vmeta:{id}`; on a miss, one single-flight DB read, cached 300 s.
3. **Entitlement:** READY + visible, country rights window (IP + account), age, plan, screen limit (Lua). Ladder filtered by codec and DRM level.
4. **Resume point** from watch-history; **ranked CDN URLs** from steering.
5. **Reply:** manifests, fallbacks, license URL, resume point, 3 cookies for `/v/{id}/v{n}/*` (covering child playlists, unlike a signed URL).
6. **Player → edge:** playlists, `init.mp4`, the resume segment at the second-lowest rung; premium license request in parallel.
7. **Edge** checks the cookie; miss → shield → storage.
8. **ABR** picks each next rung (§8B); a seek fetches segment ⌊t ÷ 4 s⌋, which starts on a keyframe.
9. Beacons every 30 s; cookie refresh every ~25 min.

</details>

<details>
<summary><strong>C. Beacons → views, resume points, QoE (async)</strong></summary>

![Beacons → validated view counts (async), with nightly reconciliation](diagrams/case36_source_10_05.svg)

*Dedupe and fraud scoring before counting; absolute per-day writes make retries harmless.*

1. **Player → collector → Kafka** `playback.beacons`, keyed by sessionId, stamped with receive time, country, ASN.
2. **Session writer:** `resume_points` ≤ 1/min and on pause/end; one `watch_history` row per session; screen set refresh every 2 min.
3. **View counter** (§8D) rewrites today's absolute count in Cassandra and Redis every 10 s.
4. **QoE sessionizer** → Druid 1-min rollups → steering moves traffic off a CDN whose stalls rise for an ISP.
5. **Lake:** hourly Parquet for the nightly batch. A job down → Kafka keeps 72 h; it resumes from its checkpoint.

</details>

<details>
<summary><strong>D. Nightly pre-positioning and tiering</strong></summary>

1. **Fill planner** ranks (video, rendition) per region by predicted bytes served ÷ size.
2. One fill list per site, sized to disk and budget. Netflix: 12-h off-peak window, ≤ 1.2 Gbps (~6.5 TB per appliance per night); cluster peers fill each other.
3. **Caches** pull in the window; launches, repaired encodes and viral videos get out-of-cycle fills.
4. **Storage** tiers cold rungs; videos past the AV1 break-even (§8A) re-encode into `v{n+1}`.

</details>

<details>
<summary><strong>E. Recovery: a worker vanishes, a chunk is poison</strong></summary>

1. **Spot VM reclaimed:** the lease expires; another worker redoes the 32-s chunk to the same key (atomic PUT, same inputs: either copy is valid).
2. **Poison chunk:** 3 crashes on different hosts → DLQ → re-split around the bad GOP (group of pictures) with error-concealing decode → else FAILED, with a reason for the creator.
3. **Sweeper:** videos stuck 2 h in PROCESSING (`ix_status_updated`) restart lost or failed runs with the same id; completed runs never re-run.

</details>

## 10.8 Deep dives

<details>
<summary><strong>A. Transcoding: chunks, ladders, when to spend CPU</strong></summary>

> **Example** Asha's 10-min 1080p upload becomes 19 chunks of 32 s × 6 rungs = 114 tasks that run side by side on spot VMs, so it is playable in ~1.5–2 min: wall time ≈ one chunk, not the whole file. If a spot VM is reclaimed, only its 32-s chunk is redone.

A long 4K file takes one machine hours, a preemption loses it all, and the base ladder already needs ~90k cores.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Worker per video</td><td>Simple</td><td>Hours; preemption restarts all</td></tr>
<tr><td>Worker per rendition</td><td>~6× faster</td><td>Slowest whole-file rung bounds it</td></tr>
<tr><td><b>Chunk × rendition ✓</b>: 32-s chunks, stitched</td><td>Wall time ≈ one chunk; a retry redoes 32 s; spot-friendly</td><td>Alignment, stitching, orchestration</td></tr>
<tr><td>Just-in-time: encode a rung on first request</td><td>No storage for unwatched rungs</td><td>First viewer waits; rare old rungs only</td></tr>
</table>

- **Two levels:** ~20 workflow steps per video (~1k/s); ~6k/s chunk tasks on lease queues, ≤ ~400 in flight per video so a 12-h file can't starve others.
- **Alignment:** chunks start on 4-s marks (decoded from the prior keyframe) and all rungs share a closed 2-s GOP, so the player can switch at any segment. Audio is encoded whole (seams click).
- **Ladder:** 144p 0.1 · 240p 0.3 · 360p 0.7 · 480p 1.2 · 720p 2.5 · 1080p 5 Mbps; never upscale. **Per-title** (Netflix, 2015): VMAF (perceptual quality) picks each resolution's bitrate, as a cartoon needs fewer bits than film grain; for premium and likely-popular videos.
- **AV1** (assumed prices): +<code>&#36;</code>0.15 encode per video-hour (15 core-h × <code>&#36;</code>0.01) vs ~<code>&#36;</code>0.0007 egress saved per watched hour (30% of 2.5 Mbps = 0.34 GB at <code>&#36;</code>0.002/GB) → break-even ~220 watched hours; trigger at a ~500 h forecast.
- **10-min 1080p:** 19 chunks × 6 rungs = 114 tasks; inspect 15 s + split 15 s + slowest chunk ~40 s + package 15 s ≈ 1.5–2 min.

</details>

<details>
<summary><strong>B. Packaging, DRM and adaptive bitrate</strong></summary>

> **Example** An iPhone (HLS + FairPlay) and an Android TV (DASH + Widevine) play the same cached `cbcs` CMAF segments, so storage and cache are 1×, not 2×. Each player starts at the second-lowest rung, follows throughput while its buffer fills, then picks rungs from the buffer level.

HLS vs DASH and three DRMs: a copy per combination doubles storage and halves cache hits.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>TS for HLS + fMP4 for DASH</td><td>Oldest devices</td><td>2× storage and cache</td></tr>
<tr><td><b>CMAF once + 2 manifests ✓</b></td><td>1× storage; shared cache hits</td><td>Very old players need a legacy path</td></tr>
<tr><td>Just-in-time packaging at origin</td><td>Flexible (ad insertion)</td><td>Origin CPU; slower misses</td></tr>
</table>

- **Encryption:** FairPlay reads only `cbcs` (AES-CBC pattern); current Widevine CDMs and PlayReady 4.0+ (optional, signalled to the license server) read it too. So one `cbcs` copy, plus a small `cenc` (AES-CTR) set for legacy TVs.
- **Keys per tier** (SD, HD, UHD, audio): HD/UHD only to hardware-backed DRM (Widevine L1, PlayReady SL3000, FairPlay), as studios require.
- **4-s segments:** Apple's spec: target duration SHOULD be 6 s, IDR every 2 s. 4 s switches and seeks faster for 1.5× the requests (6 s for strict conformance); audio and video MUST share it.
- **Edge auth:** wildcard signed cookies (one parent domain) or a path token (`/t/{token}/v/{id}/…`) that relative URLs inherit, kept out of the cache key; one grant per fallback CDN, as token formats differ.

<table>
<tr><th>ABR option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Throughput: highest rung ≤ 0.8 × throughput</td><td>Reacts fast</td><td>Noisy; stalls on sudden drops</td></tr>
<tr><td>Buffer (BBA, BOLA): buffer level → rung</td><td>Netflix's BBA test: 10–20% fewer rebuffers</td><td>Slow start on an empty buffer</td></tr>
<tr><td><b>Hybrid ✓</b>: throughput while filling, buffer map when steady</td><td>Best of both; dash.js's default (throughput ↔ BOLA)</td><td>More knobs</td></tr>
</table>

```
import java.util.ArrayDeque;
import java.util.Deque;
/** Next rendition: follow throughput while the buffer fills, then map buffer level to bitrate (BBA-style). */
public final class AbrSelector {
    private static final double RESERVOIR_S = 10, CUSHION_S = 30, SAFETY = 0.8;
    private final int[] ladderKbps;                       // ascending, e.g. {100, 300, 700, 1200, 2500, 5000}
    private final Deque<Double> samplesKbps = new ArrayDeque<>();
    private boolean steady = false;
    public AbrSelector(int[] ladderKbps) { this.ladderKbps = ladderKbps.clone(); }
    public void onSegment(long bytes, double seconds) {
        samplesKbps.addLast(bytes * 8 / 1000.0 / seconds);
        if (samplesKbps.size() > 5) samplesKbps.removeFirst();
    }
    public void onSeek() { steady = false; }              // buffer empty again: back to start-up
    double throughputKbps() {                             // harmonic mean: one lucky burst can't inflate it
        double inv = 0;
        for (double s : samplesKbps) inv += 1 / s;
        return samplesKbps.size() / inv;
    }
    public int nextKbps(double bufferS) {
        if (samplesKbps.isEmpty()) return ladderKbps[1];  // unknown network: start at the 2nd-lowest rung
        double tput = throughputKbps() * SAFETY;
        if (!steady) {                                    // start-up: follow throughput until the buffer is full
            if (bufferS < RESERVOIR_S + CUSHION_S) return highestAtMost(tput);
            steady = true;
        }
        if (bufferS < RESERVOIR_S) return ladderKbps[0];  // steady state but about to stall
        double f = Math.min(1, (bufferS - RESERVOIR_S) / CUSHION_S);   // 0..1 across the cushion
        double byBuffer = ladderKbps[0] + f * (ladderKbps[ladderKbps.length - 1] - ladderKbps[0]);
        return highestAtMost(Math.min(byBuffer, 2 * tput));            // throughput caps big jumps
    }
    private int highestAtMost(double kbps) {
        int best = ladderKbps[0];
        for (int r : ladderKbps) if (r <= kbps) best = r;
        return best;
    }
}
```

</details>

<details>
<summary><strong>C. CDN: tiers, push vs pull, steering</strong></summary>

> **Example** A new upload goes viral and 10k viewers miss the same segment at once. ISP caches and CDN PoPs serve most of them, and the origin shield turns the rest into one storage read. With 95% edge and 90% shield byte hits, storage sees only ~0.5% of traffic (≈ 1 Tbps at peak).

~210 Tbps and 40M requests/s at peak; a small head gets most views, so the edge hit ratio sets cost and quality.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>One CDN, pull-through</td><td>Simplest</td><td>Per-GB price at EB scale; single-vendor outage</td></tr>
<tr><td>Multi-CDN (2–3), steered per session</td><td>Resilience, price leverage</td><td>Same auth and cache keys everywhere</td></tr>
<tr><td><b>ISP caches + multi-CDN ✓</b> (v2; v1 = two CDNs + shield + steering)</td><td>Cheapest per GB, and egress is the biggest cost; closest to users</td><td>Hardware and ISP deals</td></tr>
</table>

- **Tiers:** edge/ISP (head, pushed nightly, §7D) → shield (torso, pulled) → storage (tail). 95% edge and 90% shield byte hits leave storage ~0.5% ≈ 1 Tbps at peak.
- **Steering:** rank cache URLs per play by routing, health and file presence (as Netflix does); clients fail over down the list. HLS Content Steering (`EXT-X-CONTENT-STEERING`, a JSON pathway list) switches CDN mid-play.
- **Cache keys:** strip tokens, sort parameters. Versioned URLs need no invalidation except deletes; the shield turns 10k simultaneous misses into one origin read.
- **Fast block:** edge deny-list by videoId (seconds), then a prefix purge.

</details>

<details>
<summary><strong>D. Counting views with fraud filtering</strong></summary>

> **Example** A bot farm starts plays of one video from many headless browsers in a data center. The fraud score sees the data-center ASN and starts with no heartbeats, so those plays are dropped. Real views of a viral video are pre-summed for 10 s and written as an absolute count, so no counter row melts at ~70k starts/s.

~70k starts/s, 1.4M beacons/s; views drive ranking and money, bots inflate them, and a counter row melts on a viral video.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><code>views = views + 1</code> in SQL</td><td>Exact</td><td>Hot-row locks; 70k writes/s; retries double count</td></tr>
<tr><td>Redis <code>INCR</code></td><td>Fast</td><td>No dedupe or fraud filter; not durable</td></tr>
<tr><td><b>Stream + nightly batch ✓</b></td><td>No hot rows; fraud-aware; replay-safe</td><td>Counts lag; may “freeze” during checks</td></tr>
</table>

- **What counts:** as on YouTube, a view counts at playback start; low-quality plays (e.g. many tabs) are dropped and a count may freeze while verified. Payouts use stricter “engaged” metrics.
- **Dedupe** on (viewerId, videoId), viewerId = user id or hashed device + IP /24; N views per hour (assumed); RocksDB state, 1-h TTL.
- **Fraud score:** data-center ASNs, plays per IP/device per minute, starts without heartbeats (headless bots), new-account bursts. Valid → count; doubtful → batch review; bad → drop.
- **Hot keys:** stage 1 (by viewer) pre-aggregates per video for 10 s; stage 2 (by videoId) sums, so a viral video gets ≤ parallelism updates per 10 s.
- **Effectively once:** Flink state is exactly-once but sinks aren't transactional, so they write absolute values (`day_views[today] = n`); a replay converges.
- **Reconcile:** the nightly batch recounts yesterday with final fraud labels and writes `base_views` (absolute, rerun-safe); Flink owns only days after `base_through`. A stream-vs-batch diff &gt; 0.5% pages.

</details>

<details>
<summary><strong>E. Live streaming with Low-Latency HLS</strong></summary>

> **Example** A live match with 1M viewers: the packager writes 1-s parts, and players sit ~3 s behind it (`PART-HOLD-BACK` ≥ 3 parts), asking for the next part with a blocking reload. Each CDN PoP collapses those requests into about one origin request per part.

No time for chunking, viewers want seconds of delay, and a million players poll one playlist.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Classic HLS/DASH: 6-s segments, ~3 behind</td><td>Simple, cacheable</td><td>15–30 s behind live</td></tr>
<tr><td><b>LL-HLS / LL-DASH ✓</b>: parts, blocking reload, preload hints</td><td>Seconds behind live over plain HTTP/CDN</td><td>CDN must hold requests; more requests</td></tr>
<tr><td>WebRTC via SFUs</td><td>Sub-second</td><td>Costly to scale (<a data-case-target="d-video_conferencing" href="#content/35_system_design_cases_realtime">#3</a>)</td></tr>
</table>

- **Pipeline:** encoder → RTMP/SRT ingest at the nearest PoP → real-time transcode (parallel by rung, not chunk) → packager → origin → CDN.
- **Mechanics** (Apple's spec): `EXT-X-PART` parts, 1 s recommended; `PART-HOLD-BACK` MUST be ≥ 3 parts, so players sit ~3 s behind the packager. `CAN-BLOCK-RELOAD=YES` holds `index.m3u8?_HLS_msn=273&_HLS_part=2` until that part exists; `EXT-X-PRELOAD-HINT` lets players fetch the next part early.
- **CDN:** playlists cached ~one part with request collapsing: 1M viewers ≈ one origin request per part per PoP.

</details>

## 10.9 Edge cases

> **Remember:** every step is **resumable and safe to retry** (only the missing parts, the same 202, one 32-s chunk), files are **immutable and versioned** (a change adds a new manifest), and **cache layers** absorb a viral spike. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Uploads, live ingest and processing</td></tr>
<tr><td>★ Upload drops at 70%</td><td>Re-sending GBs</td><td>Send only missing parts; URLs re-signed; session lives 7 days</td></tr>
<tr><td>★ “Complete” times out; client retries</td><td>Unknown outcome</td><td>COMPLETED → same 202; NoSuchUpload → HEAD the object, compare size + checksum</td></tr>
<tr><td>12-h, 256 GB file</td><td>10,000-part cap; huge playlists; fleet hog</td><td>32 MiB parts (~7,600); 1,350 chunks under a per-video cap; DASH templates; gzipped 10,800-segment HLS playlist</td></tr>
<tr><td>Corrupt file, odd codec, variable frame rate, rotation</td><td>Crashes, broken output</td><td>Reject with a reason (no retry), or normalize: constant frame rate, rotation, even dimensions</td></tr>
<tr><td>Captions or dubbed audio added later</td><td>Wasted re-encode</td><td>New text/audio renditions + new <code>master_k</code>; video untouched</td></tr>
<tr><td>Live encoder disconnects</td><td>Stalls; stream looks over</td><td>Backup ingest (same timestamps); else discontinuity, “reconnecting” at 60 s, end on timeout; VOD re-encodes the recording</td></tr>
<tr class="grp"><td colspan="3">Rights, takedowns and privacy</td></tr>
<tr><td>★ Deleted or taken down while cached</td><td>Cached copies keep playing</td><td>New plays refused once <code>vmeta</code> is deleted (seconds; TTL caps it at 5 min); edge deny-list; prefix purge; cookies ≤ 30 min</td></tr>
<tr><td>Copyright match</td><td>Block or monetize per country</td><td>Per-country rights rows; new reference files trigger a backfill scan</td></tr>
<tr><td>Licence window ends mid-movie; VPNs</td><td>Rights breach</td><td>License expires with the window; proxy ASNs → GEO_BLOCKED; country = IP + account</td></tr>
<tr><td>GDPR erasure</td><td>History in many stores</td><td>Delete Cassandra partitions and lake rows within 30 days; counts are anonymous</td></tr>
<tr class="grp"><td colspan="3">Traffic spikes</td></tr>
<tr><td>★ New upload goes viral</td><td>Miss storm, hot keys</td><td>Shield collapsing, out-of-cycle fill, local cache, two-stage counting</td></tr>
<tr><td>Premiere at 00:00</td><td>Thundering herd</td><td>Encrypted files pre-positioned; keys released at <code>publish_at</code>; jittered retries</td></tr>
<tr class="grp"><td colspan="3">Playback on real devices</td></tr>
<tr><td>Wi-Fi → LTE switch</td><td>Failed GET, less bandwidth</td><td>Retry; buffer covers it; ABR steps down; QUIC connection migration</td></tr>
<tr><td>Seek to an unbuffered point</td><td>Stall</td><td>Segment ⌊t ÷ 4⌋ starts on a keyframe; ABR restarts; sprite thumbnails while scrubbing</td></tr>
<tr><td>DRM license fails</td><td>Black screen</td><td>Ladder pre-filtered by DRM level (SD for software DRM); retry the other region</td></tr>
<tr class="grp"><td colspan="3">Counts, resume and screen limits</td></tr>
<tr><td>★ Bots, refresh loops, many tabs</td><td>Inflated counts</td><td>Dedupe, fraud score, batch review, nightly reconcile</td></tr>
<tr><td>Two devices, out-of-order heartbeats</td><td>Resume bar jumps back</td><td>Server receive-time stamps; last write wins</td></tr>
<tr><td>5 devices on a 2-screen plan</td><td>Plan abuse</td><td>ZSET + Lua at start; 2-min heartbeats; silent 5 min → dropped; “end” frees a slot; else 429</td></tr>
</table>

## 10.10 Scaling and bottlenecks

> **Remember:** **egress** and encode capacity break first, not the databases. The biggest levers are the edge (ISP caches, multi-CDN) and better codecs (AV1, per-title).

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>Encode fleet</td><td>Spot capacity, cost</td><td>More spot pools; GPUs for the fast lane</td><td>Custom ASICs (YouTube Argos)</td></tr>
<tr><td><b>CDN</b></td><td><b>Egress</b>, cache disk</td><td>More appliances and CDN commits</td><td>Deeper ISP embedding; better codecs</td></tr>
<tr><td>Kafka + Flink</td><td>Broker network, state</td><td>More partitions and brokers</td><td>Regional clusters; aggregate before copying</td></tr>
<tr><td>Cassandra</td><td>Writes, compaction</td><td>Add nodes</td><td>Resume writes every 2 min</td></tr>
<tr><td>Playback + Redis</td><td>Hot keys, signing CPU</td><td>Replicas + local cache</td><td>Regional cells</td></tr>
<tr><td>Catalog / orchestrator</td><td>Not soon (cached; coarse steps)</td><td>Reshard 32 → 128; more history shards</td><td>Spanner-style for multi-region writes</td></tr>
</table>

- **Hot spots:** a viral video is absorbed at every tier (§9), plus session-keyed beacons and comment sub-buckets.
- **Multi-region:** active-active playback in 3+ regions (Cassandra multi-DC, Redis per region); uploads to the nearest bucket, originals copied to a second; one catalog writer per shard, cross-region replicas; EU history stays in the EU.
- **Cost:** egress ≫ storage &gt; encode (§2). Levers: ISP caches, AV1, per-title, archive tiers, spot VMs, hardware encoders.

## 10.11 Failures and recovery

> **Remember:** running plays rarely notice: the edge keeps serving cached bytes and steering moves viewers off a bad CDN. Uploads are never lost: events wait in Kafka and workflows resume. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Edge, storage and regions</td></tr>
<tr><td>★ A CDN or PoP fails</td><td>Stalls in a region or ISP</td><td>Druid QoE by CDN × ASN within a minute; probes</td><td>Steering moves sessions; players fail over</td></tr>
<tr><td>★ Region outage</td><td>New plays retry elsewhere; running plays continue</td><td>GeoDNS health checks</td><td>Other regions serve; Vitess promotes cross-region replicas (seconds of RPO)</td></tr>
<tr><td>Object storage region outage</td><td>Uploads and origin misses fail there</td><td>5xx; synthetic PUT/GET</td><td>Secondary-region upload URLs; shield reads the replica; edges keep serving</td></tr>
<tr><td>DRM license service down</td><td>Premium won't start</td><td>License errors</td><td>Active-active; longer renewals for running sessions; never fail open</td></tr>
<tr class="grp"><td colspan="4">Media pipeline</td></tr>
<tr><td>★ Transcode backlog</td><td>Slower to playable</td><td>Queue age; SLO burn</td><td>Autoscale; on-demand VMs for the fast lane; defer 4K/AV1</td></tr>
<tr><td>Orchestrator down</td><td>Videos stay “processing”</td><td>Start errors</td><td>Uploads continue; events wait in Kafka; workflows resume</td></tr>
<tr><td>Poison video</td><td>That video fails</td><td>Attempt counter</td><td>DLQ; sandbox limits; creator told</td></tr>
<tr><td>Stale worker writes after lease loss</td><td>Nothing</td><td>Duplicate completions</td><td>Fixed keys, atomic PUTs; only the current lease's completion counts</td></tr>
<tr class="grp"><td colspan="4">Data and streams</td></tr>
<tr><td>★ Redis loss → stampede</td><td>Slow starts; DB overload</td><td>Hit ratio; DB QPS</td><td>Local cache, single-flight, stale-while-revalidate, TTL jitter, shedding</td></tr>
<tr><td>Catalog shard primary dies</td><td>Edits fail for seconds on 1/32 of videos</td><td>Vitess health checks</td><td>VTOrc reparents to a semi-sync replica: no acked write lost</td></tr>
<tr><td>Kafka lag on beacons</td><td>Stale counts and resume; screen limit fails open</td><td>Consumer lag</td><td>Scale Flink; 72-h retention; player-side resume cache</td></tr>
<tr><td>Count job double counts</td><td>Wrong counts</td><td>Stream vs batch diff &gt; 0.5%</td><td>Replay Kafka or recompute from the lake (absolute writes)</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad encoder/packager release</td><td>New uploads break on some devices</td><td>1% canary; device-farm decode tests</td><td>Roll back; re-package into <code>v{n+1}</code>; old version intact</td></tr>
</table>

## 10.12 Security, privacy and observability

> **Remember:** only Playback mints media cookies (30 min, per video version), every upload is untrusted (FFmpeg runs sandboxed), and one playback `sessionId` follows a bad session end to end.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>OIDC, 15-min JWTs at the gateway; Catalog decides visibility; only Playback mints media cookies; edits need a channel role; moderation is role-based, audited.</td></tr>
<tr><td>Media</td><td>Tokens per video version, 30 min, rate-limited at the edge (leaks, hot-linking); per-tier DRM keys; HDCP for HD/UHD; forensic watermarks on studio screeners.</td></tr>
<tr><td>Untrusted uploads</td><td>1-h URLs for one key; size enforced; malware scan; FFmpeg sandboxed (seccomp/gVisor), as demuxer bugs are a classic attack path.</td></tr>
<tr><td>Encryption</td><td>TLS 1.3, KMS at rest, HSM-wrapped content keys, secrets in a vault.</td></tr>
<tr><td>Abuse</td><td>Upload quotas (YouTube caps unverified accounts at 15 min), rate limits, comment-spam ML, the view-fraud pipeline.</td></tr>
<tr><td>Privacy</td><td>Pause, delete or auto-delete history (row TTL); EU data in EU regions; beacon IPs truncated after 30 days.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th><th>Alert when</th></tr>
<tr><td>Video start time</td><td>p95 &lt; 2 s</td><td>p95 &gt; 3 s for 10 min per country × CDN</td></tr>
<tr><td>Start failures</td><td>&lt; 0.5%</td><td>&gt; 1% for 5 min</td></tr>
<tr><td>Rebuffer ratio</td><td>&lt; 0.5%</td><td>&gt; 1% for an ASN or CDN</td></tr>
<tr><td>Time to playable</td><td>p95 &lt; 5 min</td><td>Error-budget burn &gt; 2×</td></tr>
<tr><td>Playback API availability</td><td>99.99%</td><td>Multi-window burn rate</td></tr>
<tr><td>Edge byte-hit ratio</td><td>≥ 95%</td><td>&lt; 90% for 30 min (cost)</td></tr>
</table>

Watch: bitrate, license errors, encode queue age, workflow failures, Kafka lag. One playback `sessionId` links API traces, beacons and CDN logs.

## 10.13 Trade-offs and alternatives

> **Remember:** do the cheap, shared thing for every video (chunked encodes, one CMAF copy, edge caching) and spend extra CPU (AV1, per-title) only above break-even, because most uploads are rarely watched.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Encode parallelism</td><td>Chunk × rendition</td><td>Whole file</td><td>Minutes, not hours; spot-safe</td></tr>
<tr><td>Packaging</td><td>CMAF once + 2 manifests</td><td>TS + fMP4 sets</td><td>Half the storage and cache</td></tr>
<tr><td>Encryption</td><td><code>cbcs</code> (+ legacy <code>cenc</code>)</td><td><code>cenc</code> + <code>cbcs</code> for all</td><td>Current FairPlay, Widevine, PlayReady 4.0+ read <code>cbcs</code></td></tr>
<tr><td>Segment storage</td><td>One object per segment (v1)</td><td>One file per rendition + byte ranges</td><td>Simple; switch at ~4.5B objects/day (fewer PUTs and files to fill)</td></tr>
<tr><td>ABR</td><td>Client hybrid</td><td>Server-chosen</td><td>Only the client sees its buffer</td></tr>
<tr><td>Caching</td><td>Push head, pull tail</td><td>Pull only</td><td>Off-peak fill is cheap</td></tr>
<tr><td>Edge auth</td><td>Signed cookie / path token</td><td>Signed URL per file</td><td>One grant covers child playlists</td></tr>
<tr><td>Catalog</td><td>MySQL + Vitess</td><td>DynamoDB, Spanner</td><td>Small, transactional; reads cached</td></tr>
<tr><td>View counts</td><td>Stream + batch</td><td>DB increments</td><td>No hot rows; fraud-aware; replay-safe</td></tr>
<tr><td>AV1 / per-title</td><td>Above break-even only</td><td>Every upload</td><td>Most uploads are rarely watched</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, fixed H.264 ladder on Temporal or Step Functions, one CDN + shield, Postgres catalog, Cassandra or DynamoDB history</td><td>Active-active regions, multi-CDN + ISP appliances with nightly fill, per-title + AV1, Content ID, DRM tiers, LL-HLS, GPU/ASIC encoders, byte-range files</td></tr>
</table>

## 10.14 Follow-ups to expect

> 8 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Add live?”</td><td>See §8E; WebRTC only for sub-second interactivity.</td></tr>
<tr><td>“Offline downloads?”</td><td>One stored rendition; persistent license with expiry; per-account download limit; rights re-checked online.</td></tr>
<tr><td>“Start in under 1 s?”</td><td>Prefetch manifest, init and first segment for the thumbnail in view; start low; warm TLS/QUIC.</td></tr>
<tr><td>“Server-side ads?”</td><td>A stitcher rewrites manifests per session (now uncacheable); segments stay shared, so egress barely changes.</td></tr>
<tr><td>“4K HDR?”</td><td>HDR + tone-mapped SDR ladders, per device; UHD keys only for hardware DRM with HDCP 2.2.</td></tr>
<tr><td>“What breaks first at 10×?”</td><td>Egress cost and encode capacity, not databases (§10).</td></tr>
<tr><td>“Spot a bad CDN?”</td><td>Druid slices beacons by CDN × ASN each minute, plus probes; steering reacts in minutes.</td></tr>
<tr><td>“Short vertical videos?”</td><td>Smaller ladder, tiny first segment, prefetch the next 2–3 videos; ranking from <a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a>.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: video\_streaming](diagrams/case36_source_10_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the upload-to-play flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Amazon S3 multipart limits](https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html) · [Apple: HLS authoring spec (incl. LL-HLS)](https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices) · [Netflix Open Connect: fill patterns](https://openconnect.zendesk.com/hc/en-us/articles/360035618071-Fill-patterns) · [Netflix: per-title encoding](https://netflixtechblog.com/per-title-encode-optimization-7e99442b62a2) · [Netflix: viewing history on Cassandra](https://netflixtechblog.com/scaling-time-series-data-storage-part-i-ec2b6d44ba39) · [Huang et al., buffer-based ABR (SIGCOMM 2014)](https://yuba.stanford.edu/~nickm/papers/sigcomm2014-video.pdf) · [YouTube: how views are counted](https://support.google.com/youtube/answer/2991785) · [PlayReady: cenc and cbcs](https://learn.microsoft.com/en-us/playready/packaging/content-encryption-modes)

<!-- source-case-end:d-video_streaming -->

## 10.15 Additional practice checkpoints

### Whiteboard Rehearsal

Draw segment boundaries at 0,4,8 seconds on two renditions. Label the publication barrier:
**bytes durable first, rendition playlists next, public master last**.

![Video Streaming (YouTube / Netflix) — whiteboard rehearsal sketch](diagrams/video_streaming_whiteboard.svg)

**Retained whiteboard caveat:** the pipeline is a useful overview, but a packager box alone
does not enforce encoder keyframes or prove that advertised segments exist.

### Try It — media seconds versus download seconds

A 4-second 720p segment is encoded at 2.8 Mbit/s. At t=0 the player has **6 seconds**
buffered, but measured throughput falls to **1.4 Mbit/s**. Ignore overhead and assume the
whole downloaded segment is appended at completion.

**Predict:** how many megabits/megabytes must download, how long does it take, and does
playback stall?

**Solve:** the next 4-second segment uses 0.8 Mbit/s at the same throughput. How much
buffer does that download add net, if no stall occurs?

**Check:** 1080p segments are still uploading but 360p is complete. May the public master
list both? Can a monolithic MP4 be cached and resumed?

<details>
<summary>Show worked answer</summary>

Size is **4×2.8 = 11.2 Mbit = 1.4 MB**. Download takes **8 s**, so a 6 s buffer
empties and stalls for **2 s**. Lowering quality after starting this download cannot
guarantee avoiding the stall.

The lower segment is **3.2 Mbit**, taking **3.2/1.4 ≈ 2.29 s**. During that time
2.29 media seconds are consumed, then 4 are appended: net gain **1.71 s**.
Generally `nextBuffer=max(0,buffer-downloadTime)+segmentDuration`.

Publish only 360p until every referenced 1080p segment is durable. An MP4 supports CDN
caching and HTTP range-based resume/seek; aligned multi-rendition segments primarily make
quality switching and independent media-unit delivery convenient.

</details>

---

<a id="cs11"></a>
<a id="d-file_sync"></a>

# Case 11 — File Sync & Storage (Drive / Dropbox)

> **Google priority:** ★★ · **Difficulty:** Hard · **Frequency:** Common · **Time budget:** ~40 min

> **Study focus:** Ch 36 · Media

> **In short:** Keep every user’s files identical on all devices and the cloud, at exabyte scale. Hard parts: **send only changed bytes**, **order changes per namespace** so devices offline for weeks catch up, **never lose an edit** when two devices touch one file, and **never delete a block still in use**.

> **In plain words:** Like a library with a numbered logbook. Pages sit in a warehouse under their fingerprint (**Block service**), so no page is sent twice; the librarian (**Metadata service**) writes each change as the next line in the folder’s logbook (**journal**); a bell (**Notifier**) only rings “something changed”; each laptop reads on from the last line it saw (**cursor**).

> **Say this first:** “**Bytes** and **metadata** are split. Bytes: files become 4 MB blocks named by hash, so devices upload only blocks their namespace lacks. Metadata: Postgres, sharded by namespace; each save is one transaction that checks the file’s version and appends the next journal line. A ping says ‘go pull’: each device reads the journal after its cursor; a losing edit becomes a conflicted copy.”

### Words to know

| Term | Meaning |
|---|---|
| Namespace | a user’s root folder or one shared folder; the unit of sharding, ordering and sharing |
| Block | a 4 MB piece of a file, named by its SHA-256 hash; a version is a list of them |
| Journal, seq | a namespace’s numbered change log; seq is the line number (1842), in order with no gaps |
| Cursor | the last journal line a device has applied; it asks for everything after it |
| Conflicted copy | if two devices edit the same version, the loser’s file is kept beside it under a new name |
| Rev | a file’s version number; a commit names the rev it edited and fails (409) if it moved |
| Receipt | a signed proof, valid 1 h, that this namespace uploaded a block |
| Pin | mark a block as in use, so cleanup (GC) can’t delete it |
| CDC | change data capture: Debezium reads committed rows from the Postgres log and sends them to Kafka |

## 11.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Files:</b> up to 2 TB (assumed) · desktop, mobile, web</td><td><b>Scale:</b> 500M users · 100M DAU · ~2 EB · <b>2B commits/day</b></td></tr>
<tr><td><b>Sync:</b> automatic, two-way; offline edits sync on reconnect</td><td><b>Durability:</b> 11 nines · an acked commit survives losing a zone with no data lost; losing a region loses ≤ 5 s, which devices re-commit</td></tr>
<tr><td><b>Ops:</b> create, rename, move, delete · trash + versions (30 / 180 / 365 days by plan)</td><td><b>Order:</b> one fixed order of changes per namespace; all devices end up the same</td></tr>
<tr><td><b>Sharing:</b> folders (viewer / editor), links · per-account quota</td><td><b>Latency:</b> commit &lt; 300 ms (p99) · visible on other devices in &lt; 2 s (p95), &lt; 10 s (p99)</td></tr>
<tr><td><b>Safety:</b> concurrent edits never lose data</td><td><b>Availability:</b> 99.99%; local files usable offline · <b>Efficiency:</b> send changed blocks only; store duplicates once</td></tr>
<tr><td><i>Nice:</i> placeholders · name + content search · previews · camera upload · folder rewind · LAN sync · team admin, audit, legal hold</td><td><b>Security:</b> TLS, encryption at rest, tenant isolation, audit · purge ≤ 90 days after the recovery window · EU data stays in the EU</td></tr>
</table>

Out of scope: live co-editing (<a href="#content/35_system_design_cases_realtime" data-case-target="d-collab_editor">#4</a>), end-to-end encryption, billing. **Ask:** consumer or enterprise (admin, audit, legal hold, residency, SSO)? all files everywhere, or placeholders? tiny files or 50 GB videos? cross-user dedupe allowed? conflicted copies OK, or live co-editing?

## 11.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Storage</b></td><td>500M users × 4 GB = <b>2 EB</b>; after dedupe, × 1.4 erasure coding (parity, not full copies) × 2 regions ≈ 4 EB raw</td><td>#1 cost: erasure coding, cold tiers, dedupe</td></tr>
<tr><td><b>Metadata</b></td><td>~1.5T rows (files, versions, trash) × 400 B + block-ownership rows ≈ <b>720 TB</b></td><td>~300 Postgres clusters of 2.4 TB, 3 replicas each</td></tr>
<tr><td><b>Commits</b></td><td>100M daily users × 20 = 2B/day ≈ <b>23k/s</b>, peak 70k/s</td><td>easy (~230/s per cluster); one namespace tops out at 500–1k/s, so imports batch</td></tr>
<tr><td><b>Upload</b></td><td>2B × ~1 MB new (after delta + dedupe) ≈ <b>185 Gbps</b>, peak 550</td><td>run our own block servers</td></tr>
<tr><td><b>Block index</b></td><td>1.5 EB ÷ ~1.5 MB per block ≈ <b>1T blocks</b> × 100 B = 100 TB</td><td>a key-value store spread by hash</td></tr>
<tr><td><b>Connections</b></td><td>50M desktops ÷ 250k sockets per node → <b>~200 gateways</b></td><td>a stateful tier</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: reads, download, block servers, PUT fees, pings, async…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Storage</b></td><td>500M × 4 GB = <b>2 EB</b> → −25% dedupe + compression (assumed) → × 1.4 erasure coding × 2 regions ≈ <b>4 EB raw</b></td><td>#1 cost: erasure coding, cold tiers, dedupe</td></tr>
<tr><td><b>Metadata</b></td><td>500B live items → ~1.5T rows with versions, trash × 400 B ≈ 600 TB + <code>ns_blocks</code> 120 TB = <b>720 TB</b></td><td>÷ 2.4 TB ≈ <b>300 clusters</b> × 3 replicas</td></tr>
<tr><td><b>Commits</b></td><td>100M DAU × 20 = 2B/day ≈ <b>23k/s</b>, peak 70k/s ≈ 230/s per cluster</td><td>easy; a namespace’s lock (~1–2 ms) caps it at 500–1k/s, so imports batch</td></tr>
<tr><td><b>Reads</b></td><td>~10× commits: 230k/s, peak 700k/s</td><td>replicas + cached journal pages</td></tr>
<tr><td><b>Upload</b></td><td>2B × ~1 MB new (after delta + dedupe) = 2 PB/day ≈ <b>185 Gbps</b>, peak 550</td><td>own byte fleet</td></tr>
<tr><td><b>Download</b></td><td>~2 devices per new block → 370 Gbps, peak 1.1 Tbps; private blocks read 1–3×</td><td>CDN only for thumbnails, links</td></tr>
<tr><td><b>Block servers</b></td><td>1.7 Tbps peak ÷ 10 Gbps per node</td><td><b>~170</b>, 250 with headroom</td></tr>
<tr><td><b>Block index</b></td><td>1.5 EB ÷ 1.5 MB ≈ <b>1T blocks</b> × 100 B = 100 TB</td><td>partitioned KV, random keys</td></tr>
<tr><td><b>PUT fees</b></td><td>23k blocks/s × <code>&#36;</code>0.005 per 1,000 ≈ <code>&#36;</code>3.6M/year</td><td>pack ~1 GB containers (Magic Pocket)</td></tr>
<tr><td><b>Connections</b></td><td>50M desktops ÷ 250k sockets per node</td><td><b>~200 gateways</b>, stateful tier</td></tr>
<tr><td><b>Pings</b></td><td>2B × 3 devices ≈ 70k/s</td><td>cheap if coalesced</td></tr>
<tr><td><b>Async</b></td><td>previews ~30% ≈ 7k/s; search every commit</td><td>consumer group each, scaled on lag</td></tr>
</table>

</details>

## 11.3 Approach — the key ideas

- **Content-addressed blocks:** 4 MB (4,194,304 B), named by SHA-256. Edits send only changed blocks (**delta sync**), copies none (**dedupe**); blocks never change, so retries and replication are easy.
- **Two planes:** bytes need bandwidth, metadata needs transactions; they scale and fail separately.
- **Namespace = unit of everything:** it is the shard key and the unit of ordering and sharing, so a commit is one transaction on one shard.
- **Journal + cursor:** a device asks “what changed after 1838?”. Pings carry no data, so a lost one costs seconds, not data.
- **Commit = compare-and-set:** it succeeds only if the file is still at the rev you edited (`parent_rev`); if another device got there first, you get 409 and keep both files.
- **Upload before commit; delete only with proof:** cleanup (GC) marks blocks nothing uses, waits a grace period, then deletes them (mark-and-sweep).

## 11.4 High-level design

![High-level design: file\_sync](diagrams/case36_source_11_01.svg)

*Read it left to right: laptop A commits and uploads only the missing block (①–③), CDC puts the change on Kafka (④), the Notifier pings laptop B (⑤), and B pulls after its cursor (⑥). The red numbers match the walk-through below.*

**Example walk-through:** Ravi edits *plan.docx* (9 MB, three 4 MB blocks h1 h2 h3) on laptop A, in his namespace 501. His laptop B is online, with cursor 1838 for namespace 501.

1. **Laptop A → API gateway → Metadata service:** commits \[h1, h2, h3\] as an edit of rev 6. Only h2 is new to 501: “send h2 first” (412).
2. **Laptop A → Block service:** uploads only h2. It is re-hashed and stored; A gets a signed receipt proving 501 uploaded h2 (valid 1 h).
3. **Laptop A → Metadata service:** resends with the receipt; h2 is pinned, then one transaction moves rev 6 → 7 if still 6, adding journal line 1842.
4. **Metadata DB → Kafka:** CDC (Debezium) copies the committed journal row to `ns-changes` as (501, 1842). Previews, scanning, search and quota read it too.
5. **Notifier → WS gateway → laptop B:** at most one ping per namespace per second: “501 changed @1842”. Phones get a silent push (APNs/FCM) instead.
6. **Laptop B → Metadata service:** reads entries 1839–1842 after cursor 1838, fetches only h2 from the Block service, verifies, swaps the file in, saves cursor 1842.

<details>
<summary><strong>Every part in detail: the full diagram and a 29-part table</strong></summary>

![File sync: block plane, metadata journal, change stream](diagrams/case36_source_11_02.svg)

*Bytes go through the Block service to the blob store; commits go through the Metadata service (ACL, quota, pins) into Postgres shards. CDC feeds Kafka for the Notifier, previews, scanning, search and quota.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients</td></tr>
<tr><td>Desktop sync client</td><td>Watches the folder, cuts changed files into hashed blocks, plans transfers, resolves conflicts, works offline. Rescans catch missed watch events.</td><td>Only the client can find the changed bytes.</td><td>Native · SQLite: 3 trees, cursors, block cache · Cloud Files API / File Provider placeholders</td></tr>
<tr><td>Mobile / web clients</td><td>Browse, open on demand, camera upload, share, over the same REST API.</td><td>Phones can’t hold every file or a socket, so they get pushes.</td><td>OS background uploads</td></tr>
<tr class="grp"><td colspan="4">Edge</td></tr>
<tr><td>GeoDNS + L4/L7 LBs <i>(not drawn)</i></td><td>Routes devices to the nearest healthy region, ends TLS, splits api / block / notify hosts.</td><td>Each fleet scales alone.</td><td>Anycast</td></tr>
<tr><td>API gateway</td><td>Checks the JWT, rate limits and body caps, then routes.</td><td>One front door for auth and limits.</td><td>Token buckets in Redis (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>Auth service</td><td>Signs users in (OAuth/OIDC, SAML SSO), links devices, refreshes tokens.</td><td>The gateway checks short JWTs locally; unlink revokes a device.</td><td>15-min JWTs via JWKS</td></tr>
<tr><td>WS gateway</td><td>Holds a socket per online desktop and pushes “namespace changed”; long-poll fallback.</td><td>Changes land in seconds without 50M pollers.</td><td>~250k conns/node · slow drain</td></tr>
<tr><td>CDN</td><td>Serves thumbnails, previews, public links.</td><td>Derived files are hot; private blocks aren’t.</td><td>Signed short-lived URLs</td></tr>
<tr class="grp"><td colspan="4">Services</td></tr>
<tr><td>Metadata service</td><td>Takes a commit, asks for missing blocks, checks ACL and quota, pins blocks, then writes node, version and journal row in one transaction. Serves list and changes.</td><td>As the only Metadata DB writer, it orders and checks every change.</td><td>Stateless · shard-map routing</td></tr>
<tr><td>Block service</td><td>Re-hashes each upload (never trusts a claimed hash), compresses, dedupes, stores, signs a receipt. Serves downloads; pins blocks.</td><td>Keeps bytes off the metadata path.</td><td>Fleet near storage · ~10 Gbps/node</td></tr>
<tr><td>Sharing service</td><td>Manages shares, roles and links; answers “may U do X in namespace N?”.</td><td>Every call needs a permission check.</td><td>Cached · Zanzibar-style later</td></tr>
<tr><td>Quota service</td><td>Sums usage per account from the stream; answers “may this commit grow it?”.</td><td>Keeps quota off the commit path.</td><td>Idempotent per (ns, seq)</td></tr>
<tr><td>Search service</td><td>Runs name and text queries, filtered by the user’s current namespaces.</td><td>Sharing changes need no reindex.</td><td>Stateless</td></tr>
<tr class="grp"><td colspan="4">Data</td></tr>
<tr><td>Metadata DB</td><td>Holds the tree, versions, journal and owned blocks; one namespace per shard.</td><td>Commits are single-shard ACID.</td><td>PostgreSQL 17 by <code>ns_id</code> · ~300 clusters</td></tr>
<tr><td>Block index</td><td>Maps hash → location, state (LIVE / DELETING), last pin.</td><td>Dedupe and safe GC ask “do we have it?”.</td><td>DynamoDB · ~1T items</td></tr>
<tr><td>Blob store</td><td>Holds block bytes and thumbnails.</td><td>Cheap 11-nines storage.</td><td>S3/GCS/Azure → own erasure-coded</td></tr>
<tr><td>Kafka + CDC</td><td>Debezium turns committed journal rows into ordered per-namespace events: <code>ns-changes</code>, <code>acl-changes</code>, audit.</td><td>Commit and publish can’t diverge.</td><td>Keyed by <code>ns_id</code></td></tr>
<tr><td>Accounts DB</td><td>Stores users, devices, members, mounts, links, usage.</td><td>Small relational data.</td><td>PostgreSQL · ~1 TB</td></tr>
<tr><td>Redis</td><td>Holds subscriptions, ACL and quota caches, limits, journal pages.</td><td>Sub-ms; rebuildable, never the truth.</td><td>One cluster per use</td></tr>
<tr><td>OpenSearch</td><td>Stores one doc per node: name, path, text.</td><td>Full text at 500B docs.</td><td>Routed by <code>ns_id</code></td></tr>
<tr class="grp"><td colspan="4">Async: change stream and cleanup</td></tr>
<tr><td>Notifier</td><td>Reads <code>ns-changes</code>; sends ≤ 1 ping per namespace per second to the gateways in Redis, or APNs/FCM.</td><td>Pings never slow a commit.</td><td>Stateless</td></tr>
<tr><td>Preview workers</td><td>Render thumbnails for images, PDF, Office, video.</td><td>Previews without downloads.</td><td>libvips, LibreOffice, ffmpeg, sandboxed</td></tr>
<tr><td>Malware scanner</td><td>Flags infected shareable files: no downloads by others, no links.</td><td>Sharing can’t spread malware; owner sync is never blocked.</td><td>Sandboxed</td></tr>
<tr><td>Search indexer</td><td>Upserts names, paths, text into OpenSearch; deletes on trash.</td><td>Fresh search, off the commit path.</td><td>Tika, size cap</td></tr>
<tr><td>Retention job</td><td>Purges expired trash and versions, trims the journal, honours legal hold.</td><td>Otherwise storage only grows.</td><td>Leased per shard, off-peak</td></tr>
<tr><td>Block GC</td><td>Weekly mark-and-sweep with pin leases and a two-phase delete.</td><td>Reclaims space, never a live block.</td><td>Spark on lake snapshots</td></tr>
<tr><td>Ransomware detector <i>(not drawn)</i></td><td>Spots mass-encryption bursts, pauses the device, offers a rewind.</td><td>Encrypted files would sync everywhere.</td><td>Flink by <code>ns_id</code></td></tr>
<tr class="grp"><td colspan="4">Platform (not drawn)</td></tr>
<tr><td>Audit log + data lake</td><td>Keeps the compliance trail, analytics, GC snapshots.</td><td>WORM: admins can’t rewrite history.</td><td>S3 Object Lock, ClickHouse, Iceberg</td></tr>
<tr><td>Control plane</td><td>Pushes the shard map, flags, kill switch per client version.</td><td>Change behaviour without a deploy.</td><td>etcd watch</td></tr>
<tr><td>Admin / Trust &amp; Safety console</td><td>Suspensions, legal hold, takedowns, GDPR export and delete.</td><td>Risky actions need audited tools.</td><td>SSO + MFA, just-in-time access</td></tr>
</table>

</details>

## 11.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Tree, versions, journal</td><td>Sharded PostgreSQL</td><td>One-namespace ACID; partial unique index (Dropbox: sharded MySQL). <i>Not Spanner:</i> cross-shard and multi-region, but slower and costlier for one-shard commits.</td></tr>
<tr><td>Block index</td><td>DynamoDB</td><td>~1T tiny items, conditional writes, no resharding. <i>Not sharded MySQL</i> (Magic Pocket): we’d reshard. <i>Not Cassandra:</i> slow LWT.</td></tr>
<tr><td>Block bytes</td><td>Object storage</td><td>11 nines, cheap. <i>Not DB blobs:</i> costly. <i>Ceph:</i> only at Dropbox scale.</td></tr>
<tr><td>Members, links, usage</td><td>PostgreSQL</td><td>Small, relational. <i>SpiceDB/OpenFGA</i> once groups nest.</td></tr>
<tr><td>Change events</td><td>Kafka</td><td>Ordered, replayable. <i>Not SQS:</i> no replay. <i>Pub/Sub</i> fine on GCP.</td></tr>
<tr><td>Subscriptions, caches</td><td>Redis Cluster</td><td>Sub-ms sets, TTLs. <i>Not Memcached:</i> no sets.</td></tr>
<tr><td>Search</td><td>OpenSearch</td><td>Full text + filters. <i>Not Postgres FTS</i> at 500B docs.</td></tr>
<tr><td>Audit, analytics, GC snapshots</td><td>S3 Object Lock, ClickHouse, Iceberg + Spark</td><td>WORM; cheap trillion-row scans. <i>Not a DB table:</i> mutable, costly.</td></tr>
</table>

Each namespace maps to one of 4,096 small logical shards (`ns_id`’s top 12 bits, in its home region); a map in etcd places them on the ~300 Postgres clusters, so rebalancing moves whole logical shards.

**nodes** · Postgres

PK `(ns_id, node_id)` · unique `(ns_id, parent_id, name_key)` while live

<table>
<tr><td>node_id</td><td>survives rename and move</td></tr>
<tr><td>name_key</td><td>casefolded NFC name: collision key</td></tr>
<tr><td>rev</td><td>compare-and-set token</td></tr>
<tr><td>blocklist</td><td>≤ 2,048 hashes inline (8 GiB), else a blocklist object</td></tr>
<tr><td>last_commit_id</td><td>+ rev, seq: the reply a retry gets</td></tr>
</table>

**journal** · Postgres

PK `(ns_id, seq)` · kept 90 days

<table>
<tr><td>seq</td><td>gapless, ordered per namespace</td></tr>
<tr><td>op</td><td>add, edit, move, trash, restore, (un)mount</td></tr>
<tr><td>rev, name, blocklist</td><td>full state: replays are safe</td></tr>
<tr><td>size_delta</td><td>feeds quota</td></tr>
</table>

**namespaces · versions · ns\_blocks** · Postgres

PK `ns_id` · `(ns_id, node_id, rev)` · `(ns_id, hash)`

<table>
<tr><td>last_seq</td><td>newest journal seq</td></tr>
<tr><td>min_seq</td><td>oldest kept; older cursor → 410</td></tr>
<tr><td>expires_at</td><td>versions kept 30 / 180 / 365 days</td></tr>
<tr><td>ns_blocks</td><td>blocks this namespace proved it owns</td></tr>
</table>

**block\_index** · DynamoDB

PK `h` (SHA-256) · no sort key, no GSI · ~100 B

<table>
<tr><td>loc</td><td>per-upload object key: never overwritten</td></tr>
<tr><td>state</td><td>LIVE → DELETING if not pinned lately</td></tr>
<tr><td>last_pinned</td><td>set by commits that newly use it</td></tr>
</table>

**ns\_members · usage** · Postgres

Accounts DB · PK `(ns_id, user_id)` · `account_id`

<table>
<tr><td>role, acl_version</td><td>viewer / editor / owner; bumped on change</td></tr>
<tr><td>used_bytes</td><td>quota usage</td></tr>
<tr><td>usage_applied</td><td>last seq per (account, ns): no double count</td></tr>
</table>

Plus **user\_mounts** (user → shared namespaces).

**Redis · OpenSearch** · mixed

<table>
<tr><td>sub:ns:501</td><td>gateways watching ns 501</td></tr>
<tr><td>acl:u42:ns777</td><td>role + acl_version, 60 s</td></tr>
<tr><td>jpage:501:…</td><td>journal page, 300 s</td></tr>
<tr><td>_id "501:88123"</td><td>doc: name, path, first 1 MB of text</td></tr>
</table>

<details>
<summary><strong>Show full schemas (Postgres DDL, DynamoDB item, Redis keys)</strong></summary>

```
-- Metadata DB: PostgreSQL 17, shard key ns_id
CREATE TABLE namespaces (            -- user root or shared folder; ~200 B
  ns_id BIGINT PRIMARY KEY,           -- top 12 bits = logical shard
  owner_id BIGINT NOT NULL, kind SMALLINT NOT NULL, home_region TEXT NOT NULL,
  last_seq BIGINT NOT NULL DEFAULT 0, -- newest journal number
  min_seq  BIGINT NOT NULL DEFAULT 0, -- oldest kept; an older cursor gets 410
  legal_hold BOOLEAN NOT NULL DEFAULT false);

CREATE TABLE nodes (                 -- current state of each file/folder; ~400 B
  ns_id BIGINT, node_id BIGINT,       -- node_id survives rename and move
  parent_id BIGINT NOT NULL,          -- 0 = root
  name TEXT NOT NULL,                 -- NFC display name
  name_key TEXT NOT NULL,             -- casefold(NFC(name)): collision key
  is_dir BOOLEAN NOT NULL, rev BIGINT NOT NULL,   -- rev = CAS token
  size BIGINT, blocklist BYTEA,       -- 32 B per hash inline up to 2,048 (8 GiB); bigger files
                                      -- store the hash of a blocklist object (2 TB ≈ 15 MB list)
  state SMALLINT NOT NULL,            -- 0 live, 1 trashed
  trashed_at TIMESTAMPTZ, mount_ns_id BIGINT,
  seq BIGINT NOT NULL,                -- journal seq of the last change
  last_commit_id UUID,                -- with rev + seq: the stored reply a retry gets back
  PRIMARY KEY (ns_id, node_id));
-- partial: trashed items never block a name; also serves "list folder"
CREATE UNIQUE INDEX nodes_live_name ON nodes (ns_id, parent_id, name_key) WHERE state = 0;
CREATE INDEX nodes_trash ON nodes (ns_id, trashed_at) WHERE state = 1;   -- retention job

CREATE TABLE versions (ns_id BIGINT, node_id BIGINT, rev BIGINT, size BIGINT,
  blocklist BYTEA, device_id BIGINT, expires_at TIMESTAMPTZ,      -- 30/180/365 d by plan
  PRIMARY KEY (ns_id, node_id, rev));
CREATE INDEX versions_expiry ON versions (expires_at);

CREATE TABLE journal (               -- per-namespace change log; ~250 B; kept 90 days
  ns_id BIGINT, seq BIGINT, node_id BIGINT,
  op TEXT NOT NULL,                   -- add|edit|move|trash|restore|mount|unmount
  rev BIGINT, parent_id BIGINT, name TEXT, size BIGINT, size_delta BIGINT, blocklist BYTEA,
  commit_id UUID, device_id BIGINT, created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (ns_id, seq));          -- WHERE ns_id = ? AND seq > ? ORDER BY seq

CREATE TABLE ns_blocks (ns_id BIGINT, hash BYTEA,   -- blocks this namespace proved it owns; ~100 B
  PRIMARY KEY (ns_id, hash));          -- GC’s mark job lists rows no node/version uses; Retention drops them

-- Accounts DB: PostgreSQL
CREATE TABLE ns_members (ns_id BIGINT, user_id BIGINT, role SMALLINT,  -- viewer/editor/owner
  acl_version BIGINT NOT NULL, PRIMARY KEY (ns_id, user_id));
CREATE TABLE user_mounts (user_id BIGINT, ns_id BIGINT, PRIMARY KEY (user_id, ns_id));
CREATE TABLE usage (account_id BIGINT PRIMARY KEY, used_bytes BIGINT, limit_bytes BIGINT);
CREATE TABLE usage_applied (account_id BIGINT, ns_id BIGINT, seq BIGINT,  -- same txn as usage:
  PRIMARY KEY (account_id, ns_id));                                       -- replays never double-count
-- Redis: SADD sub:ns:501 gw-17 · SET acl:u42:ns777 "2:v19" EX 60 · SET jpage:501:1838-1842 … EX 300
-- OpenSearch: one doc per node, _id = "501:88123", routed by ns_id;
--             fields name, path, ext, size, mtime, first 1 MB of text
```

```
// Block index: DynamoDB, partition key = hash (~100 B per item; no sort key, no GSI)
{ "h": "9f86d081884c7d65…", "size": 4194304, "stored": 3011221, "codec": "zstd",
  "loc": "s3://blk-use1/9f86/9f86d081…/u-7c1e",  // per-upload suffix: a re-upload never overwrites
  "state": "LIVE", "created": 1763452800, "last_pinned": 1763460000 }  // LIVE | DELETING
// upload: PutItem if attribute_not_exists(h)
// pin:    SET last_pinned = :now                 if state = LIVE
// mark:   SET state = DELETING, since = :now     if state = LIVE AND last_pinned < :cutoff
// purge:  DeleteItem if state = DELETING AND since < :week_ago, then delete loc
```

</details>

## 11.6 API

Bearer JWT (15 min) · writes carry `commit_id` / `Idempotency-Key` · 429 + `Retry-After` + `RateLimit-*`.

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Metadata (sync clients)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/commit</code></td><td>New version of <code>node_id</code> or (<code>parent_id</code>, <code>name</code>): <code>parent_rev</code>, <code>blocklist[]</code>, <code>commit_id</code>, <code>receipts[]</code></td><td>200 {rev, seq}, same on retry · 412 need_blocks · 409 rev / name / cycle · 403 · 507 quota</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/commit_batch</code></td><td>≤ 1,000 items: imports, tiny files</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/changes?cursor=…</code></td><td>≤ 1,000 entries after the cursor, with read tokens; <code>want_seq</code> from the ping</td><td>200 {entries, cursor, has_more} · 410 below <code>min_seq</code></td></tr>
<tr><td><span class="m get">GET</span><code>/v1/list?after_node=…</code></td><td>Page the tree by node_id (after a 410)</td><td>200 {nodes, start_seq on page 1}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/move</code></td><td>Also copy, trash, restore; with <code>parent_rev</code> + <code>commit_id</code></td><td>200 · 409</td></tr>
<tr class="grp"><td colspan="3">Block plane</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/blocks/{sha256}</code></td><td>One block ≤ 4 MiB, <code>?ns_id=501</code>; re-hashed</td><td>201 {receipt} · 400 mismatch</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/blocks:batch</code></td><td>Multipart, ≤ 8 MiB of small blocks</td><td>201 {receipts}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/blocks/{sha256}</code></td><td>Download with <code>X-Read-Token</code></td><td>200 bytes · 403</td></tr>
</table>

<details>
<summary><strong>More API (8 calls: sharing, links, search, push channel, internal gRPC)</strong></summary>

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Sharing and search</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/shares</code></td><td>Share a folder: <code>members[{email, role}]</code></td><td>201 {ns_id: 777}</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/shares/777/members/u_99</code></td><td>Remove a member</td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/links</code></td><td>View link with <code>expires_at</code></td><td>201</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search?q=…</code></td><td>Search the user’s namespaces; cursor-paged</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Push channel and internal</td></tr>
<tr><td><span class="m ws">WS</span><code>wss://notify…/v1</code></td><td>↑ <code>subscribe {cursors: {501: 1838}}</code> · ↓ <code>changed {ns_id, seq}</code> or <code>reset</code> · ping every 30 s</td><td>—</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/changes/wait</code></td><td>Long-poll fallback, <code>?c=501:1838</code>, ≤ 90 s</td><td>200</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Block.Pin</code></td><td>Pin new hashes before a commit (lease 1 h)</td><td>ok · not LIVE</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Sharing.Check</code></td><td>(user, ns, action) permission check</td><td>{role, acl_version}</td></tr>
</table>

</details>

```
POST /v1/commit
{ "ns_id": 501, "node_id": 88123, "parent_rev": 6, "blocklist": ["h1", "h2", "h3"],
  "size": 9437184, "commit_id": "a1", "receipts": [] }
→ 412 { "need_blocks": ["h2"] }                     // PUT /v1/blocks/h2, resend with its receipt
→ 200 { "node_id": 88123, "rev": 7, "seq": 1842 }   // retry with "a1" → same body · rev moved → 409
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>ns-changes</code> · 256 partitions · 7 d</td><td>ns_id</td><td>Metadata DB (CDC) → Notifier, previews, scanner, indexer, quota; payload = the journal row</td></tr>
<tr><td><code>acl-changes</code></td><td>ns_id</td><td>Accounts outbox → Metadata (mount / unmount); {ns_id, user_id, change, acl_version}</td></tr>
</table>

## 11.7 Flows, step by step

**Flow 1 — Save an edit (write path)**

1. **Desktop:** *plan.docx* settles (~2 s quiet); hashing its 4 MB blocks shows only block 2 changed.
2. **→ Gateway → Metadata:** `POST /v1/commit` (ns 501, node 88123, parent\_rev 6); JWT (Auth’s cached keys) and rate limit checked.
3. **Metadata → Sharing, Quota** (cached): may edit? fits? No → 403 / 507; re-checked at the final commit.
4. **Metadata → DB:** h2 not in `ns_blocks` → `412 need_blocks [h2]`.
5. **→ Block service:** `PUT /v1/blocks/h2`, re-hashed (mismatch → 400). Index LIVE → drop bytes; DELETING → LIVE; absent → compress, new object, put-if-absent. Receipt = HMAC(ns, hash, 1 h).
6. **→ Metadata:** same commit + receipt.
7. **Metadata → Block service:** `Pin` new hashes; any not LIVE → need\_blocks.
8. **Metadata → DB:** one transaction → `200 {rev 7, seq 1842}`; rev moved → 409; timeout → retry, same `commit_id`.

![Save an edit: commit, upload missing blocks, commit again](diagrams/case36_source_11_03.svg)

*The first commit finds missing blocks; the Block service verifies, stores and signs receipts; the second commit pins new blocks and runs one short transaction.*

<details>
<summary><strong>Flow 2 — Another device catches up (read path)</strong></summary>

1. **B → WS gateway:** subscribe `{501: 1838}`; gateway joins `sub:ns:501` in Redis.
2. **DB → Kafka:** Debezium emits (501, 1842).
3. **Notifier:** coalesce (≤ 1/ns/s), find gateways, `ping(501, 1842)`; phones get silent APNs/FCM.
4. **Gateway → B:** “501 changed @1842”.
5. **B → Metadata:** `GET /v1/changes?cursor=1838&want_seq=1842` from cache or replica; a replica behind 1842 → primary, so no ping is wasted → 1839–1842 + read tokens.
6. **B → Block service:** fetch blocks missing locally.
7. **B:** temp file, verify, fsync, rename, save cursor 1842; a crash replays idempotently.

![Another device catches up: ping, pull from cursor, fetch missing blocks](diagrams/case36_source_11_04.svg)

*A ping only says “go pull”: the device reads the journal after its cursor and fetches missing blocks. A trimmed journal returns 410 and the device re-lists.*

</details>

<details>
<summary><strong>Flow 3 — Async pipeline after a commit</strong></summary>

1. **Kafka** `ns-changes`: at-least-once, so consumers dedupe by (ns\_id, seq).
2. **Previews:** 256 / 1024 px → blob store → CDN; retry topics, DLQ after 3, generic icon.
3. **Scanner:** executables, archives, Office; a bad verdict (via Metadata) blocks sharing.
4. **Indexer:** small-doc text → OpenSearch; delete on trash.
5. **Quota:** applies `size_delta` only for a newer seq; a nightly recompute fixes drift.
6. **Cleanup:** Retention nightly, Block GC weekly (Deep dive E).

</details>

<details>
<summary><strong>Flow 4 — Share a folder, then remove a member</strong></summary>

1. **Share folder 9001:** Metadata makes it namespace 777 (rows move, bytes don’t), leaving a mount node in ns 501; big folders run as a resumable job.
2. **Sharing → Accounts DB:** members + outbox row in one transaction → `acl-changes` → mount nodes in invitees’ roots.
3. **Remove:** delete the row, bump `acl_version`, drop the Redis ACL entry *before* replying → `unmount` → devices drop the folder. Old read tokens die in 15 min and cover only versions they could see.

</details>

<details>
<summary><strong>Flow 5 — Recovery: offline edits collide, a reply is lost, a cursor is trimmed</strong></summary>

1. **A and B** edit *plan.docx* offline on rev 6.
2. **A commits** (`a1`) → rev 7, seq 1842; reply lost. Retry `a1` → row has `last_commit_id = a1` → same answer.
3. **B commits** on rev 6 → `409 rev` → new node “plan (B’s conflicted copy 2026-11-18).docx” → seq 1843.
4. **Converge:** B pulls 1842–1843 and rev 7’s blocks; A is pinged, pulls 1843.
5. **Trimmed cursor:** 1200 &lt; `min_seq` 5000 → `410 reset`. Page `/v1/list`; page 1 gives `start_seq` S, read *before* the scan; replay from S. Entries carry full state, so overlap is safe.
6. **Planner** merges with the old synced tree: one side changed → copy it; both → conflicted copy; server delete vs local edit → re-upload. A local file is deleted only if it equals the synced version.

![Two offline edits collide and a reply is lost: same answer on retry, loser becomes a copy](diagrams/case36_source_11_05.svg)

*Same commit\_id → the stored answer, never a second revision. The stale writer gets 409 and makes a conflicted copy.*

</details>

## 11.8 Deep dives

<details>
<summary><strong>A. Chunking, delta sync and dedupe</strong></summary>

> **Example** Ravi’s save of *plan.docx* changes only block 2, so only h2 is uploaded. A 64 MB file with one byte inserted at 10 MB is harder: with fixed 4 MB blocks 15 of its 17 blocks come out new; with content-defined chunks only 1 does.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><b>Fixed 4 MB ✓ default</b></td><td>Simple; matches Dropbox’s content_hash; most saves rewrite the file anyway</td><td>A 1-byte insert shifts all later blocks</td></tr>
<tr><td><b>Content-defined ✓ big in-place files</b> (rolling hash picks cuts)</td><td>An insert changes 1–2 chunks</td><td>More CPU; all clients must cut identically</td></tr>
<tr><td>rsync diff inside a block</td><td>Tiny uploads</td><td>Server rebuilds blocks; CPU both sides</td></tr>
<tr><td>256 KB blocks</td><td>Finer dedupe</td><td>16× more index entries</td></tr>
</table>

Content-defined (min 256 KB, avg 1 MB, max 4 MB) for VM images, databases, PSDs; max 4 MB keeps one block model. FastCDC (ATC ’16) is ~10× faster than Rabin at nearly the same dedupe. Simplified:

```
import java.util.*;

/** Content-defined chunking with a Gear rolling hash (simplified FastCDC). */
final class GearChunker {
    private static final long[] GEAR = new long[256];
    static {                                         // fixed table: every client must use the same seed
        SplittableRandom r = new SplittableRandom(0x5EEDL);
        for (int i = 0; i < 256; i++) GEAR[i] = r.nextLong();
    }
    private final int min, avg, max;
    private final long maskHard, maskEasy;           // top bits of h depend on the last ~64 bytes

    GearChunker(int min, int avg, int max) {         // avg must be a power of two
        this.min = min; this.avg = avg; this.max = max;
        int bits = Integer.numberOfTrailingZeros(avg);
        maskHard = ((1L << (bits + 2)) - 1) << (64 - bits - 2);   // before avg: cut less often
        maskEasy = ((1L << (bits - 2)) - 1) << (64 - bits + 2);   // after avg: cut more often
    }

    /** End offsets of each chunk. The same bytes always give the same cuts. */
    List<Integer> cuts(byte[] data) {
        List<Integer> out = new ArrayList<>();
        int start = 0;
        while (start < data.length) {
            int end = Math.min(start + max, data.length);
            int cut = end;
            long h = 0;
            for (int i = Math.min(start + min, end); i < end; i++) {
                h = (h << 1) + GEAR[data[i] & 0xFF];
                long mask = (i - start < avg) ? maskHard : maskEasy;
                if ((h & mask) == 0) { cut = i + 1; break; }
            }
            out.add(cut);
            start = cut;
        }
        return out;
    }
}
```

Tested: 64 MB of random data, one byte inserted at 10 MB. Fixed 4 MB → **15 of 17** blocks new; this chunker (~58 chunks, ~1.1 MB avg) → **1**.

**Dedupe leak:** a Dropbox client that merely *claimed* a hash got someone else’s block (USENIX Security 2011), and “already exists” reveals who stores a file. So we ask for any block the **namespace** hasn’t proven it owns (`ns_blocks` or a receipt); cross-user dedupe stays inside the Block service. Cost: one upload per namespace; BYOK tenants dedupe only within the tenant.

</details>

<details>
<summary><strong>B. Commit protocol and the per-namespace journal</strong></summary>

> **Example** Laptop A’s commit on rev 6 locks node 88123, copies rev 6 into `versions`, takes seq 1842 from namespace 501’s counter and appends the journal row, all in one short transaction. If the reply is lost, the retry with the same `commit_id a1` gets back the stored `{rev 7, seq 1842}`, never a rev 8.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Global log</td><td>One cursor per device</td><td>Global bottleneck</td></tr>
<tr><td>Per-file ETags, clients poll</td><td>No ordering service</td><td>“Changed since X?” needs a scan; moves not atomic</td></tr>
<tr><td><b>Per-namespace journal ✓</b></td><td>Gapless, ordered, one shard</td><td>~500–1k commits/s per namespace</td></tr>
</table>

**One short transaction:** lock the node row and check `rev` → old rev into `versions` → new hashes into `ns_blocks` → bump `namespaces.last_seq` (last lock) → update the node → append the journal row.

<details>
<summary><strong>Show the commit transaction (SQL)</strong></summary>

```
BEGIN;                                        -- READ COMMITTED: row locks do the work
SELECT rev, seq, size, blocklist, last_commit_id FROM nodes
 WHERE ns_id = $1 AND node_id = $2 AND state = 0 FOR UPDATE;
-- app: last_commit_id = commit_id → return stored {rev, seq} · rev ≠ parent_rev → 409 · else go on
INSERT INTO versions (ns_id, node_id, rev, size, blocklist, device_id, expires_at)
VALUES ($1, $2, 6, $old_size, $old_blocks, $dev, now() + $plan_window);   -- 30/180/365 d
INSERT INTO ns_blocks SELECT $1, h FROM unnest($hashes::bytea[]) h ON CONFLICT DO NOTHING;
UPDATE namespaces SET last_seq = last_seq + 1 -- LAST lock: it serialises the namespace
 WHERE ns_id = $1 RETURNING last_seq;         -- until COMMIT, so only tiny writes follow → 1842
UPDATE nodes SET rev = 7, seq = 1842, size = $size, blocklist = $blocks, last_commit_id = $cid
 WHERE ns_id = $1 AND node_id = $2;           -- row already locked above
INSERT INTO journal (ns_id, seq, node_id, op, rev, parent_id, name, size, size_delta, blocklist, commit_id)
VALUES ($1, 1842, $2, 'edit', 7, $parent, $name, $size, $size - $old_size, $blocks, $cid);
COMMIT;
```

</details>

- **Gapless, ordered:** counter and journal row commit together; the lock makes commits visible in seq order, as logical decoding emits them.
- **No deadlocks:** node rows first (batches in node\_id order), namespace row last; folder moves first take `pg_advisory_xact_lock(ns_id)`, so cycle checks can’t race.
- **Lost reply:** the node row keeps `{rev, seq}` of its last `commit_id`; older ones are found in the journal.
- **Cross-namespace move** (two shards) = saga on plain Postgres (Dropbox instead added 2PC to Edgestore): record in source → insert in target with `commit_id = move_id`, no bytes moved → trash source as `moved_out`. A sweeper resumes; briefly in both, never neither.

</details>

<details>
<summary><strong>C. Client sync engine and conflicts</strong></summary>

> **Example** Ravi edits *plan.docx* offline on both laptops, both on rev 6. A commits first and gets rev 7; B’s commit gets `409 rev`, so B saves its version as a new file, “plan (B’s conflicted copy 2026-11-18).docx”. Both edits survive, and both laptops end up with both files.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Last writer wins</td><td>Simple</td><td>Silently loses edits</td></tr>
<tr><td>Auto-merge (OT / CRDT)</td><td>No duplicates</td><td>Only formats we understand (<a data-case-target="d-collab_editor" href="#content/35_system_design_cases_realtime">#4</a>)</td></tr>
<tr><td><b>Conflicted copy ✓</b></td><td>Never loses data; any file type</td><td>User sees two files</td></tr>
</table>

Dropbox’s Nucleus keeps **three trees**: **remote** (server at cursor), **local** (disk), **synced** (the merge base). One side changed → copy it; both → rules below. Stable node ids make rename + edit two mergeable changes.

<table>
<tr><th>Conflict</th><th>Rule</th><th>Result</th></tr>
<tr><td>Edit vs edit</td><td>Second commit gets 409</td><td>“plan (Laptop’s conflicted copy 2026-11-18).docx”</td></tr>
<tr><td>Edit vs delete</td><td>Edit wins</td><td>File returns with the edit</td></tr>
<tr><td>Rename vs edit</td><td>Loser’s 409 rebased on the new rev</td><td>Both apply</td></tr>
<tr><td>Rename vs rename</td><td>First commit wins</td><td>Loser takes the server name; no copy</td></tr>
<tr><td>Two moves make a cycle</td><td>Ancestor walk under move lock</td><td>Second gets 409 cycle; client undoes</td></tr>
<tr><td>Delete folder vs add file</td><td>Never delete unsynced work</td><td>Folder restored with the file</td></tr>
</table>

The planner is a pure function of the trees, so random-seed fuzzing replays any failure; Dropbox runs tens of millions of such tests nightly.

</details>

<details>
<summary><strong>D. Change notification for 50M connected devices</strong></summary>

> **Example** If 50M desktops polled every 60 s, that would be ~830k requests/s, nearly all “nothing new”. Instead each one waits on a WebSocket, and a commit in namespace 501 costs at most one ping per second to the gateways that watch 501. A 100k-member team folder’s pings are spread over 2–5 s, and their identical `/changes` calls hit one cached page.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Poll every 60 s</td><td>Stateless</td><td>~830k req/s of “nothing new”; 30 s average delay</td></tr>
<tr><td>Long-poll (Dropbox: 30–480 s + ≤ 90 s jitter)</td><td>Plain HTTP</td><td>Reconnect after every change</td></tr>
<tr><td><b>WebSocket ✓</b></td><td>Instant, cheap idle</td><td>Stateful; reconnect storms</td></tr>
<tr><td><b>APNs / FCM ✓ phones</b></td><td>Works while the app sleeps</td><td>Best-effort, OS-throttled</td></tr>
</table>

Long-poll is the fallback. Redis maps namespace → gateways, not devices. A 100k-member folder’s pings are paced over 2–5 s; its identical `/changes` calls hit one cached page. Idle clients still pull every few minutes, so a lost ping only delays sync.

</details>

<details>
<summary><strong>E. Block GC that can never delete a live block</strong></summary>

> **Example** Ravi’s trashed video passes its recovery window and the Retention job purges it. In the next weekly snapshot nothing references its blocks, so each is marked DELETING (not pinned for over a day) and purged 7 days later. If someone commits a file with one of those blocks in between, the pin fails → `need_blocks` → the upload makes it LIVE again.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Sync refcount</td><td>Instant reclaim</td><td>Cross-store write on the commit path; one extra −1 loses data</td></tr>
<tr><td>Async refcount (from the stream)</td><td>Off the commit path</td><td>Drifts; still needs a checker</td></tr>
<tr><td><b>Mark-and-sweep + pin lease ✓</b></td><td>Self-correcting</td><td>Reclaim takes weeks</td></tr>
</table>

1. **Snapshot S:** each shard exports hashes of live and trashed nodes and unexpired versions (blocklist objects expanded) from one REPEATABLE READ snapshot on an export replica; the Block index too.
2. **Spark anti-join** → unreferenced blocks created before S − 1 day.
3. **Mark** DELETING only if `state = LIVE` and `last_pinned < S − 1 day`.
4. **Purge** 7 days later if still DELETING; bucket versioning keeps bytes 7 more days.

- **Why safe:** commits pin each *newly* referenced hash (copies, moves, restores pin all); pins older than 1 h are refused, so anything referenced after S was pinned after S − 1 h and is skipped.
- **Carried-over hashes** stay referenced (the old rev moves to `versions` in the same transaction), so a 1-block edit of a 50 GB file pins 1 hash, not 12,800.
- **Race:** pinning a DELETING block fails → need\_blocks → the upload revives it.
- **Rails:** abort if candidates &gt; 0.5% or an export is missing; sample-check primaries first.

</details>

## 11.9 Edge cases

> **Remember:** three ideas handle most of these: **only the server’s rev and seq decide the order** (a stale write gets 409 and becomes a conflicted copy), **every write is safe to retry** (the same `commit_id`, blocks named by their hash), and **never delete what someone may still need**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Conflicts and retries</td></tr>
<tr><td>★ Offline edits on two devices</td><td>Both commit on rev 6</td><td>Second gets 409 → conflicted copy; both devices get both</td></tr>
<tr><td>★ Commit timeout</td><td>Did rev 7 happen?</td><td>Retry same <code>commit_id</code> → stored result, or find it in the journal</td></tr>
<tr><td>File changes during upload</td><td>Blocklist ≠ disk</td><td>Re-stat size, mtime, file id; changed → drop, re-hash when quiet</td></tr>
<tr><td>Two users upload the same new block</td><td>Both write bytes</td><td>Separate object keys; put-if-absent picks one; the other is deleted</td></tr>
<tr class="grp"><td colspan="3">Names and folders</td></tr>
<tr><td>Trashed file holds the name</td><td>New “report.pdf” rejected</td><td>Partial unique index (<code>state = 0</code>); restore into a taken name → “report (restored).pdf”</td></tr>
<tr><td>Case-only names</td><td>Linux has Report.pdf and report.pdf</td><td><code>name_key</code> casefolds → 409; Linux renames its copy “(Case Conflict)”</td></tr>
<tr><td>Unicode NFC vs NFD</td><td>HFS+ decomposes “é”</td><td>Server stores NFC; client maps names; APFS is normalization-insensitive</td></tr>
<tr><td>Names illegal on Windows</td><td>“a:b.txt”, “CON.txt”, &gt; 260 chars</td><td>Allowed on server; Windows marks “can’t sync here”, never renames</td></tr>
<tr><td>Folder moved into its own child</td><td>Loop</td><td>Ancestor walk → 409 cycle; no shared folder inside another</td></tr>
<tr><td>Symlinks</td><td>Link to <code>/etc</code> or a loop</td><td>Never follow; sync the link if the OS allows, else skip and report</td></tr>
<tr class="grp"><td colspan="3">Big files, many files, quota</td></tr>
<tr><td>★ 50 GB – 2 TB file</td><td>12,800–477k blocks, 15 MB blocklist</td><td>8 parallel PUTs; resume via need_blocks; one final commit; &gt; 2,048 hashes → blocklist object</td></tr>
<tr><td>Millions of tiny files</td><td>Millions of requests</td><td><code>commit_batch</code> of 1,000; <code>blocks:batch</code> ≤ 8 MiB; ignore junk</td></tr>
<tr><td>Quota exceeded mid-upload</td><td>Blocks stored, commit 507</td><td>Client pauses, keeps the file local; orphan blocks GC’d</td></tr>
<tr class="grp"><td colspan="3">Sharing and permissions</td></tr>
<tr><td>Downgraded to viewer, edits pending</td><td>Commits get 403</td><td>Edits go to the user’s root as a conflicted copy; folder resyncs read-only</td></tr>
<tr><td>★ Removed from a shared folder</td><td>Must vanish everywhere</td><td>ACL cache dropped before replying; <code>unmount</code>; policy may wipe local copies</td></tr>
<tr class="grp"><td colspan="3">Devices and time</td></tr>
<tr><td>★ Offline for months</td><td>Cursor trimmed</td><td>410 → re-list from <code>start_seq</code> + three-tree merge</td></tr>
<tr><td>Device clock off by days</td><td>Newest-mtime-wins is wrong</td><td>Order only from server seq and rev; mtime is display-only</td></tr>
<tr><td>Watcher drops events</td><td>inotify <code>IN_Q_OVERFLOW</code></td><td>Rescan size, mtime, file id</td></tr>
<tr class="grp"><td colspan="3">Deleting safely</td></tr>
<tr><td>★ Ransomware mass edits</td><td>Encrypted files sync everywhere</td><td>&gt; 500 high-entropy edits in 5 min → pause device, alert, offer rewind</td></tr>
<tr><td>GDPR delete with shared blocks</td><td>Others use the blocks</td><td>Delete metadata, index docs, thumbnails; GC frees only unreferenced blocks</td></tr>
</table>

## 11.10 Scaling and bottlenecks

> **Remember:** bytes and metadata scale apart: add Block servers and storage for bytes, move logical shards for metadata. The hot spot is a **huge team namespace**; the biggest cost is **raw storage**.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>WS gateways</td><td>Memory per connection</td><td>More nodes, jittered reconnects</td><td>Regional cells; more on push</td></tr>
<tr><td>Metadata DB</td><td>Hot namespaces, disk</td><td>Move logical shards</td><td>Range-split transactional KV (Dropbox’s Panda)</td></tr>
<tr><td>Block service</td><td>NIC bandwidth</td><td>More nodes</td><td>Edge POPs</td></tr>
<tr><td>Blob store / index</td><td>Request fees, index cost</td><td>Hash-prefixed keys</td><td>1 GB containers, own erasure-coded store</td></tr>
</table>

- **Hot spots:** huge team namespaces → commit cap (429), batching, cached pages, splitting. Block keys are random.
- **Caches:** client block cache (biggest win), Redis pages and ACLs, CDN thumbnails, SSD cache of last-hour blocks (most re-reads come soon).
- **Multi-region:** home region per namespace; sync replica in another zone (RPO 0), async in a paired region (seconds); blocks copy within ~1 s (as Magic Pocket). Devices re-commit what failover lost. Active-active (Spanner) only if zero RPO is required.
- **Cost:** raw storage, egress, request fees, metadata SSDs.

## 11.11 Failures and recovery

> **Remember:** the journal is the truth, so a lagging stream or a lost ping only makes sync late; an acked commit survives a zone loss; and deletes are slow on purpose (trash, 7 days in DELETING, bucket versioning), so a bad client or a GC bug can be undone. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Storage and databases</td></tr>
<tr><td>★ Metadata shard primary</td><td>Commits fail ~10–30 s</td><td>Health, error rate</td><td>Promote sync replica; retry same <code>commit_id</code>; CDC resumes from PG 17 failover slots, consumers dedupe</td></tr>
<tr><td>★ Whole region</td><td>Its namespaces can’t commit</td><td>Regional health</td><td>Promote paired region; devices re-commit. A repair sweep finds recent blocks that lagged (~1 s): re-request from devices, or copy when the region returns</td></tr>
<tr><td>Blob store slow</td><td>Slow transfers</td><td>p99, 5xx</td><td>Backoff, hedged reads from the paired copy</td></tr>
<tr><td>Bit rot</td><td>Download fails verify</td><td>SHA-256 on read; scrubbers</td><td>Rebuild from erasure fragments or other region</td></tr>
<tr class="grp"><td colspan="4">Change stream and pings</td></tr>
<tr><td>CDC / Kafka lag</td><td>Late pings, previews, search</td><td>Lag; commit→ping probe</td><td>Clients poll; scale consumers; journal is truth</td></tr>
<tr><td>WS gateway crash / deploy</td><td>250k reconnects</td><td>Reconnect rate</td><td>Jittered backoff; cursors resent; slow drains</td></tr>
<tr><td>Redis subscriptions</td><td>No pings</td><td>Ping success</td><td>Gateways re-register in ~1 min; polling covers</td></tr>
<tr><td>Hot journal page stampede</td><td>One shard flooded</td><td>Shard QPS spike</td><td>Single-flight, paced pings, replicas</td></tr>
<tr><td>Poison file in renderer</td><td>Partition stuck</td><td>Crash loop, lag</td><td>Sandbox limits; DLQ after 3</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>★ Bad client deletes files</td><td>Mass deletes sync</td><td>Trash spike per version</td><td>Kill switch; trash + rewind; staged rollout</td></tr>
<tr><td>★ GC marks live blocks</td><td>Possible data loss</td><td>Threshold, sampling</td><td>7-day DELETING (pins resurrect) + 7-day versioning + paired region</td></tr>
<tr><td>Bad shard-map push</td><td>Wrong shard queried</td><td>Shard asserts it owns <code>ns_id</code></td><td>Versioned, validated maps; rollback</td></tr>
</table>

## 11.12 Security, privacy and observability

> **Remember:** knowing a hash is never enough to read a block (a read token for that version is checked), every query is scoped by `ns_id`, and a trace carries the `commit_id` from client to DB.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>OAuth/OIDC + MFA, SAML SSO; 15-min JWTs; device refresh tokens revoked on unlink; every call checks the namespace role.</td></tr>
<tr><td>Downloads</td><td>Read token for a (ns, node, rev); the Block service checks the hash is in that version’s blocklist (cached: versions are immutable). Knowing a hash is never enough; linking one needs <code>ns_blocks</code> or a receipt.</td></tr>
<tr><td>Encryption</td><td>Queries scoped by <code>ns_id</code>; TLS 1.3; KMS envelope keys at rest; BYOK per tenant; secrets (incl. receipt HMAC key) in a rotating vault.</td></tr>
<tr><td>Abuse</td><td>Per-user/device/IP limits, link bandwidth caps, malware scans, CSAM hash matching, takedowns by hash.</td></tr>
<tr><td>Privacy</td><td>No names or content in logs; account deletion purges metadata, index, thumbnails, then GC; backups age out in 90 days; legal hold overrides; audit is WORM.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Commit success · latency</td><td>≥ 99.95% · p99 &lt; 300 ms</td></tr>
<tr><td>Commit → ping</td><td>p95 &lt; 2 s</td></tr>
<tr><td>10 MB edit synced</td><td>p95 &lt; 15 s</td></tr>
<tr><td>Downloads · lost blocks</td><td>99.99% · zero</td></tr>
</table>

Watch: commits/s, 409s, need\_blocks ratio, CDC lag (page &gt; 30 s), ping latency, Block Gbps, hash mismatches (page on any), GC candidates, files “stuck &gt; 1 h”. Traces carry `commit_id` from client to DB.

## 11.13 Trade-offs and alternatives

> **Remember:** we accept a visible conflicted copy and slow space reclaim (weeks) so that no edit and no live block is ever lost.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Block size</td><td>4 MB (+ CDC for big files)</td><td>256 KB</td><td>16× fewer index entries</td></tr>
<tr><td>Metadata store</td><td>Postgres by namespace</td><td>Spanner</td><td>Commits are one namespace; Spanner only for zero-RPO multi-region</td></tr>
<tr><td>Dedupe</td><td>Per-namespace upload, global storage</td><td>Global client-side</td><td>No hash-claim or existence leaks</td></tr>
<tr><td>Byte path</td><td>Block service</td><td>Pre-signed S3 PUTs</td><td>Verify, compress, receipts, throttle (pre-signed + SHA-256 checksum is a fine v1)</td></tr>
<tr><td>Conflicts</td><td>Conflicted copy</td><td>Last writer wins</td><td>Never lose work; binaries can’t merge</td></tr>
<tr><td>GC</td><td>Mark-and-sweep + pins</td><td>Refcounts</td><td>Counting bugs can’t delete data</td></tr>
<tr><td>Cross-ns move</td><td>Saga</td><td>2PC</td><td>Plain Postgres; 2PC if the store has it</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region, a few Postgres shards, one S3 object per block, fixed blocks, long-poll, conflicted copies, 30-day trash, image thumbnails, monthly GC</td><td>WebSockets + push, CDC pipelines, streaming sync (prefetch blocks before the commit), content-defined chunks, LAN sync, packed blocks on own storage, home regions, full-text search, ransomware rewind, Zanzibar-style ACLs</td></tr>
</table>

## 11.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not paths on S3 versioning?”</td><td>Renames lose identity, moves aren’t atomic, no cheap “changed since X?”, no dedupe.</td></tr>
<tr><td>“50 GB on a flaky link?”</td><td>12,800 idempotent PUTs, 8 at a time; resume via need_blocks; one atomic commit.</td></tr>
<tr><td>“New laptop, 1M files?”</td><td>Page <code>/v1/list</code> at one seq, then the journal; placeholders download on open; LAN sync from a colleague.</td></tr>
<tr><td>“Restore last week?”</td><td>Commit the old blocklist as a new rev; the version row kept its blocks alive.</td></tr>
<tr><td>“Search vs sharing?”</td><td>Docs carry <code>ns_id</code>; filter by current namespaces, so no reindex.</td></tr>
<tr><td>“Google Drive?”</td><td><code>changes.list</code> + page token; pushes only say “changed”. Zanzibar’s “zookies” stop a removed user seeing newer content.</td></tr>
<tr><td>“LAN sync?”</td><td>UDP broadcast on port 17500; blocks over HTTPS after proving namespace access.</td></tr>
<tr><td>“End-to-end encryption?”</td><td>Per-namespace keys wrapped per member; dedupe stays in the namespace; no server previews or search.</td></tr>
<tr><td>“Cassandra or MongoDB?”</td><td>Cassandra lacks multi-row transactions and unique constraints. MongoDB can (transactions, partial unique index with the shard key); Postgres is simpler, and Dropbox proved it on MySQL.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: file\_sync](diagrams/case36_source_11_06.svg)

*Interview board: requirements, estimates, API (left); architecture and one edit’s path from laptop A to B (middle); data model, deep dives, failures (right).*

</details>

Sources: [Dropbox content hash](https://www.dropbox.com/developers/reference/content-hash) · [Dropbox streaming sync](https://dropbox.tech/infrastructure/streaming-file-synchronization) · [Inside Magic Pocket](https://dropbox.tech/infrastructure/inside-the-magic-pocket) · [Testing sync at Dropbox (three trees)](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine) · [list\_folder/longpoll](https://docs.dropboxapi.com/dropbox-api/api-reference/user-endpoints/files/list-folder-longpoll) · [FastCDC](https://www.usenix.org/conference/atc16/technical-sessions/presentation/xia) · [Dark Clouds on the Horizon](https://www.usenix.org/conference/usenix-security-11/dark-clouds-horizon-using-cloud-storage-attack-vector-and-online-slack) · [Zanzibar](https://www.usenix.org/conference/atc19/presentation/pang)

<!-- source-case-end:d-file_sync -->

## 11.15 Additional practice checkpoints

### Whiteboard Rehearsal

Keep the existing four-chunk example. Under the commit arrow, write **base=N, key=u7,
all blocks durable and pinned**. Then draw GC trying to delete the new unreferenced block.

![File Sync & Storage (Drive / Dropbox) — whiteboard rehearsal sketch](diagrams/file_sync_whiteboard.svg)

**Retained whiteboard caveat:** content hashes name bytes, not owners; an "atomic commit"
arrow needs version, authorization, durability and upload-versus-GC predicates.

### Try It — the block exists, but may it be committed?

At 09:00 both devices A and B read file F v3=`[h0,h1,h2,h3]`. A edits h2 and opens
intent `u7`, pinning `[h0,h1,h2a,h3]`. At 09:01 h2a is durable with refcount 0; GC runs.
At 09:02 A commits with base=3 and key=u7; the response is lost. At 09:03 B commits its
different edit with base=3 and key=u8.

**Predict:** may GC delete h2a at 09:01, and what must the registry check?

**Solve:** what do A's retry and B's commit return? Which bytes remain protected?

**Check:** another account knows the SHA-256 of h2a. Does that authorize reuse or download?

<details>
<summary>Show worked answer</summary>

No: A's live upload pin protects h2a despite refcount zero. GC must atomically check zero
references **and** no pins before marking a particular generation deleting; commit and pin
creation use the same authority.

A's retry returns the previously committed **v4** from key u7, not a new v5 and not a
false base conflict. B's base=3 fails because head=4; preserve B's local edit as a conflict
copy through a new authorized commit. All blocks referenced by v3 and v4 remain protected
while those versions are retained; abandoned uploads lose pins only after expiry/recovery.

No. Hash knowledge proves neither ownership nor authorization. Scope and file/version ACLs
gate existence checks, reuse and reads. Deterministic encryption does not remove this boundary.

</details>

---

<a id="cs12"></a>
<a id="d-url_shortener"></a>

# Case 12 — URL Shortener (TinyURL)

> **Google priority:** ★★ · **Difficulty:** Easy · **Frequency:** Very common · **Time budget:** ~25 min

> **Study focus:** Ch 36 · Read-heavy

> **In short:** A lookup from short code to long URL that answers in milliseconds, billions of times a month, for years. Hard parts: **7-character codes** that are unique without a database check and hide their order; cached redirects still **killable everywhere within 2 minutes**; **counting every click**, CDN hits too, without slowing redirects.

> **In plain words:** Like a coat check. The attendant (**Link service**) tears the next ticket off a numbered roll (**Ticket DB**) and logs it in the ledger (**DynamoDB**). The runner (**Redirect svc**) checks the rack of popular coats by the door (**CDN**, **Redis**) before the ledger; a clerk (**Flink**) tallies visits later.

> **Say this first:** “Reads beat writes 100 to 1, so redirects come first: CDN, then each server’s memory, then Redis, then DynamoDB. Servers reserve ids in blocks of a million, and a keyed shuffle turns each id into a unique 7-character code that hides the order. Clicks are counted later, off that path. A 90-second cache limit lets a bad link die everywhere within 2 minutes.”

### Words to know

| Term | Meaning |
|---|---|
| Keyed shuffle | a secret, reversible scramble (Feistel): ids map one-to-one to numbers, in no visible order |
| p99 / p95 | 99% (or 95%) of requests are faster than this time |
| L1 | each Redirect server’s own memory cache (5 s), in front of the shared Redis |
| Base62 | writing numbers with 0–9, A–Z and a–z; 7 characters give 3.5 trillion codes |
| Conditional write | a write that succeeds only if a check holds, e.g. “alias still free” |
| DynamoDB stream | a 24 h log of every change to the links table |
| Idempotency key | an id sent with a create; a retry with the same key gets the first answer |
| GSI | an extra index DynamoDB maintains, e.g. links by owner or by expiry day |
| JWKS | Auth’s public keys; the gateway checks tokens with them, without calling Auth |

## 12.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Shorten</b> an http/https URL to <code>sho.rt/aZ3kP9q</code></td><td><b>Scale:</b> 500M links/month, <b>50B redirects/month</b> (100:1), kept 10+ years</td></tr>
<tr><td><b>Redirect:</b> <code>GET /{code}</code> → the long URL</td><td><b>Latency:</b> redirect <b>p99 ≤ 20 ms</b> at origin, p95 ≤ 100 ms worldwide</td></tr>
<tr><td><b>Custom alias</b> (<code>sho.rt/spring-sale</code>), optional expiry</td><td><b>Availability:</b> redirects 99.99% (4.3 min/month) · creates 99.9%</td></tr>
<tr><td><b>Owners</b> list, disable, delete; codes never reused</td><td><b>Durability:</b> no created link lost (seconds at risk if the write region dies: async replication)</td></tr>
<tr><td><b>Click stats</b> by day, country, referrer, device</td><td><b>Freshness:</b> stats ≤ 60 s (p95) · <b>takedown in every cache &lt; 2 min</b></td></tr>
<tr><td><b>Safety:</b> block malware/phishing at create and later; abuse reports</td><td><b>Correctness:</b> zero code collisions, ever</td></tr>
<tr><td><i>Nice:</i> branded domains, editable destination, QR codes, bulk API, search</td><td><b>Privacy:</b> raw IPs only in a 7-day buffer · GDPR erasure ≤ 30 days</td></tr>
</table>

Out of scope: billing, link-in-bio pages, A/B or geo routing, campaign tools. **Ask:** counter or breakdowns? editable destinations? (an analytics (OLAP) store or just a counter; permanent 301 or temporary 302) · anonymous creates? same URL twice → same code, per user or global? · must creates survive a region outage? EU residency for clicks?

## 12.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Creates</b></td><td>500M a month ≈ <b>190/s</b> (peak ~1,000/s)</td><td>one write region, a few pods</td></tr>
<tr><td><b>Redirects</b></td><td>50B a month ≈ <b>19k/s</b> (peak ~100k/s; one viral link ≤ 50k/s)</td><td>layered caches, a hot-key plan</td></tr>
<tr><td><b>Code length</b></td><td>60B links in 10 years; 62^7 = 3.5T codes → <b>7 characters</b>, 1.7% used</td><td>a random guess finds a real link 1 time in 60 (matters for private links)</td></tr>
<tr><td><b>Link storage</b></td><td>~500 B per link × 6B links a year → <b>30 TB in 10 years</b></td><td>a partitioned key-value store</td></tr>
<tr><td><b>Hot cache</b></td><td>~200M links clicked a day × ~250 B ≈ <b>50 GB</b></td><td>4 Redis primaries × 16 GB + replicas</td></tr>
<tr><td><b>Database reads</b></td><td>the CDN takes ~50%, Redis 95% of the rest → <b>≤ 2.5k reads/s</b> at peak</td><td>tiny for DynamoDB: never the bottleneck</td></tr>
<tr><td><b>ID blocks</b></td><td>a 1M-id block lasts <b>~17 min</b> at peak; servers fetch the next one when half is used</td><td>the Ticket DB can be down 30+ min unnoticed</td></tr>
</table>

<details>
<summary><strong>The full maths (10 rows: also click events, ClickHouse, bandwidth…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Creates</b></td><td>500M ÷ 2.6M s/month ≈ <b>190/s</b>, peak ~1,000/s</td><td>one write region, a few pods</td></tr>
<tr><td><b>Redirects</b></td><td>50B ÷ 2.6M s ≈ <b>19k/s</b>, peak ~100k/s; one viral link ≤ 50k/s</td><td>layered caches, a hot-key plan</td></tr>
<tr><td><b>Code length</b></td><td>60B links in 10 years: 62^6 = 56.8B too few; 62^7 = 3.52T → 1.7% used</td><td><b>7 chars</b>; a random guess hits 1 in 60 (matters for private links)</td></tr>
<tr><td><b>Link storage</b></td><td>~500 B/item (URL ~150 B + attribute names) × 6B/year = <b>3 TB/year, 30 TB in 10</b> (Bitly: ~40B links in 26 TB)</td><td>a partitioned key-value store</td></tr>
<tr><td><b>Hot cache</b></td><td>assume 200M links clicked/day × ~250 B ≈ <b>50 GB</b></td><td>4 Redis primaries × 16 GB + replicas</td></tr>
<tr><td><b>DB reads</b></td><td>CDN takes ~50%, Redis 95% of the rest → ≤ 2.5k misses/s × 0.5 RRU ≈ <b>1.3k RRU/s</b></td><td>the database is never the bottleneck</td></tr>
<tr><td><b>ID blocks</b></td><td>1M ids at 1,000/s ≈ a block per 17 min; prefetch at 50% → ≥ 0.5M ids per pod (≥ 30 min at peak, 4 pods)</td><td>one Postgres row per region; minutes of downtime go unnoticed</td></tr>
<tr><td><b>Click events</b></td><td>(100k/s CDN log lines + 50k/s origin events) × ~500 B (assumed) = 75 MB/s peak, ~1.2 TB/day</td><td>Kafka: 48 partitions, 6 brokers, 7 days ≈ 9 TB × 3</td></tr>
<tr><td><b>ClickHouse</b></td><td>50B rows/month × ~25 B (assumed) ≈ 1.25 TB/month; raw kept 90 days</td><td>3 shards × 2 replicas</td></tr>
<tr><td><b>Bandwidth</b></td><td>100k/s × 400 B = 40 MB/s</td><td>cheap; CDN fees and cache memory dominate</td></tr>
</table>

</details>

## 12.3 Approach — the key ideas

- **Read path first:** browser ≤ 90 s → CDN ≤ 60 s → L1 memory 5 s → Redis ≤ 24 h (never past expiry) → DynamoDB. Purges are fast; time limits cap staleness.
- **Unique codes, no check:** each server takes a block of 1M ids in one atomic database update. A keyed shuffle scrambles each id, and base62 writes it as 7 characters.
- **Aliases can’t clash:** an alias is never exactly 7 letters/digits, so it can’t equal a generated code; a conditional write settles two claims at once.
- **One writer, one change stream:** only Link-service code writes links. Each region relays its DynamoDB stream into its own Kafka, so no service writes to both (no dual writes).
- **Analytics off the hot path; safety in layers:** blocklist at create, deep scan, daily re-scan, reports, takedown.

## 12.4 High-level design

![High-level design: url\_shortener](diagrams/case36_source_12_01.svg)

*Read it left to right: create on top (①–③), redirect below (④–⑤), clicks counted off the hot path (⑥), every link change fans out from the stream (⑦). The red numbers match the walk-through below.*

**Example walk-through:** workspace `ws_8812` shortens its spring-sale page for a mail campaign; then a shopper clicks the short link.

1. **SDK → API gateway → Link service:** `POST /v1/links` with the spring-sale URL and an idempotency key; the gateway checks the token and quota.
2. **Link service:** checks the blocklist, takes the next id from its **Ticket DB** block and shuffles it into `aZ3kP9q`, with no database check.
3. **Link service → DynamoDB:** one transaction writes the link, dedupe and idempotency rows, then answers `201 sho.rt/aZ3kP9q`. A retry never makes a second link.
4. **Shopper → GeoDNS + CDN:** `GET sho.rt/aZ3kP9q` reaches the nearest healthy region. A CDN copy ≤ 60 s old answers; its log line is the click.
5. **CDN miss → Redirect svc:** memory (L1), then **Redis**, then the local **DynamoDB** replica. The link is ACTIVE: `301`, kept by browsers for 90 s.
6. **Click counted off the hot path:** the CDN log or click event goes to Kafka; **Flink** dedupes, swaps the IP for a country and loads **ClickHouse**.
7. **Link changes:** every write streams to the **Safety scanner** and **Invalidator**. A phishing verdict makes it BLOCKED; the Invalidator updates our caches within 2 min.

<details>
<summary><strong>Every part in detail: the full diagram and a 21-part table</strong></summary>

![URL shortener: create, redirect, count clicks, take down](diagrams/case36_source_12_02.svg)

*Redirects skip the API stack. Creates are one DynamoDB transaction. Link changes flow DynamoDB stream → Kafka → invalidator, scanner, sweeper; CDN logs and origin clicks feed Flink → ClickHouse.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Clients + SDK</td><td>Browsers follow redirects. The SDK creates links and retries with the <b>same <code>Idempotency-Key</code></b>, jittered backoff and <code>Retry-After</code>.</td><td>A timed-out create can retry without making a second link.</td><td>Keeps in-flight keys</td></tr>
<tr><td>GeoDNS + CDN</td><td>Routes users to the nearest healthy region. Caches 3xx answers ≤ 60 s by host + path. Its WAF (web application firewall) limits 404s and challenges bots. Real-time logs record every click it serves.</td><td>Answers most redirects and viral spikes before they reach us.</td><td>CloudFront / Fastly / Cloudflare · PoPs + origin shield</td></tr>
<tr><td>API gateway</td><td>Front door for <code>/v1</code> (redirects bypass it): TLS, JWT or API-key check, workspace quotas.</td><td>Auth and limits in one place.</td><td>Envoy, stateless · quotas: <a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a></td></tr>
<tr class="grp"><td colspan="4">Services</td></tr>
<tr><td>Redirect service</td><td>The hot path: host + path → L1 → Redis → DynamoDB. Checks status and expiry, answers 301/302/404/410 or a warning page, then emits a click event.</td><td>No auth, no writes: it scales and fails alone.</td><td>Stateless, ~10k req/s per pod · owns only L1</td></tr>
<tr><td>Alias policy</td><td>Vets a custom alias: format, reserved words (<code>api</code>, <code>login</code>…), profanity, brand protection.</td><td>T&amp;S and legal change these rules weekly.</td><td>Stateless · word lists</td></tr>
<tr><td>Link service</td><td>Creates, edits, deletes: normalizes and validates the URL, checks the blocklist, dedupes, turns an id into a code, writes in one transaction. Also applies status changes.</td><td>A single writer means no lost updates.</td><td>Stateless · owns links, dedupe, idempotency</td></tr>
<tr><td>Trust &amp; Safety</td><td>Reports go to a review queue; staff take down, reinstate and handle appeals; owners are emailed via <a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a>.</td><td>Humans decide hard cases; every action is audited.</td><td>PostgreSQL: cases + append-only <code>audit_log</code></td></tr>
<tr><td>Auth service</td><td>OIDC login, hashed API keys, 15-min JWTs. Publishes JWKS (public keys) so the gateway verifies tokens locally.</td><td>No auth call per request.</td><td>PostgreSQL (users, workspaces, keys) · read replicas</td></tr>
<tr><td>Stats API</td><td>Per-link and per-workspace analytics from ClickHouse; always adds the workspace filter; 30 s cache.</td><td>Nobody sees another owner's clicks.</td><td>Stateless</td></tr>
<tr class="grp"><td colspan="4">Data and streams</td></tr>
<tr><td>Redis cluster</td><td>L2 cache of {version, status, type, expiry, URL} plus negative entries; pub/sub tells pods to drop L1 copies.</td><td>Sub-ms reads keep 95% of misses off the database.</td><td>~50 GB · shards + replicas · <code>allkeys-lfu</code></td></tr>
<tr><td>DynamoDB</td><td>Source of truth for links, dedupe, idempotency. Streams give change data capture (CDC); replicas serve local reads.</td><td>ms key reads at 30 TB with no sharding work.</td><td>Global table · auto partition splits</td></tr>
<tr><td>Kafka <i>(per region)</i></td><td><code>link-events</code> (relayed from the region's DynamoDB stream), <code>clicks.raw</code> (mirrored to the analytics region by MirrorMaker 2), DLQs.</td><td>Replay; many consumer groups.</td><td>7 days · scales by partitions</td></tr>
<tr><td>Ticket DB <i>(ID allocator)</i></td><td>Hands out disjoint 1M-id blocks. A library in the Link service holds one and prefetches the next at 50%.</td><td>Unique ids with no per-create check.</td><td>Tiny Postgres per region, sync standby (Flickr-style) · one slice per region</td></tr>
<tr><td>ClickHouse</td><td><code>clicks_raw</code> (90 days) and rollups per link/day/country.</td><td>Sub-second GROUP BY over billions of clicks.</td><td>Columnar · ~4 TB · shards × replicas</td></tr>
<tr class="grp"><td colspan="4">Async workers</td></tr>
<tr><td>Cache invalidator <i>(every region)</i></td><td>On each link change: writes the stream's new image into Redis, <code>PUBLISH</code>es for L1, purges the CDN if status, destination or expiry changed. Retry, then DLQ.</td><td>Caches always follow the table.</td><td>Consumer group</td></tr>
<tr><td>Safety scanner</td><td>On <code>link.created</code>: Web Risk, domain reputation, sandboxed fetch, ML score → verdict. Daily re-scan; publishes the create-time blocklist.</td><td>Deep checks stay off the create path.</td><td>Worker pool, write region only · <code>url_verdicts</code></td></tr>
<tr><td>Web Risk API <i>(3rd party)</i></td><td>Google's unsafe-URL lists: hashed prefixes kept locally; full-hash lookup only on a match.</td><td>Commercial use needs Web Risk, not Safe Browsing.</td><td>Quota-bound</td></tr>
<tr><td>Lifecycle sweeper</td><td>Hourly: expires links via a sparse index, strips URLs after 30 days (keeps a tombstone), runs GDPR erasure.</td><td>Versioned writes like the API; DynamoDB TTL would delete the tombstone.</td><td>Link team's job · sharded queries</td></tr>
<tr><td>Click pipeline</td><td>Flink drops CDN misses, dedupes, labels bots, adds geo, visitor hash and workspace (per-task LRU; misses read DynamoDB), batches into ClickHouse, archives IP-free events to S3.</td><td>Clicks never slow redirects; no per-link state, so a viral link makes no hot task.</td><td>Flink · ≤ 48 tasks · event-id dedupe, 10 min</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Flags and config (TTLs, block size, word lists), discovery, secrets (the Feistel key).</td><td>Change behaviour without a deploy; header limits are also clamped in code.</td><td>Config + secrets manager</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Metrics, logs, traces, synthetic probes from 20+ places.</td><td>SLOs are measured at the edge.</td><td>—</td></tr>
</table>

</details>

## 12.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Links, dedupe, idempotency, verdicts</td><td>DynamoDB global table</td><td>ms reads at 30 TB, no sharding; conditions, transactions, Streams, replicas. <i>Not Bigtable</i> (Bitly's): no multi-row transactions · <i>Cassandra:</i> Paxos per alias, self-run · <i>sharded MySQL:</i> resharding and day-long backups drove Bitly off it.</td></tr>
<tr><td>ID blocks</td><td>PostgreSQL (tiny)</td><td>One serialized UPDATE per block. <i>Not etcd/ZooKeeper:</i> a quorum cluster for one write a minute.</td></tr>
<tr><td>Accounts, keys, cases, audit</td><td>PostgreSQL</td><td>Small, relational, ad-hoc queries. <i>Not DynamoDB:</i> an index per console question.</td></tr>
<tr><td>Hot links</td><td>Redis</td><td>Sub-ms, TTL, replicas, pub/sub. <i>Not Memcached:</i> no replicas, no pub/sub.</td></tr>
<tr><td>Link and click events</td><td>Kafka</td><td>7-day replay, many consumers. <i>Not Kinesis:</i> CDN logs land there and are bridged; one bus is simpler.</td></tr>
<tr><td>Click analytics</td><td>ClickHouse</td><td>Columnar GROUP BY, rollups filled on insert (MV), TTL. <i>Not</i> Druid/Pinot (more parts), Cassandra counters (no breakdowns, not idempotent), BigQuery (cost, latency per query).</td></tr>
<tr><td>Raw click archive</td><td>S3 Parquet, by day</td><td>Cheapest backfill source. <i>Runner-up:</i> Kafka tiered storage.</td></tr>
</table>

**links** · DynamoDB

PK `domain/code` (aliases lower-case) · find by owner (GSI byOwner) or by expiry day (sparse GSI byExpiry: only links that expire)

<table>
<tr><td>longUrl</td><td>the destination</td></tr>
<tr><td>urlHash</td><td>SHA-256 of the normalized URL</td></tr>
<tr><td>status</td><td>PENDING_SCAN, ACTIVE, WARN, BLOCKED, DISABLED, EXPIRED, DELETED</td></tr>
<tr><td>redirectType</td><td>301; 302 if editable</td></tr>
<tr><td>version</td><td>optimistic lock</td></tr>
<tr><td>expiresAt</td><td>checked on every redirect</td></tr>
</table>

**link\_dedupe · idempotency** · DynamoDB

PK `ownerId#urlHash` · PK `ownerId#Idempotency-Key`, TTL 24 h

<table>
<tr><td>code</td><td>existing link to return, or replay</td></tr>
<tr><td>requestHash</td><td>same key, new body → 422</td></tr>
</table>

Written in the same create transaction as `links`. Own table, because a GSI can't enforce uniqueness.

**id\_blocks** · Postgres

PK `region` · one row per region

<table>
<tr><td>next_id</td><td>first id of the next free block</td></tr>
<tr><td>range_end</td><td>end of the slice (1 of 8, ~440B ids)</td></tr>
</table>

**l:{domain/code}** · Redis

TTL min(1 day, time to expiry) · “no such code” (negative) entry 60 s

<table>
<tr><td>value</td><td>version | status | type | expiresAt | URL</td></tr>
<tr><td>loader</td><td>writes only if absent (<code>SET NX</code>): never overwrites a newer value</td></tr>
<tr><td>invalidator</td><td>always writes the new state (plain <code>SET</code>)</td></tr>
<tr><td>inval</td><td>broadcast (<code>PUBLISH</code>): every pod drops its L1 copy</td></tr>
</table>

**clicks\_raw** · ClickHouse

ORDER BY (workspace\_id, code, ts) · by day · TTL 90 days

<table>
<tr><td>event_id</td><td>dedupes replays</td></tr>
<tr><td>source</td><td>edge or origin</td></tr>
<tr><td>country, device</td><td>breakdowns (+ referrer)</td></tr>
<tr><td>visitor_hash</td><td>keyed IP /24 + UA + daily salt</td></tr>
<tr><td>is_bot</td><td>labelled, not deleted</td></tr>
</table>

**api\_keys · abuse\_cases · audit\_log** · Postgres

Own cluster, one schema per service

<table>
<tr><td>api_keys</td><td><code>key_hash UNIQUE</code></td></tr>
<tr><td>abuse_cases</td><td>index <code>(state, created_at)</code>: review queue</td></tr>
<tr><td>audit_log</td><td>INSERT-only</td></tr>
</table>

- **Hot spots:** `pk` is hashed, so even sequential codes spread (Feistel is for privacy; on range-sharded Bigtable it would also stop a hot tail). Viral codes are only read-hot; caches absorb that (one partition serves 3,000 read and 1,000 write units a second: RCU / WCU). Bulk workspaces use `ownerId#0..9`, byExpiry `day#shard`.
- **Retention:** links forever (~60 B tombstone after erasure) · idempotency 24 h · Redis ≤ 24 h · raw clicks 90 days · rollups for the link's life · Kafka 7 days · S3 13 months.

<details>
<summary><strong>Show full schemas (DynamoDB items + create transaction, Postgres DDL, Redis commands, ClickHouse DDL)</strong></summary>

```
// Table links. Partition key: pk. GSI = global secondary index. ("status", "version" are reserved words: use #s/#v.)
{ "pk": "sho.rt/aZ3kP9q",          // domain + "/" + code; aliases stored lower-case
  "longUrl": "https://example.com/spring-sale?utm_source=mail",
  "urlHash": "9f2c…e1",            // SHA-256 of the normalized URL
  "ownerId": "ws_8812", "createdAt": 1795023285,   // GSI byOwner: PK ownerId, SK createdAt → "my links"
  "expiresAt": 1797615285,         // optional, checked on every redirect
  "expiryBucket": "2026-12-18#07", // only when expiresAt is set → sparse GSI byExpiry for the sweeper
  "status": "ACTIVE",              // PENDING_SCAN | ACTIVE | WARN | BLOCKED | DISABLED | EXPIRED | DELETED
  "redirectType": 301, "version": 7 }   // 302 for editable links; version = optimistic lock

// Table link_dedupe: own table, because a GSI can't enforce uniqueness and is eventually consistent.
// Only plain creates (no alias, no expiry) use it; delete/expire removes the row in the same transaction.
{ "pk": "ws_8812#9f2c…e1", "code": "aZ3kP9q" }    // hash, not URL: partition keys max 2,048 bytes

// Table idempotency (TTL on purgeAt, 24 h). TTL deletes lazily, so the Put's condition is
// attribute_not_exists(pk) OR purgeAt < :now
{ "pk": "ws_8812#5b1c0e9a-…", "requestHash": "c41e…", "code": "aZ3kP9q", "purgeAt": 1795109685 }
```

```
Create = one TransactWriteItems in the write region; every Put sets ReturnValuesOnConditionCheckFailure=ALL_OLD:
  links + link_dedupe (plain creates only), each attribute_not_exists(pk), + idempotency (condition above)
CancellationReasons (with the old item, so no second read): dedupe → return existing link (200)
  idempotency → replay stored response · links → alias taken (409), or for a generated code a bug → alert, drop the block
Cost: 2 write capacity units (WCU) per item (prepare + commit) → 6 WCU per create → 6k WCU/s at peak,
      plus normal writes for the byOwner GSI and the 2 replica regions.
```

```
-- Ticket DB: one tiny PostgreSQL per region, synchronous standby
CREATE TABLE id_blocks (
  region    text   PRIMARY KEY,   -- one row: this region's slice, 1 of 8 disjoint slices of [0, 62^7), ~440B ids each
  next_id   bigint NOT NULL,      -- first id of the next free block
  range_end bigint NOT NULL,
  CHECK (next_id <= range_end));
-- The row lock serializes callers: no two get the same block.
UPDATE id_blocks SET next_id = next_id + 1000000
 WHERE region = 'us-east-1' AND next_id + 1000000 <= range_end
RETURNING next_id - 1000000 AS block_start;    -- zero rows = slice exhausted → page
-- Auth and T&S tables live in another Postgres cluster, one schema per service:
-- api_keys(key_hash UNIQUE, …), abuse_cases indexed on (state, created_at), INSERT-only audit_log.
```

```
# value = version|status|type|expiresAt|URL; TTL = min(1 day, time to expiry)
SET l:sho.rt/aZ3kP9q "7|A|301|1797615285|https://example.com/spring-sale" EX 86400 NX   # loader: NX, never overwrites
SET l:sho.rt/aZ3kP9q "8|B|0|1797615285|" EX 86400    # invalidator: new image from the stream, unconditional
SET l:sho.rt/zzzzzzz "0|-" EX 60 NX                  # negative entry; a later create overwrites it
PUBLISH inval l:sho.rt/aZ3kP9q                       # every Redirect pod drops its L1 copy
```

```
CREATE TABLE clicks_raw (           -- ReplicatedMergeTree on the cluster
  ts DateTime64(3), event_id String, workspace_id UInt64, code String,
  source Enum8('edge' = 1, 'origin' = 2), status UInt16,
  country LowCardinality(String), referrer_host LowCardinality(String), device LowCardinality(String),
  visitor_hash UInt64,               -- keyed hash of IP /24 + UA + daily salt; raw IP dropped
  is_bot UInt8
) ENGINE = MergeTree PARTITION BY toYYYYMMDD(ts)
ORDER BY (workspace_id, code, ts)    -- one link's clicks are contiguous
TTL toDateTime(ts) + INTERVAL 90 DAY;
```

</details>

## 12.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Public (no auth)</td></tr>
<tr><td><span class="m get">GET</span><code>/{code}</code></td><td>Redirect (example below); 302 + <code>no-store</code> if editable or PENDING_SCAN. HEAD is never counted</td><td>301 (302 if editable) · 404 · 410 gone · warning page if flagged</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/reports</code></td><td><code>{ shortUrl, reason }</code>; CAPTCHA + IP limit</td><td>202</td></tr>
<tr class="grp"><td colspan="3">Workspaces (JWT or X-API-Key)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/links</code></td><td>Create. Header <code>Idempotency-Key</code> (24 h). Optional <code>alias</code>, <code>expiresAt</code></td><td>201 new · 200 already exists · 409 alias taken · 422 rejected</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/links?limit=50&amp;cursor=…</code></td><td>My links, newest first (byOwner)</td><td>200 {items, nextCursor}</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/links/{code}</code></td><td>Edit, with <code>If-Match: "7"</code></td><td>200 · 412 changed · 422 blocked</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/links/{code}</code></td><td>Status DELETED; code never reused</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/links/{code}/stats</code></td><td><code>?from=…&amp;to=…&amp;groupBy=day,country</code></td><td>200 {series, freshAsOf}</td></tr>
<tr class="grp"><td colspan="3">Internal (gRPC)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>LinkAdmin.SetStatus</code></td><td><code>(pk, status, reason, expectedVersion)</code> from scanner and T&amp;S; audited</td><td>—</td></tr>
</table>

```
POST /v1/links                       Idempotency-Key: 5b1c0e9a-…
{ "longUrl": "https://example.com/spring-sale?utm_source=mail", "domain": "sho.rt",
  "expiresAt": "2026-12-18T00:00:00+05:30" }
→ 201 { "code": "aZ3kP9q", "shortUrl": "https://sho.rt/aZ3kP9q", "status": "ACTIVE" }

GET /aZ3kP9q
→ 301 Location: https://example.com/spring-sale?utm_source=mail
      Cache-Control: private, max-age=90       CDN-Cache-Control: max-age=60
```

<details>
<summary><strong>More API detail: every status code and the Kafka topics</strong></summary>

<table>
<tr><th>Call</th><th>Every answer it can give</th></tr>
<tr><td><code>GET /{code}</code></td><td>301 · 302 · 404 (CDN 60 s; aliases <code>no-store</code>) · 410 gone · 451 legal · 200 warning page (WARN: “continue”; BLOCKED: none)</td></tr>
<tr><td><code>POST /v1/links</code></td><td>201 · 200 existing · 400 not http(s) · 409 alias taken · 422 &gt; 8 KB, blocked, past expiry, key reused · 429 + <code>Retry-After</code>, <code>RateLimit-*</code></td></tr>
</table>

<table>
<tr><th>Kafka topic</th><th>Key · partitions</th><th>Carries</th><th>From → to</th></tr>
<tr><td><code>link-events</code></td><td><code>pk</code> · 12</td><td>type (CREATED, UPDATED, STATUS_CHANGED, EXPIRED, DELETED), pk, ownerId, status, version, urlHash, ts</td><td>Stream relay → invalidator, scanner, cleanup</td></tr>
<tr><td><code>clicks.raw</code></td><td><code>eventId</code> · 48</td><td><code>edge:&lt;CDN request id&gt;</code> or <code>origin:&lt;ULID&gt;</code>, ts, pk, source, edgeResult (Hit/Miss), status, ip, ua, referer</td><td>CDN logs, Redirect service → Flink</td></tr>
<tr><td><code>link-events.dlq</code> · <code>clicks.dlq</code></td><td>—</td><td>records that kept failing</td><td>→ ops, replay</td></tr>
</table>

</details>

## 12.7 Flows, step by step

**A. Create a short link**

![Create a short link (idempotent, no uniqueness check needed for generated codes)](diagrams/case36_source_12_03.svg)

*Create: one transaction, so a retry can never make a second link.*

1. **SDK** → `POST /v1/links` with a new `Idempotency-Key`; retries reuse it.
2. **Gateway** checks the JWT (cached JWKS from **Auth**) and the quota (else 429).
3. **Link service** normalizes (lower-case scheme/host, punycode (ASCII-only) host, drop default port and `#fragment`, percent-encode non-ASCII). Rejects non-http(s), &gt; 8 KB, our own domains, blocklist hits (422).
4. Alias → **Alias policy**. Else the next id from the pod's block, prefetching at 50% from the **Ticket DB**.
5. Shuffle the id into a code (`base62(feistel(id))`), then one transaction (`TransactWriteItems`) to **DynamoDB**; ACTIVE if trusted, else PENDING\_SCAN. Unknown outcome → retry with the same key.
6. Return 201; warm **Redis**, writing only if the key is absent (`SET NX`).
7. Stream → **Kafka** `link-events` → **Safety scanner** (flow D).

<details>
<summary><strong>B. Redirect</strong></summary>

![Redirect: CDN → L1 → Redis → DynamoDB, click recorded off the hot path](diagrams/case36_source_12_04.svg)

*Redirect: four cache layers before the database; the click event goes out after the response.*

1. **GeoDNS** → nearest healthy region; the **CDN** answers if its copy is ≤ 60 s old (its log line is the click).
2. Miss → **Redirect service** keys on Host + path; not exactly 7 letters/digits → alias → lower-case it.
3. L1 (5 s) → **Redis** → miss: one loader per key per pod (singleflight) reads the local **DynamoDB** replica and fills Redis with `SET … EX min(86400, time to expiry) NX`. Unknown → 60 s negative entry.
4. ACTIVE → 301, `max-age = min(90, time to expiry)` (302 + `no-store` if editable or PENDING\_SCAN) · EXPIRED/DISABLED → 410 · WARN/BLOCKED → warning page.
5. Click event → bounded buffer → **Kafka** (slow → hold 30 s, then drop and count). Redis down → DynamoDB behind a concurrency limiter.

</details>

<details>
<summary><strong>C. Click analytics</strong></summary>

1. **CDN** logs (e.g. CloudFront → Kinesis) are bridged into **Kafka** `clicks.raw`, next to origin events.
2. **Flink** drops edge Misses, dedupes, labels bots, maps IP → country + `visitor_hash`, drops the IP, adds `workspace_id` (per-task LRU; 60B pairs as Flink state would be &gt; 1 TB).
3. Six sink tasks (2 per shard) each write one ~80k-row batch per 5 s checkpoint (≈ 1 insert/s overall), tagged `insert_deduplication_token` = task + checkpoint id: a re-sent batch is dropped.
4. An MV (materialized view: an insert trigger) fills `clicks_daily` for the **Stats API**. Bad records → `clicks.dlq`; ClickHouse down → back-pressure, Kafka holds 7 days.

</details>

<details>
<summary><strong>D. Safety scan, takedown and expiry</strong></summary>

![Takedown: one status write fans out to every cache layer](diagrams/case36_source_12_05.svg)

*Takedown: one conditional write, fanned out to Redis, every L1 and the CDN; TTLs bound staleness if purges fail.*

1. **Scanner** on `link.created` (reusing a verdict ≤ 24 h old per `urlHash`): Web Risk lists and API, domain age, sandboxed fetch (≤ 5 redirects), ML score.
2. Verdict → **Link service** `SetStatus(…, expectedVersion)`; **T&amp;S** staff use the same call; both audited.
3. Each region's **invalidator**: `SET` the new state (version 8, BLOCKED) in Redis, `PUBLISH inval`, purge the CDN (retry, then DLQ). Each region purges after its own Redis update, so the last purge follows the slowest region: no stale CDN refill.
4. T&amp;S emails the owner an appeal link. A daily job re-scans links clicked in the last 7 days.
5. **Expiry**, same path: the hourly **sweeper** sets EXPIRED via byExpiry (version-checked); 30 days later it strips `longUrl`.

</details>

<details>
<summary><strong>E. Region failure</strong></summary>

1. Region A fails health checks → **GeoDNS** moves users to B and C in 1–2 min; the **CDN** keeps serving cached redirects.
2. B and C serve from their own replicas; A's last seconds of writes may be missing.
3. If A was the writer, B is promoted and uses its own **Ticket DB** slice (no collisions); scanner and sweeper start in B.
4. A returns: its unreplicated writes apply last-writer-wins. Only an alias claimed in both regions conflicts: reconciliation keeps the earlier claim, emails the other owner, and re-applies every takedown from the split.

</details>

## 12.8 Deep dives

<details>
<summary><strong>A. Generating short codes</strong></summary>

> **Example** Three consecutive ids, 41000000, 41000001 and 41000002, become `PGCQBHT`, `jKqUCDV` and `hphAY3m` (tested with round keys {1, 2, 3, 4}): unique, always 7 characters, and with no visible order, so nobody can walk from one customer’s link to the next. Hashing the URL instead would mean ~500M collisions to detect at 60B links.

60B codes, 1,000/s at peak, several regions, no uniqueness check per write, no walking codes in order.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Hash the URL (42 bits of SHA-256)</td><td>Same URL → same code</td><td>n²/2N = (6×10^10)² / (2 × 3.52×10^12) ≈ 500M collisions to detect and re-salt</td></tr>
<tr><td>Random + conditional put</td><td>No coordination</td><td>Retries grow with fill; across regions, last-writer-wins can silently overwrite a link</td></tr>
<tr><td>Key generation service</td><td>No collision at create</td><td>A second huge table of unused codes to sync</td></tr>
<tr><td>Counter blocks + base62</td><td>Unique by construction</td><td>Leaks volume; <code>aZ3kP9q</code> → <code>aZ3kP9r</code> walks everyone's links</td></tr>
<tr><td><b>Blocks + Feistel + base62 ✓</b></td><td>Unique, 7 chars, no order leak, region slices</td><td>Key can never change; obfuscation, not encryption</td></tr>
<tr><td>Snowflake (<a data-case-target="d-unique_ids" href="#content/37_system_design_cases_scale_infra">#14</a>)</td><td>No central counter</td><td>64 bits = 11 base62 chars</td></tr>
</table>

- **Feistel network:** split the bits in halves; each round XORs one half with a keyed hash of the other, then swaps. A bijection for any round function.
- **Cycle-walk:** 2^42 ≈ 4.40T slightly exceeds 62^7, so an output ≥ 62^7 is permuted again: still a bijection, ~1.25 passes (1.249 measured).
- **Decode filter:** it's invertible, so ids past the slice's issued mark + 10 blocks (config-pushed; the margin covers lag) get an instant 404.
- **Attacker-grade?** Use FF1 (NIST SP 800-38G, AES-based format-preserving encryption).

```
final class ShortCode {
    static final String ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    static final long SPACE = 3_521_614_606_208L;      // 62^7 codes
    static final int HALF = 21;                         // 42-bit Feistel: 2^42 >= 62^7
    static final long MASK = (1L << HALF) - 1;
    private final long[] roundKeys;                     // secret, loaded from the secrets manager

    ShortCode(long[] roundKeys) { this.roundKeys = roundKeys.clone(); }

    /** Keyed bijection on [0, 62^7): Feistel on 42 bits, cycle-walk until the result fits. */
    long permute(long id) {
        if (id < 0 || id >= SPACE) throw new IllegalArgumentException("id out of range: " + id);
        long x = id;
        do { x = feistel(x); } while (x >= SPACE);      // ~1.25 passes on average
        return x;
    }

    private long feistel(long x) {
        long l = x >>> HALF, r = x & MASK;
        for (long k : roundKeys) {
            long t = l ^ (mix(r ^ k) & MASK);
            l = r; r = t;
        }
        return (l << HALF) | r;
    }

    private static long mix(long z) {                   // SplitMix64 finalizer as round function
        z = (z ^ (z >>> 30)) * 0xBF58476D1CE4E5B9L;
        z = (z ^ (z >>> 27)) * 0x94D049BB133111EBL;
        return z ^ (z >>> 31);
    }

    static String base62(long n) {                      // always exactly 7 characters
        char[] out = new char[7];
        for (int i = 6; i >= 0; i--) { out[i] = ALPHABET.charAt((int) (n % 62)); n /= 62; }
        return new String(out);
    }

    String encode(long id) { return base62(permute(id)); }
}
// Tested (round keys {1, 2, 3, 4}): 2M consecutive ids → 2M distinct 7-char codes, 1.249 passes on average;
// ids 41000000..41000002 → PGCQBHT, jKqUCDV, hphAY3m
```

**Waste is harmless:** a crashed pod or lost `UPDATE` reply loses ≤ 2M ids (0.00006% of the space). Daily deploys of 4 pods burn ≤ ~3B a year; each of the 8 slices (~440B) still lasts ~50 years.

</details>

<details>
<summary><strong>B. Redirect latency, cache layers, 301 vs 302</strong></summary>

> **Example** A link gets 1M clicks a minute. The CDN serves nearly all of them, its misses collapse per PoP, and the link is pinned in L1, so the database sees a few reads a minute. If the link is later taken down, browsers drop their copy within 90 s, because the 301 carried `private, max-age=90`.

100k/s at peak, 50k/s on one link, p99 ≤ 20 ms; yet takedowns land in &lt; 2 min and expiry is exact.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>301, no cache headers</td><td>Fewest requests</td><td>Heuristically cacheable: browsers may keep it for very long; can't be killed</td></tr>
<tr><td><b>301 + <code>private, max-age=90</code> ✓</b></td><td>Search engines treat the target as canonical; browser copy ≤ 90 s</td><td>Repeat clicks within 90 s not seen</td></tr>
<tr><td>302 + <code>no-store</code></td><td>Every click seen; instant changes</td><td>A request per click. Used for editable and PENDING_SCAN links</td></tr>
</table>

- **Headers, not codes, decide caching:** RFC 9110 lets caches keep 301, 308, 404 and 410 without Cache-Control (RFC 9111: ~10% of the age since Last-Modified), but not 302/307. So every answer sends explicit Cache-Control, clamped in code.
- **Real services** (checked 2026-11-19): bit.ly sends 301 + `private, max-age=90`; tinyurl.com 301 + `no-store, private`. `private` excludes shared caches, so our CDN gets `CDN-Cache-Control` (RFC 9213) or a rule.
- **No stale refill:** the invalidator writes the new state; loaders only `SET … NX`, so a slow loader can't put v7 back over v8. Each region follows its own replica's stream (per-item order), so Redis is never ahead of its table. A Redis failover can lose a write, so the invalidator then replays 10 min of `link-events`.
- **Hot keys:** the CDN collapses misses; one loader per key per pod; plain expiry serves the old value ≤ 5 s while refreshing (never after an invalidation); top-K (<a href="#content/37_system_design_cases_scale_infra" data-case-target="d-top_k">#15</a>) pins 1,000 keys in L1.

</details>

<details>
<summary><strong>C. Click analytics at scale</strong></summary>

> **Example** Two clicks on `aZ3kP9q`: one is a CDN Hit, counted from the CDN log line; the other is a Miss, counted from the Redirect service’s origin event (its CDN Miss line is dropped). If Flink re-sends a batch after a restart, ClickHouse drops it by its dedup token, so each click counts once.

100k clicks/s, breakdowns within a minute, right counts despite CDN hits, retries and bots.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Counter on the link item (<code>ADD clicks 1</code>)</td><td>Simple</td><td>Writes on the read path; a viral link exceeds one partition's 1,000 WCU; CDN hits invisible</td></tr>
<tr><td>Redis <code>INCR</code>, flushed hourly</td><td>Fast</td><td>Lost on failover; totals only; CDN hits invisible</td></tr>
<tr><td><b>Kafka → Flink → ClickHouse ✓</b></td><td>Any breakdown; replay</td><td>More systems</td></tr>
<tr><td>Hourly batch (S3 → Spark)</td><td>Cheapest</td><td>An hour stale</td></tr>
</table>

- **Each click counted once:** edge Hits from CDN logs, the rest from origin events, edge Misses dropped. Flink drops replayed ids; the dedup token makes each insert idempotent (the MV sees a block once).
- **Late events** land on the right day (rollups use event time). **Batches** follow ClickHouse's advice: 10k–100k rows, ~1 insert/s. **Bots** are labelled, not deleted: owners see “previews”.

<details>
<summary><strong>Show rollup SQL (clicks_daily, its materialized view, the Stats API query)</strong></summary>

```
CREATE TABLE clicks_daily (
  workspace_id UInt64, code String, day Date, country LowCardinality(String),
  clicks   SimpleAggregateFunction(sum, UInt64),
  visitors AggregateFunction(uniq, UInt64)            -- approximate distinct count
) ENGINE = AggregatingMergeTree ORDER BY (workspace_id, code, day, country);

CREATE MATERIALIZED VIEW clicks_daily_mv TO clicks_daily AS
SELECT workspace_id, code, toDate(ts) AS day, country, count() AS clicks, uniqState(visitor_hash) AS visitors
FROM clicks_raw WHERE is_bot = 0 GROUP BY workspace_id, code, day, country;

SELECT day, sum(clicks) AS clicks, uniqMerge(visitors) AS visitors      -- Stats API, one link
FROM clicks_daily WHERE workspace_id = 8812 AND code = 'aZ3kP9q' AND day >= today() - 30
GROUP BY day ORDER BY day;
```

</details>

</details>

<details>
<summary><strong>D. Abuse prevention</strong></summary>

> **Example** A brand-new workspace shortens a phishing page. Its link starts PENDING\_SCAN and is served as 302 + `no-store`, so no cache keeps it. The scanner’s Web Risk check and sandboxed fetch flag it, it becomes BLOCKED, and visitors see a warning page with no “continue”.

Shorteners are a phishing favourite. If our domain lands on blocklists, every customer's links break.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Check only at create</td><td>Cheap</td><td>Pages turn bad later</td></tr>
<tr><td>Check on every click</td><td>Always fresh</td><td>Network call on the hot path</td></tr>
<tr><td><b>Layered ✓</b>: lists at create → deep scan → daily re-scan → reports → takedown</td><td>Fast creates, fresh verdicts</td><td>Short window before the scan</td></tr>
</table>

- **Close the window:** links from new or low-trust workspaces start PENDING\_SCAN (302 + `no-store`): nothing caches them until cleared.
- **Enumeration:** WAF challenge after ~30 404s/min per IP (higher per ASN, the IP's network, so bot farms can't spread out); the decode filter drops never-issued ids; “unlisted” links get 12-char random lower-case codes (36^12 ≈ 4.7×10^18), safe under alias lower-casing.
- **Look-alikes and volume:** mixed-script IDN hosts flagged; quotas and CAPTCHA on anonymous creates; one job disables a banned account's links.

</details>

<details>
<summary><strong>E. Multi-region and uniqueness</strong></summary>

> **Example** Two users claim `sho.rt/spring-sale` at the same moment, from different regions. Both creates go to the one write region, where a conditional put lets exactly one win; the other gets 409. With active-active writes, each region would accept its own claim and one owner would silently lose the alias.

Redirects must survive a region loss. Should creates be multi-writer too?

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Single region</td><td>Simplest</td><td>One outage stops every redirect</td></tr>
<tr><td><b>Reads everywhere, one write region ✓</b> (eventual mode, MREC)</td><td>Exact conditions and transactions in the writer; replicas ~≤ 1 s behind</td><td>+100 ms for far creates; failover needs promotion</td></tr>
<tr><td>Active-active MREC writes</td><td>Lowest create latency</td><td>Conditions see only the local replica: a doubly claimed alias silently loses one owner</td></tr>
<tr><td>Strong mode (MRSC): 3 regions or 2 + a witness</td><td>Conditions see the latest version; zero data loss</td><td>No transactions, no TTL; slower writes</td></tr>
</table>

**Choice:** one write region plus per-region id slices; ~1,000 creates/s tolerate 100–300 ms. A local miss on an id from a block issued in the last 5 min is read once from the write region and not negatively cached.

</details>

## 12.9 Edge cases

> **Remember:** three ideas handle most of these: **conditional writes** (one owner per alias; a retry replays the first answer), **short TTLs plus the invalidator** (no cache outlives a change for long), and **caches in front** (a viral link or a bot never reaches the database). ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Codes and aliases</td></tr>
<tr><td>Alias equals a generated code</td><td>Two links, one key</td><td>Aliases can't match <code>^[0-9A-Za-z]{7}&#36;</code>; <code>attribute_not_exists</code> as backstop</td></tr>
<tr><td>★ Two users claim one alias at once</td><td>Both think they own it</td><td>Conditional put in the one write region: one wins, one gets 409</td></tr>
<tr><td>Alias visited before it exists</td><td>A cached 404 hides the new link</td><td>Alias 404s never CDN-cached; the create overwrites the Redis negative entry; L1 ≤ 5 s</td></tr>
<tr><td>Ticket DB down or slice exhausted</td><td>No new ids</td><td>Ids in hand last ≥ 30 min while the standby takes over; alert at 80% of a slice; new slice = new row</td></tr>
<tr class="grp"><td colspan="3">Duplicates and retries</td></tr>
<tr><td>Same URL twice, same workspace</td><td>Stats split over two links</td><td><code>link_dedupe</code> returns the existing link (plain creates; deleted/expired links lose their row). Other workspaces get their own code</td></tr>
<tr><td>★ Create times out, outcome unknown</td><td>Retry makes a second link</td><td>Idempotency record in the same transaction: retry replays the 201; other body → 422</td></tr>
<tr class="grp"><td colspan="3">Stale caches after a change</td></tr>
<tr><td>Link expires while cached</td><td>Users still reach the target</td><td>TTLs and max-age ≤ time left; cached hits re-check <code>expiresAt</code> → 410</td></tr>
<tr><td>★ URL turns malicious, or is deleted</td><td>Caches keep redirecting; a slow loader restores the old state</td><td>New state in every Redis, L1 dropped, CDN purged; loaders only <code>SET NX</code>; browser copies ≤ 90 s</td></tr>
<tr><td>Owner edits the destination</td><td>Cached 301s keep the old target</td><td>Editable links are 302 + <code>no-store</code>; PATCH needs <code>If-Match</code></td></tr>
<tr><td>Clicked in another region within ~1 s</td><td>False 404, cached 60 s</td><td>Recent id → one read from the write region, no negative cache</td></tr>
<tr class="grp"><td colspan="3">Messy URLs and input</td></tr>
<tr><td>Huge URL or <code>data:</code> URI</td><td>Header limits, broken clients</td><td>http/https only, ≤ 8 KB (RFC 9110: support ≥ 8,000 octets); keys use the hash</td></tr>
<tr><td>Unicode / IDN (<code>bücher.de/straße</code>)</td><td>Location must be ASCII; look-alikes</td><td>Host → punycode, path → percent-encoded UTF-8; mixed-script hosts flagged</td></tr>
<tr><td>Redirect loop or chain</td><td>Infinite loop; hidden target</td><td>Our domains rejected; scanner follows ≤ 5 hops, judges the final URL</td></tr>
<tr><td>Pasted with a trailing <code>)</code> or <code>.</code></td><td>404 for a real link</td><td>On a miss, strip trailing punctuation, retry once</td></tr>
<tr><td>Expiry in the past / time zones</td><td>Dead on arrival; off by hours</td><td>RFC 3339 with offset in, UTC epoch stored; ≥ now + 60 s</td></tr>
<tr class="grp"><td colspan="3">Hot links, bots and privacy</td></tr>
<tr><td>★ Viral link, 50k/s on one code</td><td>Hot Redis shard, DynamoDB and Kafka partitions, Flink task</td><td>CDN + pinned L1; singleflight; clicks keyed by event id; no per-link Flink state</td></tr>
<tr><td>★ Enumeration bots</td><td>Private links found; DB load</td><td>Feistel, WAF 404 limits, decode filter, 60 s negative cache, 12-char unlisted codes</td></tr>
<tr><td>Link previews, email scanners, bots</td><td>Clicks seconds after posting</td><td>UA, IP-range/ASN and HEAD rules → “previews”</td></tr>
<tr><td>GDPR erasure</td><td>URLs may hold personal data</td><td>Disable, strip <code>longUrl</code>, keep a tombstone; delete clicks by workspace; backups age out in 35 days</td></tr>
</table>

## 12.10 Scaling and bottlenecks

> **Remember:** the **click pipeline** breaks first (~750 MB/s of events at 10×, i.e. 1M redirects/s), not the redirect path: pre-aggregating in Flink cuts rows 10–50×. The CDN and caches absorb the reads, so the database is never the bottleneck.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td>CDN</td><td>Request fees</td><td>Fine</td><td>Top links in the CDN's edge key-value store</td></tr>
<tr><td>Redirect service</td><td>CPU</td><td>~500k/s reach origin; ~50 pods/region, so 2 regions carry it at 50% CPU</td><td>Independent cells per region</td></tr>
<tr><td>Redis</td><td>Memory; one shard per hot key</td><td>16 shards; L1 pinning</td><td>Per-AZ replicas, bigger L1</td></tr>
<tr><td>DynamoDB</td><td>Storage cost, not throughput</td><td>Fine</td><td>Cheaper table class for cold links</td></tr>
<tr><td><b>Kafka → Flink → ClickHouse</b></td><td><b>Breaks first:</b> ~750 MB/s of events</td><td>Pre-aggregate per (code, minute, country) in each Flink task, no re-keying (ClickHouse merges partial rows): 10–50× fewer rows</td><td>Sample raw rows for free plans</td></tr>
<tr><td>Safety scanner</td><td>Headless fetches</td><td>Prioritize by trust and traffic</td><td>Deep-scan only clicked links</td></tr>
<tr><td>Ticket DB</td><td>None</td><td>Bigger blocks</td><td>Same</td></tr>
</table>

**Multi-region:** reads active-active in 3 regions, writes active-passive; EU workspaces' clicks go to an EU ClickHouse; links replicate everywhere to resolve worldwide. **Cost:** CDN requests, Redis memory, 30 TB × replicas, ClickHouse disks, headless scanning.

## 12.11 Failures and recovery

> **Remember:** redirects survive almost anything because **every layer has a fallback** (CDN → origin, Redis → DynamoDB behind a limiter, a region → GeoDNS to the others), and a **conditional write** catches any id handed out twice. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Caches</td></tr>
<tr><td>A Redis shard</td><td>A few ms slower</td><td>Hit ratio, latency</td><td>Replica promoted in seconds; misses → DynamoDB via a limiter; invalidator replays 10 min of <code>link-events</code></td></tr>
<tr><td>★ Whole Redis cluster</td><td>~20× more DB reads</td><td>Redis errors</td><td>L1 + CDN absorb hot keys; ~50k eventual reads/s ≈ 25k RRU, under the 40k per-table default; table pre-warmed (on-demand only absorbs 2× its previous peak at once)</td></tr>
<tr class="grp"><td colspan="4">Outside providers</td></tr>
<tr><td>★ CDN outage</td><td>Slower; 2× origin load</td><td>Edge probes</td><td>DNS to origin load balancers (sized for 100k/s); origin events count every click</td></tr>
<tr><td>Web Risk API down</td><td>Slower deep scans</td><td>API errors</td><td>Local lists still work; low-trust links stay PENDING_SCAN</td></tr>
<tr class="grp"><td colspan="4">Our data and streams</td></tr>
<tr><td>★ DynamoDB region impaired</td><td>Misses and creates fail</td><td>GetItem errors</td><td>Caches keep hot links alive; GeoDNS moves the region; creates 503 + <code>Retry-After</code></td></tr>
<tr><td>★ Ticket DB fails over to a stale standby</td><td>Block issued twice</td><td>Conditional-write failures on generated codes</td><td>Sync standby; bump <code>next_id</code> 100 blocks on promotion; <code>attribute_not_exists</code> rejects duplicates; pod drops the block, pages</td></tr>
<tr><td>Kafka down in a region</td><td>Stats late; cache updates paused</td><td>Producer errors, relay lag</td><td>Clicks: 30 s buffer, then drop and count; CDN logs wait in Kinesis, link changes in DynamoDB Streams (24 h each); takedowns write Redis and purge the CDN directly</td></tr>
<tr><td>Poison click record</td><td>Pipeline stuck</td><td>DLQ rate</td><td>3 retries → <code>clicks.dlq</code>; fix parser; replay</td></tr>
<tr><td>Pipeline backlog</td><td>Stale dashboards</td><td>Lag &gt; 2 min</td><td>Scale Flink to 48; bigger batches; Stats API shows <code>freshAsOf</code></td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad deploy sends <code>max-age=31536000</code></td><td>Browsers keep redirects a year</td><td>Header checks on canaries</td><td>max-age clamped in code; automatic rollback</td></tr>
<tr><td>Scanner false positive on a big customer</td><td>Warning pages</td><td>Appeal spike</td><td>Allowlist verified domains; reinstate via the invalidation path</td></tr>
<tr><td>Bad migration rewrote <code>longUrl</code></td><td>Wrong redirects</td><td>Canary-link probes</td><td>Point-in-time restore to a new table, copy back, purge caches</td></tr>
</table>

## 12.12 Security, privacy and observability

> **Remember:** redirects need no login, so the guard rails sit elsewhere: owners only touch their own links and stats, a raw IP lives at most 7 days (in the Kafka buffer), and every takedown is audited.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>Workspace roles; the Link service checks <code>ownerId</code> on every change; a ClickHouse row policy backs the Stats API's workspace filter; T&amp;S staff use SSO + MFA.</td></tr>
<tr><td>Encryption</td><td>TLS everywhere, <code>sho.rt</code> HSTS-preloaded; KMS at rest; Feistel and signing keys in a secrets manager.</td></tr>
<tr><td>Personal data (PII)</td><td>The IP lives only in the 7-day Kafka buffer; Flink turns it into country + <code>visitor_hash</code> (daily salt: no cross-day tracking). Logs record <code>urlHash</code>, not URLs.</td></tr>
<tr><td>Deletion and audit</td><td>Erasure strips URLs and deletes clicks by workspace (ClickHouse lightweight <code>DELETE</code>). Takedowns, reinstates and admin actions → append-only <code>audit_log</code> with actor and reason.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Redirect success (non-5xx at the edge)</td><td>99.99% / 30 days</td></tr>
<tr><td>Redirect latency</td><td>p99 ≤ 20 ms origin; p95 ≤ 100 ms users</td></tr>
<tr><td>Create success / latency</td><td>99.9%; p99 ≤ 300 ms</td></tr>
<tr><td>Click freshness · takedown propagation</td><td>p95 ≤ 60 s · p99 ≤ 2 min</td></tr>
</table>

Watch: cache hit ratios, origin p99, 404s per ASN, DynamoDB throttles, Kafka lag, dropped clicks, id-slice usage, scan queue age, takedown propagation. Alert on SLO burn (1 h and 6 h windows), 404 spikes, lag &gt; 2 min, slice &gt; 80%. Trace 1% of redirects and all errors.

## 12.13 Trade-offs and alternatives

> **Remember:** we accept that a browser may keep a redirect for up to 90 s, and that creates go to one write region, in exchange for fast, cheap redirects and one referee for every alias.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Codes</td><td>Ticket blocks + Feistel</td><td>Random + conditional put</td><td>No retries, region-safe, always 7 chars</td></tr>
<tr><td>Status code</td><td>301 + max-age 90 (302 for editable/unscanned)</td><td>302 everywhere</td><td>Right SEO meaning, fewer requests, still killable</td></tr>
<tr><td>CDN caching</td><td>60 s + purge</td><td>None</td><td>Absorbs viral spikes; bounded staleness</td></tr>
<tr><td>Links store</td><td>DynamoDB</td><td>Sharded Postgres / Cassandra</td><td>30 TB without sharding work; conditions; CDC</td></tr>
<tr><td>Analytics</td><td>Kafka → Flink → ClickHouse</td><td>Counters</td><td>Breakdowns, replay, no hot-path writes</td></tr>
<tr><td>Region writes</td><td>One write region</td><td>Active-active</td><td>Aliases need one referee; creates are few</td></tr>
<tr><td>Expired links</td><td>Tombstone forever</td><td>Reuse codes</td><td>Old printed links must never lead somewhere new</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One region: CDN, Redirect and Link services, DynamoDB, Redis, a Postgres ticket row, Kafka → simple consumer → ClickHouse, Web Risk at create, a basic T&amp;S console</td><td>3 regions with a promotable writer, Flink bot filtering, deep scans and re-scans, branded domains, editable links, OpenSearch on <code>link-events</code> (“search my links”), and QR codes rendered on demand, cached at the CDN</td></tr>
</table>

## 12.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not hash the URL?”</td><td>~500M collisions at our size, so you still check and retry, and owners would share codes and stats.</td></tr>
<tr><td>“301 or 302?”</td><td>Cache-Control matters more: 301 + <code>private, max-age=90</code> (as Bitly); 302 + <code>no-store</code> if editable or unscanned.</td></tr>
<tr><td>“Branded domains?”</td><td>The key is already <code>domain/code</code>. The customer adds a CNAME; we verify it and auto-issue a certificate (ACME, like Let's Encrypt); the CDN picks it by TLS hostname (SNI).</td></tr>
<tr><td>“1M clicks a minute on one link?”</td><td>The CDN serves nearly all; misses collapse per PoP; L1 pins it; clicks spread by event id. The database sees a few reads a minute.</td></tr>
<tr><td>“The ticket DB is lost.”</td><td>Restore, then bump <code>next_id</code> past the highest id in <code>link-events</code> (codes decode to ids) + 100 blocks; <code>attribute_not_exists</code> catches any overlap.</td></tr>
<tr><td>“Are click counts exact?”</td><td>Close (deep dive C). Losses, origin events dropped after a 30 s Kafka stall, show in “dropped clicks”.</td></tr>
<tr><td>“Reuse expired codes?”</td><td>Never: flyers and old emails live for years. A tombstone costs ~60 B.</td></tr>
<tr><td>“Why DynamoDB, not Cassandra?”</td><td>Both fit; Cassandra needs Paxos per alias claim and a team to run it. GCP: Bigtable (Bitly); Azure: Cosmos DB.</td></tr>
<tr><td>“Same design for Pastebin?”</td><td>Same codes and caching; the value is a blob in object storage (<a data-case-target="d-pastebin" href="#content/37_system_design_cases_scale_infra">#22</a>).</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: url\_shortener](diagrams/case36_source_12_06.svg)

*Board: requirements, estimates, API (left); architecture and the create-then-click flow (middle); data model, deep dives, failures (right).*

</details>

Sources: [RFC 9110 (301/302, heuristic caching, 8,000-octet URIs)](https://www.rfc-editor.org/rfc/rfc9110#section-15.4.2) · [RFC 9213 (CDN-Cache-Control)](https://www.rfc-editor.org/rfc/rfc9213) · [DynamoDB global tables](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/V2globaltables_HowItWorks.html) · [DynamoDB TTL](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html) · [Bitly: MySQL to Bigtable](https://cloud.google.com/blog/products/databases/bitly-migrates-link-data-from-mysql-to-bigtable-for-scalability) · [Flickr ticket servers](https://code.flickr.net/2010/02/08/ticket-servers-distributed-unique-primary-keys-on-the-cheap/) · [Google Web Risk](https://docs.cloud.google.com/web-risk/docs/overview) · [ClickHouse insert strategy](https://clickhouse.com/docs/best-practices/selecting-an-insert-strategy)

<!-- source-case-end:d-url_shortener -->

## 12.15 Additional practice checkpoints

### Whiteboard Rehearsal

Start with `code → {target,expiresAt}`. Draw a uniqueness gate on create and an expiry
gate **after both cache hit and miss**. Write the actual cache header beside the redirect.

![URL Shortener (TinyURL) — whiteboard rehearsal sketch](diagrams/url_shortener_whiteboard.svg)

**Retained whiteboard caveat:** a Snowflake/base62 arrow is not a seven-character guarantee,
and "302" is not a non-caching header. The corrected gates below are authoritative.

### Try It — capacity is not collision probability

Two writers at 12:00 concurrently request alias `sale`. Another mapping `abc1234`
expires at 12:05 but remains in Redis until 12:10 because of an old cache policy.

**Predict:** does each writer seeing "alias absent" allow both inserts? What happens if
both use an atomic put-if-absent instead?

**Solve:** can all 64-bit IDs fit in seven base62 chars? Does 3.52 trillion slots imply
100 million random creations are collision-free?

**Check:** a user follows `abc1234` at 12:06. What response is correct on a cache hit,
and does returning 302 alone prevent caching?

<details>
<summary>Show worked answer</summary>

Two separate reads do not reserve anything. One conditional insertion wins; the other
returns an alias conflict. Generated codes use the same keyspace and must respect it.

No: seven characters carry about **41.7 bits**, not 64. The maximum 64-bit value needs
11 base62 characters. Capacity does not eliminate the birthday effect: approximately
**1,420 colliding pairs** are expected across 100 M independent uniform draws before retry.

The cache record includes expiry, so **12:06 ≥ 12:05** yields 410 (or documented 404),
not a redirect. For live mappings use `302` with **`Cache-Control: no-store`** under this
policy. A cacheable redirect issued earlier could bypass this check, which is why headers
and expiry must be designed together.

</details>

---

<a id="cs28"></a>
<a id="d-food_delivery"></a>

# Case 28 — Food Delivery (Swiggy / Zomato / DoorDash)

> **Study focus:** Ch 36 · Geo

> **In short:** A customer, a kitchen and a rider finish one order together, and any of them can fail. Hard parts: **show only restaurants that can reach you on time** (6M checks/s), keep **one correct order state** across all three, and **send the rider late**: at the kitchen as the food is ready.

> **In plain words:** Like a takeaway counter. The menu board (**Search + feed**) lists only kitchens that reach you in time; the order desk (**Order svc**) writes your ticket once; a floor manager (**Order workflow**) walks it through payment, kitchen and courier, stopwatch in hand; the dispatcher (**Dispatch**) sends a courier to arrive as the food is packed.

> **Say this first:** “Three apps, one order. **Browse** shows only restaurants that can reach you on time. The order is saved once in Postgres; one **durable workflow** walks it through pay, kitchen, rider and drop, with a timer on every wait and an undo per step. **Dispatch** sends the rider to reach the kitchen as the food is ready, and batches two orders only if neither gets late.”

### Words to know

| Term | Meaning |
|---|---|
| Durable workflow | one long-running function per order (we use Temporal); its steps and timers survive crashes |
| UPI | India’s instant bank-to-bank payment; the app hands off, and the result arrives later by webhook |
| H3 cell | a ~0.1 km² hexagon on a fixed map grid (H3); every address falls in one cell |
| Outbox | an event row saved in the same transaction as the order, so no event is ever lost |
| Saga | a chain of local steps, each with an undo, instead of one transaction across payment, kitchen and rider |
| PSP | payment service provider: the company that actually charges the card or runs the UPI payment |
| Zone stress | a 0–3 level per zone (waiting orders vs free riders); higher means a fee, then a smaller radius |
| CDC | change-data capture: a tool (Debezium) reads the database log and publishes new outbox rows to Kafka |
| Dark store | a small warehouse, closed to shoppers, that only packs delivery orders (10-minute grocery) |

## 28.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Browse:</b> restaurants that deliver to my address now, with ETA and fee; search dishes and cuisines; menus</td><td><b>Scale:</b> <b>10M orders/day</b>, dinner peak 400/s, 1k/s spikes (rain, a cricket final) · 30M daily users · 500k restaurants</td></tr>
<tr><td><b>Order:</b> cart, coupons, fees, pay (card, UPI, wallet, cash), cancel, change address before pickup</td><td><b>Speed:</b> feed p99 &lt; 300 ms · place order p99 &lt; 1 s · tablet rings &lt; 5 s after payment · rider dot ≤ 10 s old</td></tr>
<tr><td><b>Restaurant:</b> tablet or till software (POS) gets the order, accepts with a prep time, marks food ready, turns items or the store off</td><td><b>Correct:</b> never charge without food or a refund · one rider per delivery · no lost order (nothing lost inside a region; at most a few seconds of orders if a whole region is lost)</td></tr>
<tr><td><b>Rider:</b> start/stop shift, get offers, navigate, prove pickup and drop</td><td><b>Promise:</b> ETA shown as a range; ≥ 85% delivered by its upper end (our target)</td></tr>
<tr><td><b>Track:</b> live status, rider on the map, updated ETA, notifications</td><td><b>Availability:</b> ordering 99.95% · browse falls back to cached results, never a blank screen</td></tr>
<tr><td><b>After:</b> ratings, help with missing items, refunds · <i>Nice:</i> scheduled and group orders, 10-minute grocery</td><td><b>Privacy:</b> riders see a masked phone · trails kept 30 days · each city lives in a home region</td></tr>
</table>

Out of scope: onboarding and ID checks (KYC), rider payouts, ads, loyalty, map data (OpenStreetMap + our routing engine), payment internals (<a href="#content/37_system_design_cases_scale_infra" data-case-target="d-payments">#19</a>). **Ask:** our riders or the restaurant’s? cash on delivery? scheduled orders? grocery in v1? which countries? is the ETA a promise (refund if late) or an estimate?

## 28.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Orders</b></td><td>10M/day → dinner peak <b>400/s</b>; rain → 1k/s</td><td>QPS is easy; the limit is riders per zone</td></tr>
<tr><td><b>Feed checks</b></td><td>3k feed loads/s × ~2,000 nearby restaurants ≈ <b>6M checks/s</b></td><td>precompute road time per (restaurant, H3 cell); filter in memory</td></tr>
<tr><td><b>Riders online</b></td><td>~460k busy + idle ≈ <b>600k</b></td><td>rider state is soft: Redis, not a DB row per ping</td></tr>
<tr><td><b>Pings</b></td><td>600k riders every 5 s = <b>120k/s</b> (~2 TB/day)</td><td>~240k Redis ops/s → 4 primaries (run 8)</td></tr>
<tr><td><b>Sockets</b></td><td>riders + trackers + tablets ≈ <b>1.3M</b></td><td>~26 nodes at 50k; run 40</td></tr>
<tr><td><b>Order writes</b></td><td>400/s × ~15 rows ≈ <b>6k rows/s</b></td><td>16 Postgres shards by city group</td></tr>
<tr><td><b>Dispatch</b></td><td>4M rider–order pairs every 20 s ≈ <b>200k scores/s</b></td><td>batched model calls; &lt; 1 s solve per zone</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: tracking pushes, order data, trails, menus…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Orders</b></td><td>10M/day ≈ 115/s · dinner ≈ 3.5× → <b>400/s</b> · rain → 1k/s (DoorDash: 685M in Q4 2024 ≈ 7.4M/day)</td><td>QPS is easy; the limit is riders per zone</td></tr>
<tr><td><b>Feed checks</b></td><td>3k feed loads/s × ~2,000 nearby restaurants ≈ <b>6M checks/s</b> (Swiggy: ~200M a minute)</td><td>precompute road time per (restaurant, H3 cell); filter in memory</td></tr>
<tr><td><b>Riders online</b></td><td>400/s × 25 min busy = 600k orders ÷ 1.3 per trip ≈ 460k busy + idle ≈ <b>600k</b></td><td>rider state is soft: Redis, not a DB row per ping</td></tr>
<tr><td><b>Pings</b></td><td>600k ÷ 5 s = <b>120k/s</b> × 200 B = 24 MB/s ≈ 2 TB/day</td><td>~240k Redis ops/s → 4 primaries (run 8) · Kafka ~8 brokers</td></tr>
<tr><td><b>Sockets</b></td><td>600k riders + 300k trackers + 400k tablets ≈ 1.3M</td><td>~26 nodes at 50k; run 40</td></tr>
<tr><td><b>Tracking</b></td><td>300k watchers × 1 dot / 5 s = 60k pushes/s</td><td>push only during a trip</td></tr>
<tr><td><b>Order writes</b></td><td>400/s × ~15 rows (items, transitions, outbox) = 6k rows/s</td><td>16 Postgres shards by city group, ~400 rows/s each</td></tr>
<tr><td><b>Order data</b></td><td>10M × 4 KB = 40 GB/day → 90 days hot ≈ 3.6 TB</td><td>archive older to S3; history read model in Cassandra</td></tr>
<tr><td><b>Dispatch</b></td><td>2,000 zones × 100 orders × top-20 riders = 4M pairs / 20 s ≈ 200k scores/s</td><td>batched model calls; &lt; 1 s solve per zone</td></tr>
<tr><td><b>Trails</b></td><td>~2.5B in-trip points/day × 16 B ≈ 40 GB/day</td><td>Cassandra, a row per rider-minute, TTL 30 days (~3.6 TB with RF 3)</td></tr>
<tr><td><b>Menus</b></td><td>500k restaurants × 150 items × 1 KB = 75 GB</td><td>Elasticsearch per region; menu JSON cached by version</td></tr>
</table>

</details>

## 28.3 Approach — the key ideas

- **Three parties, one owner:** the Order service owns the order state. A durable workflow per order drives it, with a timer on every wait.
- **Show only what we can deliver:** a serviceability check filters by zone, road time and live rider supply, before the customer falls for a menu.
- **ETA = legs:** prep + rider to restaurant + wait + ride to customer. Each leg has its own model; the sum is shown as a range.
- **Assign late, batch carefully:** the rider should reach the kitchen at most 3 min before the food is ready. Add a second order only if neither gets late.
- **Soft vs hard state:** positions are soft (Redis; a lost one returns in 5 s). Orders, trips and money are hard (Postgres + outbox).
- **Bend, don’t break:** when riders run short, each zone shrinks its radius and adds a fee, instead of taking orders it can’t deliver.

## 28.4 High-level design

![High-level design: food\_delivery](diagrams/case36_source_28_01.svg)

*Read it left to right: browse (①), order and save once (②–③), the workflow drives payment and the kitchen (④), Dispatch sends the rider late (⑤), pings come back to Riya’s map (⑥), then pickup, drop and capture (⑦). The red numbers match the walk-through below.*

**Example walk-through:** at 19:30 Riya (customer `c42`) orders a chicken biryani from Spice Route (restaurant 4411) and pays by UPI.

1. **App → Search + feed:** maps Riya to an H3 cell and lists only restaurants that can reach it now, each with an ETA range.
2. **App → Order svc:** saves order `8231001991` and an outbox row in one Postgres transaction, promising 19:58–20:05. A double tap gets the same order.
3. **Outbox → Kafka → workflow:** CDC publishes the outbox row. The workflow’s id is the order id, so a replay can’t start a second one.
4. **Workflow → Payment → Kitchen relay:** the tablet rings only after the UPI payment lands (5 min timer). Spice Route accepts at 19:32: 15 min prep.
5. **Dispatch → Delivery svc:** food ready ~19:47; rider `r7` is 8 min away. So he is offered the job at ~19:38, not 19:32, and arrives ~19:46.
6. **Rider app → Location svc:** r7’s GPS every 5 s goes to Redis and Kafka; the Push svc moves the dot on Riya’s map.
7. **Rider app → Order workflow:** r7 enters the order code at pickup and drops within 200 m with a photo; final amount captured → DELIVERED.

<details>
<summary><strong>Every part in detail: the full diagram and a 33-part table</strong></summary>

![Food delivery: browse what can reach you, one saga per order, assign riders by food-ready time](diagrams/case36_source_28_02.svg)

*Browse: Search asks Serviceability and ETA. Order: Cart → Order svc → Postgres + outbox → Kafka → one workflow per order. Riders: pings → Location → Redis; Dispatch offers through the Delivery svc. Push svc reaches the apps.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Customer app</td><td>Browses, pays, tracks the rider, rates, reports problems. Retries “Place order” with the same <code>Idempotency-Key</code>.</td><td>A double tap on a bad network must never create two orders.</td><td>iOS, Android, web · map SDK</td></tr>
<tr><td>Restaurant app / POS</td><td>A tablet rings for each order. Staff accept with a prep time or reject, mark food ready, switch items or the store off. Chains use their POS via our API. Heartbeat every 30 s.</td><td>The kitchen is the slowest, least reliable party; we need its “accept” and “ready”.</td><td>Tablet app · signed POS webhooks</td></tr>
<tr><td>Rider app</td><td>Starts a shift, sends GPS every 5 s (queued offline), takes offers, proves pickup with the order code and drop with the customer’s OTP.</td><td>Source of every position and hand-off.</td><td>Android · mock-location checks</td></tr>
<tr><td>API gateway</td><td>TLS, checks the JWT or POS key, rate-limits per user, device and IP, routes. Sits behind GeoDNS and load balancers.</td><td>One front door for auth and abuse limits.</td><td>Envoy-style · Redis limits (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>Identity <i>(not drawn)</i></td><td>Phone-OTP login; 15-min JWTs with a role: customer, staff, owner, rider, ops.</td><td>Tokens are checked locally, no call per request.</td><td>OIDC · Postgres</td></tr>
<tr><td>Realtime gateway</td><td>One WebSocket per open app: pings in; status, rider dots, offers and tablet alarms out.</td><td>Offers and “new order” alarms arrive in ~1 s, without polling.</td><td>50k sockets/node · 40 nodes (<a data-case-target="d-chat" href="#content/35_system_design_cases_realtime">#2</a>)</td></tr>
<tr class="grp"><td colspan="4">Browse and order</td></tr>
<tr><td>Search + menus</td><td>Owns restaurants, menus, prices, hours. Answers “biryani near me” from Elasticsearch, keeps serviceable ones, ranks them. Menus cached by version.</td><td>Fast discovery that never shows a dish the kitchen turned off.</td><td>Postgres → CDC → Elasticsearch · Redis + CDN</td></tr>
<tr><td>Serviceability</td><td>Address in → which restaurants can deliver now, and the fee band. Uses zone polygons, a nightly road-time table (restaurant → nearby H3 cells), open/busy flags and the zone’s stress level.</td><td>Showing a restaurant we can’t deliver from on time is the worst browse bug; it is also the brake in rain.</td><td>In memory per city · 6M checks/s · radial fallback</td></tr>
<tr><td>ETA service</td><td>Predicts each leg (prep, to restaurant, wait, to customer) and returns a range (p50–p85). Used by listings, cart, Dispatch and tracking.</td><td>The shown time sets trust; the ready time sets when a rider leaves.</td><td>Model servers + OSRM-style routing · fallback tables</td></tr>
<tr><td>Cart + pricing</td><td>Prices items, taxes, packing, distance and rain fees, coupons; re-checks serviceability; returns a <b>signed quote</b> valid 10 min.</td><td>The customer pays exactly what was shown.</td><td>Stateless · cart in Redis · HMAC</td></tr>
<tr><td>Stock service <i>(not drawn)</i></td><td>Quick commerce only. Holds dark-store stock at checkout with one conditional update, consumes it when packed, frees holds left unpaid for 10 min.</td><td>A dark store has no kitchen to say “sorry, out”; we must never sell what the shelf lacks.</td><td>Postgres <code>store_stock</code> · Redis read cache</td></tr>
<tr><td>Order service</td><td>Turns a quote into an order once per key; owns the state machine; writes each change plus an outbox row in one transaction; serves status.</td><td>Every change is a guarded “from → to” update, so late or duplicate steps do nothing.</td><td>Postgres, 16 shards by city group</td></tr>
<tr><td>Location service</td><td>Drops bad pings (accuracy, impossible speed, mock flag), writes the latest point to Redis (hash + GEO per zone), publishes to Kafka.</td><td>Keeps 120k writes/s out of databases.</td><td>Stateless (<a href="#d-ride_hailing">#8</a>)</td></tr>
<tr><td>Push service</td><td>Turns order, trip and position events into pushes through the Realtime gateway; FCM/APNs when the app is closed.</td><td>Services publish once; one part knows how to reach a phone.</td><td>Kafka consumer · 60k pushes/s</td></tr>
<tr class="grp"><td colspan="4">Workflow and riders</td></tr>
<tr><td>Payment service</td><td>Authorize, capture, void, refund through PSPs; waits for UPI webhooks; keyed by order id.</td><td>Money follows the order state. Details in <a data-case-target="d-payments" href="#content/37_system_design_cases_scale_infra">#19</a>.</td><td>Two PSPs · ledger as in #19</td></tr>
<tr><td>Order workflow</td><td>One durable workflow per order (id = order id): pay → kitchen → accept → rider → pickup → drop → capture. Each move is a guarded update through the Order svc; it also opens and cancels the delivery task. A timer on every wait, an undo per step.</td><td>Four parties fail independently; timers must survive crashes.</td><td>Temporal (DoorDash uses Cadence, its predecessor)</td></tr>
<tr><td>Restaurant relay</td><td>Sends paid orders to the tablet or POS; turns accept, reject, prep and “ready” into workflow signals; robo-calls silent kitchens; pauses stores with an offline tablet.</td><td>Hides flaky tablets and many POS brands from everyone else.</td><td>Retry queue per restaurant · IVR</td></tr>
<tr><td>Dispatch</td><td>Owns a zone (lease). Every ~20 s: orders ready soon + free or soon-free riders → 1–2-order routes → scores → solve. <b>Holds back offers</b> that would make a rider wait.</td><td>Who carries what, and when: the biggest lever on time and cost.</td><td>In memory · etcd lease · MIP solver</td></tr>
<tr><td>Delivery service</td><td>Only writer of delivery tasks, trips, offers and rider state. Commits an offer only if the rider has no live offer and every order in it is unassigned.</td><td>No rider or order is ever double-booked.</td><td>Postgres by city group · outbox</td></tr>
<tr><td>Stream jobs</td><td>Per zone each minute: waiting orders vs free riders + rain → stress level. Also ETA features, rider trails, order history.</td><td>Fees, radius and Dispatch react within a minute.</td><td>Flink</td></tr>
<tr class="grp"><td colspan="4">Async, third parties and data</td></tr>
<tr><td>Kafka</td><td><code>order.events</code>, <code>restaurant.events</code>, <code>trip.events</code>, <code>rider.locations</code>, <code>zone.stress</code>.</td><td>Publish once; consumers replay after a crash.</td><td>Keyed by order, rider, zone · 3 days</td></tr>
<tr><td>Notifications</td><td>Push and SMS on key steps: accepted, rider assigned, nearby, delivered.</td><td>Users with the app closed still know.</td><td><a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a></td></tr>
<tr><td>Support + refunds</td><td>“Missing item”, “late”, “spilled” claims with a photo; rules auto-refund small ones; repeat claimers get a fraud score.</td><td>Most problems are small; fix them in a minute without a human.</td><td>Rules engine · refunds via Payment</td></tr>
<tr><td>PSPs, maps, IVR <i>(3rd party)</i></td><td>Card/UPI processors, map data, robo-calls, SMS, weather.</td><td>Bought; each has a fallback.</td><td>Two PSPs · OpenStreetMap</td></tr>
<tr><td>PostgreSQL</td><td>Three databases: orders, trips + riders, catalog. Each sharded by city group.</td><td>State machines and money need transactions.</td><td>Sync replica · Debezium outbox</td></tr>
<tr><td>Redis</td><td>Rider positions, zone stress, carts, feed cache, rate limits.</td><td>240k ops/s, sub-ms, keys expire.</td><td>~8 shards + replicas</td></tr>
<tr><td>Elasticsearch</td><td>A document per restaurant: location, cuisines, dishes, rating, status.</td><td>Text + geo + filters + rank in one query.</td><td>Index per region</td></tr>
<tr><td>Cassandra</td><td>Rider trails (row per rider-minute) and each customer’s order history.</td><td>Append-heavy, read by key, TTL.</td><td>Trails kept 30 days</td></tr>
<tr><td>ClickHouse</td><td>Ops dashboards: late orders, rider supply, kitchen delays by zone and hour.</td><td>Fast GROUP BY on fresh data.</td><td>Fed by Stream jobs</td></tr>
<tr><td>Ratings <i>(not drawn)</i></td><td>Food and rider ratings after delivery, fed into ranking and quality scores.</td><td>Bad kitchens lose visibility.</td><td>Postgres · events</td></tr>
<tr><td>Background jobs <i>(not drawn)</i></td><td>Stuck-order reconciler, PSP reconciliation, silent-rider sweeper, nightly road-time table.</td><td>Repair what timers missed.</td><td>Leased, owned per service</td></tr>
<tr><td>Control plane + ops console <i>(not drawn)</i></td><td>Zone polygons, fee caps, rain mode, kill switches; ops pause zones, call kitchens, reassign orders.</td><td>Change behaviour in seconds, without a deploy.</td><td>Postgres + etcd · audited</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Metrics, logs, traces tagged with order id; per-zone dashboards.</td><td>“Why is order X late?” in one query.</td><td>Prometheus · OpenTelemetry</td></tr>
</table>

</details>

## 28.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Orders, items, events, outbox</td><td>PostgreSQL, 16 shards by city group</td><td>Guarded updates + outbox in one transaction. <i>Not Cassandra</i> (DoorDash’s choice): each compare-and-set there is a slow consensus write (Paxos LWT).</td></tr>
<tr><td>Trips, offers, rider state</td><td>PostgreSQL (Delivery DB)</td><td>“Offer only if the rider is still free” is one conditional update. <i>Not Redis:</i> a failover can lose an accepted trip.</td></tr>
<tr><td>Restaurants, menus</td><td>PostgreSQL → Elasticsearch, Redis, CDN</td><td>Small, edited by owners, read millions of times. <i>Not ES as the truth:</i> no transactions.</td></tr>
<tr><td>Rider positions, stress, carts</td><td>Redis</td><td>Stale in 30 s. <i>Not a database:</i> 120k durable writes/s for nothing.</td></tr>
<tr><td>Road-time table</td><td>Files in S3 → memory</td><td>Rebuilt nightly, read 6M times/s. <i>Not Redis:</i> a network hop per check is too slow.</td></tr>
<tr><td>Trails, order history</td><td>Cassandra</td><td>Billions of appends with TTL, read by one key. <i>Not Postgres:</i> 40 GB/day of points.</td></tr>
<tr><td>Workflows</td><td>Temporal (on Cassandra or Postgres)</td><td>Durable timers and retries per order. <i>Not cron + polling:</i> misses timers under load.</td></tr>
<tr><td>Events · analytics</td><td>Kafka · ClickHouse</td><td>Replay and order per key · fast GROUP BY by zone and hour.</td></tr>
</table>

**orders** · Postgres

PK `order_id` (shard bits inside) · UNIQUE `(customer_id, idem_key)` · partial index: open orders by restaurant

<table>
<tr><td>state, version</td><td>CREATED … DELIVERED; every change guarded</td></tr>
<tr><td>promised_by</td><td>upper end of the range shown</td></tr>
<tr><td>quote, total_paise</td><td>signed price, integer paise</td></tr>
<tr><td>fault</td><td>who pays on cancel: customer, kitchen, rider, us</td></tr>
</table>

Plus **order\_items** and **order\_events** (support’s timeline).

**riders · trips · delivery\_tasks** · Postgres

PK `rider_id` · `trip_id` · `order_id` · Delivery DB, by city group

<table>
<tr><td>riders.state</td><td>OFFLINE / FREE / OFFERED / ON_TRIP</td></tr>
<tr><td>riders.current_offer</td><td>at most one live offer</td></tr>
<tr><td>trips.stops</td><td>ordered pickups and drops</td></tr>
<tr><td>delivery_tasks.trip_id</td><td>set once: one trip per order</td></tr>
</table>

**restaurants · menu\_items** · Postgres

PK `restaurant_id` · items by restaurant · CDC → Elasticsearch

<table>
<tr><td>status</td><td>OPEN / BUSY / PAUSED / CLOSED</td></tr>
<tr><td>menu_version</td><td>cache key; the quote carries it</td></tr>
<tr><td>in_stock</td><td>the item switch on the tablet</td></tr>
<tr><td>avg_prep_min</td><td>fallback when the ETA model is down</td></tr>
</table>

**rider:{id} · geo:{zone} · stress:{zone}** · Redis

Hash per rider (TTL 60 s) · one GEO set per zone · string per zone

<table>
<tr><td>rider:{r7}</td><td>lat, lng, at, state, zone, trip</td></tr>
<tr><td>geo:{z42}</td><td>radius search for free riders</td></tr>
<tr><td>stress:{z42}</td><td>level 0–3, expires after 180 s</td></tr>
<tr><td>cart:{c42}</td><td>items, TTL 2 days</td></tr>
</table>

GEO members never expire: a sweeper drops silent riders, and a zone change removes the rider from the old zone’s set.

**location\_trail** · Cassandra

Partition `(rider_id, day)` · `minute` DESC · TTL 30 days

<table>
<tr><td>order_ids</td><td>orders on board that minute</td></tr>
<tr><td>points</td><td>~12 delta-encoded points</td></tr>
</table>

Plus **orders\_by\_customer** ((customer\_id, month), newest first) for “my orders”.

**store\_stock** · Postgres

PK `(store_id, sku)` · CHECK `reserved ≤ on_hand` · quick commerce

<table>
<tr><td>on_hand</td><td>counted stock in the dark store</td></tr>
<tr><td>reserved</td><td>held by open checkouts</td></tr>
<tr><td>stock_holds</td><td>one row per order line, expires in 10 min</td></tr>
</table>

<details>
<summary><strong>Show full schemas (Postgres DDL, Cassandra CQL, Elasticsearch doc, Redis keys)</strong></summary>

```
-- Order DB (Order svc) · 16 shards by city group · order_id carries the shard bits
CREATE TABLE orders (
  order_id bigint PRIMARY KEY, customer_id bigint NOT NULL, restaurant_id bigint NOT NULL, city_id int NOT NULL,
  state text NOT NULL CHECK (state IN ('CREATED','PAID','SENT','ACCEPTED','READY','PICKED_UP','DELIVERED','CANCELLED')),
  version int NOT NULL DEFAULT 0, state_since timestamptz NOT NULL DEFAULT now(),
  idem_key text NOT NULL, quote jsonb NOT NULL,              -- signed: items, fees, coupon, menu_version
  total_paise int NOT NULL CHECK (total_paise >= 0),
  pay_method text NOT NULL CHECK (pay_method IN ('card','upi','wallet','cod')),
  drop_lat double precision NOT NULL, drop_lng double precision NOT NULL, drop_address jsonb NOT NULL,
  prep_minutes int, promised_by timestamptz NOT NULL, cancel_reason text, fault text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, idem_key));
CREATE INDEX open_by_restaurant ON orders (restaurant_id, created_at)
  WHERE state NOT IN ('DELIVERED','CANCELLED');              -- tablet "live orders"
CREATE INDEX stuck ON orders (state, state_since)
  WHERE state NOT IN ('DELIVERED','CANCELLED');              -- reconciler
CREATE TABLE order_items (order_id bigint REFERENCES orders, line int, item_id bigint, name text,
  qty int CHECK (qty > 0), unit_paise int, options jsonb,
  status text NOT NULL DEFAULT 'OK' CHECK (status IN ('OK','OUT_OF_STOCK','REPLACED')), PRIMARY KEY (order_id, line));
CREATE TABLE order_events (order_id bigint, version int, at timestamptz, to_state text, actor text,
  detail jsonb, PRIMARY KEY (order_id, version));
CREATE TABLE outbox (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, topic text, msg_key text,
  payload jsonb, created_at timestamptz DEFAULT now());     -- insert + delete in the same txn; Debezium reads the WAL

-- Delivery DB (Delivery svc) · by city group
CREATE TABLE riders (rider_id bigint PRIMARY KEY, city_id int, zone_id int,
  state text NOT NULL CHECK (state IN ('OFFLINE','FREE','OFFERED','ON_TRIP')),
  current_offer bigint, current_trip bigint, cash_paise int NOT NULL DEFAULT 0, version int NOT NULL DEFAULT 0);
CREATE TABLE trips (trip_id bigint PRIMARY KEY, rider_id bigint, zone_id int,
  state text NOT NULL CHECK (state IN ('OFFERED','ACCEPTED','DONE','CANCELLED')),
  stops jsonb NOT NULL,                                      -- [{"order":981,"kind":"P"},…]
  offer_expires_at timestamptz);
CREATE TABLE delivery_tasks (order_id bigint PRIMARY KEY, restaurant_id bigint, zone_id int,
  ready_at timestamptz, trip_id bigint,                      -- trip_id NULL = needs a rider
  state text NOT NULL CHECK (state IN ('WAITING','OFFERED','ASSIGNED','PICKED_UP','DROPPED','FAILED')));

-- commit one offer: one transaction; any short update → ROLLBACK (rider or order already taken)
UPDATE riders SET current_offer = $trip, version = version + 1,
       state = CASE WHEN state = 'FREE' THEN 'OFFERED' ELSE state END  -- ON_TRIP = soon-free: next trip
 WHERE rider_id = $r AND state IN ('FREE','ON_TRIP') AND current_offer IS NULL;
UPDATE delivery_tasks SET trip_id = $trip, state = 'OFFERED'
 WHERE order_id = ANY($orders) AND trip_id IS NULL;        -- must touch every order
INSERT INTO trips VALUES ($trip, $r, $z, 'OFFERED', $stops, now() + interval '30 seconds');

-- Catalog DB (Search + menus)
CREATE TABLE restaurants (restaurant_id bigint PRIMARY KEY, city_id int, zone_id int, name text,
  lat double precision, lng double precision, status text NOT NULL CHECK (status IN ('OPEN','BUSY','PAUSED','CLOSED')),
  paused_until timestamptz, hours jsonb, avg_prep_min int, menu_version int NOT NULL DEFAULT 1);
CREATE TABLE menu_items (item_id bigint PRIMARY KEY, restaurant_id bigint NOT NULL REFERENCES restaurants,
  name text, price_paise int CHECK (price_paise >= 0), in_stock boolean NOT NULL DEFAULT true, options jsonb);

-- Quick commerce
CREATE TABLE store_stock (store_id int, sku bigint, on_hand int NOT NULL, reserved int NOT NULL DEFAULT 0,
  PRIMARY KEY (store_id, sku), CHECK (reserved >= 0 AND reserved <= on_hand));
CREATE TABLE stock_holds (order_id bigint, store_id int, sku bigint, qty int, expires_at timestamptz,
  state text CHECK (state IN ('HELD','CONSUMED','RELEASED')), PRIMARY KEY (order_id, sku));

-- Cassandra
CREATE TABLE location_trail (rider_id bigint, day date, minute timestamp, order_ids set<bigint>, points blob,
  PRIMARY KEY ((rider_id, day), minute)
) WITH CLUSTERING ORDER BY (minute DESC) AND default_time_to_live = 2592000
  AND compaction = {'class': 'TimeWindowCompactionStrategy', 'compaction_window_unit': 'DAYS', 'compaction_window_size': 1};
CREATE TABLE orders_by_customer (customer_id bigint, month text, created_at timestamp, order_id bigint,
  restaurant_name text, total_paise int, state text, PRIMARY KEY ((customer_id, month), created_at, order_id)
) WITH CLUSTERING ORDER BY (created_at DESC, order_id ASC);
```

```
// Elasticsearch: restaurants index (one doc per restaurant)
{ "restaurant_id": 4411, "name": "Spice Route", "cuisines": ["biryani", "andhra"],
  "location": { "lat": 12.9352, "lon": 77.6245 },          // geo_point
  "dishes": ["chicken biryani", "paneer 65"], "rating": 4.4, "status": "OPEN" }   // CDC keeps it fresh

// Redis
HSET rider:{r7} lat 12.9716 lng 77.5946 at 1795000000 state FREE trip 0   // + EXPIRE 60
GEOADD geo:{z42} 77.5946 12.9716 r7
GEOSEARCH geo:{z42} FROMLONLAT 77.6245 12.9352 BYRADIUS 3 km ASC COUNT 50
SET stress:{z42} 2 EX 180
```

</details>

## 28.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Customers (JWT)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/feed?lat=…&amp;lng=…</code></td><td>Restaurants that deliver here now, with ETA and fee</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search?q=biryani&amp;lat=…</code></td><td>Restaurants and dishes; filters; cursor</td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/restaurants/{id}/menu</code></td><td>Menu with item switches and <code>menu_version</code>; ETag</td><td>200 · 304</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/cart</code></td><td>Items, address, coupon → priced cart + signed quote (10 min)</td><td>200 · 422 not serviceable</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/orders</code></td><td>Place order. Header <code>Idempotency-Key</code>; quote, address, payment method</td><td>201 · 409 re-price · 402</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/orders/{id}</code></td><td>Status, rider, ETA (fallback when the socket is down)</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/orders/{id}:cancel</code></td><td>Fee depends on the state</td><td>200 · 409 picked up</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/orders/{id}/address</code></td><td>Only before pickup and inside the zone; re-prices</td><td>200 · 409</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/orders/{id}/issues</code></td><td>Missing, late, spilled + photo → auto-refund or ticket</td><td>201</td></tr>
<tr class="grp"><td colspan="3">Restaurants (staff JWT, or POS key + HMAC)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/merchant/orders/{id}:accept</code></td><td><code>prep_minutes</code>, optional <code>unavailable_items</code></td><td>200 · 409 cancelled</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/merchant/orders/{id}:reject</code></td><td>With a reason</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/merchant/orders/{id}:ready</code></td><td>Food packed (the label the prep model learns from)</td><td>200</td></tr>
<tr><td><span class="m patch">PATCH</span><code>/v1/merchant/items/{id}</code></td><td>Item on/off · <code>PUT …/status</code>: OPEN, BUSY, PAUSED until</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Riders (JWT + device attestation)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/rider/shift:start</code></td><td>Also <code>:end</code> (FREE / OFFLINE)</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/rider/offers/{id}:accept</code></td><td>Also <code>:decline</code></td><td>200 · 409 offer gone</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/rider/trips/{id}/stops/{n}:pickup</code></td><td>With the order code; <code>:drop</code> with the customer OTP</td><td>200 · 422 wrong code, too far</td></tr>
<tr class="grp"><td colspan="3">WebSocket, webhooks, ops</td></tr>
<tr><td><span class="m ws">WS</span><code>ping</code> · <code>offer</code></td><td>Rider ↑ points every 5 s (batched) · ↓ offers</td><td>—</td></tr>
<tr><td><span class="m ws">WS</span><code>order</code> · <code>rider_dot</code> · <code>eta</code></td><td>Customer ↓ status, position, new ETA · tablet ↓ <code>new_order</code></td><td>—</td></tr>
<tr><td><span class="m post">POST</span><code>/hooks/psp</code> · POS <code>order.created</code></td><td>PSP results in (signed); orders out to POS (signed, retried)</td><td>200 · 5xx = retry</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/ops/zones/{id}/mode</code></td><td>Force a stress level, radius or fee cap (SSO, audited)</td><td>200</td></tr>
</table>

```
POST /v1/orders
Idempotency-Key: c42:cart77:v5
{ "quote": "eyJ0b3RhbCI6NTQwMDB9.k3Jf…", "address_id": "a_3", "payment": { "method": "upi" } }
→ 201 { "order_id": "8231001991", "state": "CREATED",
        "promise": { "from": "19:58", "to": "20:05" }, "pay": { "status": "PENDING", "intent": "upi://pay?…" } }
// same key again → the same order · quote older than 10 min or menu changed → 409 { "reprice": … }
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>order.events</code></td><td>order_id</td><td>Order svc → workflow, Push, Stream jobs</td></tr>
<tr><td><code>restaurant.events</code></td><td>restaurant_id</td><td>Kitchen relay → workflow, catalog, prep features</td></tr>
<tr><td><code>trip.events</code></td><td>zone_id</td><td>Delivery svc → Dispatch (tasks), Push (offers), workflow, payouts</td></tr>
<tr><td><code>rider.locations</code></td><td>rider_id</td><td>Location svc → Push, Stream jobs</td></tr>
<tr><td><code>zone.stress</code></td><td>zone_id</td><td>Stream jobs → Serviceability, Pricing, Dispatch</td></tr>
</table>

## 28.7 Flows, step by step

**A. Browse the feed (main read path)**

1. **App → Search:** `GET /feed` with lat/lng → H3 res-9 cell (~0.1 km²).
2. **Serviceability:** point → zone; the cell’s list of (restaurant, road minutes); drop CLOSED/PAUSED; keep those within the zone’s current limit.
3. **Search** ranks the survivors (rating, distance, past orders, ads) with Elasticsearch and cached features.
4. **ETA** adds a range per shown restaurant: prep for this hour + rider to restaurant + ride to you. Cached per (restaurant, cell) for 60 s.
5. Cached per (cell, filters) for 30 s. No polygon for the area → a plain radius (Swiggy’s radial fallback). Serviceability down → last good list per cell, then a radius.

<details>
<summary><strong>B. Place an order (main write path)</strong></summary>

![Flow B: place an order → pay → the kitchen accepts (or the saga undoes it)](diagrams/case36_source_28_03.svg)

*Saved with an outbox row before the 201; the workflow is the only thing that moves the order forward or undoes it.*

1. **Cart:** re-price, re-check serviceability, sign a quote (items, fees, total, `menu_version`, expiry).
2. **Order svc:** check the HMAC and that the restaurant is still open; insert order + items + outbox in one transaction; return 201 with the promise.
3. **Outbox → Kafka** `order.created` → start a workflow, id = order id. “Use Existing” covers a running one; “Reject Duplicate” + 7-day retention (Kafka keeps 3) covers a finished one: a replay never starts a second saga.
4. **Payment:** the app finishes the UPI intent or card 3-D Secure; the workflow waits ≤ 5 min for the signed PSP webhook. Failure → CANCELLED; the kitchen never hears of it. Cash skips this step.
5. **Relay:** tablet rings (SMS backup) or POS webhook. Silent 3 min → robo-call; 5 min → cancel, void, notify.
6. **Accept** with prep 15 min (an item out → the customer approves a change). ACCEPTED if it was SENT; new ETA.
7. **Workflow** asks the Delivery svc to open a WAITING task with the predicted ready time; `trip.events` puts it in Dispatch’s zone pool.

</details>

<details>
<summary><strong>C. Assign a rider, pick up, drop</strong></summary>

![Flow C: assign a rider by food-ready time, track, pick up, drop](diagrams/case36_source_28_04.svg)

*Dispatch proposes; the Delivery service commits the offer in one transaction, so a rider can’t get two trips.*

1. **Dispatch** holds the order until “ready time − rider travel time” is within the next cycle.
2. **Each ~20 s:** free and soon-free riders from Redis GEO; build single and paired routes; score; solve.
3. **Delivery svc** commits: rider FREE → OFFERED (a soon-free rider stays ON\_TRIP, offer queued), task gets the trip, outbox → Push → rider. 30 s to accept.
4. **Accept** → trip ACCEPTED; workflow and customer see the rider. Decline or timeout → back to the pool, skip that rider.
5. **Pings** every 5 s → Location → Redis + Kafka → Push → customer’s map; ETA re-run each minute.
6. **Pickup:** rider enters the order code. **Drop:** customer OTP for high-value orders, else within 200 m + photo.
7. **After the drop:** the Delivery svc frees the rider; the workflow captures the final amount (≤ authorized) and asks for ratings.

</details>

<details>
<summary><strong>D. Rain at 8 PM (background)</strong></summary>

![Flow D: rain at 8 PM, the zone degrades step by step instead of failing](diagrams/case36_source_28_05.svg)

*Stress is computed per zone each minute; services react to the level, with hysteresis so the app doesn’t flicker.*

1. **Stream job** per zone each minute: orders waiting for a rider ÷ free riders, assignment delay, rain flag.
2. **Level FSM:** L0 normal → L1 rain fee, more batching, peak pay → L2 radius 7 → 4 km, hide slow kitchens → L3 nearby only.
3. **`zone.stress`** → Serviceability, Pricing, Dispatch within a minute; the app says “High demand: longer ETA, ₹30 rain fee”.
4. Placed orders are never cut. Ops can force a level or pause a zone.

</details>

<details>
<summary><strong>E. When a party fails (recovery)</strong></summary>

1. **Kitchen rejects** → void or refund, notify, suggest others.
2. **Rider silent 2 min before pickup** → task back to WAITING; Dispatch reassigns next cycle with priority.
3. **Rider vanishes after pickup** → call; 10 min → remake or refund.
4. **Workflow worker crashes** → Temporal replays the history on another worker; activities are keyed `order_id:step`.
5. **Order stuck** past its state’s SLA → reconciler (`stuck` index) alerts ops.

</details>

## 28.8 Deep dives

<details>
<summary><strong>A. Dispatch: when to send a rider, and what to batch</strong></summary>

> **Example** Two orders from kitchens next door: the planner finds pickup A, pickup B, drop A, drop B, done at minute 23, so one rider carries both. If A was promised by minute 20, no plan keeps both on time, so A rides alone. Either way the offer goes out only when the rider would arrive no more than 3 min before the food is ready.

Too early, the rider idles at the counter while other orders wait. Too late, the food goes cold.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Nearest free rider, at order time</td><td>Simple</td><td>Riders idle at kitchens; no batching</td></tr>
<tr><td>Bipartite matching per cycle (Hungarian)</td><td>Better total</td><td>One order per rider; slow on big zones (DoorDash’s old system)</td></tr>
<tr><td><b>Candidate routes + MIP per zone ✓</b></td><td>Batches, delays and many goals in one model</td><td>Needs a solver and a time limit</td></tr>
</table>

- **DoorDash’s path:** ML predicts ready time, travel and acceptance; a mixed-integer program picks offers, batches and *strategic delays*. Gurobi was up to 10× faster than their Hungarian code.
- **Hold back:** offer only when `rider ETA ≥ ready_at − 3 min`; under stress, assign earlier.
- **Batch rules:** kitchens ≤ 1 km apart, ready ≤ 5 min apart, drops in one direction; then the planner below needs a plan where **no order misses its promise** and food rides ≤ 15 min.
- **Score:** lateness (heavy), rider wait, extra km, acceptance chance; unmatched orders weigh more each cycle.

```
import java.util.*;

/** Can one rider carry these orders? Tries every stop order (pickup before drop); returns the earliest-finishing plan. */
public final class BatchPlanner {
    public record Order(String id, int pick, int drop, int readyAt, int promiseBy) {}
    public record Plan(List<String> stops, int finishAt) {}

    /** travel[a][b] = minutes between nodes; the rider is at node 0 at minute 'now'. maxRide = minutes food may ride. */
    public static Plan best(List<Order> orders, int[][] travel, int now, int maxRide) {
        Plan[] best = {null};
        go(orders, travel, maxRide, new ArrayList<>(), new HashMap<>(), new HashSet<>(), 0, now, best);
        return best[0];                                            // null = infeasible: don't batch
    }

    private static void go(List<Order> os, int[][] tr, int maxRide, List<String> stops,
                           Map<String, Integer> pickedAt, Set<String> done, int at, int t, Plan[] best) {
        if (done.size() == os.size()) {
            if (best[0] == null || t < best[0].finishAt()) best[0] = new Plan(List.copyOf(stops), t);
            return;
        }
        for (Order o : os) {
            if (done.contains(o.id())) continue;
            boolean picked = pickedAt.containsKey(o.id());
            int node = picked ? o.drop() : o.pick();
            int arrive = t + tr[at][node];
            if (!picked) {
                int leave = Math.max(arrive, o.readyAt());         // early? the rider waits for the food
                pickedAt.put(o.id(), leave); stops.add("P:" + o.id());
                go(os, tr, maxRide, stops, pickedAt, done, node, leave, best);
                pickedAt.remove(o.id()); stops.remove(stops.size() - 1);
            } else if (arrive <= o.promiseBy() && arrive - pickedAt.get(o.id()) <= maxRide) {
                done.add(o.id()); stops.add("D:" + o.id());     // on time and still hot
                go(os, tr, maxRide, stops, pickedAt, done, node, arrive, best);
                done.remove(o.id()); stops.remove(stops.size() - 1);
            }
        }
    }
}
```

Tested (javac --release 17): kitchens next door → P:A, P:B, D:A, D:B, done at minute 23; A promised by 20 → null (A alone is on time, so don’t batch); food limit 10 min → null. Two orders have only 6 stop orders, so brute force is fine.

</details>

<details>
<summary><strong>B. One order, three parties: the saga</strong></summary>

> **Example** Riya picks UPI but the money hasn’t landed after 5 minutes: the workflow’s timer fires and the order goes CANCELLED before Spice Route ever hears of it. If the money lands later, it is refunded automatically. Every move is a guarded update, so a step that arrives after a cancel changes 0 rows.

There is no transaction across a PSP, a tablet and a phone; each fails on its own.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Choreography (services react to events)</td><td>Loose coupling</td><td>No single place shows the state; timeouts spread everywhere</td></tr>
<tr><td><b>Orchestration: one durable workflow per order ✓</b></td><td>Steps, timers, retries and undo in one readable function</td><td>Another cluster to run</td></tr>
<tr><td>Two-phase commit</td><td>Atomic on paper</td><td>PSPs and kitchens can’t join; locks held for minutes</td></tr>
</table>

```
CREATED ─paid─▶ PAID ─sent─▶ SENT ─accept─▶ ACCEPTED ─ready─▶ READY ─pickup─▶ PICKED_UP ─drop─▶ DELIVERED
before PICKED_UP: cancel / reject / timeout ─▶ CANCELLED · after: food lost / no one home ─▶ CANCELLED (fault decides who pays)
rider side (Delivery svc): WAITING → OFFERED → ASSIGNED → PICKED_UP → DROPPED   (OFFERED → WAITING on decline)
```

<table>
<tr><th>Wait</th><th>Timer</th><th>Then</th></tr>
<tr><td>UPI payment</td><td>5 min</td><td>Cancel; if money lands later, auto-refund</td></tr>
<tr><td>Kitchen accept</td><td>3 / 5 min</td><td>Robo-call / cancel + void + suggest others</td></tr>
<tr><td>Rider assigned</td><td>ready + 5 min</td><td>Peak pay, wider radius, ops alert</td></tr>
<tr><td>Food ready</td><td>prep + 10 min</td><td>Call the kitchen; tell the customer the new ETA</td></tr>
<tr><td>Delivered</td><td>promise + 15 min</td><td>Proactive support credit</td></tr>
</table>

- **Guarded writes:** state changes only via `UPDATE … WHERE state = expected`; a late “accept” after a cancel updates 0 rows.
- **Idempotent steps:** payments keyed by order id; workflow id = order id with “Reject Duplicate”, so a replayed event never starts a second saga.
- **Who pays a cancel:** before accept → nobody; after cooking starts → the customer, and the kitchen is paid; kitchen fault → full refund.
- **Real world:** DoorDash runs checkout as retryable, idempotent steps on Cadence; a fatal step undoes the earlier ones.

</details>

<details>
<summary><strong>C. ETA: four legs, one promise</strong></summary>

> **Example** Riya sees 19:58–20:05 (p50–p85) and the promise is the top, 20:05. The prep leg uses Spice Route’s open orders and the hour; when the kitchen accepts or marks ready, the ETA is re-run, but her screen changes only on a move of 2 min or more. If the model servers are down, median prep per (restaurant, hour) + road time is used and the range widens.

`delivery = max(prep, assign delay + to restaurant) + handoff + to customer + doorstep`. Swiggy predicts these legs (assignment delay, first mile, prep, wait, last mile) and the effect of batching.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Distance ÷ speed + fixed prep</td><td>Cheap</td><td>Wrong at dinner, in rain, for biryani vs ice cream</td></tr>
<tr><td>One end-to-end model</td><td>One thing to train</td><td>Dispatch can’t use it: it needs the ready time alone</td></tr>
<tr><td><b>Model per leg + end-to-end correction, as a range ✓</b></td><td>Each leg reused (ready time drives Dispatch)</td><td>Several models to run and monitor</td></tr>
</table>

- **Prep** is the hardest leg: items, kitchen load (open orders), hour. Zomato feeds the last 5 completed and up to 5 running orders into an LSTM.
- **Better labels:** Zomato once measured prep as accept → rider pickup, which mixes in the rider. A Food Order Ready button raised within-5-min accuracy by 9%.
- **Range:** a probabilistic forecast (as DoorDash does); show p50–p85, promise the top. One model for home, menu and checkout, so the time doesn’t jump.
- **Live:** re-run at accept, ready, pickup and each minute; move the shown ETA only on a ≥ 2 min change.
- **Fallback:** model down → median prep per (restaurant, hour) + road time; the range widens.

</details>

<details>
<summary><strong>D. Serviceability under stress (rain, a cricket final)</strong></summary>

> **Example** Rain at 8 PM: in Riya’s zone, orders waiting for a rider pile up against free riders. After 2 bad minutes the zone moves to L1 (₹30 rain fee, more batching, peak pay), then L2 (radius 7 → 4 km, slow kitchens hidden). It steps back down only after 5 good minutes, and orders already placed are never cut.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Take every order</td><td>Max sales</td><td>2-hour deliveries, cold food, mass refunds</td></tr>
<tr><td>Surge fee only</td><td>Simple</td><td>Far orders still eat the scarce riders</td></tr>
<tr><td><b>Levels per zone: fee → radius → nearby only ✓</b></td><td>Smooth; keeps the promise</td><td>Fewer choices for some users</td></tr>
</table>

- **Swiggy’s design:** a state machine per locality, run every minute on workers that split the localities; changes reach subscribers by webhook with retries.
- **Hyperlocal:** stress per kitchen too, from riders near it, not just the zone average.
- **Hysteresis:** up after 2 bad minutes, down after 5 good ones, so the feed doesn’t flicker.
- **Supply levers:** peak pay brings riders out; more batching per rider. DoorDash tunes batch rate and peak pay together.

</details>

<details>
<summary><strong>E. Quick commerce: 10-minute grocery from dark stores</strong></summary>

> **Example** A dark store has one pack of milk left and two shoppers check out. The first checkout’s conditional update reserves it; the second updates 0 rows and is told “out of stock” before paying, not after. If the first never pays, the sweeper frees the hold after 10 min.

No kitchen accepts: the store owns stock, so we **reserve** it at checkout. Prep becomes picking (~2–3 min); riders wait at the store and are assigned at once.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>No reservation; check at picking</td><td>Simple</td><td>“Sorry, out of milk” after payment</td></tr>
<tr><td>Redis counter only</td><td>Fast</td><td>Not durable; drifts</td></tr>
<tr><td><b>Postgres conditional update + hold with expiry ✓</b></td><td>Never oversells; holds expire</td><td>Hot SKUs contend</td></tr>
</table>

```
UPDATE store_stock SET reserved = reserved + $qty
 WHERE store_id = $s AND sku = $k AND on_hand - reserved >= $qty;      -- 0 rows → out of stock
-- packed → on_hand -= qty, reserved -= qty · unpaid after 10 min → sweeper releases the hold
```

- The app shows stock from a Redis cache; the update above is the truth. A miscount at picking → swap or partial refund.
- Hot SKUs in a flash sale: see <a href="#content/37_system_design_cases_scale_infra" data-case-target="d-flash_sale">#20 Flash sale</a>.

</details>

## 28.9 Edge cases

> **Remember:** three ideas handle most of these: **a timer on every wait** (nothing hangs), **guarded updates + idempotency keys** (a late or repeated step does nothing), and **never batch at the cost of a promise**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">The kitchen</td></tr>
<tr><td>★ Kitchen rejects after payment</td><td>Charged, no food</td><td>Void or refund at once; suggest similar restaurants</td></tr>
<tr><td>★ Kitchen never answers</td><td>Order hangs</td><td>Robo-call at 3 min, cancel at 5; tablet offline → store auto-paused</td></tr>
<tr><td>Item out after the order</td><td>Wrong or partial food</td><td>Accept with <code>unavailable_items</code>; customer approves a swap or removal; capture less</td></tr>
<tr><td>Restaurant closes early</td><td>Orders orphaned</td><td>Finish or cancel open ones (kitchen fault); feed drops it in ~30 s</td></tr>
<tr class="grp"><td colspan="3">Riders and timing</td></tr>
<tr><td>★ Rider cancels or goes offline</td><td>Food goes cold</td><td>Before pickup: back to the pool, first in line. After: call, then remake or refund</td></tr>
<tr><td>Rider arrives, food not ready</td><td>Rider idles, others wait</td><td>Hold-back offers; “ready” timer; kitchens with long waits lose ranking</td></tr>
<tr><td>Food ready, no rider</td><td>Cold food</td><td>Stress up; peak pay; wider search; ops alert</td></tr>
<tr><td>★ Batch makes order 1 late</td><td>Broken promise</td><td>Planner rejects any plan where an order misses its promise</td></tr>
<tr><td>Customer not at the door</td><td>Rider stuck</td><td>Masked call; wait 10 min; then CANCELLED with fault = customer (charged)</td></tr>
<tr class="grp"><td colspan="3">Duplicates and stuck orders</td></tr>
<tr><td>★ Double tap on “Place order”</td><td>Two orders</td><td>UNIQUE (customer, Idempotency-Key) → same order back</td></tr>
<tr><td>Order stuck in a state</td><td>Customer waits forever</td><td>Workflow timers; reconciler on the <code>stuck</code> index</td></tr>
<tr class="grp"><td colspan="3">Cart, price and address</td></tr>
<tr><td>Price or menu changed mid-cart</td><td>Charged a different price</td><td>Quote carries <code>menu_version</code>; mismatch → 409 and re-price</td></tr>
<tr><td>Customer changes address</td><td>Wrong drop, fee</td><td>Before pickup, inside the zone, re-priced; else cancel and reorder</td></tr>
<tr><td>Address on a zone border</td><td>Restaurant shows, then fails</td><td>Road time to the exact cell + connected zones, not a circle</td></tr>
<tr class="grp"><td colspan="3">Money, fraud and abuse</td></tr>
<tr><td>★ UPI payment pending</td><td>Kitchen cooks unpaid food</td><td>Kitchen sees it only once paid; 5 min timeout; late money → refund</td></tr>
<tr><td>Cash on delivery</td><td>Rider holds too much cash</td><td>Cash limit per rider; COD off for risky users and big orders</td></tr>
<tr><td>Coupon reused</td><td>Discount abuse</td><td>Pricing reserves a UNIQUE (coupon, user) row; the saga confirms it or frees it on cancel; device limits</td></tr>
<tr><td>Partial refund claims</td><td>Refund fraud</td><td>Photo + rules; repeat claimers scored; big claims go to an agent</td></tr>
<tr><td>GPS spoofing by a rider</td><td>Fake “arrived”, far offers</td><td><code>isMock()</code> (Android 12+), Play Integrity, speed checks; drop only within 200 m (+ OTP on high-value orders)</td></tr>
</table>

## 28.10 Scaling and bottlenecks

> **Remember:** **riders in a zone** run out first, and you can’t autoscale people: batching, peak pay and stress levels stretch them. Our own tiers scale with replicas, shards and partitions.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>Riders</b></td><td><b>Supply in a zone</b></td><td>Batching, peak pay, stress levels</td><td>Same: you can’t autoscale people</td></tr>
<tr><td>Serviceability</td><td>CPU per feed load</td><td>More replicas; cache per cell</td><td>Partition by city; precompute feeds per cell</td></tr>
<tr><td>Location</td><td>Redis ops</td><td>More shards (GEO key per zone)</td><td>In-memory index inside Dispatch (<a href="#d-ride_hailing">#8</a>)</td></tr>
<tr><td>Dispatch</td><td>Solver time per zone</td><td>Faster solver → bigger zones, fewer border effects (DoorDash); time limit + greedy fallback</td><td>Split hot zones into sub-problems; the Delivery DB guard settles border riders</td></tr>
<tr><td>Orders DB</td><td>Writes per shard</td><td>More city-group shards</td><td>Spanner or CockroachDB</td></tr>
<tr><td>Realtime</td><td>Sockets</td><td>More nodes</td><td>Regional edges; slower dots when far</td></tr>
</table>

- **Hot spots:** one city at 8 PM, a final, a viral kitchen (BUSY mode, cap orders per 15 min). Balance city-group shards by peak load.
- **Multi-region:** each city has a home region in its country; active-passive per city group, warm standby, async replication (RPO = seconds of lag on a region loss).
- **Cost:** rider pay dwarfs servers; batching and fewer idle minutes save more than any cache.

## 28.11 Failures and recovery

> **Remember:** a placed order is never lost (Postgres with a sync replica, an outbox, and a workflow that resumes), browse falls back to cached or radial results instead of a blank screen, and every outside party has a fallback. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Outside parties</td></tr>
<tr><td>★ PSP down</td><td>Payment fails</td><td>Error rate, breaker</td><td>Route to backup PSP; offer other methods</td></tr>
<tr><td>Kitchen tablet offline</td><td>Orders not seen</td><td>No heartbeat 2 min</td><td>Pause store; robo-call for open orders</td></tr>
<tr class="grp"><td colspan="4">Browse and ETA</td></tr>
<tr><td>★ Serviceability</td><td>Can’t order at all</td><td>SLO burn</td><td>Replicas; radial fallback; last good result per cell</td></tr>
<tr><td>Elasticsearch slow</td><td>Slow search</td><td>p99</td><td>Cached feed per cell; drop personalization</td></tr>
<tr><td>Routing engine</td><td>Rough ETAs</td><td>Timeouts</td><td>Cached road times; straight line × ~1.4; wider range</td></tr>
<tr><td>ETA model servers</td><td>Rough ETAs</td><td>Latency, errors</td><td>Fallback tables per (restaurant, hour)</td></tr>
<tr class="grp"><td colspan="4">Dispatch and riders</td></tr>
<tr><td>★ Dispatch node for a zone</td><td>Offers pause ~20 s</td><td>Lease expiry</td><td>New owner rebuilds from Redis + Delivery DB</td></tr>
<tr><td>Redis shard with positions</td><td>Riders vanish ≤ 5 s</td><td>Cluster alert</td><td>Replica promoted; next ping refills</td></tr>
<tr class="grp"><td colspan="4">Orders and the pipeline</td></tr>
<tr><td>★ Postgres shard primary</td><td>Orders fail ~30 s in some cities</td><td>Health check</td><td>Promote the sync replica; apps retry, same key</td></tr>
<tr><td>Temporal cluster</td><td>Orders stop moving</td><td>Task backlog</td><td>Multi-cluster replication; signals retried from outboxes</td></tr>
<tr><td>Kafka lag</td><td>Stale map and status</td><td>Lag in seconds</td><td>Scale consumers; REST status still works</td></tr>
<tr><td>Region outage</td><td>Cities in it down</td><td>Health checks</td><td>Promote the standby; PSP reconciliation recovers the last seconds of paid orders; retries reuse their keys</td></tr>
<tr class="grp"><td colspan="4">People and config</td></tr>
<tr><td>Bad fee or zone config</td><td>Wrong prices, empty feeds</td><td>Canary zones, alerts</td><td>Caps, audited rollback, kill switch → defaults</td></tr>
</table>

## 28.12 Security, privacy and observability

> **Remember:** staff see only their outlet, the rider gets a masked phone and the exact address only after pickup, card data stays with the PSP, and the order id is the trace id.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>JWT with roles; staff see only their outlet; POS keys + HMAC; ops via SSO, every action audited.</td></tr>
<tr><td>Privacy</td><td>Masked calls; the exact address shown to the rider only after pickup; trails 30 days; erase on request (keep what tax law needs).</td></tr>
<tr><td>Abuse</td><td>Rate limits on OTP and coupons; device fingerprints; refund-fraud scores; rider integrity checks.</td></tr>
<tr><td>Money</td><td>Card data stays with the PSP (tokens only); webhooks signed; daily reconciliation with PSP reports.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Place order success</td><td>99.95%</td></tr>
<tr><td>Payment → tablet rings</td><td>p99 &lt; 5 s</td></tr>
<tr><td>Delivered by the promised upper end</td><td>≥ 85% per city per day</td></tr>
<tr><td>Rider dot age on the map</td><td>p95 &lt; 10 s</td></tr>
</table>

Watch: orders waiting for a rider per zone, rider wait at kitchens, kitchen accept time, ETA error (p50/p90), cancels by fault, refund rate. Trace id = order id.

## 28.13 Trade-offs and alternatives

> **Remember:** we run a workflow engine and a solver so that every wait has a timer in one place and riders are sent at “ready − travel”, not at order time.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Saga</td><td>Orchestrated workflow</td><td>Event choreography</td><td>Timers and undo in one place</td></tr>
<tr><td>Order store</td><td>Postgres by city group</td><td>Cassandra (DoorDash)</td><td>Guarded updates + outbox in a transaction</td></tr>
<tr><td>Assignment time</td><td>At ready − travel</td><td>At order time</td><td>No idle riders at counters</td></tr>
<tr><td>Matching</td><td>Batch per zone, routes + MIP</td><td>Greedy nearest</td><td>Batching and a lower total delivery time</td></tr>
<tr><td>Serviceability</td><td>Nightly table + live filters</td><td>Road distances per request</td><td>6M checks/s at microseconds each</td></tr>
<tr><td>Positions</td><td>Redis (soft state)</td><td>A database</td><td>Stale in 30 s anyway</td></tr>
<tr><td>Payment</td><td>Authorize, capture at delivery</td><td>Charge up front</td><td>Partial orders capture less (UPI: pay first, refund)</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One Postgres per region, Redis GEO, nearest free rider at accept, ETA = median prep + distance ÷ speed, status polling</td><td>The workflow engine, batch dispatch with ML, stress levels, probabilistic ETAs, WebSockets and dark-store stock</td></tr>
</table>

## 28.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not assign at order time?”</td><td>The rider would idle at the counter, unavailable to others. Under heavy stress we do assign early, to lock one in.</td></tr>
<tr><td>“Two Dispatch nodes offer one rider?”</td><td>One owner per zone (lease). A border rider can be in two zones’ plans, but the offer needs <code>current_offer IS NULL</code>: the second gets 0 rows and rolls back.</td></tr>
<tr><td>“How do you test a new dispatch algorithm?”</td><td>Not per user: riders are shared. DoorDash uses switchback tests: region × time windows flip randomly between old and new.</td></tr>
<tr><td>“Kitchen accepts but never cooks?”</td><td>The “ready” timer calls it and updates the ETA; long rider waits lower its ranking.</td></tr>
<tr><td>“How does the rider’s dot reach me?”</td><td>Ping → Location → Kafka → Push → my socket, only while my order is on board. Geo index: <a href="#d-ride_hailing">#8</a>.</td></tr>
<tr><td>“Nearby restaurants fast?”</td><td>Zone polygons + a nightly road-time table per H3 cell + live flags, all in memory. Basics: <a href="#d-proximity">#7</a>.</td></tr>
<tr><td>“Scheduled orders?”</td><td>A scheduler releases the order to the kitchen at slot − prep − buffer (<a data-case-target="d-job_scheduler" href="#content/37_system_design_cases_scale_infra">#18</a>).</td></tr>
<tr><td>“Exactly-once events?”</td><td>No: outbox, at-least-once, consumers dedupe by order id + version.</td></tr>
<tr><td>“What changes for grocery?”</td><td>Stock holds, picking instead of cooking, a 2–3 km radius, riders at the store.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: food\_delivery](diagrams/case36_source_28_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and one order from tap to door in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [DoorDash: dispatch as a MIP (Gurobi)](https://careersatdoordash.com/blog/next-generation-optimization-for-dasher-dispatch-at-doordash/) · [DoorDash: ML + optimization for dispatch](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/) · [DoorDash: checkout on Cassandra + Cadence](https://careersatdoordash.com/blog/building-a-more-reliable-checkout-service-with-kotlin/) · [DoorDash: probabilistic ETAs](https://careersatdoordash.com/blog/improving-etas-with-multi-task-models-deep-learning-and-probabilistic-forecasts/) · [Swiggy: serviceability platform, part 1](https://bytes.swiggy.com/designing-the-serviceability-platform-at-swiggy-for-high-scale-part-1-751a631f0379) · [Swiggy: stress and degradation, part 2](https://bytes.swiggy.com/designing-the-serviceability-platform-at-swiggy-for-high-scale-part-2-ab20365fbc23) · [Zomato: food preparation time](https://www.zomato.com/blog/food-preparation-time/) · [Temporal: workflow id rules](https://docs.temporal.io/workflow-execution/workflowid-runid)

<!-- source-case-end:d-food_delivery -->

---

<a id="cs29"></a>
<a id="d-instagram"></a>

# Case 29 — Photo Sharing (Instagram / Twitter)

> **Study focus:** Ch 36 · Social

> **In short:** Users post photos and 24-hour stories, follow people, like and comment. The feed is [#9 News Feed](#d-news_feed); this covers the rest. Hard parts: moving **~32 Gbps of photos in and ~1.5 Tbps out** cheaply, a **300B-edge follow graph**, **50k likes/s on one viral post**, **expiring stories**, and **privacy** on every read.

> **In plain words:** A photo lab with a gallery. With a ticket, you drop your film straight into the lab’s box (**Object storage**), never over the desk. The lab (**Image workers + scan**) prints four sizes and checks each before it hangs; branch galleries (**Media CDN**) show copies nearby, and a guard (**Visibility**) checks every visitor’s pass.

> **Say this first:** “Three ideas: **upload direct, scan first, check every read**. The phone uploads straight to object storage with a short-lived signed link; workers make 4 sizes, strip GPS and scan, and nothing shows until READY. Posting is **one transaction on the author’s shard**, then an event fans it out. Likes are rows a stream job counts; stories expire; every read passes one **Visibility** check.”

### Words to know

| Term | Meaning |
|---|---|
| EXIF | metadata inside a photo file: camera, rotation and the GPS spot where it was taken |
| Erasure coding | “warm EC”: data stored as pieces plus parity instead of 3 full copies; about half the disks |
| Shield | a regional cache between the CDN edges and storage, so edge misses for one photo merge |
| TAO | Facebook’s graph store: each follow edge is kept on both users’ shards and read through a cache |
| Pre-signed URL | an upload link we sign, valid 15 min, so the phone can PUT bytes straight to storage |
| Outbox | an event row written in the same transaction as the change, so no event is ever lost |
| CDC | change-data capture: a tool (Debezium) reads the database log and copies each outbox row to Kafka |
| BlurHash | a 20–30 character code the app paints as a blurry preview while the real image loads |
| PDQ | Meta’s perceptual hash: near-identical images get near-identical hashes, so known abuse is matched |

## 29.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Posts:</b> 1–20 photos (carousel), caption ≤ 2,200 chars, tags, location · edit caption, archive, delete</td><td><b>Scale:</b> 3B monthly users (Sept 2025) · design for <b>1B daily users</b> · 100M posts + 500M stories a day</td></tr>
<tr><td><b>Upload:</b> fast on weak mobile networks, survives drops, queues offline</td><td><b>Speed:</b> photo READY p95 &lt; 5 s after the bytes land · publish p99 &lt; 300 ms · image first byte p95 &lt; 100 ms</td></tr>
<tr><td><b>Graph:</b> follow, unfollow, follow requests (private), block, close friends · cap 7,500 follows</td><td><b>Correctness:</b> a 201 survives a node or zone loss · each like counted once · counts lag ≤ 2 s</td></tr>
<tr><td><b>Engage:</b> like, comment, one level of replies, counts, “liked by Ana and others”</td><td><b>Privacy:</b> block or private applies on the next request · delete hidden ≤ 5 s · <b>GPS in EXIF never leaks</b></td></tr>
<tr><td><b>Stories:</b> 24 h, tray with unseen rings, viewer list for 48 h, close-friends audience, archive</td><td><b>Durability:</b> photos never lost (object storage: 11 nines, 99.999999999% durable) · reads 99.95%, uploads 99.9%</td></tr>
<tr><td><b>Read:</b> home feed (<a href="#d-news_feed">#9</a>), profile grid, permalink · <i>Nice:</i> Explore, search, hide like counts</td><td><b>Cost:</b> egress and storage dominate</td></tr>
</table>

Out of scope: video and Reels ([#10](#d-video_streaming)), DMs (<a href="#content/35_system_design_cases_realtime" data-case-target="d-chat">#2</a>), live (<a href="#content/35_system_design_cases_realtime" data-case-target="d-live_comments">#31</a>), ads, Explore ranking (<a href="#content/41_system_design_cases_ai" data-case-target="d-recommendation_feed">AI3</a>), search internals ([#30](#d-post_search)). **Ask:** photos only or video? stories? private accounts? like counts public? regions and residency? Twitter-style text posts?

## 29.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Uploads</b></td><td>100M posts × 2 photos + 500M stories ≈ <b>8k photos/s</b>, peak 25k/s</td><td>bytes go straight to object storage; API servers never touch them</td></tr>
<tr><td><b>Ingress</b></td><td>700M/day × ~0.5 MB ≈ <b>32 Gbps</b> (350 TB/day)</td><td>resize on the phone first</td></tr>
<tr><td><b>Storage</b></td><td>feed ~180 TB/day + stories ~150 TB/day → <b>~120 PB/year</b></td><td>3 copies while hot, erasure-coded when warm</td></tr>
<tr><td><b>Egress</b></td><td>1B users × 200 images × 80 KB ≈ <b>1.5 Tbps</b>, peak ~4.5 Tbps</td><td>CDN + shield; 98% hits</td></tr>
<tr><td><b>Post reads</b></td><td>1B users × 100 posts ≈ <b>1.2M/s</b></td><td>post cache + 1 s in-process cache for hot posts</td></tr>
<tr><td><b>Likes</b></td><td><b>115k/s</b>, peak 350k/s · one viral post 50k/s</td><td>rows on the liker’s shard; a stream job counts; hot posts split</td></tr>
<tr><td><b>Graph</b></td><td>300B edges ≈ <b>24 TB</b>; ~2M lookups/s</td><td>TAO-style SQL + cache, ≥ 99% hits</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: processing, comments, story views, Postgres…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Uploads</b></td><td>100M posts × 2 photos + 500M stories = 700M photos/day ≈ <b>8k/s</b>, peak 25k/s</td><td>bytes go straight to object storage; API servers never touch them</td></tr>
<tr><td><b>Ingress</b></td><td>700M × ~0.5 MB (1080 px, resized on the phone) ≈ <b>350 TB/day ≈ 32 Gbps</b></td><td>resize first: a 12 MP original is ~3–5 MB (assumed)</td></tr>
<tr><td><b>Processing</b></td><td>8k/s × ~0.3 CPU-s (decode, 4 sizes × WebP + JPEG, AVIF for 2; assumed) ≈ <b>2.4k cores</b>, peak 7.5k</td><td>worker fleet scaled on Kafka lag; AVIF only for the top sizes</td></tr>
<tr><td><b>Storage</b></td><td>feed 200M × 0.9 MB (original + variants) ≈ 180 TB/day + stories 500M × ~0.3 MB archive copy (variants go after 48 h) ≈ 150 TB/day → <b>~120 PB/year</b></td><td>3 copies while hot, erasure-coded when warm (~half the disks)</td></tr>
<tr><td><b>Egress</b></td><td>1B × 200 images × 80 KB ≈ 16 PB/day ≈ <b>1.5 Tbps</b>, peak ~4.5 Tbps</td><td>CDN + shield; 98% hits → origin ~45k req/s</td></tr>
<tr><td><b>Post reads</b></td><td>1B × 100 posts ≈ 100B/day ≈ <b>1.2M/s</b></td><td>post cache + 1 s in-process cache for hot posts</td></tr>
<tr><td><b>Likes</b></td><td>10B/day ≈ <b>115k/s</b>, peak 350k/s · one viral post 50k/s (assumed)</td><td>rows on the liker’s shard; a stream job counts; hot posts split</td></tr>
<tr><td><b>Comments</b></td><td>500M/day ≈ 6k/s; a hot post gets 1M in a day</td><td>Cassandra, bucketed by time per post</td></tr>
<tr><td><b>Graph</b></td><td>2B accounts × 150 follows = 300B edges × 2 × 40 B ≈ <b>24 TB</b>; ~2M lookups/s</td><td>TAO-style SQL + cache, ≥ 99% hits</td></tr>
<tr><td><b>Story views</b></td><td>500M viewers × 40 = 20B/day ≈ <b>230k/s</b>; rows live 48 h ≈ 2 TB</td><td>batched “seen” calls; Cassandra with TTL</td></tr>
<tr><td><b>Postgres</b></td><td>posts 36 TB/yr + likes 10B × 60 B ≈ 220 TB/yr</td><td>8,192 logical shards on ~1,000 primaries (assumed)</td></tr>
</table>

</details>

## 29.3 Approach — the key ideas

- **Bytes never touch app servers:** pre-signed URL → object storage, started while the caption is typed (Instagram has done this since 2011).
- **READY gate:** variants, EXIF stripped, hashes and a safety scan before anyone sees a photo.
- **One owner, one shard:** media, posts, likes and stories sit on the owner’s Postgres shard: one local transaction plus an outbox row per write; CDC copies it to Kafka.
- **Graph like TAO:** each edge is stored on both users’ shards, so “does A follow B?” and “followers of X” are one-shard reads, mostly from cache.
- **Correct on read:** one Visibility check on every read path; caches and fan-out only save work.
- **Count off the hot path:** like rows are the truth; a stream job keeps totals; a viral post is split 64 ways.
- **Stories expire by time, not deletes;** each follower’s story tray (the row of circles) is pushed for normal authors, pulled for big ones (as in #9).

## 29.4 High-level design

![High-level design: instagram](diagrams/case36_source_29_01.svg)

*Read it left to right: the author uploads (①–②), the photo is processed and checked (③–④), Share publishes and fans out (⑤), and the viewer reads (⑥–⑦). The bytes go around every service: phone → object storage → CDN. The red numbers match the walk-through below.*

**Example walk-through:** Ravi posts two photos of a Goa sunset with the caption “Goa sunset @ana”. His account is private; Ana follows him and opens her feed a minute later.

1. **Ravi’s app → Media service:** resizes each photo to 1080 px and asks for an upload URL. The media row starts as UPLOADING.
2. **App → Object storage:** the bytes go straight to that URL while Ravi types, never through our servers. A tunnel at 80%? The app resends.
3. **Complete → CDC → Kafka:** on `:complete`, Media service checks size and checksum and, in one transaction, marks PROCESSING and writes an outbox row.
4. **Image workers + scan:** strip all metadata (his home’s GPS never leaks), make 4 sizes and a BlurHash, then scan. Photo 1 passes: READY.
5. **Share → Post service:** one transaction on Ravi’s shard saves the post as pending; photo 2 isn’t READY yet. Fan-out starts now; Visibility hides it until it turns active.
6. **Ana’s app → Feed service:** ids from her inbox, posts and counts from cache. **Visibility** allows it: the post is active and Ana follows Ravi.
7. **Ana’s app → Media CDN:** paints the BlurHash first, then fetches `…/640.avif` from the nearest edge. 98% are hits; a miss goes shield → storage.

<details>
<summary><strong>Every part in detail: the full diagram and a 29-part table</strong></summary>

![Photo sharing: direct upload, async variants, sharded Postgres, TAO-style graph, checked on read](diagrams/case36_source_29_02.svg)

*The phone PUTs bytes straight to object storage (bottom line), which is also the CDN’s origin. Services write owner-sharded stores; CDC feeds Kafka; workers make variants, scan, count and fan out. The scan’s verdict lands on the media row via Media service. Every read calls Visibility.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Mobile app</td><td>Resizes the photo to 1080 px and starts the upload as soon as it is picked. Sends a client upload id and an Idempotency-Key, so retries are safe. Fills the heart at once, then sends the like.</td><td>Most of “fast” is felt on the phone: the upload is done before Share is tapped.</td><td>iOS / Android · offline queue · backoff with jitter</td></tr>
<tr><td>Media CDN</td><td>Serves image variants from an edge near the user; a miss goes to a regional shield, then object storage. Checks the URL signature at the edge.</td><td>~1.5 Tbps of images must not reach our servers.</td><td>Edge PoPs + shield · cache key ignores the signature</td></tr>
<tr><td>API gateway</td><td>Checks the JWT, applies per-user and per-IP limits on likes, follows and comments, routes the call.</td><td>One front door for auth and abuse limits.</td><td>Envoy · Redis limits (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>Auth service <i>(not drawn)</i></td><td>Logs users in; issues and revokes 15-min JWTs and refresh tokens.</td><td>The gateway checks tokens locally; auth stays off the hot path.</td><td>OIDC · Postgres</td></tr>
<tr class="grp"><td colspan="4">Services: write, read, check</td></tr>
<tr><td>Media service</td><td>Saves a media row (UPLOADING) and returns a pre-signed PUT URL. On “complete” checks size and checksum, marks PROCESSING. Takes the safety verdict: READY or REJECTED.</td><td>Owns each photo’s life cycle, so nothing unchecked is shown.</td><td>Media rows on the owner’s Postgres shard</td></tr>
<tr><td>Post service</td><td>One transaction: media owned, post row, outbox row. Media still processing → post saved <code>pending</code>, made active when the last media turns READY. Edits, archives, deletes.</td><td>No lost or phantom posts.</td><td>Postgres, author’s shard · Instagram ids</td></tr>
<tr><td>Profile service <i>(not drawn)</i></td><td>Owns username, bio, avatar and the private flag; serves the profile header and grid.</td><td>Usernames must be unique across shards.</td><td>Postgres + <code>usernames</code> sharded by name</td></tr>
<tr><td>Graph service</td><td>Writes follows, requests, accepts, blocks and close friends: the forward edge + outbox; a consumer writes the inverse edge and counts.</td><td>One owner for graph writes; readers use the cache.</td><td>TAO-style store</td></tr>
<tr><td>Stories service</td><td>Creates stories (24 h), builds a viewer’s tray (unseen first), records “seen”, serves the 48 h viewer list.</td><td>The tray opens on every app start and needs its own seen-state.</td><td>Postgres · Redis trays · Cassandra viewers</td></tr>
<tr><td>Likes service</td><td>Inserts or deletes the (liker, post) row; writes an outbox row only if a row changed. Answers “did I like these 20 posts?”.</td><td>Double taps and retries never count twice.</td><td>Postgres, liker’s shard</td></tr>
<tr><td>Comments service</td><td>Adds comments and one level of replies after a quick spam and offensive-words filter; lists newest or top first; soft-deletes.</td><td>A hot post can get a million comments: paging and filtering matter.</td><td>Cassandra · top comments in Redis</td></tr>
<tr><td>Visibility</td><td>Given a viewer and a batch of posts or stories, drops deleted, hidden, blocked (either way), private-not-followed and close-friends-only items.</td><td>Privacy in one place no read path can skip; fails closed.</td><td>Library + gRPC · 15 ms deadline</td></tr>
<tr><td>Feed service</td><td>Home feed: inbox ids + celebrity posts, rank, hydrate, Visibility.</td><td>Covered in <a href="#d-news_feed">#9</a>; reuses these stores.</td><td>Redis inboxes · post cache</td></tr>
<tr><td>Search &amp; Explore <i>(not drawn)</i></td><td>User and hashtag search and the Explore grid, fed by <code>post.events</code>.</td><td>Discovery beyond follows.</td><td><a href="#d-post_search">#30</a> · <a href="#d-typeahead">#5</a> · <a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a></td></tr>
<tr class="grp"><td colspan="4">Data</td></tr>
<tr><td>Object storage</td><td>Keeps originals and variants under random keys: 3 copies while hot, erasure-coded after ~30 days.</td><td>Cheap, durable; the CDN’s origin.</td><td>S3 / GCS · at Meta: Haystack + f4</td></tr>
<tr><td>Postgres shards</td><td>Users, media, posts, likes, stories, counts, outboxes: 8,192 logical shards (schemas) on ~1,000 primaries.</td><td>Local ACID per owner; moving a shard = moving a schema.</td><td>Sync + async replicas · Debezium CDC</td></tr>
<tr><td>Graph store</td><td>Typed edges on id1’s shard, with counts, behind a write-through cache.</td><td>~2M one-hop lookups/s; TAO serves a billion reads/s this way.</td><td>Sharded SQL + cache</td></tr>
<tr><td>Cassandra</td><td>Comments, story viewer rows (48 h), seen-state, likers lists.</td><td>Time-ordered, expiring appends at 230k/s.</td><td>RF 3 · LOCAL_QUORUM · TWCS</td></tr>
<tr><td>Redis</td><td>Feed inboxes, story trays, seen cache, like counts, post cache, viewer HyperLogLogs.</td><td>Sub-ms; all rebuildable.</td><td>Redis Cluster · TTL on every key</td></tr>
<tr class="grp"><td colspan="4">Async: events and workers</td></tr>
<tr><td>Kafka (via CDC)</td><td>Carries every committed change (topics in §6).</td><td>No dual writes; replay; lag drives autoscaling.</td><td>7 days · retry topics + DLQ</td></tr>
<tr><td>Image workers</td><td>Apply EXIF rotation, <b>strip all metadata</b>, convert to sRGB, make 4 widths in WebP/JPEG (+ AVIF for the top two), BlurHash, PDQ and SHA-256.</td><td>Smaller files, no GPS leaks, inputs for the scan.</td><td>libvips + libheif, sandboxed · ~2.4k cores</td></tr>
<tr><td>Safety scan</td><td>Matches PDQ / PhotoDNA hashes against known-abuse lists, runs nudity and violence classifiers, sends the verdict.</td><td>Known CSAM is never served; US law requires an NCMEC report.</td><td>Hash index + GPU classifiers</td></tr>
<tr><td>Counter job</td><td>Keeps running like and comment totals per (post, sub-key); writes absolute totals every second; marks posts over 1k likes/s hot.</td><td>No hot rows; replays can’t double count.</td><td>Flink, checkpointed</td></tr>
<tr><td>Fan-out workers</td><td>Push post ids into feed inboxes and authors into story trays; skip authors with ≥ 100k followers.</td><td>Reads stay one Redis call.</td><td>As in <a href="#d-news_feed">#9</a></td></tr>
<tr><td>Notifications <i>(not drawn)</i></td><td>Digested likes, comments, follows, requests, mentions.</td><td>Brings users back.</td><td><a data-case-target="d-notification" href="#content/35_system_design_cases_realtime">#1</a></td></tr>
<tr><td>Moderation console <i>(not drawn)</i></td><td>Review queue for flagged media and comments, appeals, takedowns, reports, audit log.</td><td>Humans decide what classifiers can’t.</td><td>Postgres cases · SSO + roles</td></tr>
<tr class="grp"><td colspan="4">Platform</td></tr>
<tr><td>Background jobs <i>(not drawn)</i></td><td>Delete orphan uploads and expired story variants, tier old media, regenerate variants, recount likes, repair inverse edges, GDPR erasure.</td><td>Clean up what crashes and time leave behind.</td><td>Sharded, leased (<a data-case-target="d-job_scheduler" href="#content/37_system_design_cases_scale_infra">#18</a>)</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Hot-post and celebrity thresholds, variant ladder, kill switches.</td><td>Change behaviour without a deploy.</td><td>etcd-backed flags</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>Upload funnel (started → READY → posted), CDN hit ratio, lag, Visibility denials, traces by media id.</td><td>“Why is my photo stuck?” in one query.</td><td>Prometheus · OpenTelemetry</td></tr>
</table>

</details>

## 29.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Photos (originals, variants)</td><td>Object storage + CDN</td><td>Cheap, durable, immutable keys. <i>Not DB blobs:</i> costly, and they slow every backup.</td></tr>
<tr><td>Users, media, posts, likes, stories, counts</td><td>PostgreSQL, 8,192 logical shards</td><td>One local transaction per owner; a repeated like inserts nothing, so likes are idempotent. Instagram shards likes in Postgres too. <i>Not Cassandra:</i> no multi-row transaction; insert-if-absent needs a slow consensus round (Paxos).</td></tr>
<tr><td>Follow graph, blocks, close friends</td><td>TAO-style SQL + cache</td><td>All queries are one hop. <i>Not Neo4j:</i> multi-hop isn’t needed; 300B edges are hard to shard.</td></tr>
<tr><td>Comments, story viewers, seen-state</td><td>Cassandra</td><td>Time-ordered appends with TTL. <i>Not Postgres:</i> 230k expiring inserts/s means delete and vacuum churn.</td></tr>
<tr><td>Inboxes, trays, counts, post cache</td><td>Redis</td><td>Sub-ms sorted sets and hashes; rebuildable. <i>Memcached</i> is fine for the post cache.</td></tr>
<tr><td>Events · analytics</td><td>Kafka · ClickHouse</td><td>Per-key order, replay · fast GROUP BY for the upload funnel.</td></tr>
</table>

**media** · Postgres

PK `media_id` · UNIQUE `(owner_id, client_upload_id)` · shard = owner

<table>
<tr><td>state</td><td>UPLOADING → PROCESSING → READY / REJECTED / FAILED</td></tr>
<tr><td>object_key</td><td>random 128 bits: URLs can’t be guessed</td></tr>
<tr><td>sha256, pdq</td><td>integrity check · perceptual hash for safety</td></tr>
<tr><td>variants, blurhash</td><td>sizes and formats made · 20–30 char placeholder</td></tr>
</table>

Partial index on UPLOADING rows feeds the orphan cleanup job.

**posts** · Postgres

PK `post_id` = time (41 bits) + shard (13) + sequence (10) · index `(author_id, post_id DESC)`

<table>
<tr><td>media_ids</td><td>1–20, in carousel order</td></tr>
<tr><td>caption</td><td>≤ 2,200 chars; mentions stored as user ids</td></tr>
<tr><td>status</td><td>pending, active, archived, hidden, deleted</td></tr>
<tr><td>version</td><td>+1 per change; caches compare it</td></tr>
</table>

The index serves the profile grid from one shard.

**likes · post\_counts** · Postgres

likes PK `(liker_id, post_id)` on the liker’s shard · post\_counts PK `(post_id, k)` on the post’s shard

<table>
<tr><td>liked_at</td><td>when; ~60 B per row</td></tr>
<tr><td>k</td><td>sub-counter: 0, or 0..63 when hot</td></tr>
<tr><td>likes, comments</td><td>absolute totals for this k</td></tr>
<tr><td>ver</td><td>changes applied; write only if higher</td></tr>
</table>

**stories** · Postgres

PK `story_id` · index `(author_id, expires_at)` · partitioned by month

<table>
<tr><td>media_id</td><td>one photo</td></tr>
<tr><td>audience</td><td>all / close_friends</td></tr>
<tr><td>expires_at</td><td>created + 24 h; past it = archive (owner only)</td></tr>
</table>

No delete job: a story is active while its expiry time is still ahead.

**assoc · assoc\_count** · Graph · TAO-style

PK `(id1, atype, id2)` on id1’s shard · index `(id1, atype, created_at DESC)`

<table>
<tr><td>atype</td><td>FOLLOWS, FOLLOWED_BY, REQUESTED, BLOCKS, BLOCKED_BY, CLOSE_FRIEND</td></tr>
<tr><td>created_at</td><td>newest-first follower lists</td></tr>
<tr><td>assoc_count</td><td>followers / following numbers</td></tr>
</table>

“Does A follow B?” = one PK read on A’s shard.

**comments · story\_viewers · story\_seen** · Cassandra

Partitions `(post_id, bucket)` · `(story_id, bucket)` · `(viewer_id)`

<table>
<tr><td>comment_id</td><td>time-sortable; newest first</td></tr>
<tr><td>bucket</td><td>comments: day window, hour window once hot (one-way) · viewers: hash(viewer) mod 16</td></tr>
<tr><td>last_seen_story</td><td>per (viewer, author); TTL 48 h</td></tr>
</table>

`comment_buckets` lists each post’s non-empty buckets (plus a static `hourly` flag), so a reader never walks empty ones.

**Redis keys** · Redis

<table>
<tr><td>tray:{v}</td><td>sorted set: author → newest story’s expiry</td></tr>
<tr><td>seen:{v}</td><td>hash: author → last seen story id</td></tr>
<tr><td>cnt:{p}</td><td>hash: k → likes; read = sum of all its values</td></tr>
<tr><td>sv:{story}</td><td>HyperLogLog (a distinct-viewer estimate): 12 KB, 0.81% error</td></tr>
<tr><td>hot:{p}</td><td>64 while the post is hot (1 day)</td></tr>
</table>

<details>
<summary><strong>Show full schemas (Postgres DDL, graph SQL, Cassandra CQL)</strong></summary>

```
-- PostgreSQL: 8,192 logical shards = schemas, mapped in code to ~1,000 primaries.
-- next_id() per shard: 41 bits ms since a custom epoch | 13 bits shard | 10 bits sequence mod 1024.
CREATE TABLE media (
  media_id bigint PRIMARY KEY DEFAULT next_id(), owner_id bigint NOT NULL,
  client_upload_id uuid NOT NULL,                    -- from the phone: a retry finds the same row
  state text NOT NULL CHECK (state IN ('UPLOADING','PROCESSING','READY','REJECTED','FAILED')),
  object_key text NOT NULL,                          -- random 128-bit, never derived from media_id
  bytes int, width int, height int, sha256 bytea, pdq bytea,   -- pdq: 256-bit perceptual hash
  variants jsonb, blurhash text,                     -- {"1080":["avif","webp","jpg"], …}
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_id, client_upload_id));
CREATE INDEX media_orphans ON media (created_at) WHERE state = 'UPLOADING';   -- cleanup after 24 h

CREATE TABLE posts (
  post_id bigint PRIMARY KEY DEFAULT next_id(), author_id bigint NOT NULL,
  media_ids bigint[] NOT NULL CHECK (cardinality(media_ids) BETWEEN 1 AND 20),
  caption varchar(2200), audience text NOT NULL DEFAULT 'all'      -- 'all' = whoever may see the account now
    CHECK (audience IN ('all','close_friends')),
  status text NOT NULL CHECK (status IN ('pending','active','archived','hidden','deleted')),
  version int NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX posts_by_author ON posts (author_id, post_id DESC);            -- profile grid
CREATE INDEX posts_pending ON posts (author_id) WHERE status = 'pending';  -- media READY → publish
-- Create post: SELECT … FROM media WHERE media_id = ANY($ids) AND owner_id = $me FOR SHARE;
-- the lock makes a concurrent verdict wait, so its READY event always finds the committed pending post.
CREATE TABLE post_idempotency (author_id bigint, idem_key uuid, req_hash bytea NOT NULL,
  post_id bigint NOT NULL, PRIMARY KEY (author_id, idem_key));             -- purged after 24 h

CREATE TABLE likes (liker_id bigint, post_id bigint, liked_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (liker_id, post_id));                                         -- liker's shard
CREATE TABLE post_counts (post_id bigint, k smallint, likes bigint NOT NULL DEFAULT 0,
  comments bigint NOT NULL DEFAULT 0, ver bigint NOT NULL, PRIMARY KEY (post_id, k));   -- post's shard
CREATE TABLE stories (story_id bigint DEFAULT next_id(), author_id bigint NOT NULL, media_id bigint NOT NULL,
  audience text NOT NULL CHECK (audience IN ('all','close_friends')),
  created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
  PRIMARY KEY (story_id, created_at)) PARTITION BY RANGE (created_at);      -- monthly partitions
-- story_id embeds its creation ms, so a lookup by id derives created_at and prunes to one partition
CREATE INDEX stories_active ON stories (author_id, expires_at);
CREATE TABLE outbox (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, topic text NOT NULL,
  msg_key text NOT NULL, payload jsonb NOT NULL);                           -- Debezium reads; pruned daily

-- Like = one atomic statement. A repeat inserts 0 rows → no outbox row → nothing to count.
WITH ins AS (INSERT INTO likes (liker_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING post_id)
INSERT INTO outbox (topic, msg_key, payload)
SELECT 'like.events', post_id || '#' || $3, jsonb_build_object('op', 1, 'liker', $1) FROM ins;
-- $3 = k: 0, or hash(liker) mod 64 while hot:{p} is set. Unlike: DELETE … RETURNING, op = -1.

-- Counter sink: INSERT … ON CONFLICT (post_id, k) DO UPDATE SET likes, ver WHERE post_counts.ver < EXCLUDED.ver

-- Graph (TAO-style): FOLLOWS on the follower's shard, FOLLOWED_BY on the followee's.
-- Forward edge + outbox in one txn; a CDC consumer upserts the inverse edge and the counts.
CREATE TABLE assoc (id1 bigint, atype smallint, id2 bigint, created_at timestamptz NOT NULL,
  PRIMARY KEY (id1, atype, id2));
CREATE INDEX assoc_by_time ON assoc (id1, atype, created_at DESC);
CREATE TABLE assoc_count (id1 bigint, atype smallint, cnt bigint NOT NULL, PRIMARY KEY (id1, atype));

-- Cassandra
CREATE TABLE comments_by_post (post_id bigint, bucket int,   -- start hour of its window: < ~100 MB each
  comment_id bigint, author_id bigint, body text, status tinyint,
  PRIMARY KEY ((post_id, bucket), comment_id)) WITH CLUSTERING ORDER BY (comment_id DESC);
CREATE TABLE comment_buckets (post_id bigint, bucket int, hourly boolean STATIC,   -- set once, never unset
  PRIMARY KEY ((post_id), bucket)) WITH CLUSTERING ORDER BY (bucket DESC);   -- day windows (0, 24…); hours once hourly
-- The switch is one-way, so walking buckets newest first returns comments in time order.
CREATE TABLE comment_replies (post_id bigint, parent_id bigint, reply_id bigint, author_id bigint,
  body text, PRIMARY KEY ((post_id, parent_id), reply_id));                 -- one level, oldest first
CREATE TABLE story_viewers (story_id bigint, bucket smallint, viewer_id bigint, viewed_at timestamp,
  PRIMARY KEY ((story_id, bucket), viewer_id))                              -- a re-view is the same row
  WITH default_time_to_live = 172800                                        -- 48 h
  AND compaction = {'class': 'TimeWindowCompactionStrategy', 'compaction_window_unit': 'HOURS', 'compaction_window_size': 6};
CREATE TABLE story_seen (viewer_id bigint, author_id bigint, last_seen_story bigint,
  PRIMARY KEY ((viewer_id), author_id)) WITH default_time_to_live = 172800;
-- written USING TIMESTAMP = the story's creation time (µs): last-write-wins keeps the newest story
```

</details>

## 29.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Apps (Bearer JWT · any call: 429 + Retry-After)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/uploads</code></td><td><code>{clientUploadId, sha256, bytes, mime}</code>; retry returns the same media</td><td>201 {mediaId, putUrl, expiresAt} · 413</td></tr>
<tr><td><span class="m put">PUT</span><code>{putUrl}</code></td><td>Bytes straight to object storage (pre-signed, 15 min)</td><td>200 + ETag</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/uploads/{id}:complete</code></td><td>Checks size and checksum, starts processing; READY is pushed (or <code>GET /v1/media/{id}</code>)</td><td>202 {state: PROCESSING} · 409 mismatch</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/posts</code></td><td><code>{mediaIds[≤ 20], caption, audience}</code> + <code>Idempotency-Key</code></td><td>201 {postId, status} · 422 not yours / rejected</td></tr>
<tr><td><span class="m del">DELETE</span><code>/v1/posts/{id}</code></td><td>Delete; <code>PATCH</code> edits caption or archives</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/users/{id}/posts?cursor=</code></td><td>Profile grid, 12 per page, keyset on post_id</td><td>200 · 403 private</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/posts/{id}/like</code></td><td>Idempotent; <code>DELETE</code> unlikes</td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/posts/{id}/comments</code></td><td><code>{text, parentId?}</code> + <code>Idempotency-Key</code></td><td>201 · 422 filtered</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/posts/{id}/comments</code></td><td><code>?sort=top|new&amp;cursor=</code></td><td>200</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/users/{id}/follow</code></td><td>Private account → request; owner calls <code>…/follow-requests/{uid}:accept</code>. <code>DELETE</code> unfollows. Lists: <code>GET …/followers</code>, <code>…/following?cursor=</code></td><td>200 {state: following | requested}</td></tr>
<tr><td><span class="m put">PUT</span><code>/v1/users/{id}/block</code></td><td>Also <code>PATCH /v1/me {isPrivate}</code>, <code>PUT /v1/me/close-friends/{uid}</code></td><td>204</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/stories</code></td><td><code>{mediaId, audience}</code> + <code>Idempotency-Key</code></td><td>201 {storyId, expiresAt}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/stories/tray</code></td><td>Authors with live stories, unseen first</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/stories/seen</code></td><td>Batched <code>[{storyId}]</code>, every few seconds</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/stories/{id}/viewers</code></td><td>Owner only, 48 h; count + list</td><td>200 · 403</td></tr>
<tr class="grp"><td colspan="3">Internal (gRPC)</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Visibility.Filter</code></td><td>Viewer + ≤ 50 posts or stories; 15 ms deadline</td><td>allowed ids</td></tr>
<tr><td><span class="m ws">gRPC</span><code>Media.SetVerdict</code></td><td>Safety scan → READY or REJECTED (+ reason)</td><td>ok</td></tr>
</table>

```
POST /v1/uploads
{ "clientUploadId": "6f1c…", "sha256": "9f2c…", "bytes": 482113, "mime": "image/heic" }
→ 201 { "mediaId": "3117…", "putUrl": "https://up.example.com/o/k7Qd…?X-Amz-Signature=…", "expiresAt": "…+15m" }
POST /v1/posts            Idempotency-Key: 0b9e…
{ "mediaIds": ["3117…", "3118…"], "caption": "Goa sunset @ana", "audience": "all" }
→ 201 { "postId": "3121…", "status": "pending" }    // becomes active when both photos are READY
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>media.events</code></td><td>media_id</td><td>CDC → image workers, Safety scan, Post service (pending posts)</td></tr>
<tr><td><code>post.events</code></td><td>author_id</td><td>CDC → fan-out, search, notifications, cache sync, analytics</td></tr>
<tr><td><code>like.events</code> · <code>comment.events</code></td><td>post_id#k</td><td>CDC → counter job, likers list, notifications</td></tr>
<tr><td><code>graph.events</code></td><td>id1</td><td>CDC → inverse-edge writer, feed backfill, notifications</td></tr>
<tr><td><code>story.events</code> · <code>story.viewed</code></td><td>author_id · story_id</td><td>CDC → tray fan-out · Stories service → analytics</td></tr>
</table>

## 29.7 Flows, step by step

**A. Upload a photo and publish (main write path)**

![Flow A: upload a photo, process it, then publish the post](diagrams/case36_source_29_03.svg)

*Bytes go phone → object storage. Metadata goes through one Postgres transaction per step. Nothing is visible before the safety verdict.*

1. **App → gateway → Media service:** photo picked → resize to 1080 px → `POST /v1/uploads` with a fresh `clientUploadId`.
2. **Media service:** inserts the media row (UPLOADING); a retry hits the unique key, same URL.
3. **App → object storage:** PUT the bytes while the user writes the caption. Drop → retry the PUT; files over 5 MiB use multipart and resume.
4. **Complete:** Media service checks size and SHA-256, then one transaction: PROCESSING + outbox → CDC → `media.events`.
5. **Image workers:** rotate, strip EXIF, make variants and hashes under fixed keys: a redelivery rewrites the same objects.
6. **Safety scan:** hash match + classifiers → `SetVerdict` READY or REJECTED. Down → media wait in PROCESSING (fail closed).
7. **App → Post service:** `POST /v1/posts` + Idempotency-Key. One transaction on the author’s shard: key, media owned (read with a shared lock), post, outbox. Any media not READY → status `pending`.
8. **CDC → `post.events`** → fan-out ([#9](#d-news_feed)), search, notifications. A pending post goes active when its last media turns READY; that shared lock stops a verdict slipping in mid-commit, and a sweeper re-checks pending posts after 1 min.

<details>
<summary><strong>B. View a post (main read path)</strong></summary>

1. **Feed, grid or permalink** collects post ids (grid: one index range on the author’s shard).
2. **Hydrate** from the post cache (misses read Postgres); counts from `HVALS cnt:{p}`; hearts from the viewer’s likes (one shard).
3. **Visibility** drops what this viewer may not see; the page is refilled from the next ids.
4. **Response:** signed variant URLs (expire in hours) + BlurHash; the app shows the blur at once.
5. **CDN:** edge hit → done. Miss → shield → object storage; a rare variant is made on demand and stored.
6. **Comments** (on tap): top comments from Redis, then newest from the Cassandra buckets listed in `comment_buckets`; Visibility drops blocked authors.

</details>

<details>
<summary><strong>C. Like on a celebrity post</strong></summary>

![Flow C: a like on a celebrity post: idempotent edge, counted by a stream job in sub-counters](diagrams/case36_source_29_04.svg)

*The like row is the truth. The count is derived, split 64 ways for a hot post, and safe to replay.*

1. **App** fills the heart, then `PUT …/like`.
2. **Likes service:** `INSERT … ON CONFLICT DO NOTHING` + outbox in one statement on the liker’s shard; key `post#k`. Repeat → 0 rows, nothing to count, still 204.
3. **CDC → `like.events`** → counter job: running total per (post, k), written every second to `post_counts` and `cnt:{p}`.
4. **Also:** likers list (Cassandra), a digest notification (“Ana and 49 others”), analytics.

</details>

<details>
<summary><strong>D. Post a story, open the tray, mark seen</strong></summary>

![Flow D: post a story, build a viewer&amp;#x27;s tray, record &amp;#x27;seen&amp;#x27;](diagrams/case36_source_29_05.svg)

*Trays are pushed for normal authors and pulled for big ones; expiry is a time comparison.*

1. **Stories service:** one transaction: story row (`expires_at` = +24 h) + outbox.
2. **Fan-out:** `ZADD tray:{f}` for each follower (close friends: only the list). Authors with ≥ 100k followers are not pushed.
3. **Tray read:** drop expired, merge big authors from memory, Visibility, order unseen first, then by closeness.
4. **Seen:** the app batches views; the service raises `seen:{v}` (a 3-line Lua script: set only if higher), writes `story_viewers` (48 h) and `PFADD sv:{story}`.

</details>

<details>
<summary><strong>E. Block, or switch to private</strong></summary>

1. **Block:** one transaction on the blocker’s shard: BLOCKS edge, follows removed, outbox. BLOCKED\_BY on the other shard is written before the 204; if that write fails, the CDC consumer finishes it within seconds.
2. **Private:** the flag flips; Visibility reads it on the next request; old posts aren’t rewritten.
3. **Async:** `graph.events` purge inboxes and trays, re-index search; copied URLs die when signatures expire.

</details>

<details>
<summary><strong>F. Recovery: an image worker crashes, or one image is poison</strong></summary>

1. **Crash:** offset not committed → Kafka redelivers; fixed output keys make redoing harmless.
2. **Poison** (decoder crash or timeout): 3 tries → DLQ; media FAILED; the app shows “tap to retry”.
3. **Stuck:** a sweeper finds PROCESSING rows older than 10 min and re-emits the event.

</details>

## 29.8 Deep dives

<details>
<summary><strong>A. The upload pipeline</strong></summary>

> **Example** Ravi’s train enters a tunnel when his 0.5 MB photo is 80% uploaded. The app just resends that one PUT to the same pre-signed URL, and a retried `POST /v1/uploads` hits the unique `(owner, clientUploadId)` key, so he gets the same media row: nothing lost, nothing doubled. A file over 5 MiB would resume with multipart instead.

Phones lose signal mid-upload, users tap Share twice, and nothing unchecked may reach a viewer.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Bytes through our API servers</td><td>Simple; one auth check</td><td>Servers carry 32 Gbps; slow clients tie up threads</td></tr>
<tr><td>One pre-signed PUT</td><td>Storage takes the load; simple</td><td>A drop restarts that file</td></tr>
<tr><td>Multipart / resumable (tus, S3 multipart)</td><td>Resume after a drop</td><td>Parts ≥ 5 MiB (S3); more calls</td></tr>
<tr><td><b>Pre-signed PUT per photo; multipart over 5 MiB ✓</b></td><td>A 0.5 MB photo is cheap to resend; big files resume</td><td>Two client paths</td></tr>
</table>

- **Start early:** upload when the photo is picked; delete it if the user backs out. Share sends only a tiny request.
- **Carousel:** each photo is its own upload, so it resumes per photo; the post is all-or-nothing.
- **Idempotent:** `(owner, clientUploadId)` is unique; the SHA-256 catches a corrupted PUT.
- **Decode safely:** check magic bytes and header pixel count (cap ~50 MP) before decoding, in a sandbox. Apply the EXIF rotation, **then strip all metadata**.
- **Cleanup:** abort multipart uploads after 1 day; delete media never attached to a post after 24 h.
- **Twitter/X** does the same: initialize → append (≤ 5 MB chunks) → finalize → poll status.

</details>

<details>
<summary><strong>B. Serving images cheaply: variants, formats, CDN, tiers</strong></summary>

> **Example** A photo goes viral. Each phone asks for exactly the variant it can decode, e.g. `/k7Qd…/640.avif`; 98% of requests are served from a CDN edge, and the regional shield merges the misses, so object storage sees the photo about once per region instead of millions of times.

Egress and storage are the bill. Each image should be the smallest that looks sharp on that screen.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Make every size × format at upload</td><td>Every request is a hit</td><td>Pays CPU and disk for sizes nobody asks for</td></tr>
<tr><td>Resize on every request</td><td>No stored variants</td><td>CPU on the read path; cold misses are slow</td></tr>
<tr><td><b>Common sizes at upload, rare ones on demand, then stored ✓</b></td><td>Fast for 99%; cheap for the tail</td><td>One resizer at the origin</td></tr>
</table>

- **Ladder:** 1080 / 640 / 320 / 150 px in WebP + JPEG fallback; AVIF for 1080 and 640. WebP is 25–34% smaller than JPEG at equal quality; AVIF is usually smaller still but slow to encode.
- **One URL per variant** (`/k7Qd…/640.avif`): the app asks for what it decodes, so the CDN needs no `Vary: Accept`.
- **Signed URLs:** expiry + signature checked at the edge; the cache key ignores them, so viewers share one cached copy.
- **Tiered cache:** edge → regional shield → origin. The shield merges misses, so a viral photo reaches storage once per region.
- **Storage tiers:** recent photos keep 3 copies; older ones move to erasure coding. Facebook’s f4 cut warm blobs from 3.6× to 2.8× or 2.1× copies; Haystack needs at most one disk read per photo.
- **BlurHash** (20–30 chars in the post JSON) paints a blur before the bytes arrive.

</details>

<details>
<summary><strong>C. Follow graph and privacy on read</strong></summary>

> **Example** Ana blocks Ravi. One transaction on her shard writes the BLOCKS edge and an outbox row, and BLOCKED\_BY lands on Ravi’s shard before the 204. On Ravi’s next feed, profile or comments page, Visibility finds the block in one batched graph read and drops Ana’s posts; if the graph cache can’t answer in 15 ms, it drops the items rather than guess.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Graph database (Neo4j)</td><td>Multi-hop queries</td><td>We only need one hop; hard to shard 300B edges</td></tr>
<tr><td>Adjacency-list store (Twitter’s FlockDB)</td><td>Fast list paging, set ops</td><td>A second system to run; no multi-hop either</td></tr>
<tr><td>Redis sets per user</td><td>Fast set checks</td><td>24 TB in RAM; not durable</td></tr>
<tr><td><b>TAO-style: typed edges in sharded SQL + cache ✓</b></td><td>One-hop reads from cache; durable; counts</td><td>Inverse edge is a second write</td></tr>
</table>

- **Both directions:** FOLLOWS on the follower’s shard, FOLLOWED\_BY on the followee’s. A CDC consumer writes the inverse seconds later; a repair job fixes misses.
- **Private account:** follow → REQUESTED edge; accept turns it into FOLLOWS. Only FOLLOWS counts anywhere.
- **Huge accounts:** hundreds of millions of followers sit on one shard. That list is never paged for fan-out (pull instead); counts come from `assoc_count`.
- **Blocks are stored both ways**, so “did any of these 50 authors block me?” is one read on the viewer’s shard.
- **Fail closed:** if Visibility can’t load the viewer’s follow and block facts in 15 ms, it drops the items and the page shows “couldn’t refresh”. It never guesses.
- **Audience** is just `all` or `close_friends`. “All” means whoever may see the account *now*, so going private needs no rewrite of old posts.

```
import java.util.Set;

enum Audience { ALL, CLOSE_FRIENDS }           // ALL = whoever may see the account right now
enum Status { PENDING, ACTIVE, ARCHIVED, HIDDEN, DELETED }

record Post(long id, long author, Audience audience, Status status) {}
record Author(long id, boolean isPrivate) {}

/** What the graph cache says about one viewer, loaded once per page in one batched call. */
record ViewerFacts(long viewer, Set<Long> follows,          // ACTIVE follows only, not REQUESTED
                   Set<Long> blockedEitherWay, Set<Long> closeFriendOf) {}

final class Visibility {
    /** Checked on every read path: feed, profile, permalink, stories, comments, search. */
    static boolean canView(ViewerFacts v, Author a, Post p) {
        if (p.author() == v.viewer()) return p.status() != Status.DELETED; // owner sees archive
        if (p.status() != Status.ACTIVE) return false;                     // pending, hidden, archived
        if (v.blockedEitherWay().contains(a.id())) return false;           // blocks beat everything
        if (a.isPrivate() && !v.follows().contains(a.id())) return false;  // read the flag now, not at post time
        return p.audience() == Audience.ALL || v.closeFriendOf().contains(a.id());
    }
}
```

Tested (Java 17, 13 cases): public account’s post to a stranger ✓; blocked follower ✗; private account to a stranger ✗, to a follower ✓; pending follow request ✗; close-friends story to a plain follower ✗, to a stranger ✗, to a listed friend ✓; archived or pending post to a follower ✗, to the owner ✓; deleted post to the owner ✗.

</details>

<details>
<summary><strong>D. Like counts at celebrity scale</strong></summary>

> **Example** A celebrity post gets 50k likes/s. Past 1k likes/s the counter job sets `hot:{p}`, so new likes are keyed `post#(hash(liker) mod 64)` and spread over 64 sub-counters. A double tap inserts 0 rows, so nothing is counted twice, and the app shows the sum of its sub-counters in `cnt:{p}` as “1.2M”, about 1–2 s behind.

A viral post gets 50k likes/s. One DynamoDB partition takes 1,000 writes/s; one SQL row serializes on its lock. The count is also read ~1M times/s.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td><code>likes = likes + 1</code> per like</td><td>Exact, simple</td><td>One hot row; each update also invalidates caches</td></tr>
<tr><td>Sharded counter rows (Firestore pattern)</td><td>N× the write rate</td><td>Still one write per like; a retried <code>+1</code> double counts</td></tr>
<tr><td>Redis <code>INCR</code></td><td>Very fast</td><td>Not idempotent; lost on failover</td></tr>
<tr><td><b>Like rows + stream totals, hot posts split 64 ways ✓</b></td><td>Exact, replay-safe, ≤ 1 write per (post, k) per second</td><td>~1–2 s lag; a Flink job to run</td></tr>
</table>

- **Exactly once in effect:** the like row changes once; the outbox row is in the same statement; Flink checkpoints state and offsets together; the sink writes **absolute** totals guarded by `ver`.
- **Why split:** one key = one Kafka partition and one Flink task. 50k/s fits, but other posts on that partition lag, and 10× won’t fit. At &gt; 1k likes/s the job sets `hot:{p}`; new likes use key `post#(hash(liker) mod 64)`, spreading the post over many partitions.
- **Read:** `HVALS cnt:{p}`, sum, cache 1 s in process; show “1.2M”. A sub-total may go negative (liked on k=0 before the post turned hot, unliked on k=hash(liker) after); the sum is still right.
- **Safety net:** a daily recount fixes drift and drops banned bots’ likes. ([#9](#d-news_feed) does the same with DynamoDB likes.)

</details>

<details>
<summary><strong>E. Stories: expiry and seen-state</strong></summary>

> **Example** Ravi posts a story at 9:00. It is live while its expiry time is still ahead, so at 9:00 the next day it simply stops matching (no delete job) and stays in his archive. When Ana watches it, the app batches the view, `seen:{ana}` moves up to that story’s id, and her tray shows Ravi’s ring as seen.

<table>
<tr><th>Question</th><th>Option</th><th>Chosen ✓ and why</th></tr>
<tr><td>How do stories expire?</td><td>TTL delete · <b>time check</b></td><td><code>expires_at &gt; now()</code>: no delete storm; the row becomes the owner’s archive.</td></tr>
<tr><td>Who has new stories?</td><td>Pull per follow · <b>push to tray</b></td><td>Pull = 150+ lookups per tray open. Push = one ZADD per follower; authors ≥ 100k pulled (as #9).</td></tr>
<tr><td>What did I see?</td><td>Row per story · <b>last seen id per author</b></td><td>Stories play in order, so one id per (viewer, author) answers “ring or not”.</td></tr>
<tr><td>Who saw mine?</td><td>Exact count · <b>rows + HyperLogLog</b></td><td>Rows (48 h, bucketed) for the list; HLL (12 KB) for a 50M-view count.</td></tr>
</table>

- **Cassandra trick:** write `story_seen` `USING TIMESTAMP` = the story’s creation time, so a late, older “seen” can’t overwrite a newer one.
- **Media:** story variants go after 48 h unless in a highlight; the archive keeps one cold copy.
- **CDN:** `max-age` = time left; the URL signature dies ~10 min after the story does.

</details>

## 29.9 Edge cases

> **Remember:** three ideas handle most of these: **idempotent keys** (a retry or a double tap is harmless), **nothing is shown before READY** (strip, scan, then serve), and **Visibility on every read** (blocks, private and deletes apply at once). ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Uploads and retries</td></tr>
<tr><td>★ Upload drops at 80% on a train</td><td>Lost photo</td><td>Retry the 0.5 MB PUT; multipart resumes big files</td></tr>
<tr><td>★ Share tapped twice</td><td>Two posts</td><td>Idempotency-Key → same post id</td></tr>
<tr><td>Share before processing ends</td><td>Broken images, or a post stuck pending</td><td>Saved <code>pending</code>; media read <code>FOR SHARE</code>; active on the last READY; sweeper</td></tr>
<tr><td>One photo of 20 fails</td><td>Half a carousel</td><td>All-or-nothing; retry or drop that photo</td></tr>
<tr class="grp"><td colspan="3">Files and safety</td></tr>
<tr><td>HEIC, PNG alpha, CMYK, animated GIF</td><td>Wrong colours, crashes</td><td>libheif/libvips; flatten; sRGB; animated → video (#10)</td></tr>
<tr><td>Decompression bomb (tiny file, 30k × 30k px)</td><td>Worker runs out of memory</td><td>Read the header first; cap ~50 MP; sandbox with memory limit</td></tr>
<tr><td>★ GPS in EXIF</td><td>Leaks the user’s home</td><td>Rotate, then strip all metadata; location only if the user tags one</td></tr>
<tr><td>★ Known CSAM uploaded</td><td>Serious harm; legal breach</td><td>Hash match → REJECTED before READY; preserve, report to NCMEC, ban</td></tr>
<tr><td>Same meme uploaded by 1M users</td><td>Storage waste</td><td>No cross-user dedupe (privacy, ref-counted deletes)</td></tr>
<tr class="grp"><td colspan="3">Privacy and deletes</td></tr>
<tr><td>Post deleted after fan-out</td><td>Still shown</td><td>Read-time status check (#9); variants deleted; URLs expire</td></tr>
<tr><td>Account goes private</td><td>Strangers still see old posts</td><td>Visibility reads the live flag; search re-indexed; URLs expire in hours</td></tr>
<tr><td>★ Block</td><td>Blocked user sees posts, comments, stories</td><td>BLOCKS + outbox in one txn; BLOCKED_BY before 204 (CDC finishes it on failure); Visibility on every path, comments too</td></tr>
<tr><td>Removed from close friends after posting</td><td>Still sees the story</td><td>Visibility checks the current list on every tray and story read</td></tr>
<tr class="grp"><td colspan="3">Hot posts, likes and comments</td></tr>
<tr><td>★ Celebrity posts</td><td>Fan-out storm, hot counter</td><td>Pulled, not pushed; counter split 64 ways; comments in hour buckets</td></tr>
<tr><td>Like farms and bots</td><td>Fake counts</td><td>Rate limits per user/IP/device; trust score; recount drops banned likers</td></tr>
<tr><td>Like + unlike on two devices</td><td>Wrong heart or count</td><td>The row on the liker’s shard decides the heart; ±1 events add up in any order</td></tr>
<tr><td>Reply to a deleted comment</td><td>Orphan replies</td><td>Parent soft-deleted (“comment deleted”); replies per policy</td></tr>
<tr class="grp"><td colspan="3">Stories</td></tr>
<tr><td>Story expires mid-view</td><td>Black screen</td><td>Finish the item (URL valid ~10 min past expiry); next tray drops it</td></tr>
<tr><td>Story with 50M viewers</td><td>Huge partition, slow count</td><td>Rows bucketed by viewer hash; HLL count; list sorted by closeness</td></tr>
<tr class="grp"><td colspan="3">Accounts</td></tr>
<tr><td>Username change</td><td>Mentions break; impersonation</td><td>Mentions store user ids; the old name is held for a while</td></tr>
<tr><td>GDPR account deletion</td><td>Photos linger in caches, backups</td><td>Delete all variants, rows, edges; purge CDN; backups age out ≤ 30 days</td></tr>
</table>

## 29.10 Scaling and bottlenecks

> **Remember:** **egress and storage cost** hit their limit first, not our servers; formats, the size ladder, the CDN and storage tiers are the levers. Hot keys (viral posts, celebrity follower lists, big story audiences) are split or cached.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>CDN / egress</b></td><td><b>Cost</b>, shield misses</td><td>More AVIF, smaller sizes on slow links</td><td>Own edge boxes in ISPs</td></tr>
<tr><td>Image workers</td><td>CPU at peaks</td><td>Autoscale on lag; AVIF later, not at upload</td><td>GPU or hardware encoders</td></tr>
<tr><td>Object storage</td><td>Bytes stored</td><td>Faster move to warm tier</td><td>Drop old variants, keep originals</td></tr>
<tr><td>Postgres</td><td>Likes storage, hot shards</td><td>Move logical shards to new hosts</td><td>Old likes to a cheaper store</td></tr>
<tr><td>Graph</td><td>Cache misses on huge lists</td><td>More cache replicas per region</td><td>Follower lists split for mega-accounts</td></tr>
<tr><td>Cassandra</td><td>Story view writes</td><td>More nodes; bigger client batches</td><td>Sample viewer rows past N per story</td></tr>
<tr><td>Kafka / Flink</td><td>Hot keys</td><td>Split hot keys earlier</td><td>Cluster per region and domain</td></tr>
</table>

- **Hot keys:** viral posts (split counters, in-process cache, CDN), celebrity follower lists (never paged), big story audiences (bucketed).
- **Cache layers:** phone → CDN edge → shield → object storage; in-process → Redis → Postgres for metadata.
- **Multi-region:** each shard’s primary sits in its users’ home region, with a sync replica in another zone and async replicas in other regions. Media are copied to a second region; the CDN serves reads from anywhere.
- **Cost drivers:** egress, then storage, then image CPU. Formats, the size ladder and tiering are the levers.

## 29.11 Failures and recovery

> **Remember:** a committed write is safe (Postgres + outbox; Kafka, counters, trays and caches can be replayed or rebuilt), the safety scan **fails closed**, and idempotency keys make every client retry safe. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Uploads and processing</td></tr>
<tr><td>Object storage slow in a region</td><td>Uploads stall</td><td>PUT errors</td><td>Pre-sign to the backup region; app retries</td></tr>
<tr><td>Image worker backlog (New Year’s Eve)</td><td>“Posting…” for minutes</td><td>Lag in seconds</td><td>Autoscale; make 1080 + 150 first, the rest later</td></tr>
<tr><td>Poison image</td><td>One upload fails</td><td>Same offset retried</td><td>3 tries → DLQ; media FAILED; fix decoder, replay</td></tr>
<tr><td>★ Safety scan down</td><td>Posts wait in pending</td><td>Verdict lag</td><td>Fail closed; never skip the hash match</td></tr>
<tr class="grp"><td colspan="4">Serving images (outside CDN)</td></tr>
<tr><td>★ CDN PoP or provider down</td><td>Slow or missing images</td><td>Edge error rate</td><td>DNS steers to other PoPs or a second CDN</td></tr>
<tr><td>Viral photo, cold cache</td><td>Origin overload</td><td>Origin QPS spike</td><td>Shield merges misses; serve stale; pre-warm big accounts</td></tr>
<tr class="grp"><td colspan="4">Our infrastructure</td></tr>
<tr><td>★ Postgres shard primary dies</td><td>Its users can’t post or like ~30 s</td><td>Health checks</td><td>Promote sync replica; idempotency keys make retries safe</td></tr>
<tr><td>CDC or Kafka lag</td><td>Late feeds, counts, alerts</td><td>Outbox age &gt; 30 s</td><td>Writes are safe; resume from the WAL position</td></tr>
<tr><td>Counter job down</td><td>Counts freeze</td><td>Checkpoint age</td><td>Restart from checkpoint; daily recount covers gaps</td></tr>
<tr><td>Graph cache cluster lost</td><td>Slow pages; DB overload</td><td>Miss rate</td><td>One loader per key; warm from replicas; Visibility fails closed</td></tr>
<tr><td>Redis trays or seen lost</td><td>Empty tray, rings wrong</td><td>Hit ratio</td><td>Rebuild trays by pull; seen from Cassandra</td></tr>
<tr><td>★ Region outage</td><td>Slower; last ~1 s of writes retried</td><td>Health checks</td><td>GeoDNS; promote async replicas (RPO ≈ seconds); apps resend with the same keys</td></tr>
<tr class="grp"><td colspan="4">People and code</td></tr>
<tr><td>Bad encoder deploy</td><td>Broken images</td><td>Canary SSIM, decode errors</td><td>Roll back; regenerate from originals; new URL version</td></tr>
<tr><td>Bug deletes media</td><td>Missing photos</td><td>Delete-rate alarm</td><td>Object versioning / soft delete 30 days; PITR for Postgres</td></tr>
</table>

## 29.12 Security, privacy and observability

> **Remember:** every read calls Visibility, photo URLs are random and signed, EXIF is stripped, and known abuse is matched before a photo is READY.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>JWT for apps; every read path calls Visibility; services use mTLS.</td></tr>
<tr><td>Media privacy</td><td>Random object keys, signed URLs with expiry, EXIF stripped, no public bucket listing.</td></tr>
<tr><td>Abuse</td><td>Limits on follows, likes and comments per user, IP and device; bot scores; spam comment filter.</td></tr>
<tr><td>Child safety</td><td>PDQ/PhotoDNA match on every upload; matches never served, reported to NCMEC, evidence preserved.</td></tr>
<tr><td>Data</td><td>Encrypted at rest and in transit; GDPR export and erasure ≤ 30 days; audit log for moderators and admin tools.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Bytes landed → READY</td><td>p95 &lt; 5 s</td></tr>
<tr><td>Publish (POST /posts)</td><td>p99 &lt; 300 ms, 99.9%</td></tr>
<tr><td>Image first byte (CDN)</td><td>p95 &lt; 100 ms · hit ratio ≥ 98%</td></tr>
<tr><td>Uploads that become posts</td><td>≥ 99% (funnel)</td></tr>
</table>

Watch: upload funnel by network type, processing and verdict lag, CDN hit ratio and egress, counter lag, Visibility errors, DLQ size.

## 29.13 Trade-offs and alternatives

> **Remember:** we pay a little on every read (one Visibility check, counts ~1–2 s behind) so that writes stay small and local, and a block or a private switch applies at once.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Upload</td><td>Pre-signed PUT</td><td>Through API</td><td>Storage carries 32 Gbps, not us</td></tr>
<tr><td>Processing</td><td>Async, READY gate</td><td>Inline</td><td>Fast response; safety can’t be skipped</td></tr>
<tr><td>Variants</td><td>Common eager, rare lazy</td><td>All eager</td><td>CPU and disk only where used</td></tr>
<tr><td>Metadata</td><td>Sharded Postgres</td><td>Cassandra</td><td>Local transactions, idempotent likes</td></tr>
<tr><td>Graph</td><td>TAO-style SQL + cache</td><td>Graph DB</td><td>One-hop only; easy to shard</td></tr>
<tr><td>Counts</td><td>Stream + split keys</td><td>Row increments</td><td>No hot rows; replay-safe</td></tr>
<tr><td>Privacy</td><td>Checked on read</td><td>Baked in at write</td><td>Private / block apply at once</td></tr>
<tr><td>Blob store</td><td>S3/GCS</td><td>Own (Haystack)</td><td>Build only at Meta scale</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>One Postgres, S3 + CDN, pre-signed uploads, a worker queue, <code>UPDATE … + 1</code> counts, pulled trays</td><td>Logical shards, the graph cache, Kafka + CDC, the counter job, pushed trays, Cassandra, AVIF, storage tiers, multi-region</td></tr>
</table>

## 29.14 Follow-ups to expect

> 10 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“How is Twitter different?”</td><td>Text first, media optional, public by default (protected accounts = private). A retweet fans out a reference. Same pipeline, graph and counters.</td></tr>
<tr><td>“Video and Reels?”</td><td>Same upload session (multipart), then a transcode ladder and HLS/DASH: <a href="#d-video_streaming">#10</a>.</td></tr>
<tr><td>“Photos in the database?”</td><td>No: huge DB, slow backups and replicas, far more per GB than object storage.</td></tr>
<tr><td>“Dedupe identical photos?”</td><td>Not across users: it leaks who has a photo and deletes need reference counts. Within one user, SHA-256 catches retries.</td></tr>
<tr><td>“Author sees the post at once?”</td><td>The app shows its local copy; the author’s profile reads the primary for a few seconds (read-your-writes).</td></tr>
<tr><td>“Hide like counts?”</td><td>A display flag; counts are still computed for ranking.</td></tr>
<tr><td>“Exact count on a viral post?”</td><td>Shown rounded (“1.2M”), exact within ~2 s; the daily recount is final.</td></tr>
<tr><td>“Explore and hashtags?”</td><td><code>post.events</code> feed search (<a href="#d-post_search">#30</a>) and the recommender (<a data-case-target="d-recommendation_feed" href="#content/41_system_design_cases_ai">AI3</a>); results still pass Visibility.</td></tr>
<tr><td>“Why Postgres for likes when #9 uses DynamoDB?”</td><td>Both give an idempotent insert plus a change stream. Sharded Postgres keeps the like next to its outbox in one local transaction (Instagram’s own choice); DynamoDB needs no outbox (Streams) and no shard moves, but bills every write.</td></tr>
<tr><td>“Account deleted?”</td><td>A job deletes all media variants, rows, edges, likes and comments, purges the CDN; backups age out within 30 days.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: instagram](diagrams/case36_source_29_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the upload → publish → view flow in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Instagram: Sharding &amp; IDs](https://medium.com/instagram-engineering/sharding-ids-at-instagram-1cf5a71e5a5c) · [TAO (USENIX ATC 2013)](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson) · [Haystack (OSDI 2010)](https://www.usenix.org/event/osdi10/tech/full_papers/Beaver.pdf) · [f4 warm BLOB storage (OSDI 2014)](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/muralidhar) · [Amazon S3 multipart limits](https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html) · [Meta PDQ hashing](https://github.com/meta/ThreatExchange/blob/main/pdq/README.md) · [Google: WebP](https://developers.google.com/speed/webp) · [Mike Krieger: lightning-fast mobile design](https://www.lukew.com/ff/1458/warm-gun-lightning-fast-mobile-design)

<!-- source-case-end:d-instagram -->

---

<a id="cs30"></a>
<a id="d-post_search"></a>

# Case 30 — Post Search (Facebook / Twitter)

> **Study focus:** Ch 36 · Search

> **In short:** Keyword search over trillions of posts, newest first (Latest) or best first (Top). Hard parts: new posts **searchable in ~1 s** at 70k searches/s; every search asks **all 20 partitions** (20× the work) and waits for the slowest; results must **never show a post you may not see**, even after an unfriend or delete.

> **In plain words:** Like a library’s card catalogue. Each new book gets its cards written once (**Ingester**) and filed in one of 20 drawers (**Real-time ×20**) within a second. For each question a librarian (**Broker**) opens every drawer at once and pulls the best cards; then a clerk (**Visibility filter**) removes any book you may not see.

> **Say this first:** “Index once, fan out, check privacy last. Every post change flows through **Kafka** to one of 20 partitions; the last week sits in RAM, searchable in ~1 s; older posts on SSD. A **broker** asks every partition and merges the best hits; an ML **ranker** reorders them. A **visibility filter** checks the final page against the source of truth, because the index lags.”

### Words to know

| Term | Meaning |
|---|---|
| Time tiers | RAM: last 7 days. A daily build also copies posts to SSD within ~2 days, so tiers overlap. |
| Global / in-network | two searches per partition: all public posts (same for everyone, so cacheable), and posts by people you follow |
| Leaf | one copy (replica) of one partition; it searches only its own posts and returns its top 50 |
| Hedging | when a replica is slow, send a second copy of the call to another replica |
| Protected tier | 2 extra partitions for non-public posts; they return a post only if you follow its author |
| Single-flight | when a cached list goes stale, one request refreshes it while the others get the stale copy |
| Postings | for each word, the list of doc ids that contain it, read newest first |
| Tombstone | a delete marker with a version; it hides every older copy of the post, in every tier |

## 30.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Search posts by keyword:</b> words, <code>"exact phrase"</code>, <code>#hashtag</code>, <code>@mention</code>, <code>-word</code>, <code>OR</code></td><td><b>Scale:</b> 500M posts/day (peak 30k/s, spikes 150k/s) · <b>2B searches/day</b>, peak 70k/s · 2.7T posts in total</td></tr>
<tr><td><b>Two modes:</b> Top (relevance) and Latest (newest first) · filters <code>from:</code>, <code>since:</code>/<code>until:</code>, <code>lang:</code>, has media</td><td><b>Latency</b> (server): p50 &lt; 150 ms · p99 &lt; 500 ms</td></tr>
<tr><td><b>Privacy:</b> friends-only and protected posts, blocks, mutes, deletes, country takedowns are always respected</td><td><b>Freshness:</b> searchable p50 ~1 s, p99 &lt; 5 s · a deleted post leaves results within ~1 s (checked against the truth, not the index)</td></tr>
<tr><td><b>Paging:</b> infinite scroll with a cursor · “N new posts” on Latest</td><td><b>Availability:</b> 99.95% · partial results beat an error</td></tr>
<tr><td><b>Old posts:</b> everything back to day one is findable (may be slower)</td><td><b>Correctness:</b> zero privacy leaks; recall may drop a little under load</td></tr>
<tr><td><i>Nice:</i> spelling fixes, typeahead (<a href="#d-typeahead">#5</a>), trending (<a data-case-target="d-top_k" href="#content/37_system_design_cases_scale_infra">#15</a>), semantic search</td><td><b>Cost:</b> RAM only for the hot week; the rest on SSD</td></tr>
</table>

Out of scope: people/page search, ads, image and video understanding, building the Post service itself. **Ask:** Top, Latest or both? privacy model (public like X, or friends-only like Facebook)? how far back? which languages? personalized ranking? may we use Elasticsearch (some interviewers forbid it)?

## 30.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>New posts</b></td><td>500M/day ≈ <b>5.8k/s</b>, peak 30k/s</td><td>Kafka absorbs spikes; ingest sized for 30k/s</td></tr>
<tr><td><b>Searches</b></td><td>2B/day, peak <b>70k/s</b>; ~40% hit the candidate cache</td><td>~42k/s run the costly global search</td></tr>
<tr><td><b>Fan-out</b></td><td>one call per partition: 70k × 20 ≈ <b>1.4M leaf calls/s</b></td><td>the slowest of 20 sets p99: deadlines + hedging</td></tr>
<tr><td><b>Hot week (RAM)</b></td><td>7 days × 500M posts × ~1 KB ≈ <b>3.5 TB</b> per copy (175 GB per partition)</td><td>256 GB hosts, one partition each</td></tr>
<tr><td><b>Replicas</b></td><td>42k global queries/s ÷ ~4k per replica ≈ 11 + 1 spare → <b>12 replicas</b></td><td>12 × 20 ≈ 240 hosts + 24 protected, per region</td></tr>
<tr><td><b>Archive</b></td><td>2.7T posts × ~0.5 KB ≈ <b>1.4 PB</b> per copy</td><td>on SSD, 2 copies → ~500 hosts</td></tr>
<tr><td><b>Privacy checks</b></td><td>70k/s × 60 final candidates ≈ <b>4M checks/s</b></td><td>batched reads from a graph cache, never the DB</td></tr>
</table>

<details>
<summary><strong>The full maths (12 rows: per-partition writes, deletes, engagement, archive load, logs…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>New posts</b></td><td>500M/day ≈ <b>5.8k/s</b>, peak 30k/s; X once hit 143k/s for a second</td><td>Kafka absorbs spikes; ingest sized for 30k/s sustained</td></tr>
<tr><td><b>Per partition</b></td><td>20 partitions: 1.5k/s each at peak; Earlybird indexed ~7k/s per server</td><td>~5× headroom; a 150k/s spike (7.5k/s each) becomes seconds of Kafka lag</td></tr>
<tr><td><b>Deletes, edits</b></td><td>~3% of posts ≈ 15M/day ≈ 175/s</td><td>own priority topic; never waits behind creates</td></tr>
<tr><td><b>Engagement</b></td><td>20B likes + reposts + replies/day ≈ <b>230k/s</b></td><td>10 s batches + log2 buckets → ~20k index updates/s</td></tr>
<tr><td><b>Searches</b></td><td>2B/day ≈ 23k/s, peak <b>70k/s</b>; ~40% hit the candidate cache (assumed)</td><td>~42k/s need a global fan-out</td></tr>
<tr><td><b>Fan-out</b></td><td>every search sends one call per partition: 70k × 20 ≈ <b>1.4M leaf calls/s</b>; only the 42k/s cache misses carry the costly global part</td><td>p99 is set by the slowest of 20: deadlines + hedging</td></tr>
<tr><td><b>Hot week (RAM)</b></td><td>7 d × 500M = 3.5B posts × ~1 KB = 3.5 TB per copy → 175 GB per partition</td><td>256 GB hosts, one partition each</td></tr>
<tr><td><b>Replicas</b></td><td>~4k global queries/s per leaf (assumed; Earlybird did ~5k in 2011) → 42k ÷ 4k ≈ 11 + 1 spare; in-network parts are small author lookups</td><td>12 replicas × 20 ≈ 240 hosts + 24 protected, per region</td></tr>
<tr><td><b>Archive</b></td><td>15 years ≈ 2.7T posts × ~0.5 KB on SSD ≈ <b>1.4 PB</b> per copy (Meta: 1T posts was 700+ TB in RAM)</td><td>NVMe, 2 copies ≈ 2.8 PB → ~500 hosts with 8 TB, 70% full</td></tr>
<tr><td><b>Archive load</b></td><td>~15% of queries need older posts → ~6k/s, most of it on the newest tier</td><td>4 copies of the newest tier, 2 of older ones</td></tr>
<tr><td><b>Privacy checks</b></td><td>70k/s × 60 final candidates ≈ <b>4M checks/s</b></td><td>batched reads from a graph cache, never the DB</td></tr>
<tr><td><b>Logs</b></td><td>2B × ~1 KB = 2 TB/day; ~10× compression × 90 days ≈ 18 TB</td><td>ClickHouse + S3 Parquet</td></tr>
</table>

</details>

## 30.3 Approach — the key ideas

- **The index is a derived copy:** the Post service owns posts; Kafka carries every change; S3 snapshots plus Kafka replay rebuild any replica. Search never writes posts.
- **Shard by document, tier by time:** each partition holds whole posts, spread evenly by hash, and answers the query for them. Search the newest tier first and stop early.
- **One writer per partition:** it appends posts in time order; readers see a post only once all its words are in. Searchable in ~1 s with no read locks.
- **Retrieve cheaply, rank expensively:** each leaf gives up to 2,000 matches a simple score; one ML ranker then scores only the ~400 merged candidates.
- **Privacy at query time:** leaves do a rough audience filter; the final page gets an exact check against the source of truth. The index may lag; the answer may not.
- **Protect the leaves:** cache candidate lists with no viewer data for a few seconds, refresh hot ones single-flight, hedge slow replicas, and return partial results rather than fail.

## 30.4 High-level design

![High-level design: post\_search](diagrams/case36_source_30_01.svg)

*Read it left to right: the top row puts a new post into the index (①–③); the row below answers a search (④–⑦). The red numbers match the walk-through below.*

**Example walk-through:** at 20:00:00 @fifa posts “World Cup final tonight #WorldCup2026” (post `1859372004417`). Two seconds later Priya, who follows @fifa, types `wrold cup` on the Top tab.

1. **Post service → Kafka:** saves the post and an outbox row (a “to send” note) in one transaction; a relay publishes it to `post.events`.
2. **Ingester:** turns the text into search words once (English: world, cup, final, tonight, plus the hashtag’s parts) and hashes the post id to partition 7.
3. **Partition 7, all 12 replicas:** one writer appends the post in RAM, then lets readers see it. Searchable in ~1 s, never half-indexed.
4. **Priya → Search API:** fixes “wrold cup” to “world cup”, loads viewer context from Redis (follows, blocks, mutes) and checks the candidate cache: a miss.
5. **Broker → 20 real-time + 2 protected partitions:** each leaf returns its top 50; the in-network search finds @fifa’s 2-second-old post. The broker keeps the best ~400 of ~1,000.
6. **Ranker:** scores the ~400 on about a hundred features (text match, recency, engagement, closeness to the author…) in ~20 ms; the top 60 go on.
7. **Visibility filter → Priya:** checks the 60 against the truth (deleted? blocked? withheld in her country?); 52 pass. Page one: 20 posts and a cursor.

**The funnel:** millions of matches → top 50 per partition (~1,000) → best ~400 after merge and dedupe → ranker keeps 60 → 52 pass visibility → page of 20.

<details>
<summary><strong>Every part in detail: the full diagram and a 25-part table</strong></summary>

![Post search: doc-partitioned index, tiered by time, fed by Kafka in ~1 s](diagrams/case36_source_30_02.svg)

*Read: client → gateway → Search API → broker → real-time, protected and archive partitions; then ranker and visibility. Write: Post service → Kafka → ingester (+ safety score) → partitions; signal updater pushes engagement; Spark builds archive tiers from the S3 lake.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Client app</td><td>Sends the query with a mode (Top or Latest), filters and a cursor. On Latest it polls every 30 s for “N new posts”. While the user types, it calls typeahead (<a href="#d-typeahead">#5</a>).</td><td>The cursor keeps pages stable while new posts keep arriving.</td><td>iOS, Android, web</td></tr>
<tr><td>API gateway</td><td>Ends TLS, checks the JWT (logged-out users may search public posts only), applies limits per user, IP and device, blocks scrapers, routes to the nearest region.</td><td>Search is the easiest way to scrape a social network; limits belong at the front door.</td><td>Envoy · token buckets as in <a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a></td></tr>
<tr><td>T&amp;S console</td><td>Trust and safety staff take a post down (everywhere or in one country), block or rewrite a query, and start re-index jobs. Every action is audited.</td><td>Legal takedowns must take effect in minutes, without a deploy.</td><td>Web app · SSO · two-person rule for bulk actions</td></tr>
<tr class="grp"><td colspan="4">Query path</td></tr>
<tr><td>Search API (“blender”)</td><td>Parses the query into a tree (terms, phrases, operators), analyzes it with the same analyzer version as the index, then calls the broker, the ranker and the visibility filter. Finally it hydrates the posts and returns a page plus a cursor.</td><td>One place for orchestration and query rules; leaves stay simple.</td><td>Stateless Java/Go · 70k QPS peak</td></tr>
<tr><td>Query understanding <i>(inside Search API)</i></td><td>Fixes spelling from query logs (“wrold cup” → “world cup”), splits hashtags (<code>#WorldCup2026</code> → world, cup, 2026), detects language, and adds optional clauses that bias results (query rewriting, as Meta did).</td><td>Short, noisy queries need help before they reach the index.</td><td>Models trained on search logs</td></tr>
<tr><td>Viewer context <i>(inside Search API)</i></td><td>Loads the viewer’s following set (≤ 5k ids, larger ones as a Bloom filter), blocked and muted ids, country and languages. Cached for 10 min; dropped on any graph event for that user.</td><td>Leaves need the following set for the in-network query and the protected tier; the ranker uses it for social proximity; the visibility filter uses blocks and mutes.</td><td>Redis · filled from the Graph service</td></tr>
<tr><td>Candidate cache</td><td>Stores the merged, <b>viewer-free</b> candidate list of a query, fresh for 5 s (Latest) or 30 s (Top) and kept 60 s. Once stale, one request refreshes it (single-flight lock) while the others get the stale list.</td><td>A breaking-news query can be 10% of all traffic; this keeps it off the leaves.</td><td>Redis · ~40% hit rate (assumed)</td></tr>
<tr><td>Broker (root)</td><td>Runs two retrievals in one call per partition: a <b>global</b> one over public posts with no viewer data (so it can be cached; skipped on a cache hit), and an <b>in-network</b> one limited to authors the viewer follows (public + protected tiers). 120 ms deadline; re-sends to another replica if one is slow (hedging); merges the top 50 from each partition into ~400, dedupes by post_id and flags partial results.</td><td>With document partitioning every query hits every partition, so something must fan out and merge.</td><td>Stateless · rack aggregators for a two-level merge at 100× (as Unicorn)</td></tr>
<tr><td>Ranker</td><td>Scores ~400 candidates with an ML model on about a hundred features (text match, recency, engagement, author quality, social proximity, language, media) and sorts them. The top 60 go to the visibility filter; the rest wait for the next round or page.</td><td>Leaves can only afford a cheap score; the expensive model runs once per query on few items.</td><td>Gradient-boosted trees or a small NN · CPU · ~20 ms</td></tr>
<tr><td>Visibility filter</td><td>Checks the 60 against the source of truth: is the post deleted or edited to a smaller audience, is the author blocked or suspended, is it withheld in the viewer’s country? If fewer than 20 survive, checks the next 60 of the ranked list (at most 2 more rounds).</td><td>The index lags by a second or more; an unfriend or delete must take effect at once.</td><td>Graph cache + post-status cache · ~4M checks/s, batched</td></tr>
<tr class="grp"><td colspan="4">Index tiers</td></tr>
<tr><td>Real-time index</td><td>20 hash partitions × 12 replicas hold every <b>public</b> post of the last 7 days in RAM. One writer thread per replica appends docs from Kafka; searchers see a doc only after it is complete. Each leaf returns its top 50.</td><td>~1 s freshness and fast newest-first scans need RAM and a single writer.</td><td>Earlybird-style, on Lucene · 256 GB hosts · ~240 hosts/region</td></tr>
<tr><td>Protected index</td><td>Same format for <b>non-public</b> posts (followers-only, friends-only) of the last 7 days. A leaf returns a post only if its author is in the viewer’s following set sent with the query.</td><td>Keeps private posts out of the public tier, so a bug on the public path cannot leak them (X runs a separate protected cluster).</td><td>2 partitions × 12 replicas: sized for ~10% non-public posts (X-like, assumed); on friends-only Facebook it is the big tier</td></tr>
<tr><td>Archive index</td><td>All posts older than ~2 days, in 6-month time tiers × 64 hash partitions: immutable compressed segments on NVMe SSD, term dictionary and skip data in RAM. Non-public posts go only to followers. Deletes arrive on <code>search.deletes</code>; engagement is frozen at build time.</td><td>2.7T posts ≈ 1.4 PB; keeping that in RAM would cost ~10× more.</td><td>Lucene segments · Block-Max WAND · ~500 hosts, 2 copies</td></tr>
<tr><td>Coordinator <i>(not drawn)</i></td><td>Maps partitions to live replicas (health leases), and stores each tier’s time range and version. Brokers and leaves watch it.</td><td>The broker must know where every partition lives; a version flip swaps a rebuilt tier in one write.</td><td>etcd</td></tr>
<tr class="grp"><td colspan="4">Ingest: queues and workers</td></tr>
<tr><td>Post service <i>(upstream)</i></td><td>Owns posts. Commits the post and an outbox row in one transaction; a relay publishes <code>post.events</code> (created, edited, audience changed) and <code>post.deletes</code>, each with a version number.</td><td>Search follows changes; it never writes posts. The outbox makes “saved” and “published” agree.</td><td>Posts team’s store (MySQL/TAO at Meta, Manhattan at X)</td></tr>
<tr><td>Kafka</td><td>Carries post events, deletes (priority topic), engagement events, <code>search.docs</code> and <code>search.signals</code> (Kafka partition = index partition, set by the producer, not hashed from a key), <code>search.deletes</code>, graph events and search logs.</td><td>Decouples writers from leaves; any replica can replay from an offset.</td><td>3-day retention · ~12 brokers · mirrored to every region (<a data-case-target="d-message_queue" href="#content/37_system_design_cases_scale_infra">#35</a>)</td></tr>
<tr><td>Ingester</td><td>Reads post events, detects language, tokenizes per language, splits hashtags, maps @mentions to user ids, expands links to domains, adds audience and quality score, computes <code>partition = hash(post_id) mod 20</code> and writes a ready-to-index doc to that partition of <code>search.docs</code>. Tombstones also go to <code>search.deletes</code> for the archive.</td><td>Text is analyzed once, not on 12 replicas; leaves only append.</td><td>Stateless · scales with Kafka partitions</td></tr>
<tr><td>Safety scorer</td><td>Scores each post for spam, NSFW and quality from the text, the author’s reputation and near-duplicate fingerprints (SimHash).</td><td>Spammers target trending queries first; leaves need the score to drop or demote them.</td><td>ML service · 30k/s peak</td></tr>
<tr><td>Signal updater</td><td>Sums likes, reposts and replies per post over 10 s, turns counts into 1-byte log2 buckets and emits an update only when a bucket changes.</td><td>230k events/s would swamp the leaves; buckets cut it to ~20k updates/s.</td><td>Flink, state keyed by post_id (“Updater” in Earlybird)</td></tr>
<tr><td>Archive builder</td><td>Daily Spark job: reads yesterday’s posts in their latest state from the S3 lake and builds sorted, compressed segments for the newest tier, plus a small extra segment per older tier for that day’s edits. Validates them and flips the version in etcd. Also rebuilds whole tiers when the analyzer changes.</td><td>Heavy optimization runs offline, never on serving hosts.</td><td>Spark · X rebuilt ~0.5T tweets in about 2 days</td></tr>
<tr><td>Snapshotter <i>(inside each leaf)</i></td><td>Uploads each sealed segment once. Every 30 min uploads the active segment, the deleted bits and signal bytes of all segments (~0.5 GB), and the Kafka offsets they match.</td><td>A new replica loads in minutes instead of re-reading 7 days of Kafka. Without the bits, old deletes would come back.</td><td>S3</td></tr>
<tr class="grp"><td colspan="4">Data and platform</td></tr>
<tr><td>S3</td><td>Holds the post lake (Parquet, latest state per post), real-time snapshots and archive segments.</td><td>The index can always be rebuilt from here.</td><td>Versioned buckets</td></tr>
<tr><td>Graph service <i>(upstream)</i></td><td>Owns follows, friends, blocks and mutes; publishes <code>graph.events</code>; serves batched edge checks.</td><td>The source of truth for “may this viewer see this author?”.</td><td>TAO-style cache over MySQL (see <a href="#d-instagram">#29</a>)</td></tr>
<tr><td>ClickHouse</td><td>Stores search logs: query, results shown, clicks, latency, partial flag, cache hit.</td><td>Zero-result queries, CTR and A/B results; training data for the ranker.</td><td>90 days hot · older in S3 Parquet</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>A canary account posts a unique token every 10 s and searches for it; dashboards per partition for latency, Kafka lag and partial rate.</td><td>Catches “new posts stopped showing up” within a minute.</td><td>Prometheus · OpenTelemetry</td></tr>
</table>

</details>

## 30.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Posts (truth)</td><td>Post service’s DB</td><td>Not ours. We consume its events and call it to hydrate.</td></tr>
<tr><td>Hot week index</td><td>Custom in-RAM index (Lucene-based)</td><td>Single writer, ~1 s visibility, in-place signal bytes. <i>Not Elasticsearch:</i> fine for v1 (1 s refresh), but at 1.4M leaf calls/s a purpose-built format is cheaper and easier to tune.</td></tr>
<tr><td>Archive index</td><td>Lucene segments on NVMe</td><td>Immutable, compressed, built offline. <i>Not RAM:</i> 1.4 PB per copy; Meta moved posts search to flash for this reason.</td></tr>
<tr><td>Change stream</td><td>Kafka</td><td>Ordered per partition, replayable. <i>Not SQS:</i> no replay from an offset.</td></tr>
<tr><td>Lake, snapshots, segments</td><td>S3</td><td>Cheap and durable; Spark reads it directly.</td></tr>
<tr><td>Candidates, viewer context, cursors</td><td>Redis</td><td>Sub-ms reads with TTL and sets. <i>Not Memcached:</i> no sets for blocked ids.</td></tr>
<tr><td>Partition map, tier versions</td><td>etcd</td><td>Tiny, strongly consistent, watchable.</td></tr>
<tr><td>Search logs</td><td>ClickHouse</td><td>Fast GROUP BY over billions of rows. <i>Not the index:</i> different access pattern.</td></tr>
</table>

**rt segment** · in-RAM index

Partition `hash(post_id) mod 20` · ≤ 2<sup>23</sup> docs per segment · doc id = time order

<table>
<tr><td>term dict → postings</td><td>hash table; doc ids, read newest first</td></tr>
<tr><td>positions</td><td>for <code>"exact phrase"</code></td></tr>
<tr><td>doc values</td><td>post_id, author_id, created_ms, lang, audience, quality</td></tr>
<tr><td>signal bytes</td><td>like, repost, reply buckets: updated in place</td></tr>
<tr><td>deleted bitset</td><td>one bit per doc; set by tombstones</td></tr>
</table>

~21 segments per partition for 7 days; only the newest one is writable.

**archive tier** · Lucene on SSD

Tier = 6 months · 64 hash partitions per tier · immutable · sorted newest first

<table>
<tr><td>fields</td><td>same as rt; postings compressed in blocks</td></tr>
<tr><td>block max scores</td><td>skip blocks that can’t make the top k</td></tr>
<tr><td>live-docs file</td><td>deletes after the build (side file)</td></tr>
<tr><td>delta segment</td><td>daily: that day’s edits to old posts</td></tr>
<tr><td>version</td><td>analyzer + build id, flipped in etcd</td></tr>
</table>

**search.docs** · Kafka

Kafka partition = index partition (0–19 public, 20–21 protected), set explicitly · 3 days

<table>
<tr><td>op · version</td><td>upsert / delete; a tombstone hides every lower version</td></tr>
<tr><td>tokens</td><td>per field, already analyzed</td></tr>
<tr><td>author · audience</td><td>for filters at the leaf</td></tr>
<tr><td>quality · lang · time</td><td>ranking inputs</td></tr>
</table>

Same partitions: **search.signals** (post\_id, bucket deltas). **search.deletes** (post\_id, version) is small and read in full by every archive leaf.

**Redis keys** · Redis

Cluster · every key has a TTL · nothing here is the truth

<table>
<tr><td>cand:{qhash}</td><td>~400 (post_id, score) · fresh 5 s / 30 s, kept 60 s</td></tr>
<tr><td>vctx:{viewer}</td><td>following, blocked, muted · 10 min</td></tr>
<tr><td>page:{cursor}</td><td>ranked ids for “next page” · 10 min</td></tr>
<tr><td>sf:{qhash}</td><td>single-flight lock · 2 s</td></tr>
</table>

**etcd · S3** · mixed

<table>
<tr><td>/search/rt/p07</td><td>replicas + leases</td></tr>
<tr><td>/search/archive/2025H2</td><td>time range, version, 64 partitions</td></tr>
<tr><td>s3://…/rt/p07/seg-0412</td><td>sealed segment, uploaded once</td></tr>
<tr><td>s3://…/rt/p07/snap-…</td><td>active segment, deleted bits, signal bytes + Kafka offsets</td></tr>
<tr><td>s3://…/lake/posts/dt=…</td><td>Parquet, latest state per post</td></tr>
</table>

**search\_log** · ClickHouse

PARTITION BY day · ORDER BY (query\_norm, ts) · TTL 90 days

<table>
<tr><td>viewer · query</td><td>hashed viewer id, normalized text</td></tr>
<tr><td>shown · clicked</td><td>arrays of post ids</td></tr>
<tr><td>latency · partial</td><td>health of each query (+ cache hit)</td></tr>
</table>

<details>
<summary><strong>Show full schemas (index fields, Kafka event, Redis, etcd, ClickHouse)</strong></summary>

```
// Index document: what one post becomes in every tier (real-time and archive)
{ "post_id": 1859372004417, "doc_id": "time-ordered within the partition",
  "text":     ["world", "cup", "final", "tonight"],      // analyzed with lang-specific analyzer v7
  "hashtags": ["worldcup2026", "world", "cup", "2026"],  // whole tag + its parts
  "mentions": ["uid:42"], "domains": ["fifa.com"],
  "author_id": 42, "created_ms": 1795106300000, "lang": "en",
  "audience": "public",            // public | followers | friends | custom (custom → always checked)
  "withheld_in": [],               // country codes from legal takedowns
  "quality": 0.92, "has_media": true,
  "signals": { "like_b": 9, "repost_b": 6, "reply_b": 4 } }   // log2 buckets, 1 byte each

// Kafka search.docs · Kafka partition 7 (set by the producer) · each replica's writer consumes it
{ "op": "upsert", "post_id": 1859372004417, "version": 3, "analyzer": 7, "doc": { /* as above */ } }
{ "op": "delete", "post_id": 1859372004417, "version": 4 }      // hides every copy with version < 4
// Kafka search.signals · same partition
{ "post_id": 1859372004417, "like_b": 10 }
// Kafka search.deletes · ~175/s · every archive leaf reads all of it, acts on posts it holds
{ "post_id": 1859372004417, "version": 4 }
```

```
# Redis (all keys expire)
SET cand:{9f2c} "{built_ms, ~400 (post_id, leaf score, tier)}" EX 60  # fresh 5 s (Latest) / 30 s (Top), then stale
SET sf:{9f2c} broker-17 NX EX 2                                      # single-flight: one refresh at a time
SADD vctx:{u42}:blocked 977 1203   ·   EXPIRE vctx:{u42}:blocked 600  # dropped on graph.events
SET page:{c_7Hq2} "<ranked ids 21..400>" EX 600

# etcd
/search/rt/p07           → {"replicas": ["h113", "h207", …], "analyzer": 7}
/search/archive/2025H2   → {"from": "2025-07-01", "to": "2026-01-01", "version": 41, "partitions": 64}
```

```
-- ClickHouse
CREATE TABLE search_log (
  ts DateTime64(3), viewer_hash UInt64, query_norm String, mode Enum8('top' = 1, 'latest' = 2),
  shown Array(UInt64), clicked Array(UInt64),
  latency_ms UInt16, partial UInt8, cache_hit UInt8, region LowCardinality(String)
) ENGINE = MergeTree
PARTITION BY toYYYYMMDD(ts)
ORDER BY (query_norm, ts)
TTL toDateTime(ts) + INTERVAL 90 DAY;
```

</details>

## 30.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Apps (JWT; logged-out = public posts, stricter limits)</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search/posts</code></td><td><code>q</code>, <code>mode=top|latest</code>, filters, <code>cursor</code>, <code>limit</code> ≤ 50</td><td>200 {results, cursor, partial} · 400 bad query · 429</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/search/posts/new</code></td><td><code>q</code> + <code>since_id</code>: count of newer ids in the query’s cached Latest list; no fan-out of its own</td><td>200 {count}</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/search/events</code></td><td>Batched impressions and clicks with the search id</td><td>204</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/suggest?q=</code></td><td>Typeahead (<a href="#d-typeahead">#5</a>)</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Internal (gRPC, mTLS)</td></tr>
<tr><td><span class="m ws">RPC</span><code>Broker.Search</code></td><td>Query tree, viewer context, tiers, k, deadline</td><td>~400 candidates + partial flag</td></tr>
<tr><td><span class="m ws">RPC</span><code>Leaf.Search</code></td><td>Same, for one partition; <code>max_scan</code> caps the work</td><td>top 50 (id, score, features)</td></tr>
<tr><td><span class="m ws">RPC</span><code>Ranker.Rank</code></td><td>Viewer, query, 400 candidates</td><td>60 scored</td></tr>
<tr><td><span class="m ws">RPC</span><code>Visibility.Filter</code></td><td>Viewer + up to 100 post ids</td><td>allowed ids</td></tr>
<tr class="grp"><td colspan="3">Admin (SSO, audited)</td></tr>
<tr><td><span class="m post">POST</span><code>/admin/v1/takedowns</code></td><td><code>{post_id, scope: global | country, reason}</code>; <code>Idempotency-Key</code></td><td>202</td></tr>
<tr><td><span class="m put">PUT</span><code>/admin/v1/query-rules/{id}</code></td><td>Block or rewrite a query</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/admin/v1/reindex</code></td><td><code>{tier, analyzer_version}</code></td><td>202 {job_id}</td></tr>
</table>

```
GET /v1/search/posts?q=%23WorldCup%20messi&mode=latest&limit=20
→ 200 { "search_id": "s_01JD…",
        "results": [ { "post_id": "1859372004417", "author": {…}, "text": "…", "created_at": "…" }, … ],
        "cursor": "c_7Hq2…",   // Latest: max_id of page 1 + last id seen, so new posts never shift pages
        "partial": false }      // true if a partition missed the deadline
```

<table>
<tr><th>Kafka topic</th><th>Key</th><th>From → to</th></tr>
<tr><td><code>post.events</code> · <code>post.deletes</code></td><td>post_id</td><td>Post service → Ingester (deletes on their own consumer pool)</td></tr>
<tr><td><code>search.docs</code> · <code>search.signals</code></td><td>index partition</td><td>Ingester, Signal updater → real-time + protected leaves</td></tr>
<tr><td><code>search.deletes</code></td><td>post_id</td><td>Ingester → every archive leaf (reads all of it)</td></tr>
<tr><td><code>engagement.events</code></td><td>post_id</td><td>Like, repost, reply services → Signal updater</td></tr>
<tr><td><code>graph.events</code></td><td>user_id</td><td>Graph service → viewer-context invalidation</td></tr>
<tr><td><code>search.log</code></td><td>viewer hash</td><td>Search API → ClickHouse, ranker training</td></tr>
</table>

## 30.7 Flows, step by step

**A. A search (main read path)**

![Flow A: one search (“world cup”, Top) in ~150 ms](diagrams/case36_source_30_03.svg)

*Cache only viewer-free candidates; fan out newest tier first; rank once; check privacy last, against the truth.*

1. **Gateway → Search API:** JWT, limits. Parse `world cup`, fix spelling, add optional clauses, load viewer context (Redis).
2. **Search API → candidate cache:** key = hash(normalized query, mode, lang). Fresh hit → step 3 sends only the in-network part. Stale hit → served; one request refreshes it.
3. **Search API → broker → 20 real-time partitions:** one call each, carrying the global part (cache miss only) and the in-network part (authors you follow; this part also goes to the 2 protected partitions). Deadline 120 ms; hedge at p95. Missing one → `partial: true`.
4. **Leaf:** walk postings newest first, skip deleted bits, score up to 2,000 matches, return the top 50. The in-network part starts from the followed authors’ postings, so it is small.
5. **Too few good hits, or `since:` older than 7 days?** Query archive tiers, newest first, only for posts older than the real-time tier holds, until enough. Cache the global (viewer-free) list.
6. **Ranker:** sorts the 400; the top 60 go on. Down → use leaf scores.
7. **Visibility:** check 60 against post status and graph; &lt; 20 left → check the next 60 (≤ 2 more rounds).
8. **Hydrate** 20 from the Post service (gone → drop); return page + cursor; log to `search.log`.

<details>
<summary><strong>B. A new post becomes searchable (main write path)</strong></summary>

![Flow B + C: a new post is searchable in ~1 s; a delete hides it at once](diagrams/case36_source_30_04.svg)

*Analyze once, route by hash, append by one writer per partition. Deletes take a priority lane, and the final page is checked against the truth anyway.*

1. **Post service:** post + outbox row in one transaction → `post.events` (key post\_id, version 1).
2. **Ingester:** language, tokens, hashtags, mentions, links, audience; calls the **safety scorer**.
3. Public → `search.docs` partition `hash(post_id) mod 20`; non-public → protected partitions 20–21.
4. **Each replica’s writer** appends to the active segment, then publishes the new max doc id. Searchers never read past it, so half-indexed posts are invisible.
5. ~1 s after the commit the post is searchable. Segment full (2<sup>23</sup> docs) → sealed, optimized, uploaded to S3.

</details>

<details>
<summary><strong>C. Delete, edit, audience change</strong></summary>

1. **Delete:** `post.deletes` → tombstone (post\_id, version) to its real-time partition and to `search.deletes`, which every archive leaf reads → deleted bit set wherever the post lives. Lagging? The visibility check and hydration still drop it.
2. **Edit:** the tombstone hides every older version in every tier. The new version is appended to the real-time tier with its original `created_ms` (Latest sorts by it at merge) and reaches the archive in the next daily build. A late, older version is ignored.
3. **Audience change** (public → friends): the tombstone hides the public copy; the new version goes to the protected tier.
4. **Takedown** (T&amp;S console): the Post service marks the post removed, or withheld in one country; the same event path updates every tier, and the visibility filter checks `withheld_in` per viewer.
5. **Account deleted (GDPR):** “author deleted” → leaves filter that author at once; per-post tombstones follow; the lake and archive purge within 30 days.

</details>

<details>
<summary><strong>D. Engagement updates</strong></summary>

1. Like, repost and reply services → `engagement.events` (230k/s).
2. **Signal updater** sums per post for 10 s, maps to log2 buckets, emits only on a bucket change → `search.signals`.
3. **Leaf** overwrites one byte in the signal column. No re-index; readers see the old or the new byte, both valid.

</details>

<details>
<summary><strong>E. Daily archive build and rebuilds</strong></summary>

1. Kafka → S3 lake (Parquet, latest state per post, deletes applied).
2. **Spark** builds yesterday’s segments for the newest tier (compressed, sorted newest first, block max scores), plus a small delta segment per older tier with that day’s edits.
3. Checks (doc counts vs lake, golden queries) pass → upload → flip the tier version in etcd → leaves load beside the old version, then swap.
4. Analyzer change → rebuild every tier side by side; the broker analyzes the query per tier version until the switch ends.

</details>

<details>
<summary><strong>F. A real-time replica dies</strong></summary>

![Flow F: a real-time replica dies and rebuilds from S3 + Kafka](diagrams/case36_source_30_05.svg)

*Snapshot (with all deleted bits) + Kafka offsets = a full replica, without asking a peer.*

1. Lease expires → the broker stops sending to it; 11 replicas carry the partition.
2. New host loads sealed segments + the newest snapshot (active segment, all deleted bits and signal bytes, offsets) from S3: ~175 GB, a few minutes.
3. Replays `search.docs` and `search.signals` from the saved offsets; joins at lag &lt; 2 s, warming from 1% of traffic.

</details>

## 30.8 Deep dives

<details>
<summary><strong>A. Shard by document, tier by time</strong></summary>

> **Example** “world cup” goes to all 20 partitions. Each one holds whole posts (placed by `hash(post_id)`), so it runs “world AND cup” on its own posts and returns its top 50; no shard owns the hot word “world”. The last 7 days (~175 GB per partition) answer from RAM; only too few hits or an old `since:` date reach the SSD archive tiers.

The index is ~1.4 PB plus a hot week of 3.5B posts. It must be split. The question is how.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>By term (each shard owns some words)</td><td>A one-word query hits one shard</td><td>“world” is a hot shard; multi-word AND moves huge lists between shards; one post updates many shards</td></tr>
<tr><td>By document, one big tier</td><td>Even writes; AND/phrase run locally; lose a shard → lose a slice, not words</td><td>Every query hits every shard, even for old data nobody wants</td></tr>
<tr><td><b>By document + time tiers ✓</b></td><td>Fresh week in RAM, history on SSD; newest tier first, stop early; old tiers never change</td><td>Two systems to run; tier overlap to dedupe</td></tr>
<tr><td>By author</td><td><code>from:</code> hits one shard</td><td>Celebrity hot spots; keyword queries still hit all</td></tr>
</table>

- **Why it wins:** Earlybird (X) and Unicorn (Meta) both shard by document. Unicorn chose it so a dead machine returns some results, not none.
- **Two knobs:** partitions scale data and write rate; replicas scale queries. More QPS → add replicas, never partitions.
- **Tiers:** X splits real-time (public, ~7 days), protected (same window) and archive (everything up to ~2 days ago); the overlap covers a late daily build. The broker asks the archive only for posts older than the real-time tier holds, so nothing is read twice.
- **Growth:** a new time tier adds capacity without touching old tiers. Re-sharding the hot tier: double partitions (`p` → `p`, `p+20`) and fill the new ones from S3 + Kafka.

</details>

<details>
<summary><strong>B. Searchable in about a second</strong></summary>

> **Example** @fifa posts at 20:00:00. Partition 7’s single writer appends it to the in-RAM segment and only then moves `maxDoc` forward; readers start from `maxDoc`, so by about 20:00:01 the post is found and never half-indexed. A batch rebuild every few minutes would leave it out for minutes, useless for breaking news.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Batch rebuild every few minutes</td><td>Simple, compact</td><td>Minutes stale: useless for breaking news</td></tr>
<tr><td>Elasticsearch, 1 s refresh</td><td>Off the shelf; near real-time</td><td>Small segments to merge; signal updates mean re-indexing the doc</td></tr>
<tr><td><b>Single writer, in-RAM active segment ✓</b></td><td>~1 s; readers take no locks</td><td>Custom code; must snapshot RAM</td></tr>
</table>

- **One writer, many readers:** the writer fills postings, then sets a `volatile maxDoc` (a memory barrier). Readers start from `maxDoc`, so they never see half a post (Earlybird).
- **Newest first:** doc ids follow time, and postings are read from the newest end. “Latest” stops after k hits. X later made doc ids from the timestamp and moved to skip lists, which accept out-of-order inserts; indexing latency fell from ~15 s to ~1 s.
- **Small segments:** 2<sup>23</sup> docs each. Only the newest is writable; a full one becomes a compact read-only segment.
- **Signals in place:** a fixed byte per doc per signal. An update is one byte write, not a re-index.

</details>

<details>
<summary><strong>C. Retrieval and ranking: top k without scoring everything</strong></summary>

> **Example** “world cup” matches millions of posts. Each leaf gives at most 2,000 matches a cheap score and returns its top 50; only the ~400 merged candidates get the ML ranker’s ~100 features (~20 ms). On Latest it is cheaper still: walk the postings newest first and stop after k hits.

“world cup” matches millions of posts. We need the best 20 in ~150 ms.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Score every match</td><td>Best quality</td><td>Millions of scores per query</td></tr>
<tr><td>Latest: walk newest first, stop at k ✓</td><td>Exact for Latest; tiny work</td><td>Ignores quality (filter by quality score)</td></tr>
<tr><td>Top: cheap score on the first N matches per leaf, ML rerank of the merged 400 ✓</td><td>Bounded work; good quality</td><td>Misses a great old post (archive covers it)</td></tr>
<tr><td>Block-Max WAND (skip blocks that can’t make the top k)</td><td>Exact top k by text score</td><td>Weak when recency dominates; used in archive tiers</td></tr>
</table>

The core leaf loop for `world AND cup`: intersect two newest-first postings lists, skip deleted docs, stop at k.

```
import java.util.*;

public final class NewestFirst {
    /** Postings hold doc ids newest-first (descending). Returns up to k ids that are in
     *  both lists and not deleted, newest first, and stops as soon as it has k. */
    public static int[] intersect(int[] a, int[] b, BitSet deleted, int k) {
        int[] out = new int[Math.min(k, Math.min(a.length, b.length))];
        int i = 0, j = 0, n = 0;
        while (i < a.length && j < b.length && n < out.length) {
            if (a[i] == b[j]) {
                if (!deleted.get(a[i])) out[n++] = a[i];   // tombstoned: skip, keep walking
                i++; j++;
            } else if (a[i] > b[j]) {
                i = gallop(a, i, b[j]);                    // a has newer docs that b lacks
            } else {
                j = gallop(b, j, a[i]);
            }
        }
        return Arrays.copyOf(out, n);
    }

    /** First index >= from whose id is <= target: probe 1, 2, 4, 8… ahead, then binary search. */
    static int gallop(int[] p, int from, int target) {
        int lo = from, hi = from, step = 1;
        while (hi < p.length && p[hi] > target) { lo = hi + 1; hi = from + step; step <<= 1; }
        hi = Math.min(hi, p.length);
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (p[mid] > target) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
}
```

Tested (javac --release 17): disjoint and empty lists, deleted docs skipped, stop at k, a 100k-long run skipped by galloping, and 20,000 random cases against a brute-force answer.

- **Leaf score (cheap, viewer-free):** text match × recency decay × engagement bucket × author quality. Viewer-free means the global list can be cached and shared.
- **In-network retrieval:** the same query limited to authors the viewer follows (the following set rides with the query, as in Earlybird), so friends’ posts are never crowded out by the global top 400. It starts from those authors’ postings, so it is cheap enough to run on every search, cache hit or not.
- **Ranker (expensive):** ~100 features on 400 candidates. Meta reported “well over a hundred” features for posts search.
- **Diversity:** at merge, collapse near-duplicates (same SimHash) and cap 2 posts per author per page.
- **Counts:** never count all matches; show “10k+”, as Elasticsearch’s `track_total_hits` does.

</details>

<details>
<summary><strong>D. Privacy at query time</strong></summary>

> **Example** Priya unfriends Sam at 20:00:00 and searches at 20:00:01. The index may still hold Sam’s friends-only post, but the visibility filter checks the final 60 against the graph as it is now, so the post is dropped. ACL lists in the index would mean rewriting millions of docs on every friend change, and they would still lag.

Unicorn keeps no privacy data in its index; the frontend checks each result. Its paper says why: after an unfriend, even a 30-second lag is unacceptable.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Index per viewer</td><td>Trivial filtering</td><td>Billions of copies: impossible</td></tr>
<tr><td>ACL lists in the index</td><td>Filter in the leaf</td><td>A friend list change rewrites millions of docs; always stale</td></tr>
<tr><td>Post-filter only</td><td>Always correct</td><td>Mostly-private results → many empty pages, big over-fetch</td></tr>
<tr><td><b>Coarse pre-filter in leaves + exact check on the final page ✓</b></td><td>Few wasted candidates; correct</td><td>Two places with rules; a loop when many fail</td></tr>
</table>

- **Coarse (leaf):** the protected tier and the archive return a non-public post only if its author is in the viewer’s following set (a Bloom filter’s false positives are caught by the exact check). The public tier needs no viewer data at all. `custom` audiences always go to the exact check.
- **Exact (visibility filter):** batched check of the final 60: blocks and mutes both ways, post status, audience now, suspension, `withheld_in` for the viewer’s country.
- **Over-fetch:** check 3× the page (60 of the ranked 400). If fewer than 20 survive, check the next 60 (at most 2 more rounds, then return a short page).
- **Caches never cross viewers:** the shared cache holds public candidates only; viewer rules are applied after it.

</details>

<details>
<summary><strong>E. Breaking news and slow shards</strong></summary>

> **Example** A quake hits and 100k searches/s ask for “earthquake”. Single-flight lets one request refresh the cached candidate list every 5 s while everyone else gets that list, so the costly global fan-out runs once per 5 s, not 100k times a second. If 1 of the 20 partitions is slow, the broker hedges to another replica at p95 (~40 ms) and, at the 120 ms deadline, answers without it (`partial: true`).

<table>
<tr><th>Problem</th><th>Fix</th></tr>
<tr><td>100k/s ask “earthquake” at once</td><td>Candidate cache + single-flight: one fan-out per query every 5 s; the rest get the stale list meanwhile</td></tr>
<tr><td>Latest changes every second</td><td>Serve the cached list; <code>/new</code> counts newer ids in it, so polling never fans out</td></tr>
<tr><td>1 of 20 partitions slow</td><td>Hedge to another replica at p95 (~40 ms); at the deadline, return without it (<code>partial</code>)</td></tr>
<tr><td>Leaves overloaded</td><td>Shed in order: logged-out → archive tiers → ML ranker (leaf scores) → lower <code>max_scan</code></td></tr>
<tr><td>Spam floods the hot tag</td><td>Safety score + author reputation; quality floor on Top; collapse duplicates</td></tr>
</table>

With 20 partitions, one slow replica would set every query’s p99. Hedging costs ~5% extra calls and removes most of that tail.

</details>

## 30.9 Edge cases

> **Remember:** three ideas handle most of these: the **final page is checked against the truth** (deletes, unfriends, takedowns), **every change carries a version** (a tombstone hides every older copy), and the **newest-first walk stops at k**. ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">Privacy and removal</td></tr>
<tr><td>★ Post deleted after indexing</td><td>Deleted post in results</td><td>Priority tombstone; visibility check + hydration drop it anyway</td></tr>
<tr><td>Public → friends-only</td><td>Leak for ~1 s</td><td>Exact check uses current audience; tombstone + move tier</td></tr>
<tr><td>★ Unfriend or block, then search</td><td>Sees friends-only posts</td><td>Context dropped on <code>graph.events</code>; exact check reads the graph</td></tr>
<tr><td>Legal takedown in one country</td><td>Illegal content shown</td><td><code>withheld_in</code> checked per viewer country</td></tr>
<tr><td>Account deleted (GDPR)</td><td>100k posts to remove</td><td>Author filter at once; tombstones; purge ≤ 30 days</td></tr>
<tr class="grp"><td colspan="3">Edits, order and duplicates</td></tr>
<tr><td>Edit changes the text</td><td>Old words still match</td><td>Tombstone hides the old version; new one appended with its original time</td></tr>
<tr><td>★ Events out of order (delete before create)</td><td>Deleted post comes back</td><td>Version per post; lower version ignored; tombstones kept 3 days</td></tr>
<tr><td>Kafka redelivers a doc</td><td>Duplicate result</td><td>post_id → doc id map per partition: same version already in → skip; broker dedupes by post_id</td></tr>
<tr class="grp"><td colspan="3">Words and queries</td></tr>
<tr><td>Chinese, Japanese, Thai (no spaces)</td><td>No word boundaries</td><td>ICU dictionary tokenizer + character bigrams; same analyzer for queries</td></tr>
<tr><td>Hashtags, emoji, cashtags</td><td><code>#WorldCup</code> misses “world cup”</td><td>Index the whole tag and its parts; emoji and <code>&#36;TSLA</code> as tokens</td></tr>
<tr><td>Misspelled query</td><td>Zero results</td><td>Spell fix from logs; “showing results for…”</td></tr>
<tr><td>★ Very common words (“the”)</td><td>Huge postings lists</td><td>Newest-first walk stops at k; <code>max_scan</code> cap</td></tr>
<tr><td>Empty, operator-only or 2 KB query</td><td>Wasted fan-out</td><td>400 if no terms; cap 512 chars, 20 terms</td></tr>
<tr><td>Analyzer upgrade</td><td>Query and index disagree</td><td>Analyzer version per tier; query analyzed per tier</td></tr>
<tr class="grp"><td colspan="3">Paging and time</td></tr>
<tr><td>Deep paging (page 50)</td><td>Costly, shifting pages</td><td>Cursor with max_id; Top pages from <code>page:{cursor}</code>, re-checked; cap at 50 pages</td></tr>
<tr><td>New posts arrive while paging</td><td>Duplicates across pages</td><td>max_id frozen at page 1; <code>/new</code> shows the count</td></tr>
<tr><td>Post older than 7 days</td><td>Not in RAM tier</td><td>Archive tiers, newest first; date filters pick tiers</td></tr>
<tr><td>Archive build late</td><td>Gap between tiers</td><td>Real-time keeps 7 days; archive covers up to 2 days ago</td></tr>
<tr><td>Client clock wrong</td><td>Post sorted in the future</td><td>Time comes from the server-made post id</td></tr>
<tr class="grp"><td colspan="3">Hot posts and spam</td></tr>
<tr><td>★ Viral post: likes change 10k/s</td><td>Update storm</td><td>10 s batches, log2 buckets, one byte write</td></tr>
<tr><td>1,000 reposts of one post</td><td>Same post fills a page</td><td>Reposts are signals, not docs; quote posts are docs</td></tr>
<tr><td>Spam on a trending tag</td><td>Junk at the top</td><td>Quality floor, author reputation, SimHash collapse</td></tr>
</table>

## 30.10 Scaling and bottlenecks

> **Remember:** more queries → add **replicas**; more data or writes → add **partitions** or a new time tier. Hot *queries* are handled by the cache, not the shards.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>Real-time leaves</b></td><td>CPU (QPS)</td><td>More replicas; more cache hits</td><td>More partitions; per-region copies</td></tr>
<tr><td>Broker</td><td>Fan-out per query</td><td>Hedging, smaller k</td><td>Rack aggregators (two-level merge)</td></tr>
<tr><td>Archive</td><td>SSD space</td><td>New tiers only; 1 copy for cold tiers</td><td>Cheaper hosts for tiers older than 5 years</td></tr>
<tr><td>Ingest</td><td>Kafka partitions</td><td>More ingesters</td><td>Split topics by region</td></tr>
<tr><td>Visibility</td><td>Graph reads</td><td>Bigger batches, local cache</td><td>Precomputed “can see” bits for hot authors</td></tr>
<tr><td>Ranker</td><td>CPU per query</td><td>Fewer candidates (400 → 200)</td><td>Distilled model, GPU batching</td></tr>
</table>

- **Hot spots:** hashing by post\_id spreads a celebrity’s posts; hot *queries* are handled by the cache, not the shards.
- **Multi-region:** each region has a full index copy fed by mirrored Kafka topics (MirrorMaker 2); reads are active-active. Lose a region → GeoDNS moves users; the index is rebuildable, so no cross-region writes.
- **Cost:** RAM for the hot week and the archive SSD fleet dominate. Keep RAM to 7 days; hold 1 copy of cold tiers; cache hot queries.

## 30.11 Failures and recovery

> **Remember:** a lost partition costs ~5% of results, not an error (`partial: true`); lag only delays new posts; and privacy **fails closed**: if the graph is slow, show fewer posts, never unchecked ones. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Index servers</td></tr>
<tr><td>One leaf replica dies</td><td>Nothing</td><td>Lease expires</td><td>Others serve; rebuild from S3 + Kafka (Flow F)</td></tr>
<tr><td>★ All replicas of a partition</td><td>~5% fewer results</td><td>Partial rate alert</td><td>Return <code>partial</code>; restore from snapshot</td></tr>
<tr><td>Leaf GC pause</td><td>Tail latency</td><td>p99 per host</td><td>Off-heap arrays; hedging; eject slow hosts</td></tr>
<tr><td>Hot-query stampede</td><td>Leaf overload</td><td>Same key misses</td><td>Single-flight; serve stale for 30 s</td></tr>
<tr class="grp"><td colspan="4">Ingest pipeline</td></tr>
<tr><td>★ Ingester or Kafka lag</td><td>New posts missing</td><td>Freshness canary &gt; 5 s</td><td>Autoscale ingesters; search still serves older posts</td></tr>
<tr><td>★ Delete path backlog</td><td>Risk of showing deleted posts</td><td>Delete-topic lag</td><td>Own consumer pool; final check + hydration drop them</td></tr>
<tr><td>Poison post (huge, odd Unicode)</td><td>Partition stops indexing</td><td>Offset stuck</td><td>Ingester caps sizes; DLQ after one failure</td></tr>
<tr class="grp"><td colspan="4">Query helpers</td></tr>
<tr><td>Redis cache down</td><td>Slower; leaves hot</td><td>Hit rate drop</td><td>Shed logged-out and archive; local LRU in Search API hosts</td></tr>
<tr><td>★ Graph service slow</td><td>Fewer non-public results</td><td>Visibility p99</td><td>Fail closed: public posts minus cached blocks; never show unchecked</td></tr>
<tr><td>Ranker down</td><td>Slightly worse Top</td><td>Error rate</td><td>Use leaf scores</td></tr>
<tr class="grp"><td colspan="4">Builds, deploys and regions</td></tr>
<tr><td>Bad analyzer deploy</td><td>Zero results for some languages</td><td>Zero-result rate per language</td><td>Version per tier; roll back; replay from offset</td></tr>
<tr><td>Corrupt archive build</td><td>Old posts missing</td><td>Pre-flip checks, golden queries</td><td>Not flipped; previous version stays live</td></tr>
<tr><td>Region outage</td><td>Brief errors</td><td>Health checks</td><td>GeoDNS to another region</td></tr>
</table>

## 30.12 Security, privacy and observability

> **Remember:** the index is never trusted for access (the final page is always checked), shared caches hold viewer-free data only, and a canary post every 10 s proves new posts still show up.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>JWT for users (logged-out = public only), mTLS between services, SSO + audit for the console.</td></tr>
<tr><td>Privacy</td><td>The index is never trusted for access; the final page is always checked; shared caches hold viewer-free data only; protected posts live in their own tier.</td></tr>
<tr><td>Anti-scraping</td><td>Limits per user, IP and device; page cap; bot signals; stricter limits for logged-out users.</td></tr>
<tr><td>Data</td><td>Query logs store a hashed viewer id, 90 days hot; deletes and GDPR erasure reach the lake and archive within 30 days.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Search latency (server)</td><td>p50 &lt; 150 ms · p99 &lt; 500 ms</td></tr>
<tr><td>Freshness (canary post → found)</td><td>p50 ~1 s · p99 &lt; 5 s</td></tr>
<tr><td>Results the viewer may not see</td><td>0 (audited by sampling)</td></tr>
<tr><td>Partial responses</td><td>&lt; 0.5%</td></tr>
</table>

Watch: Kafka lag per partition, leaf p99 per host, hedge rate, cache hit rate, zero-result rate per language, visibility drop rate, CTR. Every request has a search id that ties logs, traces and clicks together.

## 30.13 Trade-offs and alternatives

> **Remember:** shard by document and tier by time (a RAM week, SSD history), and check privacy at query time instead of keeping ACLs in the index. OpenSearch is a fine v1.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Sharding</td><td>By document</td><td>By term</td><td>Even writes; partial results; local AND</td></tr>
<tr><td>Storage</td><td>RAM week + SSD tiers</td><td>All RAM</td><td>~10× cheaper; old posts are rarely asked for</td></tr>
<tr><td>Engine</td><td>Custom, Lucene-based</td><td>Elasticsearch</td><td>In-place signals, newest-first early exit (ES fine for v1)</td></tr>
<tr><td>Privacy</td><td>Coarse filter + exact check</td><td>ACLs in the index</td><td>Correct after an unfriend; no mass re-index</td></tr>
<tr><td>Ranking</td><td>Two stages</td><td>ML on every match</td><td>Bounded cost per query</td></tr>
<tr><td>Engagement</td><td>Log2 bucket bytes</td><td>Re-index on every like</td><td>230k/s → ~20k/s writes</td></tr>
<tr><td>Overload</td><td>Partial results</td><td>Error</td><td>95% of results beats none</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>OpenSearch with daily indices (hot/warm), 1 s refresh, routing by post_id, Kafka feed, post-filter for privacy</td><td>Custom real-time tier with one writer per partition, protected tier, Spark-built SSD archive tiers, signal updater, ML ranker, candidate cache and rack aggregators</td></tr>
</table>

## 30.14 Follow-ups to expect

> 10 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not shard by term?”</td><td>Hot words become hot shards, multi-word queries ship large lists between machines, and one post touches many shards. Document sharding keeps every query local to a shard and degrades gracefully.</td></tr>
<tr><td>“How does ‘N new posts’ work on Latest?”</td><td>The client polls <code>/new?since_id=</code> every 30 s. It counts ids newer than <code>since_id</code> in the query’s cached Latest list, which one fan-out refreshes at most every 5 s, so polling adds no leaf load.</td></tr>
<tr><td>“How is <code>from:alice</code> fast?”</td><td><code>author:id</code> is a term in every partition, so it still fans out but each lookup is tiny. A “search my own posts” box can use the Post service’s per-user list instead.</td></tr>
<tr><td>“Add semantic search?”</td><td>Embed posts at ingest, add an ANN index per partition, and merge keyword and vector lists with reciprocal rank fusion. Details in <a data-case-target="d-rag_search" href="#content/41_system_design_cases_ai">AI2 RAG</a>.</td></tr>
<tr><td>“Search people and hashtags too?”</td><td>Separate verticals with their own small indexes, merged at the top (Unicorn does this), plus typeahead (<a href="#d-typeahead">#5</a>).</td></tr>
<tr><td>“Can I just use Elasticsearch?”</td><td>Yes for v1: 1 s refresh, routing, index sorting. At X or Meta scale, the in-place signals, single-writer RAM tier and custom tiers pay for themselves.</td></tr>
<tr><td>“How long is a full rebuild?”</td><td>Hours to days. X rebuilt ~half a trillion tweets in about two days; tiers rebuild in parallel and flip one by one.</td></tr>
<tr><td>“Exact hit counts?”</td><td>No. Counting every match costs as much as scoring it. Show “10k+”.</td></tr>
<tr><td>“How do you test a ranking change?”</td><td>Offline on logged clicks (NDCG), then an A/B or interleaving test on a slice of traffic.</td></tr>
<tr><td>“Is this the same index as the home feed?”</td><td>At X, yes: Earlybird also finds recent posts from people you follow for the home timeline (<a href="#d-news_feed">#9</a>).</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: post\_search](diagrams/case36_source_30_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the search query path in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Earlybird: Real-Time Search at Twitter (ICDE 2012)](https://cs.uwaterloo.ca/~jimmylin/publications/Busch_etal_ICDE2012.pdf) · [X: Tweet search system (Earlybird) README](https://github.com/twitter/the-algorithm/blob/main/src/java/com/twitter/search/README.md) · [X: Building a complete Tweet index](https://blog.x.com/engineering/en_us/a/2014/building-a-complete-tweet-index) · [X: Reducing search indexing latency to one second](https://blog.x.com/engineering/en_us/topics/infrastructure/2020/reducing-search-indexing-latency-to-one-second) · [Meta: Building posts search](https://engineering.fb.com/2013/10/24/core-infra/under-the-hood-building-posts-search/) · [Unicorn (VLDB 2013)](https://www.vldb.org/pvldb/vol6/p1150-curtiss.pdf) · [Elastic: near real-time search](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search) · [Elastic: Block-Max WAND](https://www.elastic.co/blog/faster-retrieval-of-top-hits-in-elasticsearch-with-block-max-wand)

<!-- source-case-end:d-post_search -->

---

<a id="cs32"></a>
<a id="d-maps"></a>

# Case 32 — Maps, Routing & ETA (Google Maps)

> **Study focus:** Ch 36 · Geo

> **In short:** Show a world map, find places, plan the fastest route with live traffic, guide turn by turn and predict arrival. Hard parts: **fastest paths on a planet-sized road graph in milliseconds**, re-weighted by traffic every minute; **noisy GPS → one speed per road**, without tracking anyone; an ETA still right 30 minutes in.

> **In plain words:** Like a road atlas plus a traffic radio. The atlas is printed once a day (**Map build**); a navigator who knows it by heart (**Routing engine**) finds the fastest way in a blink; cars quietly report their speed (**Probe ingest**); once a minute a clerk pencils new travel times onto the navigator’s map (**Customizer**).

> **Say this first:** “Four parts. **Tiles** are pre-built per map release, served from a CDN. **Routing** keeps the road graph in RAM, cut into cells once per release (CRP); only changed cells are re-weighted each minute, so routes take milliseconds. **Traffic:** phones guide turn by turn and stream GPS, which becomes a speed per road; **ETA** uses live speeds near you, typical traffic later, plus an ML fix.”

### Words to know

| Term | Meaning |
|---|---|
| Probe, fix | a fix is one GPS reading from a phone; probes are batches of fixes, used to measure traffic |
| Map release | one daily build of tiles, routing graph, search index and offline packs, loaded as read-only files |
| CRP | Customizable Route Planning: the graph is cut into cells; precomputed shortcuts cross each cell in one hop |
| Landmass shard | one routing graph for all roads joined by land; ends on two landmasses get no route |
| Metric | a set of road weights (fastest, `no_tolls`…); a new version every minute, e.g. v813 → v814 |
| HMM map matching | a hidden Markov model picks the road path that best fits a whole chain of noisy GPS points |
| Pseudonym | a stand-in id for one nav session, never the user, so traffic data can’t tell who drove |

## 32.1 Clarify requirements

<table>
<tr><th>Functional</th><th>Non-functional</th></tr>
<tr><td><b>Map:</b> pan and zoom a world map, labels in your language, live traffic layer</td><td><b>Scale:</b> 1B+ users (assume 300M a day) · <b>1B km driven a day</b> with navigation</td></tr>
<tr><td><b>Search:</b> places and addresses; tap the map → address (reverse geocode)</td><td><b>Latency:</b> tile from CDN p99 &lt; 100 ms · route p99 &lt; 500 ms · reroute &lt; 1 s</td></tr>
<tr><td><b>Directions:</b> drive (walk, bike), avoid tolls/highways/ferries, alternatives, depart at / arrive by</td><td><b>Freshness:</b> traffic shows reality within <b>~2 min</b> · an approved closure hits routing within 1 min</td></tr>
<tr><td><b>ETA:</b> with live traffic; ETA matrices (many origins × many destinations) for partners (ride-hailing, delivery)</td><td><b>Accuracy:</b> median ETA error &lt; 5% (our target; Google reports &gt; 97% of trips “accurate”)</td></tr>
<tr><td><b>Navigation:</b> voice turn-by-turn, reroute when off route, offer faster routes</td><td><b>Availability:</b> navigation 99.99% and keeps working with no signal · APIs 99.95%</td></tr>
<tr><td><b>Feedback:</b> report crashes and closures; suggest map edits · <i>Nice:</i> offline maps, lanes, EV stops</td><td><b>Privacy:</b> no per-person traces in traffic data · raw GPS deleted within 24 h</td></tr>
</table>

Out of scope: Street View and imagery capture, public transit timetables, indoor maps, ads, reviews and photos (nearby search is [#7 Proximity](#d-proximity)). **Ask:** driving only, or walk/bike/transit too? live traffic in v1? our own map data or licensed (OpenStreetMap, a vendor)? offline needed? partner APIs in scope? which countries first?

## 32.2 Estimates

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Navigation</b></td><td>1B km/day ÷ ~40 km/h → <b>~3M phones navigating</b> at peak (1M on average)</td><td>a stream gateway of ~30 nodes</td></tr>
<tr><td><b>GPS fixes</b></td><td>3M phones × 1 fix/s → <b>3M fixes/s</b> (~100 MB/s)</td><td>Kafka keyed by session; the matcher scales by partition</td></tr>
<tr><td><b>Routes</b></td><td>trips + better-route checks every 2 min + partners → <b>~50k/s</b> at peak</td><td>a few ms each: CPU is cheap, RAM is the limit</td></tr>
<tr><td><b>Routing graph</b></td><td>OSRM (an open-source router) needed ~123 GiB for the 2021 planet; the map has grown → <b>~180 GB</b> of RAM</td><td>split by landmass on ≥ 256 GB servers; ~10 replicas per region</td></tr>
<tr><td><b>Live speeds</b></td><td>~60M km of road ÷ ~300 m × 2 directions = 400M segments × 2 B → <b>0.8 GB</b></td><td>every ETA server and customizer keeps all speeds in RAM</td></tr>
<tr><td><b>Tiles</b></td><td>300M daily users × 2 sessions × ~50 tiles → <b>~1M tiles/s</b> at peak; the planet ≈ 120 GB</td><td>CDN + phone cache; the origin sees ~1%</td></tr>
</table>

<details>
<summary><strong>The full maths (11 rows: tiles stored, search, typical-traffic curves, raw speed log, nav state…)</strong></summary>

<table class="est">
<tr><th>What</th><th>Rough math</th><th>So we…</th></tr>
<tr><td><b>Navigation</b></td><td>1B km/day ÷ ~40 km/h ≈ 25M driving hours/day ≈ <b>1M sessions live</b> on average, ~3M at peak</td><td>a stream gateway: ~30 nodes at 100k streams each</td></tr>
<tr><td><b>GPS probes</b></td><td>3M sessions × 1 fix/s = <b>3M fixes/s</b>; batches of 5 → 600k uploads/s; ~30 B a fix ≈ 100 MB/s</td><td>Kafka keyed by session; Flink matcher scales by partition</td></tr>
<tr><td><b>Route queries</b></td><td>300M routes/day ≈ 3.5k/s (peak 10k) + better-route checks 3M ÷ 120 s = 25k/s + partner matrices ≈ <b>50k/s peak</b></td><td>at a few ms each ≈ 250 cores: CPU is cheap, <b>RAM</b> is the limit</td></tr>
<tr><td><b>Graph RAM</b></td><td>OSRM car planet needed ~123 GiB (2021 data, 61 GiB PBF); today’s PBF is 89 GiB → ~180 GB</td><td>shard by landmass on ≥ 256 GB servers; ~10 replicas per region</td></tr>
<tr><td><b>Live speeds</b></td><td>~60M km of road ÷ ~300 m a segment × 2 directions ≈ <b>400M segments</b> × 2 B ≈ <b>0.8 GB</b></td><td>every ETA server and customizer holds all speeds in RAM; push deltas</td></tr>
<tr><td><b>History</b></td><td>400M segments × 7 days × 96 slots (15 min) ≈ 270B values</td><td>cluster into a few thousand day-curves; a 2-byte curve id per segment per weekday ≈ 5.6 GB</td></tr>
<tr><td><b>Tiles served</b></td><td>300M × 2 sessions × ~50 tiles = 30B/day ≈ 350k/s, ~1M/s peak; × ~20 KB ≈ 600 TB/day</td><td>CDN + phone cache; origin sees ~1% (~10k/s)</td></tr>
<tr><td><b>Tiles stored</b></td><td>planet vector tiles z0–15 ≈ 120 GB (Protomaps); each extra zoom ≈ ×2</td><td>pre-build everything per release; cap at z15, then overzoom</td></tr>
<tr><td><b>Search</b></td><td>300M × 3 = 1B/day ≈ 12k/s, ~35k/s peak (+ keystrokes, <a href="#d-typeahead">#5</a>)</td><td>Elasticsearch, shards per region</td></tr>
<tr><td><b>Speed history</b></td><td>~20M segments with data × 288 five-min buckets ≈ 6B cells/day × 10 B ≈ 60 GB/day; 90 days ≈ 5.4 TB</td><td>Bigtable with a 90-day TTL</td></tr>
<tr><td><b>Nav state</b></td><td>3M sessions × 2 KB ≈ 6 GB</td><td>one small Redis cluster per region</td></tr>
</table>

</details>

## 32.3 Approach — the key ideas

- **Build offline, serve read-only:** tiles, the routing graph and the search index are built per **map release** and loaded as files. Serving systems never edit the map.
- **Vector tiles, drawn on the phone:** one tile set for every style, language and rotation; release in the URL, so the CDN caches them for a year.
- **CRP for routing:** cut the graph into cells once per release (hours). Traffic only re-runs the **customize** step: new weights for each metric in about a second. Queries take milliseconds.
- **The traffic loop:** GPS → map matching (an HMM fits noisy points to a road path) → median speed per segment per minute → a new metric version every minute.
- **ETA = route time + correction:** live speeds for the next few minutes, historical patterns for later, then an ML model fixes what the sum misses.
- **Phone first:** the phone snaps GPS to the route, speaks turns, spots “off route” and streams its GPS. The server reroutes and checks for faster routes every ~2 min.
- **Privacy by design:** each nav session uses a pseudonym, not the user id; fixes near the trip’s start and end are dropped; a speed needs ≥ 3 different cars.

## 32.4 High-level design

![High-level design: maps](diagrams/case36_source_32_01.svg)

*Read it left to right: tiles come from the CDN (top), a route request goes through Directions to the routing engine and the ETA service (①–④), and the live-traffic loop turns phone GPS into new routing weights every minute (⑤–⑦). The red numbers match the walk-through below.*

**Example walk-through:** Asha is on MG Road in Bengaluru and asks for a drive to the airport, Terminal 1, with “avoid tolls” on. The map on her screen is already there: vector tiles from the CDN.

1. **Phone app → API gateway:** `POST /v1/routes` from MG Road to Terminal 1, avoiding tolls. Token and quota are checked; the call goes to Directions.
2. **Directions:** asks Search for T1’s entrance, not the building centre; maps “avoid tolls” to the metric (weight set) `no_tolls`; picks Bengaluru’s landmass shard.
3. **Routing engine:** a shard replica snaps both ends to roads and runs CRP on `no_tolls` v813 in RAM: best path + 2 alternatives in milliseconds.
4. **ETA service:** times each path with each road’s speed when she’ll reach it, plus the ML correction. Best: 36.4 km, 2,710 s (~45 min).
5. **Phone → Nav gateway:** her phone speaks turns itself and streams 5 GPS fixes every 5 s; **Probe ingest** drops her trip ends, keeps a pseudonym.
6. **Map matcher → Speed aggregator:** an HMM snaps her fixes to real roads; each segment gets the median car speed per minute, blended with history under 3 cars.
7. **Customizer:** re-weights only cells whose speeds changed (closure = weight ∞), publishes metric v814; routers load it and swap. Her next better-route check uses it.

<details>
<summary><strong>Every part in detail: the full diagram and a 29-part table</strong></summary>

![Maps: tiles from a CDN, routes from an in-RAM road graph re-weighted by live traffic every minute](diagrams/case36_source_32_02.svg)

*Tiles from the CDN; routes through Directions to in-RAM routing engines and the ETA service; GPS into the nav gateway. Probes → matcher → aggregator → Kafka → customizer → new weights each minute. The map build turns edits into releases.*

Every part of the design (the simple HLD merges a few), grouped by layer. Read a row as: what comes in → what it does → what goes out, and why the design needs it.

<table class="parts">
<tr><th>Component</th><th>What it does</th><th>Why we need it</th><th>Built with</th></tr>
<tr class="grp"><td colspan="4">Clients and edge</td></tr>
<tr><td>Mobile app</td><td>Draws and caches vector tiles. While navigating it snaps GPS to the route, speaks turns and asks for a reroute when off route. Uploads GPS in batches of 5; offline packs work with no network.</td><td>The phone does the per-second work, so the server sees one call per reroute, not one per GPS fix.</td><td>iOS / Android SDK · tile cache · offline packs</td></tr>
<tr><td>Partner apps</td><td>Ride-hailing, delivery and fleet companies call the Routes and Matrix APIs with an API key.</td><td>A big customer base, and the source of the heaviest queries (matrices).</td><td>API keys · quota per key</td></tr>
<tr><td>Ops + editors</td><td>Ops staff and city traffic feeds enter closures. Editors and users suggest map changes; reviewers approve them.</td><td>Roads open, close and change every day; the map is never finished.</td><td>Web console · SSO + roles</td></tr>
<tr><td>CDN</td><td>Serves tiles, styles, fonts and icons from edge caches. Base tiles have the release in the URL and are cached for a year; traffic tiles live 60 s.</td><td>~1M tiles/s at peak; the CDN keeps the map fast and the origin tiny.</td><td>Two CDNs · ~99% hit rate</td></tr>
<tr><td>API gateway</td><td>Every API call enters here: TLS, API key or user token, quota per key, then routes to the right service.</td><td>One place for auth and limits; partners pay per call.</td><td>Envoy · limits in Redis (<a data-case-target="d-rate_limiter" href="#content/37_system_design_cases_scale_infra">#13</a>)</td></tr>
<tr><td>Nav gateway</td><td>Keeps one long-lived stream per navigating phone. Takes in progress and GPS batches; pushes new routes, ETA updates and alerts.</td><td>~3M live sessions need a connection tier that scales apart from stateless APIs.</td><td>gRPC / WebSocket · ~100k streams per node</td></tr>
<tr class="grp"><td colspan="4">Serving: answer requests</td></tr>
<tr><td>Search / geocode</td><td>Turns text (“221B Baker St”, “petrol near me”) into places and a tapped point into an address: parse, query the index, rank by text match, distance and popularity. Returns the <b>entrance</b> to route to.</td><td>Every trip starts with “where to?”. Nearby ranking is <a href="#d-proximity">#7</a>; autocomplete is <a href="#d-typeahead">#5</a>.</td><td>Pelias-style: libpostal + Elasticsearch</td></tr>
<tr><td>Directions service</td><td>Front door for routes and matrices, from the gateway or Navigation (reroutes). Resolves places to entrances, maps <code>avoid[]</code> to a metric, picks the landmass shard, gets candidate paths from a routing replica, has the ETA service time them, ranks, adds steps and a signed <code>route_token</code>.</td><td>Keeps the RAM-heavy engine doing only graph search and the gateway free of logic; one place for options, fallbacks and caching.</td><td>Stateless · ~50k calls/s peak · hot routes cached 30 s</td></tr>
<tr><td>Navigation service</td><td>Owns live sessions: route, progress, ETA. Sends reroutes and the ~2-min better-route checks to Directions with the session’s options; reads <code>incidents</code> to warn about trouble ahead.</td><td>Turns a route into a session that adapts to traffic.</td><td>Stateless workers · state in Redis</td></tr>
<tr><td>Redis</td><td>Live nav sessions (route, progress, last ETA), rate-limit counters, the Directions hot-route cache.</td><td>If a nav worker dies, another picks up the session with one read.</td><td>~6 GB · TTL 4 h</td></tr>
<tr><td>Incident service</td><td>Takes user reports (crash, closure, hazard) and authority feeds, merges duplicates, and turns confirmed ones into closures or slowdowns with an end time.</td><td>Probes show a jam only after cars slow down; a closure must reach routing at once.</td><td>PostgreSQL · publishes to Kafka</td></tr>
<tr><td>Probe ingest</td><td>Takes GPS batches from nav streams and opted-in phones. Drops bad fixes and fixes within ~500 m of the trip’s start or destination, swaps the user for a pseudonym, publishes to Kafka.</td><td>Traffic needs probes; privacy needs the identity gone before anything is stored.</td><td>Stateless · ~600k batches/s peak</td></tr>
<tr><td>Map edit service</td><td>Stores suggested and approved changes to roads, turn rules, speed limits and places, with versions and review state.</td><td>A wrong one-way can send thousands of cars the wrong way; edits need review and history.</td><td>PostGIS · review queue</td></tr>
<tr><td>Tile service</td><td>The CDN’s origin. Reads pre-built base tiles from object storage. Every minute it renders the small traffic overlay tiles from the latest speeds.</td><td>Base tiles are static files; the traffic layer changes every minute.</td><td>Stateless · merges duplicate misses</td></tr>
<tr class="grp"><td colspan="4">Engines and state</td></tr>
<tr><td>Routing engine</td><td>Holds one landmass’s road graph, its CRP cells and the live metric versions in RAM. Snaps start and end to road edges, runs the CRP query for the chosen metric, returns the best path and 2 alternatives as segment lists.</td><td>Dijkstra on a continent takes seconds; CRP answers in ms and takes new traffic weights every minute.</td><td>C++ · ≥ 256 GB RAM servers · ~10 replicas per region</td></tr>
<tr><td>ETA service</td><td>Times each candidate path: adds the predicted time of every segment at the moment the car will reach it (live speeds near, day-curves later), then applies an ML correction learned from past trips. Keeps all live speeds and curves in RAM.</td><td>The fastest route now may not be fastest in 30 minutes; the model fixes repeat errors (left turns, school zones).</td><td>Model servers · p99 &lt; 50 ms</td></tr>
<tr><td>Customizer</td><td>Every minute reads speed deltas and closures from Kafka, fades stale speeds toward history, recomputes the CRP shortcuts of only the changed cells (bottom-up) and pushes a new <b>metric version</b>, as a diff of those cells, to all routing replicas.</td><td>Keeps routing fresh without rebuilding the graph: only weights change.</td><td>One per landmass × metric · seconds per run · lease in etcd</td></tr>
<tr><td>Kafka</td><td>Pipes between stages: <code>probes.raw</code>, <code>traversals</code>, <code>traffic.speeds</code>, <code>incidents</code>, <code>map.releases</code>.</td><td>Absorbs spikes, keeps one session’s points in order, allows replay after a bug.</td><td>~12 brokers per region · probes kept 24 h</td></tr>
<tr><td>Elasticsearch</td><td>Index of places and addresses, sharded by region. Rebuilt each release; place edits applied live.</td><td>Text, geo and ranking in one query.</td><td>~1B docs</td></tr>
<tr><td>PostGIS</td><td>Map source of truth: road and place features, geometry, tags, edit history.</td><td>Spatial indexes and transactions for editing.</td><td>PostgreSQL + PostGIS · shards by region</td></tr>
<tr class="grp"><td colspan="4">Pipelines: traffic and map build</td></tr>
<tr><td>Map matcher</td><td>Per session, runs an HMM over recent fixes to find the most likely road path. Emits <b>traversals</b>: segment, entry time, travel time.</td><td>GPS is noisy; “nearest road” picks the wrong road at junctions and on stacked roads.</td><td>Flink · keyed by pseudonym</td></tr>
<tr><td>Speed aggregator</td><td>Per segment per minute: median speed of distinct cars, outliers removed, k ≥ 3 cars to publish, blended toward the historical curve when data is thin. Flags sudden jams and likely closures.</td><td>Turns millions of traversals into one number per road.</td><td>Flink · 1-min windows</td></tr>
<tr><td>ETA training</td><td>Weekly: builds historical speed curves (weekday × 15-min slot) and retrains the ETA correction model on finished trips.</td><td>History predicts rush hour; the model learns what segment sums miss.</td><td>Spark + PyTorch</td></tr>
<tr><td>Map build</td><td>Daily: merges sources (OpenStreetMap, licensed data, approved edits), validates, then builds the routing graph and CRP partition, vector tiles, search index and offline packs. Runs golden-route tests before release.</td><td>One versioned, reversible path from “map data” to every serving system.</td><td>Spark · hours per release</td></tr>
<tr class="grp"><td colspan="4">Storage and platform</td></tr>
<tr><td>Object storage</td><td>Tiles, graph releases, offline packs and model files. Immutable, versioned by release.</td><td>Cheap, durable files that the CDN and servers load by key.</td><td>S3 / GCS · last ~10 releases</td></tr>
<tr><td>Bigtable</td><td>Speed history per segment in 5-min buckets.</td><td>Feeds “typical traffic”, model features and debugging.</td><td>Bigtable (or Cassandra) · TTL 90 days</td></tr>
<tr><td>Data lake</td><td>Anonymous traversals and finished-trip summaries (predicted vs actual time).</td><td>Training data with no user ids.</td><td>Parquet · 13 months</td></tr>
<tr><td>Observability <i>(not drawn)</i></td><td>ETA error per city, traffic freshness, route latency, and golden routes run every minute.</td><td>Bad weights show up as bad routes, not as errors.</td><td>Prometheus · OpenTelemetry</td></tr>
<tr><td>Control plane <i>(not drawn)</i></td><td>Pins the live map release and metric version; kill switch to “history only” traffic; feature flags.</td><td>Roll back in seconds without a deploy.</td><td>etcd · audited</td></tr>
</table>

</details>

## 32.5 Data model and storage

<table>
<tr><th>Data</th><th>Store</th><th>Why (not the runner-up)</th></tr>
<tr><td>Road graph + CRP cells (serving)</td><td>RAM, loaded from release files</td><td>Nanosecond edge reads, read-only between releases. <i>Not a graph DB:</i> generic traversals can’t do continental shortest paths in ms.</td></tr>
<tr><td>Map source: features, edits</td><td>PostgreSQL + PostGIS</td><td>Spatial indexes, transactions (a road and its nodes change together), history. <i>Not a document store:</i> edits span many rows.</td></tr>
<tr><td>Tiles, graphs, offline packs</td><td>Object storage + CDN</td><td>Immutable files fetched by key; cheapest per GB. <i>Not a DB:</i> nothing to query.</td></tr>
<tr><td>Live speeds</td><td>RAM in each ETA server and customizer + Kafka compacted topic (keeps the latest speed per segment)</td><td>Both need all of it every minute; 0.8 GB fits. Routers get only the derived weights (a metric version). <i>Not Redis:</i> one ETA walk reads hundreds of segments; network reads would be far too slow.</td></tr>
<tr><td>Speed history</td><td>Bigtable</td><td>Huge append, read by segment + time range. <i>Not PostgreSQL:</i> billions of rows a day.</td></tr>
<tr><td>Places, addresses</td><td>Elasticsearch</td><td>Text + geo + scoring, typo tolerance. <i>Not PostGIS:</i> weak full-text ranking.</td></tr>
<tr><td>Nav sessions</td><td>Redis</td><td>Small, hot, expires on its own. <i>Not Cassandra:</i> nothing worth keeping after the trip.</td></tr>
</table>

**road\_segment** · PostGIS → RAM

PK `segment_id` (stable 64-bit id) · spatial index (GiST) on `geom` · one row per direction

<table>
<tr><td>from_node, to_node</td><td>graph edge</td></tr>
<tr><td>length_m, road_class</td><td>motorway … residential</td></tr>
<tr><td>flags</td><td>toll · ferry · motorway · unpaved · private</td></tr>
<tr><td>free_flow_kmh</td><td>speed with no traffic</td></tr>
<tr><td>profile_ids[7]</td><td>typical day-curve per weekday</td></tr>
</table>

Plus **turn\_restriction** (from, via, to, time window). The build turns these rows into the in-RAM graph.

**traffic.speeds** · Kafka

Key `segment_id` · compacted: latest value per segment

<table>
<tr><td>speed_kmh</td><td>median of distinct cars, last minute</td></tr>
<tr><td>confidence</td><td>0–1; low → lean on history</td></tr>
<tr><td>samples</td><td>distinct cars in the window</td></tr>
<tr><td>at</td><td>window end; older than 10 min → fade to history</td></tr>
</table>

A restarted customizer or ETA server rebuilds speeds by reading the compacted topic. Closures come from `incidents`.

**segment\_speed** · Bigtable

Row `segment_id#yyyymmdd` · GC max-age 90 days

<table>
<tr><td>s:0 … s:287</td><td>one column per 5-min bucket</td></tr>
<tr><td>value</td><td>speed_kmh, samples</td></tr>
</table>

Ids are hashes, so rows spread evenly; one day of one segment is one row.

**nav:{session\_id}** · Redis

Hash · TTL 4 h, refreshed on progress

<table>
<tr><td>route_id, polyline</td><td>the route the phone holds</td></tr>
<tr><td>edge_idx, meters</td><td>progress along it</td></tr>
<tr><td>eta, metric_ver</td><td>last ETA and the weights used</td></tr>
<tr><td>reroutes</td><td>count, for abuse and quality</td></tr>
</table>

**places** · Elasticsearch

`_id` place\_id · index per region · routed by region

<table>
<tr><td>name.*</td><td>names per language</td></tr>
<tr><td>address</td><td>parsed parts: house, street, city…</td></tr>
<tr><td>location, entrances</td><td>geo_point; where to route to</td></tr>
<tr><td>category, popularity</td><td>ranking signals</td></tr>
</table>

**map\_edit · incident · tiles** · mixed

<table>
<tr><td>map_edit</td><td>PostGIS: diff, status, reviewer</td></tr>
<tr><td>incident</td><td>Postgres: segments, start/end</td></tr>
<tr><td>tiles/{rel}/{z}/{x}/{y}</td><td>object key; release in the path</td></tr>
<tr><td>graph/{rel}/{landmass}</td><td>graph + partition files</td></tr>
</table>

<details>
<summary><strong>Show full schemas (PostGIS DDL, Bigtable, Redis, Elasticsearch, Kafka)</strong></summary>

```
-- PostgreSQL + PostGIS: map source of truth (one database per region shard)
CREATE TABLE road_segment (
  segment_id    bigint PRIMARY KEY,          -- stable hash of (way id, node pair, direction)
  from_node     bigint NOT NULL,
  to_node       bigint NOT NULL,
  geom          geometry(LineString, 4326) NOT NULL,
  length_m      real NOT NULL,
  road_class    smallint NOT NULL,           -- 0 motorway … 7 service
  flags         int NOT NULL DEFAULT 0,      -- bits: toll, ferry, motorway, unpaved, private
  free_flow_kmh smallint,
  speed_limit_kmh smallint,
  profile_ids   int[7],                      -- day-curve id per weekday (from ETA training)
  version       int NOT NULL                 -- bumped by every approved edit
);
CREATE INDEX road_segment_geom ON road_segment USING gist (geom);   -- snapping, edit queries
CREATE INDEX road_segment_from ON road_segment (from_node);         -- graph build

CREATE TABLE turn_restriction (
  from_segment bigint NOT NULL, via_node bigint NOT NULL, to_segment bigint NOT NULL,
  kind   text NOT NULL CHECK (kind IN ('no', 'only')),
  days   smallint,                           -- weekday bitmask; NULL = every day
  from_t time, to_t time,                    -- e.g. no left turn 07:00–10:00; NULL = always
  PRIMARY KEY (from_segment, via_node, to_segment));

CREATE TABLE map_edit (
  edit_id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  feature_id   bigint NOT NULL,
  base_version int NOT NULL,                 -- optimistic check: stale base → 409
  diff         jsonb NOT NULL,               -- geometry and tag changes
  status       text NOT NULL CHECK (status IN ('pending','approved','rejected','live')),
  author       text NOT NULL,
  reviewer     text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (reviewer <> author));                -- two-person rule
CREATE INDEX map_edit_pending ON map_edit (created_at) WHERE status = 'pending';

CREATE TABLE incident (
  incident_id  uuid PRIMARY KEY,
  type         text NOT NULL,                -- crash, closure, roadwork, hazard
  geom         geometry(Geometry, 4326) NOT NULL,
  segment_ids  bigint[] NOT NULL,
  starts_at    timestamptz NOT NULL,
  ends_at      timestamptz,                  -- NULL = until cleared; sweeper expires stale ones
  confidence   real NOT NULL,                -- reports + probes + authority
  source       text NOT NULL);
```

```
# Bigtable: segment_speed
row key   : {segment_id}#{yyyymmdd}         # ids are hashes → writes spread over tablets
family s  : columns 0..287 (5-min bucket), value = speed_kmh (2 B) + samples (2 B)
GC policy : max-age 90d

# Redis: nav sessions (one hash per live session)
HSET nav:{s_8f2c} route_id r_77 edge_idx 412 meters 183 eta 1795001234 metric_ver 813 reroutes 1
EXPIRE nav:{s_8f2c} 14400                 # 4 h; refreshed on every progress update

# Kafka topics (partition key → why)
probes.raw      key pseudonym    a session's fixes in order for the matcher · 24 h
traversals      key segment_id   a segment's cars in one aggregator task · 3 days
traffic.speeds  key segment_id   compacted: latest speed per segment, replayable
incidents       key incident_id  closures and slowdowns, with end time
map.releases    key landmass     "release 2026-11-19 ready" → routers, tile service
```

```
// Elasticsearch: places-{region}
{ "mappings": { "properties": {
    "name":     { "properties": { "default": { "type": "text" }, "hi": { "type": "text" } } },
    "address":  { "properties": { "house": { "type": "keyword" }, "street": { "type": "text" }, "city": { "type": "text" } } },
    "location": { "type": "geo_point" }, "entrances": { "type": "geo_point" },
    "category": { "type": "keyword" },   "popularity": { "type": "float" } } } }
```

</details>

## 32.6 API

<table class="api">
<tr><th>Call</th><th>What it does</th><th>Returns</th></tr>
<tr class="grp"><td colspan="3">Map and search (app token or API key)</td></tr>
<tr><td><span class="m get">GET</span><code>/tiles/{release}/{z}/{x}/{y}.mvt</code></td><td>Base vector tile via the CDN; <code>Cache-Control: max-age=31536000, immutable</code></td><td>200 protobuf</td></tr>
<tr><td><span class="m get">GET</span><code>/traffic/{z}/{x}/{y}.mvt?m={minute}</code></td><td>Traffic overlay; minute in the URL, <code>max-age=60</code></td><td>200</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/geocode?q=…&amp;near=lat,lng</code></td><td>Text → places and addresses, ranked</td><td>200 {candidates}</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/reverse?lat=…&amp;lng=…</code></td><td>Point → nearest address</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Routing (app token or API key)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/routes</code></td><td>Origin, destination, ≤ 25 waypoints, mode, <code>depart_at</code> or <code>arrive_by</code>, <code>avoid[]</code>, alternatives</td><td>200 {routes, route_token} · 422 no route · 429</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/matrix</code></td><td>Origins × destinations, ≤ 625 elements (Google’s Routes API uses the same cap)</td><td>200 {durations, distances} · 413</td></tr>
<tr><td><span class="m get">GET</span><code>/v1/offline/regions/{id}</code></td><td>Pack manifest: release, size, delta URLs</td><td>200</td></tr>
<tr class="grp"><td colspan="3">Navigation stream and probes</td></tr>
<tr><td><span class="m ws">WS</span><code>nav.open(route_token)</code></td><td>↑ progress + 5 GPS fixes every 5 s · ↓ ETA, incidents ahead, faster-route offers</td><td>stream</td></tr>
<tr><td><span class="m ws">WS</span><code>nav.reroute(pos, heading)</code></td><td>Off route: new route from the current edge</td><td>route</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/probes</code></td><td>Opted-in background GPS, batched, pseudonymous</td><td>202</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/reports</code></td><td>Crash / closure / hazard; header <code>Idempotency-Key</code></td><td>202</td></tr>
<tr class="grp"><td colspan="3">Ops and editors (SSO)</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/edits</code></td><td>Suggest a change with <code>base_version</code></td><td>201 · 409 stale base</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/edits/{id}:approve</code></td><td>Reviewer ≠ author; goes live in the next build</td><td>200</td></tr>
<tr><td><span class="m post">POST</span><code>/v1/closures</code></td><td>Segments or a line, start, end, reason; <code>Idempotency-Key</code>; hits routing within a minute</td><td>201</td></tr>
</table>

```
POST /v1/routes
{ "origin": { "lat": 12.9716, "lng": 77.5946 }, "destination": { "place_id": "p_blr_airport_t1" },
  "mode": "drive", "depart_at": "now", "avoid": ["tolls"], "alternatives": true }
→ 200 { "routes": [ { "duration_s": 2710, "distance_m": 36400, "eta_source": "ml",
          "polyline": "_p~iF~ps|U_ulLnnqC…", "steps": [ { "maneuver": "turn-left", "road": "MG Road" } ],
          "traffic_spans": [ { "from": 0, "to": 88, "speed": "slow" } ] }, … ],
        "route_token": "rt_9c1…", "metric_version": 813 }   // route_token opens the nav session
```

## 32.7 Flows, step by step

**A. Plan a route (main read path)**

![Flow A: plan a route with live traffic (main read path)](diagrams/case36_source_32_03.svg)

*Directions resolves the place to its entrance, gets CRP paths on the chosen metric from a routing replica, and has the ETA service time them for ranking.*

1. **App or partner → gateway:** `POST /v1/routes`; token and quota checked; passed to **Directions**.
2. **Directions → Search:** a `place_id` becomes its entrance point (not the building centre).
3. **Directions** maps `avoid: tolls` to metric `no_tolls` and picks the landmass shard; ends on two landmasses → 422.
4. **Routing engine** (a replica of that shard): snap both ends to road edges using position and heading; CRP on `no_tolls` v813 → best + 2 alternatives (each ≤ ~25% slower, mostly different roads).
5. **ETA service:** walk each path with segment speeds at arrival time, add the ML correction; Directions ranks. Slow (&gt; 50 ms) → engine ETA, flagged.
6. **Directions:** polyline, steps, traffic colours, and a signed `route_token` that holds the route and the options (like Google’s `routeToken`), so any nav worker can rebuild the session and reroutes keep “avoid tolls”.

<details>
<summary><strong>B. Navigate and reroute</strong></summary>

![Flow B: turn-by-turn navigation, off-route reroute and better-route checks](diagrams/case36_source_32_04.svg)

*The phone guides itself and detects “off route”; the server reroutes through Directions, keeps the session in Redis and checks for faster routes.*

1. **App → nav gateway:** open a stream with the `route_token`. **Navigation service** stores the session in Redis.
2. **Phone:** snaps each GPS fix to the route, speaks turns, sends progress + 5 fixes every 5 s (fixes go on to Probe ingest).
3. **Off route** (&gt; 40 m away for 3 fixes in a row): the phone asks to reroute from its position and heading; Navigation calls Directions with the token’s options; a new route arrives in ~0.3 s.
4. **Every ~2 min:** Directions re-scores the current route against alternatives with the newest weights. Saves ≥ 3 min and ≥ 10% → offer it.
5. **Incident ahead** (from Kafka): push an alert; if the road is closed, push a new route.
6. **No signal:** the phone keeps guiding from the route it holds; on reconnect it resends the token and progress.

</details>

<details>
<summary><strong>C. Live traffic loop</strong></summary>

![Flow C: live traffic loop, phone GPS → segment speeds → new routing weights in ~1–2 min](diagrams/case36_source_32_05.svg)

*From a GPS fix to new routing weights in about a minute or two; only changed cells are re-customized.*

1. **Probe ingest:** drop fixes with poor accuracy or impossible jumps, and fixes within ~500 m of the trip’s start or destination; swap the user for the session pseudonym; publish to `probes.raw`.
2. **Map matcher:** HMM over the session’s recent fixes → traversals (segment, entry time, travel time) on `traversals`; a copy without ids goes to the lake.
3. **Speed aggregator:** per segment and minute, median speed of distinct cars; fewer than 3 cars → blend toward the historical curve; publish only changed segments to `traffic.speeds`; append 5-min buckets to Bigtable.
4. **Customizer:** reads speed deltas and new closures (weight ∞), marks the cells that hold them “dirty”, recomputes their shortcuts level by level, publishes metric version 814. ETA servers apply the same speed deltas in RAM.
5. **Routing replicas** load the new metric beside the old one, then swap a pointer; running queries finish on 813.
6. **Tile service** re-renders traffic tiles for changed areas; the CDN serves them for 60 s.

</details>

<details>
<summary><strong>D. Map release (background)</strong></summary>

1. **Map build** (daily) snapshots PostGIS (approved edits) + source data; validates geometry, connectivity and turn rules.
2. Builds the graph + CRP partition, tiles, search index, offline packs; writes them under a new release id in object storage.
3. **Golden routes:** ~10k known trips must still exist and not get &gt; 20% slower; tile diffs checked for missing areas.
4. **Canary:** 1% of routing replicas load the release; compare ETA error and route failures for an hour.
5. **Roll out** by landmass; publish on `map.releases`; the old release stays on disk for instant rollback.
6. **Weekly, ETA training** rebuilds day-curves and the model from the lake; curve ids ship with the next release, the model through a canary.

</details>

<details>
<summary><strong>E. Traffic pipeline stalls (failure)</strong></summary>

1. Flink falls behind; no new speeds for some segments.
2. **Customizer** ages each live speed on every run: older than 10 min → fade toward the historical curve; older than 20 min → history only. ETA servers do the same.
3. It keeps publishing metric versions (history moves every 15-min slot); alert fires when freshness p95 &gt; 5 min.
4. Routes stay valid, just less traffic-aware; ETAs say “typical traffic”.

</details>

## 32.8 Deep dives

<details>
<summary><strong>A. Shortest paths on a planet-sized graph, with live weights</strong></summary>

> **Example** A drive across a continent: plain Dijkstra explores every node closer than the target, millions of them, and takes seconds. CRP walks real roads only in the start and end cells and crosses every other cell in one hop over a precomputed shortcut, so it answers in milliseconds. When traffic changes, only the shortcuts of the changed cells are recomputed, in about a second.

Dijkstra explores every node closer than the target: on a continent that is millions of nodes and seconds per query. We need milliseconds, ~50k queries/s, and weights that change every minute.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Dijkstra / bidirectional</td><td>Simple, any weights</td><td>Seconds on a continent</td></tr>
<tr><td>A* (straight-line bound)</td><td>Simple; good for short trips</td><td>Weak bound on fastest-time; still slow for long trips</td></tr>
<tr><td>Contraction hierarchies (CH)</td><td>Fastest queries (microseconds to sub-ms)</td><td>New weights = re-contract (minutes to hours)</td></tr>
<tr><td><b>CRP / multi-level overlay ✓</b></td><td>New weights in ~1 s per metric; turn costs; many metrics in RAM</td><td>Queries somewhat slower than CH</td></tr>
<tr><td>Buy a routing API</td><td>No graph to run</td><td>Cost and latency at 50k/s</td></tr>
</table>

- **Three phases:** ① **partition** once per release (hours): cut the graph into cells with few border nodes, 4–5 levels of cells inside cells. ② **customize** per metric: inside each cell, shortest times between its border nodes (a “clique” of shortcuts), bottom-up. ③ **query:** real edges near start and end, shortcuts everywhere else.
- **Proof it works:** CRP was the core of Bing Maps’ routing engine; the paper adds a new metric in under a second. OSRM’s MLD is the same idea: slower queries than CH, much faster traffic updates.
- **Metrics:** fastest, no tolls, no highways, no ferries (and combos), truck. The metric data is a small fraction of the graph, so all live side by side.
- **Turns:** the graph is edge-based (a node per road segment), so a turn ban or a slow left turn is just a missing or costly edge.
- **Shards:** one landmass per replica set: regions joined by road or car ferry (e.g. Afro-Eurasia; North + Central America; South America, as no road crosses the Darién Gap; Australia). Ends on different shards → no driving route.

```
import java.util.*;

/** One-level CRP query. Inside the source and target cells it walks real road edges;
 *  everywhere else it crosses a cell in one hop over a precomputed "clique" shortcut
 *  (boundary node to boundary node). The customizer rebuilds cliques when traffic changes. */
public final class CrpQuery {
    /** adj[v] = {to, seconds} road edges · cell[v] = partition cell of v ·
     *  clique.get(v) = {exitNode, seconds} to the other boundary nodes of v's own cell. */
    public static long seconds(int s, int t, int[][][] adj, int[] cell, Map<Integer, int[][]> clique) {
        long[] dist = new long[adj.length];
        Arrays.fill(dist, Long.MAX_VALUE);
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
        dist[s] = 0;
        pq.add(new long[]{0, s});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int v = (int) top[1];
            if (top[0] > dist[v]) continue;                      // stale queue entry
            if (v == t) return dist[v];
            boolean local = cell[v] == cell[s] || cell[v] == cell[t];
            for (int[] e : adj[v])                               // real road edges, but in a far
                if (local || cell[e[0]] != cell[v])              // cell only those that leave it
                    relax(e[0], dist[v] + e[1], dist, pq);
            if (!local)                                          // cross a far cell in one hop
                for (int[] c : clique.getOrDefault(v, new int[0][]))
                    relax(c[0], dist[v] + c[1], dist, pq);
        }
        return -1;                                               // unreachable
    }

    private static void relax(int u, long d, long[] dist, PriorityQueue<long[]> pq) {
        if (d < dist[u]) { dist[u] = d; pq.add(new long[]{d, u}); }
    }
}
```

Tested: 16,000 random queries on directed grid graphs (one-way streets, long “highway” edges, block and irregular cells) match plain Dijkstra, including after random new weights and re-customization. Production adds more levels, a bidirectional search and reused distance arrays.

</details>

<details>
<summary><strong>B. From GPS points to a speed per road</strong></summary>

> **Example** A car drives on a highway with a service road beside it. “Nearest road” keeps flipping it between the two; the HMM keeps it on the highway, because the chain of roads must connect. At night one slow delivery van is not a jam: with fewer than 3 cars, the speed is blended toward the historical curve.

Phone GPS is typically within 4.9 m in the open, far worse between tall buildings and under bridges. Snapping each point to the nearest road jumps between a highway and its service road. And one slow delivery van is not a jam.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Nearest road per point</td><td>Trivial, stateless</td><td>Wrong at junctions, parallel and stacked roads</td></tr>
<tr><td><b>HMM + Viterbi per session ✓</b></td><td>Uses the sequence: roads must connect; handles noise and gaps</td><td>Needs state per session; a few seconds of delay</td></tr>
<tr><td>Speed = mean of points</td><td>Simple</td><td>One stopped car drags it down</td></tr>
<tr><td><b>Median of distinct cars + history blend ✓</b></td><td>Robust to outliers; stable at night</td><td>Slower to react with few cars</td></tr>
</table>

- **HMM** (Newson &amp; Krumm, 2009): hidden states are candidate road positions within ~50 m of each fix. Emission = how likely the GPS error is (closer = likelier). Transition = how well the road distance between two candidates matches the straight-line distance between the fixes. Viterbi picks the best chain.
- **Aggregate** traversals per segment per 1-min window: median over distinct pseudonyms; drop partial segments and traversals with a long stop (parking, deliveries); publish only if ≥ 3 cars, else blend: `v = w·live + (1−w)·history`, with `w` rising with the car count.
- **Closures from data:** a busy road whose traversals drop to zero while neighbours flow → “probable closure” for the incident service to confirm.
- **Spoofing:** in 2020 an artist pulled 99 phones in a handcart and turned a Berlin street red on Google Maps. Defence: weight cars by device diversity and history, reject walking-pace “cars” where neighbours flow, cap one area’s influence.

</details>

<details>
<summary><strong>C. An ETA that is right 30 minutes from now</strong></summary>

> **Example** A 40-minute trip reaches its last segments 40 minutes from now, when rush hour may have started. So each segment uses the speed predicted for the minute the car gets there: live speed counts most for the next few minutes (`w = e^(−Δt/20 min)`), the historical day-curve later, and the ML model fixes what the sum still misses.

Live speeds describe now. A 40-minute trip reaches the last segments 40 minutes later, when rush hour may have started or ended.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Sum of live segment times</td><td>Simple, fresh</td><td>Wrong for long trips; misses the coming jam</td></tr>
<tr><td>Historical curves only</td><td>Knows rush hour</td><td>Blind to today’s crash</td></tr>
<tr><td><b>Time-dependent blend + ML correction ✓</b></td><td>Live near, history far, model fixes the rest</td><td>A model to train, serve and watch</td></tr>
<tr><td>End-to-end ML only</td><td>Can be most accurate</td><td>Hard to explain; no route geometry</td></tr>
</table>

- **Walk the route in time:** for each segment, predict speed at the minute the car arrives: `w = e^(−Δt/20 min)`, `speed = w·live + (1−w)·curve(slot)`. Slots are in the road’s local time, so DST just works.
- **ML correction:** predicts the error of that sum from features (time, weather, route shape, turn counts, recent error on these roads). Google’s graph neural networks over “supersegments” improved live ETA accuracy by up to 50% in cities such as Berlin and Sydney; Uber’s DeepETA also predicts the routing engine’s error ([#8](#d-ride_hailing)).
- **Fresh history:** weight recent weeks more. Google re-weighted to the last 2–4 weeks when COVID changed traffic.
- **Depart later / arrive by:** route on a “typical traffic” metric for that time window, then run the exact time walk. Arrive-by = a few tries over the departure time.

</details>

<details>
<summary><strong>D. Map tiles</strong></summary>

> **Example** A new map release ships as new URLs (`/tiles/{release}/{z}/{x}/{y}.mvt`), so nothing is ever purged and the CDN caches each tile for a year. The phone styles, labels and rotates the same vector tile in any language. Zoomed in past z15, it just scales the z15 tile (overzoom), so the planet stays about 120 GB.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Raster PNG tiles</td><td>Any client can show them</td><td>One set per style, language and screen density; blurry when rotated</td></tr>
<tr><td>Render on demand</td><td>Always fresh</td><td>CPU on every miss; stampedes after a release</td></tr>
<tr><td><b>Pre-built vector tiles per release ✓</b></td><td>Small; styled, labelled and rotated on the phone; cache forever</td><td>Needs a GPU renderer on the client</td></tr>
</table>

- **Format:** Mapbox Vector Tile: protobuf layers (roads, water, labels) in Web Mercator, path `/{z}/{x}/{y}.mvt`. Zoom z has 4^z tiles (z14 ≈ 268M); Web Mercator stops at ±85.05° latitude.
- **Size:** ~120 GB to z15 (§2). Above z15 the phone **overzooms** (scales the z15 geometry), so we never build z16+.
- **Caching:** the release id is in the URL, so tiles never change; a new release means new URLs, never a purge. Pre-warm the busiest ~1% of tiles before switching.
- **Traffic overlay:** a thin layer of coloured lines, re-rendered each minute only where speeds changed.

</details>

<details>
<summary><strong>E. Navigation and rerouting at scale</strong></summary>

> **Example** Asha misses an exit. After 3 fixes more than 40 m off the route, her phone asks for a reroute from her current edge and gets a new route in about 0.3 s. When a highway closes and 20k sessions would get the same detour, a reroute-load penalty per segment spreads later sessions over other detours.

<table>
<tr><th>Option</th><th>Good</th><th>Bad</th></tr>
<tr><td>Server tracks every fix</td><td>Full control</td><td>3M fixes/s through the decision path; dies with the signal</td></tr>
<tr><td><b>Phone guides, server reroutes ✓</b></td><td>Works in tunnels; server load = reroutes + periodic checks</td><td>Logic in two places; SDK versions differ</td></tr>
</table>

- **Off route:** &gt; 40 m from the route for 3 fixes and heading disagrees → reroute from the current edge, never from the last point on the old route.
- **Better-route checks** every ~2 min, spread with jitter: 3M ÷ 120 s = 25k/s. Offer only if it saves ≥ 3 min and ≥ 10%, so routes don’t flip-flop.
- **Herding:** a highway closes; 20k sessions get the same detour, which then jams. Count reroutes per segment for the next 15 min and add a load penalty, so later sessions spread over other detours.
- **Offline:** packs hold tiles, the routing graph for the region (Valhalla-style: separate tile levels for highways, arterials and local roads) and a small search index; delta updates per release.

</details>

## 32.9 Edge cases

> **Remember:** three ideas handle most of these: **use the sequence, not one point** (HMM, the 3-fix rule), **never trust one car or one report** (≥ 3 cars, several reporters), and **a closure becomes weight ∞ in the next metric** (≤ 1 min). ★ = say these first.

<table class="grouped">
<tr><th>Edge case</th><th>What goes wrong</th><th>What we do</th></tr>
<tr class="grp"><td colspan="3">GPS and map matching</td></tr>
<tr><td>★ GPS jumps between tall buildings</td><td>Wrong road, false reroute</td><td>HMM; drop fixes with accuracy &gt; 50 m; 3-fix rule</td></tr>
<tr><td>Tunnel, no GPS</td><td>Guidance stops; fake “off route”</td><td>Phone moves along the route at the last speed; no reroute inside</td></tr>
<tr><td>Highway above a city road</td><td>Matched to the wrong level</td><td>Transitions must follow connected roads; speed and heading break ties</td></tr>
<tr><td>Phone re-sends a GPS batch</td><td>One car counted twice</td><td>Batch seq per session; matcher drops repeats; speeds count distinct cars</td></tr>
<tr class="grp"><td colspan="3">Start, destination and road rules</td></tr>
<tr><td>Start on the wrong side of a divided road</td><td>Route begins with an illegal U-turn</td><td>Snap with heading; candidates on both carriageways</td></tr>
<tr><td>Destination is an airport or mall</td><td>Driven to the building centre</td><td>Route to the place’s entrance or drop-off point</td></tr>
<tr><td>No left turn 7–10 AM</td><td>Illegal route</td><td>Turn rules with time windows in the edge-based graph</td></tr>
<tr><td>“Avoid tolls” but every route has one</td><td>No answer</td><td>Soft avoid: big penalty, route still returned, toll flagged</td></tr>
<tr><td>Ferry on the route</td><td>Wrong ETA</td><td>Ferry edges carry average wait + crossing time; flagged in steps</td></tr>
<tr class="grp"><td colspan="3">Closures and fake traffic</td></tr>
<tr><td>★ Crash closes a road now</td><td>Cars sent into it</td><td>Closure → weight ∞ in the next metric (≤ 1 min); push reroutes to sessions on it</td></tr>
<tr><td>Fake closure report</td><td>Traffic diverted for nothing</td><td>Needs several reporters or an authority; probes still flowing → reject</td></tr>
<tr><td>99 phones in a handcart</td><td>Fake jam</td><td>Device diversity, walking pace on a car road, cap per area</td></tr>
<tr><td>★ Night: one slow car</td><td>False jam</td><td>k ≥ 3 cars, else blend with history</td></tr>
<tr><td>★ Big closure, 20k reroutes</td><td>Everyone on one detour</td><td>Per-segment reroute load penalty; jittered pushes</td></tr>
<tr class="grp"><td colspan="3">Map versions, time and borders</td></tr>
<tr><td>★ Map release mid-trip</td><td>Segment ids change under a session</td><td>Session keeps its own route geometry; old → new id map; matching by geometry (OpenLR-style)</td></tr>
<tr><td>Route crosses the 180° line</td><td>Polyline wraps the globe</td><td>Unwrapped longitudes in route geometry; tiles split at the line</td></tr>
<tr><td>DST night for history</td><td>Curves an hour off</td><td>Slots in each road’s local time</td></tr>
<tr><td>Disputed border</td><td>Legal trouble in some countries</td><td>Worldview tile variants, chosen by region</td></tr>
<tr><td>Offline pack is old</td><td>Routes on closed roads</td><td>Show “offline, map from date”; delta updates on Wi-Fi</td></tr>
<tr class="grp"><td colspan="3">Map errors and privacy</td></tr>
<tr><td>Cars drive “against” a one-way</td><td>Map data is wrong</td><td>Probe evidence opens an edit for review</td></tr>
<tr><td>Traces off any known road</td><td>Missing new road</td><td>Cluster off-graph traces → candidate road for editors</td></tr>
<tr><td>★ Home and work in traces</td><td>Privacy leak</td><td>Drop fixes near start and destination; rotating pseudonym; k ≥ 3</td></tr>
</table>

## 32.10 Scaling and bottlenecks

> **Remember:** **RAM per routing replica** breaks first, not CPU: add replicas and cut smaller landmass shards. The traffic pipeline, gateways and search scale by adding partitions, nodes and replicas.

<table>
<tr><th>Part</th><th>Hits its limit first</th><th>Fix at 10×</th><th>Fix at 100×</th></tr>
<tr><td><b>Routing</b></td><td><b>RAM per replica</b></td><td>More replicas; smaller landmass shards</td><td>Split continents by CRP top cells; a router per region of cells</td></tr>
<tr><td>Customizer</td><td>Metrics × cells per minute</td><td>Only dirty cells; parallel per cell</td><td>Replicas customize locally (GPU) from speed deltas; fewer metric combos</td></tr>
<tr><td>Traffic pipeline</td><td>Kafka partitions, Flink state</td><td>More partitions; sample probes on busy roads</td><td>Pipelines per region; aggregate on the edge</td></tr>
<tr><td>Nav gateway</td><td>Connections, memory</td><td>More nodes</td><td>Per-region fleets; longer upload batches</td></tr>
<tr><td>Tiles</td><td>CDN egress cost</td><td>Better phone caching; fewer layers at low zoom</td><td>Offline packs for heavy users</td></tr>
<tr><td>Search</td><td>Hot shards (big cities)</td><td>More replicas for hot shards</td><td>Split cities into their own indexes</td></tr>
</table>

- **Hot spots:** rush hour in one metro hits one shard; Kafka keys (segment ids, pseudonyms) spread evenly.
- **Multi-region:** every region keeps full replicas of every landmass graph and gets the same metric versions; probes go to the nearest region, and the speed for a landmass is computed in one home region, then replicated.
- **Cost:** CDN egress for tiles, RAM for graph replicas, and the probe pipeline. Bigger phone caches and offline packs cut the first.

## 32.11 Failures and recovery

> **Remember:** when traffic data fails, routes stay valid (old speeds fade to history); a bad map release or bad weights roll back because the previous one is still loaded; and the phone keeps guiding with no server at all. ★ = say these first.

<table class="grouped">
<tr><th>What fails</th><th>Users see</th><th>How we notice</th><th>Fix</th></tr>
<tr class="grp"><td colspan="4">Routing and traffic</td></tr>
<tr><td>Routing replica crashes</td><td>One slow retry</td><td>Health checks</td><td>Directions retries another replica; replacement maps release files (minutes)</td></tr>
<tr><td>Landmass shard overloaded</td><td>Slow routes</td><td>p99, queue depth</td><td>Shed partner matrices first; cache hot routes; add replicas</td></tr>
<tr><td>★ Traffic pipeline stalls</td><td>Less accurate ETAs</td><td>Freshness p95 &gt; 5 min</td><td>Customizer fades old speeds to history; routes stay valid</td></tr>
<tr><td>★ Bad speed batch (all 0 km/h)</td><td>Absurd routes</td><td>Sanity checks: share changed, mean shift</td><td>Customizer rejects it; kill switch → history only</td></tr>
<tr><td>Customizer dies</td><td>Weights freeze</td><td>Metric version age</td><td>Standby takes the lease; routers keep the last version</td></tr>
<tr><td>ETA model down</td><td>Slightly worse ETAs</td><td>Error rate, timeouts</td><td>Engine ETA, flagged <code>eta_source=engine</code></td></tr>
<tr class="grp"><td colspan="4">Map data and tiles</td></tr>
<tr><td>★ Bad map release (bridge missing)</td><td>Detours, “no route”</td><td>Golden routes, canary error rate</td><td>Block release; or roll back to the previous one (still on disk)</td></tr>
<tr><td>CDN outage</td><td>Blank map areas</td><td>Edge errors, RUM</td><td>Second CDN; phones keep cached tiles</td></tr>
<tr><td>Origin stampede after a release</td><td>Slow first loads</td><td>Origin QPS</td><td>Pre-warm; merge duplicate misses; old release URLs keep working</td></tr>
<tr class="grp"><td colspan="4">Regions, gateways and sessions</td></tr>
<tr><td>★ Region outage</td><td>Brief API errors</td><td>Health checks</td><td>GeoDNS to the next region; phones keep guiding; sessions resume by token</td></tr>
<tr><td>Nav gateway node dies</td><td>Stream drops</td><td>Connection count</td><td>Phone reconnects with session id; state in Redis</td></tr>
<tr><td>Redis loses sessions</td><td>None, mostly</td><td>Cluster alert</td><td>Phone resends route_token + progress; session rebuilt</td></tr>
<tr class="grp"><td colspan="4">Bad input</td></tr>
<tr><td>Probe flood or spoofing</td><td>Fake jams</td><td>Per-device rates, anomaly scores</td><td>Rate limits; quarantine the area’s speeds; history for it</td></tr>
<tr><td>Poison probe batch</td><td>Matcher task stuck</td><td>Same offset retried</td><td>Skip to a dead-letter topic after one retry</td></tr>
</table>

## 32.12 Security, privacy and observability

> **Remember:** traffic data never knows who drove (a pseudonym per session, trip ends dropped, ≥ 3 cars per speed), and every route carries its release and metric version, so a bad route can be replayed exactly.

<table>
<tr><th>Concern</th><th>What we do</th></tr>
<tr><td>Access</td><td>App tokens for users; API keys with per-key quotas and referrer/app checks for partners; SSO and roles for editors and ops; reviewer ≠ author for edits and closures.</td></tr>
<tr><td>Location privacy</td><td>Probes carry a pseudonym that lives one session and rotates every ~15 min on long drives; fixes within ~500 m of the start and destination are dropped (Apple likewise blurs where a route starts); raw fixes deleted within 24 h; only traversals without ids reach the lake; a speed is published only from ≥ 3 cars.</td></tr>
<tr><td>User data</td><td>Saved places and history are opt-in and deletable; logs truncate routes.</td></tr>
<tr><td>Abuse</td><td>Tile scraping (rate limits), fake reports (reputation), probe spoofing (§8B), vandal edits (review, rollback).</td></tr>
<tr><td>Encryption</td><td>TLS everywhere; KMS at rest; partner keys in a secrets manager.</td></tr>
</table>

<table>
<tr><th>Is it healthy? (SLI)</th><th>Target (SLO)</th></tr>
<tr><td>Route latency</td><td>p99 &lt; 500 ms</td></tr>
<tr><td>Traffic freshness (probe → weights)</td><td>p95 &lt; 2 min</td></tr>
<tr><td>Median ETA error (finished trips)</td><td>&lt; 5% per city</td></tr>
<tr><td>Tile latency from the CDN</td><td>p99 &lt; 100 ms</td></tr>
<tr><td>Navigation stream availability</td><td>99.99%</td></tr>
</table>

Watch: ETA error by city and hour, metric version age, golden-route results, reroute rate (a spike = bad data), “no route” rate, probe volume per region, CDN hit rate. Every route response carries the release and metric version, so a bad route can be replayed exactly.

## 32.13 Trade-offs and alternatives

> **Remember:** we accept slightly slower queries (CRP instead of contraction hierarchies, which answer faster but need minutes to hours to take new weights) to get new traffic weights every minute, and we put guidance on the phone so navigation works without signal.

<table>
<tr><th>Decision</th><th>We chose</th><th>Instead of</th><th>Why</th></tr>
<tr><td>Routing</td><td>CRP (multi-level)</td><td>Contraction hierarchies</td><td>Traffic every minute needs fast re-weighting</td></tr>
<tr><td>Graph layout</td><td>Landmass shard, replicated</td><td>One graph split across servers</td><td>No cross-server queries; RAM is affordable</td></tr>
<tr><td>Traffic in queries</td><td>Metric version per minute</td><td>Live lookup per edge</td><td>Consistent weights inside one query; no network reads</td></tr>
<tr><td>Map matching</td><td>HMM per session</td><td>Nearest road</td><td>Correct at junctions and stacked roads</td></tr>
<tr><td>ETA</td><td>Time-dependent blend + ML</td><td>Live sum only</td><td>Long trips meet future traffic</td></tr>
<tr><td>Tiles</td><td>Pre-built vector</td><td>Raster / on demand</td><td>Small, any style, cached forever</td></tr>
<tr><td>Navigation</td><td>Phone guides, server reroutes</td><td>Server tracks every fix</td><td>Works without signal; ~100× fewer server calls</td></tr>
<tr><td>Build vs buy</td><td>Own engine</td><td>A routing API</td><td>Cost and control at 50k queries/s</td></tr>
</table>

<table>
<tr><th>v1: start simple</th><th>v2: add at scale</th></tr>
<tr><td>OpenStreetMap data, OSRM or Valhalla with historical speeds only, vector tiles from a provider, Pelias for search, one region</td><td>The probe pipeline and per-minute customization, ML ETAs, own tiles and worldviews, offline packs, partner APIs and multi-region</td></tr>
</table>

## 32.14 Follow-ups to expect

> 9 likely questions, each with a one- or two-sentence answer.

<table>
<tr><th>If they ask…</th><th>Say</th></tr>
<tr><td>“Why not just A*?”</td><td>A* needs a lower bound on remaining time; straight-line distance at top speed is weak, so it still explores millions of nodes on long trips. Fine inside a city, too slow for a continent.</td></tr>
<tr><td>“CH vs CRP in one line?”</td><td>CH: fastest queries, slow to change weights. CRP: slightly slower queries, new weights in about a second. Customizable CH (CCH) also re-weights fast; plain CH suits walking and cycling, where weights rarely change.</td></tr>
<tr><td>“How do you pick alternatives?”</td><td>Via-node method: candidates through other nodes, kept if ≤ ~25% slower, mostly different roads, and with no silly local detours.</td></tr>
<tr><td>“Public transit?”</td><td>A different problem: timetables, not weights. Use a timetable algorithm (e.g. RAPTOR) on GTFS data, with walking legs from the foot graph.</td></tr>
<tr><td>“Truck routing?”</td><td>Another metric: height, weight and hazmat limits become missing edges; customize it like any other.</td></tr>
<tr><td>“EV routing?”</td><td>Battery charge becomes a constraint; the route may add charger stops.</td></tr>
<tr><td>“How do you find map errors?”</td><td>Probes: cars driving “against” a one-way, traces off any road, a turn never taken. Each opens an edit for review.</td></tr>
<tr><td>“Ride-hailing wants a 25 × 25 driver-to-pickup matrix. How?”</td><td>Not 625 point-to-point queries: one search per origin stops once all 25 destinations are settled, so 25 searches. Matrices run in a lower-priority pool, so a partner batch can’t starve app routes. See <a href="#d-ride_hailing">#8 Ride-hailing</a> and <a href="#d-food_delivery">#28 Food delivery</a>.</td></tr>
<tr><td>“How do you know the ETA is good?”</td><td>Every finished trip logs predicted vs actual. Track median error by city and hour; alert on drift; retrain weekly.</td></tr>
</table>

<details>
<summary><strong>Revision: the whole interview board on one page</strong></summary>

What your whiteboard should look like at the end of the round. The circled numbers are the order you draw it in. Click to enlarge.

![Interview whiteboard: maps](diagrams/case36_source_32_06.svg)

*Interview board: requirements, estimates and API on the left; the architecture and the route request plus the live-traffic loop in the middle; data model, deep dives and failures on the right.*

</details>

Sources: [Microsoft Research: Customizable Route Planning](https://www.microsoft.com/en-us/research/publication/customizable-route-planning-in-road-networks/) · [OSRM: traffic updates, MLD vs CH](https://github.com/Project-OSRM/osrm-backend/wiki/Traffic) · [OSRM: memory requirements](https://github.com/Project-OSRM/osrm-backend/wiki/Disk-and-Memory-Requirements) · [Newson &amp; Krumm: HMM map matching](https://www.microsoft.com/en-us/research/publication/hidden-markov-map-matching-noise-sparseness/) · [DeepMind: traffic prediction with GNNs](https://deepmind.google/discover/blog/traffic-prediction-with-advanced-graph-neural-networks/) · [Google Maps 101: traffic and routes](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/) · [Protomaps: planet tile build size](https://docs.protomaps.com/basemaps/downloads) · [Apple Maps &amp; Privacy](https://www.apple.com/legal/privacy/data/en/apple-maps/)

<!-- source-case-end:d-maps -->

---

## Key Takeaways

```
SYSTEM DESIGN PART 2 — SEARCH, GEO, FEEDS & MEDIA
═══════════════════════════════════════════════════════════════
Every design here applies the Ch 35 Part A playbook: clarify →
estimate → architecture → critical path → data model → scaling →
failures → ONE deep LLD crux → follow-ups.

THE META-LESSON
  • Read-heavy systems PRECOMPUTE: move work off the hot path
    (offline pipelines, fan-out-on-write, transcode-then-cache).
  • Start simple; find the bottleneck; preserve an invariant.
    Data structures help, but a box name is not a correctness proof.
  • Name what you sacrificed (CAP/PACELC): freshness, exactness,
    durability of ephemeral data — in exchange for latency/scale.

5 · AUTOCOMPLETE (trie + precomputed top-K)
  • Trie sharded by prefix; each node caches its top-K → serving
    is O(prefix length + candidate count), not a subtree scan.
  • Split offline popularity mining from online read-only serving.
  • Global locale/policy-keyed candidates; private user reranking.
  • Snapshot swap is per replica; budget old+new on each replica.
  • Debounce delay is separate from request-response latency.
  • Crux: node layout + cross-shard top-K merge + memory math.

6 · WEB CRAWLER (URL frontier + Bloom dedupe)
  • Frontier = front queues (priority) + back queues (per-host
    order) + busy host token + heap (the politeness clock).
  • Bloom filter for seen-URLs (GB, not TB); sim-hash for near-dups.
  • Recrawls bypass discovery seen-set, not host admission.
  • Slow/crashed fetches retain ownership until safe recovery.
  • Crux: the two-level frontier; Bloom-filter seen-set at scale.

7 · PROXIMITY / NEARBY (geohash vs quadtree vs S2)
  • "Within R km" = complete region cover + exact-distance refine.
    Nine cells suffice only when the geometry proves coverage.
  • Geohash = simplest; quadtree = density-adaptive; S2 = sphere-
    native + range-shardable; choose by workload and geography.
  • Exact k-NN stops by unvisited distance bounds, not point count.
  • Moving dots → in-memory grid, last-write-wins, TTL (not a DB).
  • Crux: the three indexes + the radius-search algorithm.

8 · RIDE-HAILING (grid + atomic claim)
  • Location writes ~1M/s → RAM grid, LWW; matches ~350/s (1.4k peak)
    → strong consistency.
  • No double-dispatch: current offer epoch + expiry + driver/trip
    transaction. Cache SET NX alone is not durable ownership.
  • Release only matching owner tokens; accepted trips do not TTL out.
  • Trip = explicit state machine; surge = supply/demand per cell.
  • Crux: matching loop + atomic claim (one driver, one trip).

9 · NEWS FEED (push vs pull vs HYBRID)
  • Reads ≫ writes → precompute (push) for normal users; the
    celebrity hot key motivates pull-on-read at this workload.
  • Posts are authoritative; caches are bounded derived state.
  • Tuple cursors handle ties; ranked pages need fixed snapshots.
  • Read = your pushed feed ∪ pulled celeb posts → rank.
  • Crux: the hybrid fan-out decision, proven with follower math.

10 · VIDEO STREAMING (transcode + ABR)
  • Encoders force aligned closed-GOP boundaries; durable segments
    first, rendition playlists next, public master manifest last.
  • ABR: dumb cacheable files + smart client; player switches
    rendition per segment by measured bandwidth (HLS/DASH).
  • ABR cannot survive an outage longer than the buffer.
  • Ladder storage = sum of applicable bitrates × duration.
  • CDN byte-hit ratio is measured; exact event counts can be batched.
  • Crux: parallel transcode pipeline + manifest/segment model.

11 · FILE SYNC (chunk + dedupe + delta sync)
  • Split metadata (txn DB: file→[chunkHash], versions) from blocks
    (content-addressed object store) — that split IS the design.
  • Delta sync: transfer ONLY changed chunks (both up and down).
  • Scoped, authorized dedupe; content hashes are not access rights.
  • Base-version + idempotency checks; all committed blocks durable.
  • GC needs zero refs AND no live upload pins, with generation fencing.
  • Conflicts → keep-both copies, not silent last-writer-wins.
  • Crux: chunking + content-hash dedupe + delta-sync flow.

12 · URL SHORTENER (warm-up)
  • Seven base62 chars hold ~42 bits; full Snowflake may need 11.
  • Capacity != random collision probability != unpredictability.
  • Conditional create arbitrates aliases in the same namespace.
  • 100:1 read:write → cache-first; redirect in <50 ms.
  • Check expiry on cache hits too. HTTP cache headers, not only
    301/302, control reuse; tracking baseline = 302 + no-store.
  • Crux: ID generation + the 301/302 decision.

RECURRING PATTERNS TO DERIVE
  • Precompute to bound hot-path work (feed, autocomplete).
  • Approximate at scale: Bloom (membership), sim-hash (near-dup),
    HyperLogLog (unique counts), count-min (heavy hitters).
  • In-memory + last-write-wins for high-rate ephemeral data
    (locations); durable + atomic for the small valuable path.
  • Content-addressing gives identity; authorization and commit
    idempotency still require their own checks.
  • CDN + immutable segments/objects = affordable global delivery.
  • Region cover + refine for radius; distance bounds for exact k-NN.
```

**Where to go next:** Part 1 (**Ch 35**) for real-time & communication (notifications, chat,
video conferencing, collaborative editing) and the universal **Part A playbook**; Part 3
(**Ch 37**) for scale/infra/money designs (rate limiter, Snowflake IDs, top-K, leaderboard,
distributed cache, job scheduler, payments, KV store, booking and trading). Part 4 ([Ch 41](#content/41_system_design_cases_ai)) covers AI serving, RAG, recommendations and agents. The general
theory these case studies assemble lives in **Ch 23** (foundations & protocols), **Ch 24** (data
& distributed systems), **Ch 25** (operations & the Instagram worked example), and **Ch 26** (ML
system design).
