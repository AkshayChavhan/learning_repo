# System Design: Interview Revision

One file to re-read before a design interview: the method, the building blocks, the trade-offs, and six worked designs.
Interviewers grade **how you think**, not how many boxes you draw. Every choice needs both halves: what it solves and what it breaks.

## 🗺️ Map <a id="map"></a>
```text
   METHOD                 TRAFFIC                DATA
   clarify ──┐            DNS / CDN ─┐           SQL / NoSQL ─┐
   estimate ─┤            balancer ──┤           replicas ────┤
   API ──────┤            gateway ───┤           sharding ────┤
   deep dive ┤            cache ─────┤           consistency ─┤
             \                       \                        \
              ─────────────────────►   SYSTEM DESIGN   ◄──────────────
             /                       /                        /
   queues ───┤            retries ───┤           shortener ───┤
   pub/sub ──┤            idempotent ┤           limiter, chat┤
   workers ──┤            breakers ──┤           feed, notify ┤
   events ───┘            metrics ───┘           file storage ┘
   ASYNC                  RELIABILITY            WORKED DESIGNS
```

| Part | Sections |
|---|---|
| Method | [1 Framework](#s1) · [2 Clarifying](#s2) · [3 Estimation](#s3) |
| Traffic | [4 Scaling](#s4) · [5 Load balancing](#s5) · [6 Gateway & proxy](#s6) · [7 Caching](#s7) · [8 CDN](#s8) |
| Data | [9 Choosing a DB](#s9) · [10 Scaling a DB](#s10) · [11 Consistent hashing](#s11) · [12 Consistency & CAP](#s12) · [13 IDs](#s13) |
| Communication | [14 API styles](#s14) · [15 Queues](#s15) · [16 Microservices](#s16) |
| Reliability | [17 Failure handling](#s17) · [18 Idempotency](#s18) · [19 Rate limiting](#s19) · [20 Auth & security](#s20) · [21 Observability](#s21) |
| Designs | [22 URL shortener](#d1) · [23 Rate limiter](#d2) · [24 Chat](#d3) · [25 News feed](#d4) · [26 Notifications](#d5) · [27 File storage](#d6) |
| Wrap up | [28 Patterns](#s28) · [Estimation exercises](#code) · [Q&A](#qa) · [Traps](#traps) · [Checklist](#check) |

## ⚡ 10-minute revision <a id="ten"></a>
1. Steps: **clarify 5 → estimate 5 → API 5 → boxes 10-15 → deep dive 10-15 → bottlenecks 5 → 60 s summary**.
2. Test for any question: **will the answer change my design?** If not, state the assumption.
3. Four non-functional questions: **how many users and growth, read or write heavy, what can't be lost, how fast**.
4. **Per day ÷ 86,400 = per second.** 1M/day ≈ 12/s. 1B/day ≈ 12,000/s. Peak ≈ ×3.
5. Every number ends with a **"so what"**.
6. **Stateless servers** scale horizontally. Put state in a DB, cache or token.
7. Scale in order: measure → cache → read replicas → async → shard.
8. **Cache-aside** is the default. Know TTL, eviction, stampede, hot key.
9. "A cache is a **performance layer, not the source of truth**." Lost cache = slow, not wrong.
10. Immutable data is the easiest to cache.
11. **CDN** = cache of HTTP responses near the user.
12. **Replication** scales reads and gives failover. **Sharding** scales writes and storage.
13. **Consistent hashing** moves about 1/N of keys when a node joins, not nearly all.
14. **CAP**: in a partition pick C or A. **PACELC**: otherwise pick latency or consistency.
15. **Queue** = smooth spikes, decouple, retry. Cost: delay, duplicates, ordering.
16. Real delivery is **at-least-once**, so consumers must be **idempotent**.
17. **Idempotency key** makes a retried POST safe.
18. Retry with **exponential backoff + jitter**, plus a **timeout** and a **circuit breaker**.
19. **Token bucket**: burst size + refill rate, tiny memory. Reject with **429 + Retry-After**.
20. **Outbox pattern** fixes "saved to DB but event lost".
21. **Saga** = local transactions plus compensations.
22. News feed: **fan-out on write** for most, **on read** for celebrities.
23. Chat: **WebSocket** + a connection registry + stored messages.
24. Files: **bytes to object storage** through presigned URLs, **metadata in a DB**.
25. Observability = **metrics, logs, traces**. Watch **p95/p99**, not averages.

## 1. The interview framework 🔥 <a id="s1"></a>
| Step | Time | Output | Say |
|---|---|---|---|
| **1 Clarify** | 5 | 3-4 features in, rest out | "I'll do X and Y, skip Z. OK?" |
| **2 Estimate** | 5 | rates, storage, read:write | "So it's read-heavy" |
| **3 API + data** | 5 | 3-5 calls, main tables | "These calls need these lookups" |
| **4 High level** | 10-15 | boxes that work end to end | "This simple version works. Now let's find what breaks." |
| **5 Deep dive** | 10-15 | 1-2 hard parts | "The hard part is…" |
| **6 Bottlenecks** | 5 | failures, 10× growth | "First to break is…" |
| **Summary** | 1 | recap with trade-offs | |

| Rewarded | Punished |
|---|---|
| narrowing a vague problem | drawing before asking |
| both halves of a trade-off | naming tools without a reason |
| talking while designing | silent drawing |
| taking a hint and adjusting | defending |
| the simplest thing that meets the numbers | over-engineering, running out of time |

## 2. Clarifying questions 🔥 <a id="s2"></a>
| Type | Asks | Example (ticket booking) |
|---|---|---|
| Functional / scope | what does it do? | only booking, or event creation too? |
| Scale | how many, how bursty? | 10M arrive when sales open |
| Hard part | the special rule | is a seat held during checkout? how long? |
| Features | needed flows | search, or direct link? |

Non-functional: **scale, latency, availability, consistency, durability, security, cost**.
- Never ask "SQL or NoSQL?" (your decision) or "should it scale?" (always yes).
- Every "yes" must add or remove work you can name.
- Use the answer. Don't ask, hear "10,000 users", then build for a billion.

## 3. Estimation 🔥 <a id="s3"></a>
| Shortcut | Value |
|---|---|
| seconds/day | 86,400 (round to 10⁵) |
| 1M/day | ≈ 12/s |
| 100M/day | ≈ 1,160/s |
| 1B/day | ≈ 11,600/s |
| KB, MB, GB, TB, PB | 10³, 10⁶, 10⁹, 10¹², 10¹⁵ |
| storage | items/day × size × 365 × years × replicas |
| bandwidth | requests/s × response size |
| concurrency | requests/s × seconds each (**Little's law**) |
| hot cache | about 20% of data serves about 80% of reads |

| Rough latency | Order |
|---|---|
| RAM | 100 ns |
| SSD random read | 20-100 µs |
| same data centre round trip | 0.5 ms |
| HDD seek | 10 ms |
| cross-continent round trip | 100-200 ms |

| Availability | Downtime/year |
|---|---|
| 99% | 3.65 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 min |
| 99.999% | 5.3 min |

**Series multiplies down:** three 99.9% services in a row = 99.7%. **Parallel improves:** two independent 99% copies = 99.99%.

## 4. Scaling 🔥 <a id="s4"></a>
| | Vertical (bigger) | Horizontal (more) |
|---|---|---|
| Effort | easy | needs balancing, stateless app |
| Limit | largest machine | very high |
| Failure | single point | survives a node loss |
| Use first for | databases | app servers |

```text
 1 box → split DB out → balancer + N stateless apps → cache + CDN → read replicas → queue + workers → shards → regions
```
**Stateless** = any server can handle any request. Sessions go to Redis or a signed token, uploads to object storage.
**Autoscale** on CPU, request rate or queue length. It reacts late, so keep headroom for spikes.

## 5. Load balancing 🔥 <a id="s5"></a>
Spreads requests over healthy servers.

| | L4 | L7 |
|---|---|---|
| Sees | IP, port, TCP/UDP | HTTP path, headers, cookies |
| Speed | faster | slower, smarter |
| Can | forward connections | route `/api`, end TLS, retry |

| Algorithm | Use |
|---|---|
| Round robin | equal servers, similar requests |
| Weighted | different sizes |
| **Least connections** | long or uneven requests |
| IP / consistent hash | stickiness, cache locality |
| Power of two choices | pick 2 at random, use the less busy |

- **Health checks:** liveness = restart me, readiness = send me traffic.
- The balancer itself must be redundant (active-passive pair, DNS or anycast).
- **Sticky sessions** unbalance load and lose state when a server dies.
- WebSockets stay put, so new servers get little traffic until clients reconnect. Use connection draining on deploy.

## 6. Reverse proxy and API gateway ⭐ <a id="s6"></a>
```text
 client ──► API gateway ──► load balancer ──► orders service × 3
            auth, limits, routing, logs       (which copy)
```

| | Gateway | Load balancer | Reverse proxy |
|---|---|---|---|
| Knows | your API | servers | HTTP |
| Chooses | which **service** | which **copy** | forwards, caches, ends TLS |

Gateway jobs: **authentication, rate limiting, routing, logging, TLS, response caching**.
Gotchas: run several copies, expect one extra hop, keep **business logic out**.
**BFF** (backend for frontend) = one gateway per client type. A **forward proxy** stands for clients, a reverse proxy for servers.

## 7. Caching 🔥 <a id="s7"></a>
```text
 browser → CDN → gateway → in-process → Redis → DB buffer → disk
 (closer to the user = faster, but harder to invalidate)
```

| Strategy | Flow | Good / bad |
|---|---|---|
| **Cache-aside** | app checks cache, on miss reads DB, fills | default, simple / first read slow, can be stale |
| Read-through | cache loads itself | clean app / needs support |
| **Write-through** | write cache and DB together | fresh / slower writes |
| **Write-back** | write cache, DB later | fast writes / **data loss** if cache dies |
| Write-around | write DB only | no junk in cache / next read misses |

| Problem | What | Fix |
|---|---|---|
| **Stampede** | hot key expires, thousands hit DB | single-flight lock, early refresh, serve stale |
| **Avalanche** | many keys expire together | add **jitter** to TTL |
| **Penetration** | keys that don't exist | cache the "not found", **Bloom filter** |
| **Hot key** | one key hit by millions | in-process copy, replicate key with suffixes |
| **Stale** | DB changed | TTL + delete on write |
| Big key | huge value | split or compress |

- On update: **write DB, then delete the cache key**. Deleting is safer than setting, though a small race remains, so keep a TTL.
- Eviction: **LRU** (recent), **LFU** (frequent), TTL, FIFO. Redis defaults to **`noeviction`**: set `allkeys-lru` (or similar) for a cache.
- Don't cache: fast-changing, rarely reused, or must-be-exact data.
- Redis types: string, hash, list, set, **sorted set** (leaderboard), stream, bitmap, HyperLogLog (approximate unique count).
- Hit ratio maths: 11,600 reads/s at 90% hits leaves 1,160 on the DB. At 99% it leaves 116.

## 8. CDN ⭐ <a id="s8"></a>
```text
 user (Mumbai) ──► edge (Mumbai) ── HIT ──► served in ~20 ms
                       └─ MISS ──► regional shield ──► origin (Virginia) ~200 ms
```
Finds the nearest edge by **GeoDNS** or **anycast**. Cache rules come from `Cache-Control` and `ETag`.

| | Push | Pull |
|---|---|---|
| Who fills | you upload | edge fetches on first miss |
| Good for | few large files | most sites |

- Stale files: **versioned URLs** (`app.9f2c.js`) beat purging.
- `s-maxage` is for shared caches. `private` keeps personal pages out. `stale-while-revalidate` hides slow refreshes.
- Never cache a per-user response under a shared key.
- **CDN vs Redis:** HTTP responses near the **user** vs data objects near the **app**.

## 9. Choosing a database 🔥 <a id="s9"></a>
| Need | Choose | Why |
|---|---|---|
| relations, transactions | PostgreSQL / MySQL | ACID, joins |
| key → value at scale | DynamoDB, Redis | simple lookup |
| huge append writes by key | Cassandra | LSM tree, wide rows |
| nested, varied documents | MongoDB | read whole aggregate |
| text search | Elasticsearch | inverted index |
| images, video, backups | **object storage** (S3) | cheap, durable |
| analytics | ClickHouse, BigQuery | columnar |
| time series | TimescaleDB, Prometheus | time-ordered, retention |
| relationships many hops | Neo4j | traversals |
| similarity | vector index | nearest neighbours |

**B-tree** engines favour reads. **LSM** engines (memtable → SSTables → compaction) favour writes.
**Say:** "Single key to single value, no joins, so X." "NoSQL because scale" names a tool without a reason.

## 10. Scaling a database 🔥 <a id="s10"></a>
```text
 indexes/query fix → bigger box → cache → read replicas → split by feature → shard
```

| Replication | Gain | Cost |
|---|---|---|
| async | fast writes | lag, possible loss at failover |
| sync | no loss of acked writes | latency, stalls if replica is down |
| semi-sync | at least one replica has it | middle |

**Replication lag** problems: can't see own write (**read from primary after write**), values going back in time (**pin user to one replica**).

| Shard by | Pro | Con |
|---|---|---|
| range | range scans | hot range |
| **hash** | even | range scans scatter |
| directory | flexible moves | extra lookup, must be HA |
| geo / tenant | locality, isolation | big tenants |

Sharding costs: cross-shard joins, transactions, unique constraints, rebalancing, hot shards. Good key: **high cardinality, even traffic, in most queries**.
Hot shard fix: split it, add a salt suffix (then read all suffixes), or give a celebrity its own shard.
**Federation** = split by feature (users DB, orders DB). **CQRS** = separate write model and read model.

## 11. Consistent hashing ⭐ <a id="s11"></a>
`hash(key) % N` remaps nearly everything when N changes. **Consistent hashing** puts nodes and keys on a ring. A key belongs to the next node clockwise.
```text
            A
         k1   k2          add node D between C and A:
       C          B       only keys in that arc move
         k4   k3
```
Measured with 10,000 keys, 4 → 5 nodes (MD5):
```text
hash % N                 79.06% of keys moved
ring, 100 virtual nodes  20.42% of keys moved     (ideal 1/5 = 20%)
ring, 1 point per node   load per node: 4504 / 2675 / 2634 / 187    ← very uneven
ring, 100 points each    load per node: 2526 / 2516 / 2496 / 2462
```
**Virtual nodes** even out load and spread a dead node's keys over everyone. Used by Cassandra and Dynamo-style stores. Redis Cluster uses **16,384 fixed hash slots** instead.

## 12. Consistency, CAP, PACELC 🔥 <a id="s12"></a>
| Model | Promise | Example |
|---|---|---|
| **Strong / linearizable** | every read sees the latest write | bank balance, locks |
| **Causal** | replies never appear before the question | comments |
| **Read-your-writes** | you see your own changes | profile edit |
| **Monotonic reads** | never go back in time | timelines |
| **Eventual** | copies agree if writes stop | like counts, DNS |

```text
 CAP:     Partition happens → refuse/wait (C) or answer maybe-stale (A)
 PACELC:  if P → A or C;  Else → L (latency) or C
 Quorum:  N copies, W acks, R reads.  R + W > N → sets overlap    (N=3, W=2, R=2)
```
- "CA" isn't a real choice for a distributed system, because networks do split.
- R + W > N overlaps but isn't full linearizability by itself (concurrent writes, sloppy quorums).
- Conflict resolution: **last write wins** (loses data, clock skew), **version vectors**, **CRDTs**, app merge.
- **Consensus** (Raft, Paxos) elects leaders and agrees on a log: needs a **majority**, so 5 nodes survive 2 failures.
- **Split brain** = two leaders. Prevent with majority + **fencing tokens**.
- Choose per feature: payments strong, like counter eventual.

## 13. Unique IDs ⭐ <a id="s13"></a>
| Option | Good | Bad |
|---|---|---|
| DB auto increment | simple | single writer, guessable |
| **Counter + blocks** | no collisions, few calls | gaps after a crash (fine) |
| UUID v4 | no coordination | 128 bit, random inserts |
| **UUID v7** | no coordination, sortable | 128 bit |
| **Snowflake** | 64 bit, time sortable | clock must not go back |

```text
 Snowflake: | 1 unused | 41 bits ms (~69 years) | 10 bits machine (1024) | 12 bits seq (4096/ms) |
```
Base62 gives short text: 62⁶ ≈ 56.8 billion, 62⁷ ≈ 3.5 trillion. It's URL-safe, unlike standard base64 (`+ / =`).

## 14. API and real-time styles 🔥 <a id="s14"></a>
| | REST | GraphQL | gRPC | Webhook |
|---|---|---|---|---|
| Shape | resources over HTTP | one endpoint, client picks fields | binary RPC, HTTP/2 | server calls you |
| Best | public APIs | varied UIs | internal services | event callbacks |
| Weak | over/under-fetching | caching, costly queries, N+1 | browser support | retries, signature checks |

| Real time | Direction | Use |
|---|---|---|
| Polling | client asks repeatedly | simple, wasteful |
| Long polling | request held open | fallback |
| **SSE** | server → client over HTTP, auto reconnect | feeds, LLM streaming |
| **WebSocket** | both ways | chat, games |

REST habits: nouns, right methods, status codes, **cursor pagination**, versioning, idempotency keys.

| Code | Meaning | Code | Meaning |
|---|---|---|---|
| 200 / 201 / 202 / 204 | OK / created / accepted / no content | 409 | conflict |
| 301 / 302 | permanent / temporary redirect | 422 | invalid content |
| 304 | not modified | 429 | too many requests |
| 400 / 401 / 403 / 404 | bad / not logged in / not allowed / missing | 500 / 502 / 503 / 504 | bug / bad upstream / unavailable / upstream timeout |

Safe = no change (GET). Idempotent = repeat gives the same state (GET, PUT, DELETE). **POST isn't.** PATCH isn't guaranteed.

## 15. Queues and events 🔥 <a id="s15"></a>
```text
 API ──► [ queue ] ──► worker ──► done
  202       │   └──► worker ──► fails N times ──► dead letter queue
            └ absorbs spikes
```

| | Queue (SQS, RabbitMQ) | Log (Kafka) |
|---|---|---|
| Message | removed after ack | **kept** for a retention time |
| Consumers | compete for work | each **group** has its own offset |
| Replay | no | **yes** |
| Order | FIFO modes only | per **partition** |
| Use | jobs | event streams, many readers |

| Delivery | Meaning |
|---|---|
| At most once | may lose |
| **At least once** | may duplicate (the usual one) |
| Exactly once | end to end = at-least-once + **idempotent** effects |

- Order per user: **partition key = user id**. Consumers in a group ≤ partitions, extra ones sit idle.
- **Backpressure:** queue keeps growing → scale workers, limit producers, drop low priority.
- **Poison message:** always fails → dead letter queue + alert.
- **Visibility timeout** shorter than the job time = the job runs twice.
- **Outbox:** write row + event in **one DB transaction**, and a relay publishes. Fixes the **dual write** problem.
```text
 BEGIN; insert order; insert outbox_event; COMMIT;   relay/CDC ──► Kafka ──► consumers (dedupe by event id)
```

## 16. Microservices ⭐ <a id="s16"></a>
| | Monolith | Microservices |
|---|---|---|
| Deploy | one unit | independent |
| Transactions | easy | saga |
| Debugging | one process | tracing |
| Scaling | all together | per service |
| Team fit | small | many teams |

Start with a **modular monolith**. Split when teams or scaling needs really differ. Each service **owns its data**; a shared DB is a distributed monolith.

| Pattern | Purpose |
|---|---|
| **Service discovery** | find healthy instances |
| **Circuit breaker, bulkhead** | stop a failure spreading |
| **Saga** | transaction across services. **Choreography** = events, **orchestration** = a coordinator |
| **CQRS** | separate read and write models |
| **Event sourcing** | store events, derive state |
| **Strangler fig** | replace a monolith piece by piece |
| **Sidecar / mesh** | mTLS, retries, metrics outside the app |

## 17. Handling failure 🔥 <a id="s17"></a>
| Tool | Rule |
|---|---|
| **Timeout** | on every network call, shorter downstream than upstream |
| **Retry** | only transient errors and idempotent calls. **Exponential backoff + jitter**, capped, at one layer only |
| **Circuit breaker** | closed → open (fail fast) → half-open (test) |
| **Bulkhead** | separate pools so one dependency can't use all threads |
| **Load shedding** | drop low priority work early |
| **Graceful degradation** | show cached or partial results |
| **Redundancy** | several zones, no single point of failure |

Retries multiply: 3 layers with 3 attempts each = **27** calls at the bottom (**retry storm**).

| Term | Meaning |
|---|---|
| **RPO** | how much data you may lose |
| **RTO** | how long you may be down |
| Active-passive | standby takes over, simple |
| Active-active | all serve, needs conflict handling |

Deploys: **rolling**, **blue-green** (instant switch back), **canary** (small % first), **feature flags**.

## 18. Idempotency 🔥 <a id="s18"></a>
Same request twice → same effect once. Needed because a client can't tell "failed" from "succeeded but the reply was lost".
```text
 POST /payments   Idempotency-Key: 7f3a
   ├─ key unseen        → insert key (UNIQUE) as "processing" → charge → save response
   ├─ key processing    → 409, or wait
   ├─ key done          → return the saved response
   └─ same key, different body → 422 (reject)
```
Scope the key to the user, give it a TTL (often 24 h), store it **in the same transaction** as the effect. For consumers: a processed-event table with a unique event id. Pass your key on to the payment provider too.

## 19. Rate limiting 🔥 <a id="s19"></a>
| Algorithm | Accuracy | Memory/user | Note |
|---|---|---|---|
| **Fixed window** | up to 2× burst at the edge | ~50 B | `INCR` + `EXPIRE` |
| **Sliding log** | exact | grows with limit | every timestamp |
| **Sliding counter** | close | ~50-100 B | weighs the previous window |
| **Token bucket** | good | ~50 B | burst + steady refill, most popular |
| **Leaky bucket** | smooth output | small | constant drain, queues bursts |

Token bucket with capacity 3, refill 1/s (run in Python):
```text
time   0    0    0    0    1    1    5
allow  yes  yes  yes  no   yes  no   yes
```
Reply `429` + `Retry-After`. Limit by **account**, else by **IP**. Design in [section 23](#d2).

## 20. Auth and security ⭐ <a id="s20"></a>
**Authentication** = who are you. **Authorization** = what may you do.

| | Session | JWT |
|---|---|---|
| State | server side (Redis) | inside the signed token |
| Revoke | delete it | hard: short expiry + refresh token or denylist |
| Scale | lookup each time | verify signature only |

| Topic | Remember |
|---|---|
| **OAuth 2.0** | delegated **authorization**. Use authorization code + **PKCE** |
| **OIDC** | login on top of OAuth (ID token) |
| **JWT** | signed, **not encrypted**. Check `alg`, `exp`, `aud`, `iss` |
| Passwords | slow salted hash: **Argon2id / bcrypt**, never plain SHA-256 |
| Hash vs encrypt | verify only vs need it back |
| Cookies | `HttpOnly`, `Secure`, `SameSite` |
| Transport | TLS outside, mTLS inside (zero trust) |
| Access | **RBAC** roles, ABAC attributes, least privilege |
| Attacks | XSS, CSRF, SQL injection, SSRF, **IDOR** (check ownership of every id) |
| Secrets | a vault, rotated, never in code |

## 21. Observability ⭐ <a id="s21"></a>
| Pillar | Answers |
|---|---|
| **Metrics** | is something wrong? (cheap numbers) |
| **Logs** | what exactly happened? (structured, with request id) |
| **Traces** | where did time go across services? |

- **Golden signals:** latency, traffic, errors, saturation. **RED** for services (rate, errors, duration), **USE** for resources (utilization, saturation, errors).
- **SLI** = measured number. **SLO** = target. **SLA** = contract with penalty. **Error budget** = 1 − SLO.
- Averages hide pain, so use **p95/p99**. If one page calls 100 services, each slow 1% of the time, **63%** of pages hit at least one slow call (1 − 0.99¹⁰⁰).
- Alert on **user symptoms**, not every CPU spike. High-cardinality labels (user id) make metrics expensive.

## 22. Design: URL shortener 🔥 <a id="d1"></a>
**Scope:** create, redirect. No custom names, no expiry. **Numbers:** 1M links/day = 12 writes/s. 1,000 clicks each = **11,600 reads/s**. 10 years = 3.65B links × 500 B ≈ **1.8 TB**. So: read-heavy.
**API:** `POST /links {url}` → code. `GET /{code}` → 302. **Data:** `short_code (PK) | long_url | created_at`.
```text
 CREATE  user ─► app ─► counter block ─► shuffle ─► base62 ─► Postgres
 CLICK   user ─► app ─► Redis ── hit ──────────────────────► 302
                          └ miss ─► Postgres ─► fill Redis ─► 302
                 app ─► click event ─► Kafka ─► analytics
```

| Decision | Choice | Why |
|---|---|---|
| code | **counter + base62**, 7 chars | no collisions. Truncated hashes collide and need retries |
| guessable? | secret **reversible shuffle** | still unique, looks random |
| counter SPOF | hand each server a **block of 10,000** | rare calls, short outage survivable, gaps are fine |
| DB | Postgres, key lookup | key → value, no joins |
| read path | Redis → in-process → CDN | data is immutable, so cache hard |
| redirect | **302** | 301 is cached by browsers: lost analytics, can't kill scam links |

**Breaks:** Redis down → slow, not wrong (protect DB with limits). Lost mapping row = dead link, so replicas + backups. Counter must never repeat after a crash. Abuse: scan URLs and limit creation. Expiry: a column check on redirect + lazy cleanup.

## 23. Design: rate limiter 🔥 <a id="d2"></a>
**Scope:** 100 req/min per account (IP if anonymous), reject extras. **Numbers:** 10M users × 100/day = 1B/day ≈ 11,600/s, peak ≈ 35,000/s. 50 B × 10M = **500 MB**, fits in one Redis.
```text
 client ─► gateway 1 ─┐
 client ─► gateway 2 ─┼─► Redis: bucket:user42 {tokens, last_refill}  (Lua script = atomic)
 client ─► gateway 3 ─┘        allowed → service     empty → 429 + Retry-After
```

| Decision | Choice | Why |
|---|---|---|
| place | gateway | a doomed request does no other work |
| algorithm | token bucket | burst is a number you choose |
| store | shared Redis | limit holds across all gateways |
| race | **Lua script** | read-refill-spend must be one step |
| over limit | reject | a queue grows and invites retries |
| headers | `Retry-After`, remaining, reset | clients slow down |

100/min = 1.67 tokens/s. Drain 100 at once, then keep about 1.7/s.
**Breaks:** Redis down → **fail open** for normal APIs, **fail closed** for login or payments. Hot users → shard by user id, local pre-check. Many regions → per-region quotas. Fixed window: `INCR` then `EXPIRE` aren't atomic together, so use Lua or set the expiry with the first increment.
Stripe has described using token buckets. GitHub's public REST limit is an hourly window with a reset time.

## 24. Design: chat 🔥 <a id="d3"></a>
**Scope:** 1:1 and small groups, history, online status, multi device. **Numbers:** 50M daily × 40 messages = 2B/day ≈ **23,000/s**, peak ≈ 70,000/s. 200 B each = 400 GB/day ≈ 146 TB/year before replicas.
**API:** WebSocket `send {client_msg_id, chat_id, body}` · `GET /chats/{id}/messages?before=…`.
```text
 A ══ws══► chat server 1 ─► message service ─► store (partition: chat_id, sort: msg_id)
                 │                  │
                 │ ack              ├─► registry (Redis): B → server 7
                 ▼                  ├─► chat server 7 ══ws══► B
              "sent"                └─► B offline? ─► push notification
```

| Problem | Answer |
|---|---|
| order | per-chat sequence number, not client clocks |
| duplicates on retry | `client_msg_id` unique per sender |
| lost while offline | client reconnects with last seen id, fetches the gap |
| sent / delivered / read | server ack / device ack / read event |
| storage | wide column or sharded SQL by `chat_id` |
| group | small: push to each member. Huge: members pull |
| presence | heartbeat + TTL key. Publish changes only to viewers |
| media | upload to object storage, send a link |
| E2E encryption | keys on devices (Signal protocol). Server can't search content |

**Persist before ack**, so an acked message isn't lost. **Breaks:** server dies → clients reconnect with **jitter**, or all rush back together. 10M open sockets at 100k per server = 100 servers.

## 25. Design: news feed 🔥 <a id="d4"></a>
**Scope:** post, follow, home feed. **Numbers:** 10M daily × 10 opens = 100M/day ≈ **1,160 feed reads/s**. 1M posts/day × 200 followers = 200M feed inserts/day ≈ **2,300/s**.
**API:** `POST /posts`, `POST /follow`, `GET /feed?cursor=`.
```text
 post ─► post service ─► posts DB ─► queue ─► fan-out workers
                                               │ normal author: push post_id to followers' lists
                                               ▼
                              Redis feed:user → [post ids, newest ~500]
 read ─► feed service ─► cached ids + merge celebrity posts ─► hydrate posts/users ─► rank ─► page
```

| | Fan-out on write (push) | Fan-out on read (pull) |
|---|---|---|
| Read | fast | slow, merges many |
| Write | heavy | light |
| Bad case | celebrity with 10M followers | user following thousands |

**Hybrid:** push for normal authors, pull for celebrities, skip inactive users. One 10M-follower post at 5,000 inserts/s takes about **33 minutes**, which is why pure push fails.
- Store **ids**, not bodies: edits and deletes need one place. Check visibility at read time.
- **Cursor** pagination (score, id), because offset repeats items as new posts arrive.
- Ranking: candidates → score → filter/diversify.
- The feed cache is rebuildable, so losing it is slow, not wrong.

## 26. Design: notifications ⭐ <a id="d5"></a>
**Scope:** push, email, SMS, in-app. Immediate, scheduled, bulk. **Numbers:** bulk to 100M in 10 minutes = **167,000/s**, so it's spiky and async.
**API:** `POST /notifications {event_id, user_id, type, data}` → **202**.
```text
 services ─► notification API ─► dedupe + preferences + template
                                        │
             ┌──────────────┬───────────┴──┬──────────────┐
          [push q]       [email q]      [sms q]       [in-app q]
             ▼              ▼              ▼              ▼
          APNs/FCM      email vendor   sms vendor     DB + WebSocket
             └── retry w/ backoff ──► DLQ     delivery log ◄── vendor webhooks
```

| Problem | Answer |
|---|---|
| duplicates | unique `(event_id, user_id, channel)` |
| one vendor slow | **queue per channel** (bulkhead), second vendor |
| OTP stuck behind marketing | **priority queues** |
| too many messages | per-user cap, digest, quiet hours by timezone |
| opt out | check preferences **at send time** |
| dead device tokens | remove when the provider says unregistered |
| vendor limit | token bucket per vendor |

Exactly-once to a phone isn't guaranteed: a vendor call may succeed and its reply get lost. Dedupe and accept a rare repeat.

## 27. Design: file storage (Drive/Dropbox) ⭐ <a id="d6"></a>
**Scope:** upload, download, sync, share, versions. **Numbers:** 10M uploads/day × 1 MB = 10 TB/day ≈ **3.65 PB/year**, only 116 uploads/s. So bytes are the problem, not requests.
**API:** `POST /uploads` → presigned URLs · `POST /uploads/{id}/complete` · `GET /files/{id}` · `GET /changes?cursor=`.
```text
 client ──1 ask──► API ──► metadata DB (files, versions, chunks, permissions)
   │  ◄─2 presigned URLs─┘        │
   ├──3 chunks (parallel)──► object storage
   ├──4 complete ──► API ─► DB commit ─► queue ─► scan, thumbnails
   └──5 other devices ◄── change event (WebSocket/long poll) ── then pull chunks
 download: client ─► API (permission) ─► signed CDN URL ─► edge ─► object storage
```

| Problem | Answer |
|---|---|
| large file | chunks, e.g. 10 GB / 8 MB = **1,280**, resume only what failed |
| server bandwidth | **presigned URLs**, bytes skip the app |
| small edit | upload changed chunks only (delta). Content-defined chunks survive inserts |
| duplicates | chunk id = **SHA-256**, reference counts. Cross-user dedupe leaks whether a file exists |
| conflict | version check, then keep a "conflicted copy" |
| integrity | checksum per chunk |
| durability | multi-zone copies or **erasure coding** |
| orphans | garbage collect incomplete uploads |
| cost | move cold data to cheaper tiers |

Commit metadata **after** the chunks exist, so metadata never points at missing bytes.

## 28. Symptom → component 🔥 <a id="s28"></a>
| You hear | Reach for |
|---|---|
| same answer served again and again | cache → in-process → CDN |
| one item hit by millions | hot-key handling |
| traffic spikes, slow work | queue + workers, 202 |
| must not double charge | idempotency key |
| two services must both change | saga / outbox |
| last seat, limited stock | atomic update or short hold with TTL |
| search by text | inverted index |
| nearby places | geohash, quadtree, S2 / H3 |
| top K, leaderboard | sorted set. Approximate: count-min sketch |
| unique visitors | HyperLogLog |
| "have I seen this?" | **Bloom filter**: no false negatives, some false positives |
| run one job once across servers | leader election, lock with TTL + **fencing token** |
| long video | chunks, transcoding queue, adaptive bitrate, CDN |
| autocomplete | trie or prefix index + cached top results |
| abuse | rate limit at the gateway |
| can't lose it | replicas + backups + restore tests |

## 🧩 Output / coding questions: estimation exercises <a id="code"></a>
Say the formula, round hard, finish with "so what".

| # | Question | Working | So what |
|---|---|---|---|
| 1 | 500M requests/day, QPS? | 5×10⁸ ÷ 86,400 ≈ **5,800/s**, peak ≈ 17,000 | several app servers |
| 2 | 1M posts/day, 2 KB, 5 years, 3 copies? | 2 GB/day × 1,825 × 3 ≈ **11 TB** | fits a few machines |
| 3 | 10M photos/day at 1 MB? | 10 TB/day ≈ **3.65 PB/yr** | object storage + CDN |
| 4 | 1M viewers at 5 Mbps? | **5 Tbps** | CDN required |
| 5 | 2,000 queries/s at 50 ms each? | 2,000 × 0.05 = **100** in flight | pool of about 100 total, or faster queries |
| 6 | 11,600 reads/s, 99% hit? | 1% ≈ **116/s** | DB is relaxed |
| 7 | Servers for 20,000 rps at 500 rps each? | 40, at 60% target use ≈ **67** | add zone-loss headroom |
| 8 | 7-char base62, 3.65B links? | 3.5T ÷ 3.65B ≈ **965×** | plenty of room |
| 9 | Bloom filter for 1B keys at 1% errors? | ≈ 9.6 bits each ≈ **1.2 GB** | fits in RAM |
| 10 | Three 99.9% services in series? | 0.999³ ≈ **99.7%** ≈ 26 h/year | add redundancy or make one async |
| 11 | 10M sockets, 100k per server? | **100 servers** | spare for reconnect storms |
| 12 | Move 100 TB over 1 Gbps? | 8×10¹⁴ bits ÷ 10⁹ = 800,000 s ≈ **9.3 days** | ship disks or use a bigger link |
| 13 | 10M fan-out in 60 s at 5,000/s per worker? | 167,000/s ÷ 5,000 ≈ **34 workers** | prefer hybrid fan-out |
| 14 | Cache 20% of 100M rows × 1 KB? | **20 GB** | one Redis node, plus overhead |

## 🎯 Interview Q&A <a id="qa"></a>
### Basic
1. **How do you start?** I ask who uses it, how many, which features matter, and what can't be lost. Then I confirm scope before drawing.
2. **Vertical vs horizontal scaling?** A bigger machine is simple but has a limit. More machines need stateless apps but survive failures.
3. **What is a load balancer?** It spreads requests over healthy servers. It also lets me deploy and lose servers without downtime.
4. **Stateless vs stateful?** Stateless servers keep no user data between requests, so any of them can answer. That makes scaling and failover easy.
5. **Latency vs throughput?** Latency is time for one request. Throughput is how many finish per second.
6. **What is a CDN?** Servers worldwide that cache HTTP responses near users. It cuts latency and origin load.
7. **Why cache, and what's the risk?** To avoid repeating slow work. The risk is stale data, so I plan expiry and invalidation.
8. **SQL or NoSQL?** I decide from access patterns. Relations and transactions mean SQL, while simple keyed access at huge scale may suit NoSQL.
9. **Monolith or microservices?** I start with a modular monolith. I split when teams or scaling needs differ enough to pay for the complexity.
10. **REST vs gRPC?** REST for public and browser clients. gRPC for fast typed calls between services.
11. **301 or 302 for a shortener?** 302, because browsers cache 301 and I lose analytics and the kill switch.
12. **API gateway vs load balancer?** A gateway understands the API and picks the service. A balancer picks a copy of it.

### Intermediate
13. **Explain cache-aside.** Read the cache, on a miss read the DB and fill the cache. On a write, update the DB and delete the key.
14. **How do you stop a cache stampede?** Let one request rebuild while others wait or get stale data. I also add jitter to TTLs.
15. **Replication vs sharding?** Replication copies the data for reads and failover. Sharding splits it for writes and storage.
16. **How do you choose a shard key?** High cardinality, even traffic, and present in most queries. I check for celebrities or huge tenants.
17. **Why consistent hashing?** Adding a node moves about one Nth of keys instead of almost all. Virtual nodes keep load even.
18. **Explain CAP.** When the network splits, I either refuse some requests to stay correct or answer with possibly stale data. With no split I can have both.
19. **When is eventual consistency fine?** When a short delay harms nobody, like counts or feeds. Not for balances or stock at checkout.
20. **What does a queue give you?** It absorbs spikes, decouples services and allows retries. The price is delay, duplicates and harder ordering.
21. **Kafka vs RabbitMQ?** Kafka is a kept log that many groups can replay. RabbitMQ is a job broker with flexible routing.
22. **How do you make payments retry-safe?** The client sends an idempotency key. I store it under a unique constraint with the result and return that on repeats.
23. **Which rate limit algorithm?** Token bucket, because I set burst and steady rate separately with tiny memory.
24. **What if Redis for the limiter dies?** I fail open for normal traffic so users aren't blocked, and fail closed for login and payments.
25. **Session or JWT?** Sessions are easy to revoke. JWTs avoid a lookup but need short expiry and refresh tokens.
26. **WebSocket or SSE?** SSE for one-way server updates over plain HTTP. WebSocket when both sides talk.
27. **How do you handle a slow dependency?** Timeout, limited retries with jitter, a circuit breaker and a fallback.
28. **How do you find a slow request in many services?** Distributed tracing with one request id. The longest span shows where to look.

### Advanced
29. **What is the dual write problem?** Writing the DB and the queue separately can half fail. The outbox stores both in one transaction and publishes later.
30. **Is exactly-once possible?** Delivery over a network can repeat or be lost. I aim for exactly-once effects through at-least-once plus idempotency.
31. **Saga vs 2PC?** 2PC is atomic but blocks on coordinator failure. A saga uses compensations and allows temporary inconsistency.
32. **How do you stop two leaders?** Majority election plus fencing tokens, so storage rejects the old leader's writes.
33. **Is a Redis lock safe?** It's fine for saving work, with a TTL and owner check. For correctness I need a fencing token or a DB constraint, because a paused holder can wake up late.
34. **How do you solve a hot shard?** Split or salt the key, cache it, or isolate that tenant. Reads must then merge the salted parts.
35. **How do you sell the last ticket once?** An atomic conditional update or a unique seat hold with expiry. Payment then confirms the hold, and idempotency covers retries.
36. **How do you survive a flash crowd?** A waiting room, CDN pages, a queue, per-user limits, and pre-scaled capacity.
37. **How do you go multi-region?** Route to the nearest region, replicate data, and pick per dataset: one home region for strong writes or multi-leader with conflict rules.
38. **What are RPO and RTO?** RPO is how much data I can lose, RTO is how long I can be down. They decide backups and standby style.
39. **How do you migrate a live database?** Dual write or change capture, backfill, compare, shift reads slowly, then stop the old one. Keep rollback until the end.
40. **Push or pull for a feed?** Hybrid. I push for normal authors and merge celebrity posts at read time.
41. **How is message order kept in chat?** A per-chat sequence given by the server, with each chat on one partition. I never trust client clocks.
42. **How do you upload a 10 GB file?** Chunked, parallel, resumable uploads straight to object storage with presigned URLs. I commit metadata after verifying chunks.
43. **How do you avoid a reconnect storm?** Clients use backoff with jitter. Servers drain slowly and limit new handshakes.
44. **What would you monitor first?** The golden signals per service, p99, queue lag, cache hit ratio and DB saturation. Alerts follow SLOs.
45. **What breaks at 10×?** Usually the write path of the main DB, then hot keys and connection counts. I show the number that says so before adding parts.

## ⚠️ Traps <a id="traps"></a>
| Wrong belief | Truth |
|---|---|
| more components = better answer | each needs a reason and adds failure modes |
| "NoSQL because scale" | access pattern decides. Postgres goes far |
| CAP = pick any two | partitions aren't optional |
| a cache is always right to add | it adds staleness and a new failure |
| Redis evicts LRU by default | default is `noeviction` |
| losing the cache loses data | not with cache-aside. With write-back it can |
| JWT payload is secret | it's only signed and encoded |
| retries are harmless | they cause storms and double effects |
| a queue makes work faster | it makes the **reply** faster, and shifts the work |
| Kafka orders everything | only inside a partition |
| exactly-once delivery is a checkbox | you need idempotent effects |
| read replicas scale writes | every replica applies every write |
| replicas are backups | a bad delete replicates |
| `INCR` + `EXPIRE` is one atomic step | two commands. Use Lua or `SET … NX EX` first |
| token bucket means max 100 in any minute | it's burst + refill, up to nearly 200 in the first minute |
| 99.9% everywhere gives 99.9% overall | series availability multiplies down |
| averages show user pain | p99 does |
| sharding first | it's the last and costliest step |
| SHA-256 is fine for passwords | too fast. Use Argon2id or bcrypt |
| hashing = encryption | hashing can't be reversed |
| truncated hash is a unique code | collisions, must check and retry |

## ✅ Last-5-minutes checklist <a id="check"></a>
Can you explain:
- [ ] The six steps with timings, and the one test for a question?
- [ ] Rates from 1M, 100M and 1B per day, each with a "so what"?
- [ ] Vertical vs horizontal, and what stateless means?
- [ ] L4 vs L7, and two balancing algorithms?
- [ ] Gateway vs balancer vs reverse proxy?
- [ ] Four cache strategies, and stampede / avalanche / penetration / hot key?
- [ ] CDN flow, versioned URLs, CDN vs Redis?
- [ ] Picking a database from an access pattern?
- [ ] Replication lag fixes, and a good shard key?
- [ ] Consistent hashing with virtual nodes?
- [ ] CAP, PACELC, R + W > N?
- [ ] REST / GraphQL / gRPC, SSE / WebSocket?
- [ ] Queue vs log, at-least-once, DLQ, outbox?
- [ ] Idempotency key flow?
- [ ] Timeout, retry, breaker, bulkhead?
- [ ] Token bucket vs the others?
- [ ] Session vs JWT, OAuth vs OIDC?
- [ ] SLI / SLO / SLA, and p99?
- [ ] Each of the six designs in 60 seconds, with its hard part?
- [ ] A closing summary that names the trade-offs?

**Say these:** "Will the answer change my design?" · "This simple version works. Now let's find what breaks." · "The cache is a performance layer, not the source of truth." · "Reject at the gate, so nothing else does any work." · "The benefit is X, the cost is Y, and I accept it because Z."
