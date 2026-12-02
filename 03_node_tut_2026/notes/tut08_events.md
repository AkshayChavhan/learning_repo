# Events (EventEmitter)

**`EventEmitter`** is Node's **publish/subscribe** tool: `on` / `once` subscribe, `emit(name, ...args)` publishes, `off` unsubscribes. The emitter doesn't know who is listening.
Mental model: `button.addEventListener('click')` for the server side. **Servers, streams, sockets and `process` are all EventEmitters.**

▶ Code: [`implementation/tut08_events/`](../implementation/tut08_events/)

```text
        API                                     RULES
         \                                        /
 on / once / emit ─\           emit() is SYNC ───/
 off (same fn ref) ─\          'error' w/o listener THROWS
 prependListener ────\         >10 listeners → leak warning
                      ►      EVENTEMITTER      ◄
 events.once / on ───/         \ build your own (interview)
 captureRejections  /           \ EventTarget (web API)
 AbortSignal cleanup/            \ event bus, emit cost
         /                         \
     ASYNC & CLEANUP                 EXPERT
```

---

## 🟢 Basics

```js
const shop = new EventEmitter();
shop.on('order', (item, qty) => …);       // every time
shop.once('order', () => …);              // first time only
shop.emit('order', 'Keyboard', 2);        // → true (someone listened)
shop.emit('refund');                      // → false (no listeners)
```

| Method | Does |
|---|---|
| `on` / `addListener` | Listen every time |
| `once` | Listen once, then auto-remove |
| `emit(name, ...args)` | Call the listeners **in registration order**; returns `true`/`false` |
| `off` / `removeListener` | Remove (needs the **same function reference**) |
| `listenerCount`, `removeAllListeners` | Count / clear |

### Key facts (real outputs)

| Fact | Output |
|---|---|
| **`emit()` is synchronous** | `1. before emit → 2. listener A → 3. listener B → 4. after emit` |
| `off(name, newArrowFn)` does nothing | `after off(new arrow fn): 1 (still 1!)` |
| Custom classes `extend EventEmitter` | `Timer` emits `start` → `tick` × 3 → `done` |
| Built-ins are emitters | `http.Server`, `ReadStream`, `process` → `true` |

| Built-in | Events |
|---|---|
| `http.Server` | `request`, `listening`, `close`, `error` |
| Streams | `data`, `end`, `finish`, `error` |
| `process` | `exit`, `SIGTERM`, `uncaughtException` |

---

## 🟡 Rules & Pitfalls

### The `'error'` event ⚠️

```text
no listener      → emit('error') THROWS  → crashes the process
non-Error value  → ERR_UNHANDLED_ERROR
with listener    → handled, process alive ✅
```

**Always attach `.on('error', …)`** to servers, sockets, streams and DB clients.

### Leaks & `MaxListenersExceededWarning`

```text
MaxListenersExceededWarning: Possible EventEmitter memory leak detected.
11 config-changed listeners added … MaxListeners is 10.
```

Cause: `bus.on(…)` **inside a request handler**, never removed. Each listener keeps its closure alive, so memory grows forever.

| Fix | When |
|---|---|
| `off` / `once` | Clear lifetime |
| `signal.addEventListener('abort', () => em.off(name, fn))` | "Until this request ends" (`before 12 → after 11`) |
| `setMaxListeners(n)` | Only if many listeners are **genuinely needed** |

### Order & introspection

| Tool | Use |
|---|---|
| `prependListener` / `prependOnceListener` | Run **first** (validation, auth) |
| `'newListener'` event | Lazy setup when someone subscribes |
| `eventNames()`, `listeners()` | Debug leaks |
| `this` in a `function` listener | The emitter (not in arrow functions) |

### Async listeners

```text
emit returned immediately — it did not wait for the async listener
⚠️ unhandledRejection: async listener failed (emitter never saw it)
✅ captured to error event (captureRejections: true)
```

| Trap | Fix |
|---|---|
| `emit` **doesn't await** async listeners | Use another design if you must wait (explicit await, a queue) |
| A rejection **isn't** an `'error'` event → crash | `new EventEmitter({ captureRejections: true })` or try/catch inside |

### Awaiting events

```js
const [v] = await once(em, 'ready', { signal: AbortSignal.timeout(500) });   // rejects on 'error'
for await (const [x] of on(em, 'reading', { signal })) { … }                // cleans up on abort
```

```text
1. once timed out → AbortError (the TimeoutError is in err.cause)
2. stopped; listeners left: 0
```

⚠️ **`AbortSignal.timeout()` is unref'd**: it doesn't keep the process alive. With nothing else pending, Node exits → **exit code 13** (unsettled top-level await). Servers are fine; scripts and tests get bitten.

### Which pattern?

| Pattern | Fits |
|---|---|
| Promise / await | **One** result, once |
| Callback | One result (legacy) |
| **EventEmitter** | **Many** results over time / **many** listeners |
| Async iterator (`events.on`, streams) | Many results processed sequentially |

> A request is a promise; a server is an EventEmitter.

---

## 🔴 Expert

### Build your own (interview)

```js
class MyEmitter {
  #events = new Map();
  on(name, fn) { (this.#events.get(name) ?? this.#events.set(name, []).get(name)).push(fn); return this; }
  once(name, fn) {
    const w = (...a) => { this.off(name, w); fn.apply(this, a); };
    w.original = fn;                                   // so off(name, fn) still works
    return this.on(name, w);
  }
  off(name, fn) { /* remove l === fn || l.original === fn */ return this; }
  emit(name, ...args) {
    const list = this.#events.get(name);
    if (!list?.length) { if (name === 'error') throw args[0]; return false; }
    for (const fn of [...list]) fn.apply(this, args);  // COPY: listeners may off() mid-emit
    return true;
  }
}
```

```text
hello Asha, (once) welcome Asha → emit 1 true | hello Ravi → emit 2 true
once+off removed → false | error rule → boom | listenerCount(greet) → 1
```

Checklist: **chainable** · `once` removes itself **before** calling · `off` finds `once` wrappers (`.original`) · iterate over a **copy** · the `'error'` rule · `emit` returns a boolean.

### EventEmitter vs EventTarget

| | `EventEmitter` (Node) | `EventTarget` (web standard, also in Node) |
|---|---|---|
| API | `on` / `emit(name, ...args)` | `addEventListener` / `dispatchEvent(new Event(…))` |
| Payload | Any args | An `Event` object (`CustomEvent.detail`) |
| Same fn added twice | Called **twice** | **Deduped** |
| A listener throws | `emit()` **throws**; later listeners **don't run** | Other listeners **still run**; error reported as `uncaughtException` |
| Special `'error'` | ✅ | ❌ |
| Used by | Most Node core | `AbortSignal`, `fetch`-related, web-compatible code |

### Event bus architecture

```js
export const bus = new EventEmitter({ captureRejections: true });
bus.on('error', logError);
export const EVENTS = Object.freeze({ ORDER_PLACED: 'order:placed' });
bus.emit(EVENTS.ORDER_PLACED, order);   // email, inventory, analytics subscribe independently
```

| ✅ Pros | ⚠️ Cons |
|---|---|
| Decouples modules | Hidden control flow ("who reacts to this?") |
| Easy to add subscribers | **In-process + in-memory**: lost on crash, not shared across instances |
| | Sync listeners slow down the emitter |

For **durable, cross-service** events → a message queue (Redis Streams, RabbitMQ, Kafka, SQS).

### Cost

```text
1M emits, 1 listener: 57ms                ← cheap
100k emits + 2µs listener: 213ms          ← slow listeners block the loop
```

Keep listeners fast; push heavy work to a queue or a worker.

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is EventEmitter? | Node's pub/sub class: `on` / `once` / `emit` / `off` |
| Is `emit` sync or async? | **Sync**: listeners run in order before `emit` returns |
| `'error'` with no listener? | Throws, crashing the process |
| Memory-leak warning? | >10 listeners per event; usually adding per request without removing |
| Remove an arrow-fn listener? | Keep a reference; a new arrow fn ≠ the old one |
| Async listener throws? | Unhandled rejection unless `captureRejections: true` |
| Await an event? | `events.once(em, name, { signal })`; many events → `events.on` |
| Implement EventEmitter? | Map of arrays, a once wrapper with `.original`, a copy during emit, the error rule |
| EventEmitter vs EventTarget? | Args vs Event objects, no dedupe vs dedupe, throw stops emit vs continues |
| Event bus vs message queue? | In-memory and non-durable vs persistent and cross-process |
