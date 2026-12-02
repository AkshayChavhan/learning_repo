# What is Node.js?

**Node.js** is a **runtime** that runs JavaScript **outside the browser**: **V8** (runs JS) + **libuv** (event loop + async I/O) + **core modules** (`fs`, `http`, `os`, …).
Mental model: **one waiter (the JS thread) serving many tables.** Slow orders (I/O) go to the kitchen (OS / thread pool), so the waiter never stands and waits.

▶ Code: [`implementation/tut01_what_is_node/`](../implementation/tut01_what_is_node/)

```text
       ARCHITECTURE                     STRENGTHS
            \                               /
 V8 ─────────\               I/O-heavy APIs /
 libuv ───────\              real-time ────/
 core modules ─\             CLIs/tooling /
                ►        NODE.JS         ◄
 thread pool(4)/              CPU-heavy work \
 OS async I/O /               *Sync in handlers\
 event loop  /                big JSON / ReDoS  \
            /                                    \
      HOW ASYNC WORKS                 WEAKNESSES / BLOCKERS
```

---

## 🟢 Basics

```text
┌──────────────────────────────────────────┐
│  Your JavaScript                         │
├──────────────────────────────────────────┤
│  Core modules: fs, http, path, os, …     │
├────────────────────┬─────────────────────┤
│  V8 (runs JS)      │  libuv (event loop  │
│                    │  + async I/O)       │
└────────────────────┴─────────────────────┘
                Operating system
```

### Node vs browser

| | Browser | Node.js |
|---|---|---|
| Global object | `window` | `global` (both have `globalThis`) |
| DOM | ✅ | ❌ |
| File system / create a server | ❌ | ✅ `fs`, `http` |
| `process`, env vars | ❌ | ✅ |
| `fetch`, timers, `console` | ✅ | ✅ |
| Version controlled by | The user | **You** |

### Non-blocking I/O in action — `hello.mjs`

```js
console.log('1. Start');
readFile(import.meta.filename, 'utf8').then((text) =>
  console.log('3. File read finished, lines:', text.split('\n').length));
console.log('2. End of script (did not wait for the file)');
```

```text
1. Start
2. End of script (did not wait for the file)
3. File read finished, lines: 15
```

### Good at / bad at

| ✅ I/O-heavy | ❌ CPU-heavy |
|---|---|
| REST/GraphQL APIs, backends for React/Next | Video/image processing |
| Real-time (chat, live updates), streaming | Heavy maths, ML training |
| CLIs & tooling (npm, Vite, Next.js) | Big synchronous loops (→ `worker_threads`) |

---

## 🟡 Who Does the Async Work?

```text
              Your JS (1 main thread + event loop)
          ┌──────────────┴───────────────┐
          ▼                              ▼
   OS async (epoll/kqueue/IOCP)    libuv THREAD POOL (4)
   • network: http, TCP, fetch,    • fs
     DB connections                • dns.lookup
   • no extra threads              • crypto (pbkdf2, scrypt)
                                   • zlib
          └──────────────┬───────────────┘
                         ▼
          "done" → callback queued → event loop runs it
```

> **Your JS is single-threaded; Node itself is not.**

### Thread pool demo — `thread_pool.mjs` (6 × `pbkdf2`)

| `UV_THREADPOOL_SIZE` | Result |
|---|---|
| 4 (default) | Hashes 1–4 done at ~90 ms, hashes 5–6 at **~155 ms** (they waited for a free thread) |
| 6 | All 6 done at ~100 ms |

The completion order is random (e.g. 3, 1, 4, 2) because the threads run in parallel.

### Blocking the event loop

**Blocking** = the main thread is busy, so **nothing else runs**.

```text
block_event_loop.mjs  (tick every 500ms, 2s CPU loop at 1200ms)
 504ms  tick
1005ms  tick
1201ms  ⛔ start 2s CPU loop     ← ticks at 1500–3000 skipped
3202ms  ✅ CPU loop done
3202ms  tick                     ← late by 1.7s

server_blocking.mjs  (call /slow, then /fast)
$ curl localhost:3001/fast   →  real 4.74s   ← every user waits behind /slow
```

| Blocks ⛔ | Fix |
|---|---|
| `readFileSync` / `execSync` in request handlers | Async / promise APIs |
| Huge `JSON.parse` / `stringify` | Stream it or use a worker thread |
| Heavy loops, image work | `worker_threads` |
| Catastrophic regex (ReDoS) | Safe patterns, input length limits |

| API style | Blocks? | Use |
|---|---|---|
| `fs.readFileSync` | ✅ | Startup config, CLI scripts only |
| `fs.readFile(cb)` | ❌ | Old code |
| `await fs.promises.readFile` | ❌ | **Default** |

### Node vs Deno vs Bun

| | **Node** | Deno | Bun |
|---|---|---|---|
| Engine | V8 | V8 | JavaScriptCore |
| Written in | C++ | Rust | Zig |
| TypeScript | ✅ type stripping | ✅ built in | ✅ built in |
| npm | ✅ native | ✅ compatible | ✅ compatible |
| Selling point | Stability, ecosystem, **jobs** | Secure by default | Speed, all-in-one tooling |

Use the **LTS** version in production (check nodejs.org).

---

## 🔴 Under the Hood

### Why the event loop? The C10K problem

| | Thread per request (classic) | Event loop (Node) |
|---|---|---|
| Memory per connection | A thread stack (often ~1 MB) | A few KB |
| Overhead | Context switching | Almost none |
| Race conditions in your code | Common | None (one JS thread) |
| CPU-heavy work | ✅ | ❌ Blocks everyone |
| Best for | CPU-bound | **I/O-bound, many idle connections** |

### `node app.js` lifecycle

```text
1. Start V8 + libuv → 2. Load module → 3. Run all sync code
4. EVENT LOOP:
     ┌──► timers  → pending → poll (I/O) → check (setImmediate) → close
     │        (between EVERY callback: nextTick queue, then Promise queue)
     └─── anything still ref'd? yes → loop again | no → 5
5. 'exit' → process ends
```

- A server **never exits** because its listening socket keeps the loop alive.
- `timer.unref()` means *"don't keep the process alive just for me."*

### ⚠️ Event loop order puzzle

```js
console.log('1 sync');
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('2 sync');
```

```text
.cjs → 1 sync, 2 sync, nextTick, promise, timeout ⇄ immediate (random order)
.mjs → 1 sync, 2 sync, promise, nextTick, timeout ⇄ immediate (random order)
inside an I/O callback → immediate, timeout (ALWAYS)
```

| Gotcha | Why |
|---|---|
| `setTimeout(0)` vs `setImmediate` is random in the main script | `0` means at least **1 ms**; it depends on whether the loop reaches the timers phase before that 1 ms has passed |
| ESM: `promise` before `nextTick` | ESM evaluation is itself a Promise job, so the Promise queue drains first |
| I/O callback: `immediate` always first | poll → **check** (immediate) → next loop's timers |

### V8 pipeline

```text
source → parse → AST → Ignition (bytecode) ──hot──► Sparkplug → Maglev → TurboFan (machine code)
                                                      types change? → DEOPTIMIZE 🐢
```

| Concept | Tip |
|---|---|
| **JIT** | Hot code gets optimized while it runs |
| **Hidden classes** | Create objects with the same properties in the same order |
| **Inline caches** | Keep object shapes consistent at call sites |
| **Deoptimization** | Don't mix types in the same function |
| **GC** (Scavenger / Mark-Compact) | Short-lived objects are cheap; leaks come from globals, caches and listeners |
| Heap limit | `--max-old-space-size=4096` |

---

## Myths

| Myth | Reality |
|---|---|
| "Node is single-threaded" | Only **your JS** is |
| "Async = parallel" | Async = **not waiting**; callbacks still run one at a time |
| "Node is fast" | At **I/O concurrency**, not CPU work |
| "`setTimeout(0)` is immediate" | At least ~1 ms, and only after sync code and microtasks |
| "Node is a framework" | It's a **runtime**; Express is the framework |

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is Node.js? | A JS runtime: V8 + libuv, with non-blocking I/O |
| Single-threaded? | Your JS is; the thread pool (4) and OS handle I/O |
| What uses the thread pool? | fs, `dns.lookup`, async crypto, zlib. **Not** network I/O. |
| Make the pool bigger? | `UV_THREADPOOL_SIZE` (max 1024) |
| Why bad for CPU work? | One JS thread; computing blocks everyone |
| `setImmediate` vs `setTimeout(0)`? | Random in the main script; immediate first inside I/O callbacks |
| `nextTick` vs Promise? | CJS: nextTick first. ESM top-level: Promise first. |
| When does a process exit? | When nothing ref'd is left in the event loop |
| C10K? | 10k concurrent connections; solved with an event loop instead of thread-per-request |
| Node vs Deno vs Bun? | Same JS; Deno is secure by default; Bun uses JavaScriptCore and focuses on speed |
