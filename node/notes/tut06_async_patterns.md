# Async Patterns

Node does slow work (I/O) **without waiting**. There are three ways to *write* that work: **callbacks** (2009) → **Promises** (2015) → **async/await** (2017). All three are equally non-blocking; each newer style is easier to read and to handle errors in.
Mental model: a **Promise** is a placeholder for a future value. `await` pauses **only the current function** while the event loop keeps serving everything else.

▶ Code: [`implementation/tut06_async_patterns/`](../implementation/tut06_async_patterns/)

```text
        STYLES                                 COMBINING
          \                                      /
 callbacks (err-first) ─\        all / allSettled ─/
 promises (.then/.catch) \       race / any ──────/
 async/await + try ───────\      seq vs parallel /
                           ►    ASYNC PATTERNS  ◄
 forEach doesn't wait ────/       \ AbortController / timeout
 missing return / await  /         \ concurrency limit, for await
 Zalgo, double callback /           \ thenables, Promise.all impl
          /                           \
      PITFALLS                         EXPERT / CONTROL
```

---

## 🟢 The Three Styles

| | Callbacks | Promises | async/await |
|---|---|---|---|
| Shape | `fn(args, (err, res) => …)` | `fn(args).then().catch()` | `const res = await fn(args)` |
| Errors | `if (err)` at every level | One `.catch` for the chain | `try / catch / finally` |
| Many steps | Nested pyramid 😩 | Flat chain 🙂 | Top-to-bottom 😍 |

### Callbacks (error-first)

```text
(reads started — callbacks run later)
❌ missing.json: ENOENT        ← finished first: async completes in ANY order
✅ user.json: Asha
```

| Rule | Why |
|---|---|
| Check `err` first and `return` | Otherwise the code runs with `data === undefined` |
| Call the callback **exactly once** | Double responses / double writes |
| Never `throw` inside an async callback | Uncatchable → crash |

`ENOENT` = file doesn't exist. **Callback hell** = dependent steps nest sideways (`02_callback_hell.js`).

### Promises

```text
PENDING ──► FULFILLED (.then)  |  REJECTED (.catch)   → .finally either way. Settles ONCE.
```

```js
readJson('user.json')
  .then((u) => readJson(u.ordersFile))   // RETURN → the next .then waits
  .then((o) => readJson(o.shippingFile))
  .catch((err) => …)                     // one catch for all steps
  .finally(() => …);
```

**#1 bug:** forgetting `return` inside `.then`, so the next step gets `undefined` and doesn't wait.

### async/await

```js
async function showShipping(file) {
  try {
    const user = await readJson(file);
    const orders = await readJson(user.ordersFile);
    …
  } catch (err) { … } finally { … }
}
```

- An `async` function **always returns a promise** (a return becomes fulfilled, a throw becomes rejected).
- `await` gives you the value **or throws** the rejection.
- Top-level `await` works in ESM.

### `util.promisify` & built-in promise APIs

```js
const getUserAsync = promisify(getUser);   // error-first, callback LAST
```

| Callback | Promise ✅ |
|---|---|
| `fs.readFile` | `node:fs/promises` |
| `setTimeout` | `node:timers/promises` → `await sleep(ms)` |
| `dns.lookup` | `node:dns/promises` |
| `stream.pipeline` | `node:stream/promises` |

---

## 🟡 Combining & Controlling

### Sequential vs parallel

```text
sequential : 604ms   (300 + 200 + 100)
Promise.all: 301ms   (max)                 ← independent calls → parallel
start-then-await: 302ms
```

The promise **starts when you call the function**, not when you `await` it. Use sequential awaits **only** when a step needs the previous result.

### Combinators (`A` ok 100 ms, `B` fails 50 ms, `C` ok 150 ms)

| | Output | Resolves | Rejects | Use |
|---|---|---|---|---|
| `all` | `rejected FAST: B failed` | All values, **input order** | Any one fails | All required |
| `allSettled` | `✅ A \| ❌ B \| ✅ C` | `{status, value/reason}[]` | Never | Batches, partial OK |
| `race` | `B failed` | First to **settle** | First settled fails | First response |
| `any` | `A` | First to **succeed** | All fail → `AggregateError` | Redundant mirrors |

⚠️ **Fail-fast ≠ cancel**: the other promises keep running.

### Async loops

```text
forEach: "done" after 0ms ❌     for...of: 304ms (sequential)     map + Promise.all: 102ms (parallel)
```

| Need | Pattern |
|---|---|
| Parallel | `await Promise.all(items.map(async …))` |
| Sequential / order / rate limit | `for (const x of items) await …` |
| Never | `forEach` / `filter` / `reduce` with `async` |

### Timeouts & cancellation

```text
1. fetch timeout     → TimeoutError       AbortSignal.timeout(200)
2. manual abort      → AbortError         controller.abort(reason)
3. any(cancel, 150ms)→ TimeoutError       AbortSignal.any([...])
4. own fn cancelled  → TimeoutError       signal.throwIfAborted()
```

- Pass `{ signal }` to: `fetch`, `fs/promises`, `timers/promises`, `events.once`, `child_process`, `pipeline`.
- `Promise.race` with a timer **doesn't stop the work**; `AbortSignal` does.

### Error patterns

| Pattern | Output |
|---|---|
| `return promise` inside try (no await) ❌ | `escaped to caller: boom` |
| **`return await`** inside try ✅ | `caught inside ✅` |
| Inline fallback `await x().catch(() => def)` | `{ theme: 'light' }` |
| **Wrap**: `new Error('Failed to load user 7', { cause: err })` | Context + original error |
| **Retry with exponential backoff** (50 → 100 ms) | `success on 3rd try` (idempotent operations only) |

❌ Empty `catch {}`, log-and-continue, a try/catch around every line.

---

## 🔴 Expert

### Concurrency limit (worker pool)

```js
async function mapLimit(items, limit, fn) {
  const results = []; let next = 0;
  const worker = async () => { while (next < items.length) { const i = next++; results[i] = await fn(items[i]); } };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
```

```text
limit  1 → 1013ms | limit 3 → 405ms | limit 10 → 101ms   (10 tasks × 100ms)
```

Protects DB pools, API rate limits (429), sockets and memory. In production: `p-limit` / `p-map`.

### Async iterators

```js
async function* fetchAllUsers() { for (page…) { await fetchPage(); yield* users; } }
for await (const u of fetchAllUsers()) { if (…) break; }   // lazy: later pages never fetched
```

- **Lazy + constant memory**: good for pagination, DB cursors, big files.
- Built-in async iterables: **streams**, `readline`, `events.on`, `opendir`. Collect with `Array.fromAsync()`.

### Bridges

| Tool | Use |
|---|---|
| `await once(emitter, 'ready')` | One event → a promise (**rejects on `'error'`**) |
| `Promise.withResolvers()` | `resolve`/`reject` outside the constructor (match replies to requests) |
| `promisify` / `callbackify` | Callback ⇄ promise |

### Implement `Promise.all`

```js
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable], results = new Array(items.length);
    let remaining = items.length;
    if (!remaining) return resolve(results);
    items.forEach((item, i) => Promise.resolve(item).then((v) => {
      results[i] = v; if (--remaining === 0) resolve(results);
    }, reject));
  });
}
// → [ 'slow', 'fast', 42 ] (input order), [] for empty input, fail-fast
```

Checklist: an **index** (not push) · a **counter** · empty input · `Promise.resolve(item)` · reject on the first error.

### Promise internals

| Fact | Demo |
|---|---|
| `await` works on any **thenable** (`.then` method) | `value from a thenable` |
| `Promise.resolve(p) === p` | `true` |
| **Settles once**; later calls ignored | `first` |
| A throw in the executor → rejection | `rejected: thrown in executor` |
| The executor runs **synchronously**; `.then` is always async | |
| A promise is a **result container**, not a task → it can't cancel | |

### Mixing callbacks & promises ⚠️

| Bug | Output | Fix |
|---|---|---|
| **Zalgo**: sometimes sync, sometimes async | Round 1: `after call → callback`; round 2: `callback → after call` | Always async (`queueMicrotask`) |
| `cb` inside `.then` + `.catch(cb)` | Callback called **twice** | `.then(onOk, onErr)`, `callbackify`, or async all the way |

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| Callbacks vs promises vs async/await? | Same non-blocking work; better readability and error handling with each |
| Error-first callback? | `cb(err, result)`; check err; call once |
| Promise states? | pending → fulfilled/rejected; settles once |
| all / allSettled / race / any? | All or fail fast / all results / first settled / first success |
| Does `Promise.all` cancel the others? | No; use AbortController |
| Sequential vs parallel? | Sum vs max of the times |
| `forEach` + async? | Doesn't wait; use `for…of` or `map` + `all` |
| Timeouts? | `AbortSignal.timeout(ms)`; `race` doesn't stop the work |
| Limit concurrency? | A worker pool / `p-limit` |
| Async iterator? | `for await`; lazy, constant memory; streams are async iterables |
| Implement `Promise.all`? | Index, counter, empty input, `Promise.resolve`, fail-fast |
| Thenable? | An object with `.then`; `await` adopts it |
| Zalgo? | Sometimes-sync APIs → unpredictable order |
| `return await`? | Needed inside try/catch |
