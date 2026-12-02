# Event Loop In Depth

The **event loop** is libuv's loop that runs queued callbacks on Node's **single JS thread**, but **only when the call stack is empty**. It cycles through fixed **phases**, and drains the **microtask queues** after every callback.
Mental model: the waiter (call stack) only picks up the next ticket from the rail (queues) when their hands are free. **VIP tickets (microtasks) always go first.**

▶ Code: [`implementation/tut05_event_loop/`](../implementation/tut05_event_loop/) (`.cjs` on purpose: ESM top-level code changes the order of nextTick vs promises, see tut01)

```text
       PIECES                                QUEUES
         \                                     /
 call stack ─\              nextTick (VIP 1) ─/
 libuv / OS ──\             promises (VIP 2) ─/
 event loop ───\            timers/poll/check /
                ►       EVENT LOOP          ◄
 recursive nextTick /        \ ELU, loop delay p99
 timers = minimums /          \ AsyncLocalStorage
 interval drift ──/            \ await ticks, rejections
         /                       \
     PITFALLS                     PRODUCTION / EXPERT
```

---

## 🟢 The Model

```text
CALL STACK ──hands off slow work──► Node APIs / libuv / OS
    ▲                                        │ done → queue the callback
    │         ┌──────────────────────────────▼───────────────────────┐
    │         │ MICROTASKS 🥇  nextTick → Promise.then/await/queueMicrotask │
    │         │ MACROTASKS 🎟️  timers · I/O · setImmediate · close     │
    │         └──────────────────────────────┬───────────────────────┘
    └──────────── EVENT LOOP (only when the stack is empty) ◄┘
```

### The golden rule

```text
1. Run ALL sync code  →  2. Drain ALL microtasks (nextTick, then promises)
→  3. Run the next macrotask callback  →  back to 2
```

| API | Queue |
|---|---|
| Plain code; an `async` fn **before** its first `await` | Sync |
| `process.nextTick` | Microtask: nextTick queue (highest) |
| `.then` / code after `await` / `queueMicrotask` | Microtask: promise queue |
| `setTimeout` / `setInterval` | Macrotask: timers |
| fs / network callbacks | Macrotask: poll |
| `setImmediate` | Macrotask: check |

### Real outputs

| Demo | Output | Lesson |
|---|---|---|
| `02_basic_order` | sync start, sync end, **promise**, **timeout** | Microtasks beat even 0 ms timers |
| `03_await` | A, **B (before await)**, C, D | `async` runs **synchronously** until its first `await` |
| `04_stack_must_empty` | `timer(0) ran after 301ms` | Callbacks wait for the stack to be free |
| `05_microtasks_first` | promise 1, **queueMicrotask**, promise 2, timeout 1, 2, 3 | Chained `.then` is queued only when the previous one finishes (FIFO) |

---

## 🟡 Phases

```text
┌─► 1. TIMERS        setTimeout / setInterval whose time is up
│   2. PENDING       deferred system errors
│   3. IDLE/PREPARE  internal
│   4. POLL          run I/O callbacks; WAIT for I/O here
│   5. CHECK         setImmediate
│   6. CLOSE         socket.on('close')
└── anything left? (no → exit)
     ⚡ after EVERY callback: drain nextTick → drain promises (repeat if new ticks)
```

### Inside an I/O callback (`06_phases_tour`)

```text
poll   : readFile callback
micro  : nextTick
micro  : promise
check  : setImmediate      ← same iteration
timers : setTimeout 0      ← next iteration
```

### Microtasks after **each** callback (Node 11+), `07`

```text
timeout 1 → nextTick inside 1 → promise inside 1 → timeout 2 → …
(before Node 11: timeout 1, timeout 2, then all microtasks)
```

### nextTick queue vs promise queue, `08`

```text
nextTick 1, nextTick 2                         ← whole nextTick queue
promise 1, promise 2, promise (from nextTick)  ← whole promise queue, including new ones
nextTick (from promise)                        ← nextTick queue checked again
```

### `nextTick` vs `setImmediate` (the names are backwards 🙃)

| | `process.nextTick` | `setImmediate` |
|---|---|---|
| Runs | Right after the current callback | Check phase |
| Can starve the loop | ✅ | ❌ |
| Use for | Emitting events **after the constructor returns** (`11`: `GoodConn ready ✅`, BadConn emits too early) | **Yielding** between chunks of heavy work |

### Starvation (`09`, 100k recursive calls)

```text
[nextTick]  0ms timer ran after 100,000 callbacks   😱
[immediate] 0ms timer ran after 22 callbacks        ✅
```

**Yield with `setImmediate`**, never with recursive nextTick or promises.

### Timers are minimums (`10`)

```text
TimeoutOverflowWarning … Timeout duration was set to 1.   ← delay > 2³¹−1 ms (~24.8 days)
interval #2 at 203ms → 250ms block → #3 at 453ms → #4 at 553ms   ← drift is permanent
```

| Fact | |
|---|---|
| `setTimeout(fn, 0)` | Really 1 ms |
| Delay | A **minimum**, not a guarantee |
| `setInterval` | Drifts; doesn't catch up |

### 🧩 Puzzle (`12`, inside a readFile callback)

```js
log 1; setTimeout→2; setImmediate→3; nextTick→4;
promise.then→{5; nextTick→6}; async{7; await; 8}; log 9
```

```text
1 7 9 4 5 8 6 3 2
sync │nT│promises│nT│check│timers
```

---

## 🔴 Under the Hood

### The poll phase

```text
libuv → epoll_wait (Linux) / kqueue (macOS) / IOCP (Windows)
timeout = 0 if immediates are pending | ms until the next timer | ∞ if there are no timers
```

An idle server uses **~0% CPU**: the thread sleeps in the kernel.

### Production metrics

| Metric | API | Demo output | Alert when |
|---|---|---|---|
| **ELU** (busy vs idle) | `performance.eventLoopUtilization()` | idle 0.2%, CPU loop 100% | Close to 100% → saturated |
| **Loop delay** | `monitorEventLoopDelay()` | p50 10.9ms (≈1 ms + 10 ms resolution), **p99 109ms** | p99 > ~100 ms → something is blocking |

ELU is a better scaling signal than CPU %. Averages hide blocking; **p99 shows it**.

### `await` / return costs (`15`)

```text
returnsValue → tick1 → tick2 → returnsPromise → tick3 → tick4
```

`return promise` from an async fn = **+2 ticks** (adoption). Use **`return await` inside `try/catch`**; otherwise the rejection escapes the `catch`.

### Unhandled rejection detection (`16`)

```text
A caught in a microtask — in time
⚠️ unhandledRejection: B           ← checked after the microtasks drain
B caught in a timer — too late
✅ rejectionHandled
```

Attach `.catch` in the **same tick** you create the promise.

### AsyncLocalStorage (`17`)

```text
[req A] start → [req B] start → [req B] db done → [req B] in setImmediate → [req A] db done …
```

Context follows `await`s, timers and immediates. Used for request IDs, tracing (OpenTelemetry), and **Next.js `cookies()` / `headers()`**.

### Node vs browser

| | Browser | Node |
|---|---|---|
| Model | HTML spec task queues | libuv phases |
| Microtasks | Promises, `queueMicrotask` | + **nextTick queue** (first) |
| After each task | ✅ microtasks | ✅ (Node 11+) |
| Rendering | rAF → layout → paint | — |
| `setImmediate` / `nextTick` | ❌ | ✅ |
| Blocking means | A frozen UI | Frozen requests |

### More facts

- ESM top level: promises before nextTick. Main script: `setTimeout(0)` vs `setImmediate` is random.
- Each **worker thread** has its own event loop.
- **Thread pool ≠ event loop**: the pool *does* fs/crypto work; the loop *runs* the callbacks.
- `async` ≠ parallel: only I/O overlaps.

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is the event loop? | It runs queued callbacks on the JS thread when the stack is empty, cycling through libuv phases |
| Phases? | timers → pending → idle/prepare → **poll** → **check** → close |
| Micro vs macro? | Microtasks drain fully after **every** callback; macrotasks run one at a time per phase |
| `nextTick` vs `setImmediate`? | nextTick = right now (can starve); immediate = check phase. Names are backwards. |
| `setTimeout(0)` vs `setImmediate`? | Random in the main script; immediate first in I/O callbacks |
| Node 11 change? | Microtasks after each timer/immediate (browser-like) |
| Starvation? | Recursive nextTick/promises or long sync work; yield with `setImmediate` or use workers |
| Poll phase? | Blocks in epoll/kqueue/IOCP, timeout = next timer |
| Idle server CPU? | ~0%, sleeping in the kernel |
| Loop health? | `monitorEventLoopDelay` p99 + ELU |
| `return await`? | Required inside try/catch |
| AsyncLocalStorage? | Async context propagation (request IDs, Next.js `cookies()`) |
