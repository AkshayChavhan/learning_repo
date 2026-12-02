# Middleware

**Middleware** is a function **`(req, res, next)`** that runs between the request arriving and the response. It can **pass on** (`next()`), **respond** (which stops the chain) or **report an error** (`next(err)`), and it can attach data like `req.user` for later layers.
Mental model: **airport checkpoints**. Each one lets you through or stops you, **in a fixed order**.

▶ Code: [`implementation/tut13_middleware/`](../implementation/tut13_middleware/) (tests: `node --test`)

```text
       BASICS                                  STACK & ORDER
         \                                        /
 (req,res,next) ─\         logging→security→parsers
 next() | respond \        auth → routes → 404 → errors
 res.on('finish') ─\       helmet/cors/rate-limit /
                    ►      MIDDLEWARE         ◄
 4-arg error mw ───/         \ engine: fn.length === 4
 next(err), headersSent       \ Express linear vs Koa onion
 401 vs 403 ──────/            \ AsyncLocalStorage request id
         /                       \
     ERRORS & AUTH                 EXPERT
```

---

## 🟢 Basics

```js
app.use((req, res, next) => {
  req.requestTime = new Date();                                        // attach data
  if (req.query.blocked) return res.status(403).json({ error: '…' });   // STOP
  next();                                                              // pass on
});
```

```text
GET /hello           → mw 1 → mw 2 → handler → 200
GET /hello?blocked=1 → mw 1 → 403 (the handler never runs)
```

### Scopes

| Scope | Code | Use | Demo |
|---|---|---|---|
| Global | `app.use(mw)` | Logging, parsing, security | `["global"]` |
| Path prefix | `app.use('/admin', mw)` / `router.use(mw)` | Auth for an area | `["global","admin-only"]` |
| Route-level | `app.get('/x', mw1, mw2, handler)` | Validation, permissions | `["global","route-level A","route-level B"]` |

### "After" logic: `res.on('finish')`

```js
const start = process.hrtime.bigint();
res.on('finish', () => console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`));
next();
```

```text
GET /fast → 200 (2.1ms) | GET /slow → 200 (121.9ms) | GET /missing → 404 (1.0ms)
```

### Built-ins

| Middleware | Does |
|---|---|
| `express.json()` | JSON body → `req.body` |
| `express.urlencoded({ extended: false })` | HTML form → `req.body` |
| `express.static(dir)` | Serve files |

Each parser only handles **its** `Content-Type`: `text/plain` → `req.body` stays `undefined`.

⚠️ **No `next()` and no response → the request hangs silently** (`TimeoutError` on the client).

---

## 🟡 Order, Third-Party, Auth, Errors

### Order = behaviour

```text
parser after route → {"body":"undefined"}        😱
auth after route   → 200 {"secret":42}           😱 security hole
404 before routes  → everything 404              😱
```

```text
1 logging → 2 helmet/cors/compression/rate-limit → 3 parsers → 4 auth → 5 routes → 6 404 → 7 error handlers
```

### The standard stack

| Package | Job | Demo |
|---|---|---|
| **morgan** / pino-http | Request logs | `GET /api/me 200 47B - 1.540 ms` |
| **helmet** | Security headers, removes `X-Powered-By` | CSP, HSTS, `nosniff`, `SAMEORIGIN`, `no-referrer` |
| **cors** | `Access-Control-Allow-*` + preflight | `https://app.example.com` |
| **compression** | gzip responses over 1 KB | `content-encoding: gzip` |
| **cookie-parser** | `req.cookies` | `{ session: 'abc123', theme: 'dark' }` |
| **express-rate-limit** | Per-IP limit → **429** | `r=2 → r=1 → r=0 → 429` (needs a correct `trust proxy`) |

### Factories

```js
const requireFields = (...fields) => (req, res, next) => { … };   // (opts) => middleware
const timeout = (ms) => …;  const cacheFor = (s) => …;
```

```text
missing field → 400 "missing: email" | slow route → 503 "timed out after 100ms" | Cache-Control: public, max-age=3600
```

### Auth: 401 vs 403

```js
api.use(authenticate);                                       // no/invalid token → 401, else req.user
api.delete('/users/:id', authorize('admin'), handler);       // wrong role → 403
```

| | 401 | 403 |
|---|---|---|
| Meaning | **Who are you?** (not authenticated) | **Not allowed** (authenticated) |
| Middleware | `authenticate` | `authorize(role)` |

### Control flow

| Call | Effect |
|---|---|
| `next()` | Next layer |
| `next('route')` | Skip the rest of this route's handlers (`/users/me` → "current user") |
| `next('router')` | Leave the router (`/feature` → stable, `?beta=1` → beta) |
| `next(err)` | Jump to the error handlers |

### Error-handling middleware ⭐

```js
app.use(notFound);                                         // a normal mw (404 is NOT an error)
app.use((err, req, res, next) => { log(err); next(err); });  // log
app.use((err, req, res, next) => {                           // respond
  if (res.headersSent) return next(err);                     // too late → Express closes the connection
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: { code: 'MALFORMED_JSON' } });
  const status = err.status ?? 500;
  res.status(status).json({ error: { code: err.code ?? 'INTERNAL', message: status === 500 ? 'Internal Server Error' : err.message } });
});
```

| Error source | Reaches the handler? |
|---|---|
| Sync `throw` | ✅ |
| Async throw / rejection | ✅ Express 5 · ❌ Express 4 |
| `next(err)` | ✅ |
| **Callback / timer / stream event** | ❌ unless **you** call `next(err)` |
| Bad JSON body | ✅ `err.type === 'entity.parse.failed'` |
| Error after a partial response | Express's final handler logs the stack and closes the socket (`UND_ERR_SOCKET`) |

Rules:
- **Exactly 4 params.**
- **Register last.**
- Chain handlers with `next(err)`.
- **Never leak internals** on a 500.
- Use custom `AppError(status, message, code)`.

---

## 🔴 Expert

### The engine (~40 lines, `12`)

```js
const isErrorHandler = layer.fn.length === 4;
if (err && !isErrorHandler) return next(err);
if (!err && isErrorHandler) return next();
try { const r = layer.fn(...); if (r instanceof Promise) r.catch(next); } catch (e) { next(e); }
```

```text
/ok → 200 | /admin → 401 | /sync → 500 caught | /async → 500 caught | /nothing → 404
```

⚠️ Default parameters or `...args` change `fn.length` and **break error-handler detection**.

### Linear (Express) vs onion (Koa)

```text
Koa:     A before → B before → handler → B after → A after (≥50ms) ✅
Express: A before → handler starts → "A after" (headersSent: false) 😱 → handler responds
```

| | Express | Koa / Hono |
|---|---|---|
| `next()` | Doesn't wait for async downstream | **A promise** of the rest |
| After logic | `res.on('finish')` | After `await next()` |
| Errors | 4-arg middleware | try/catch around `await next()` |

### Request context (AsyncLocalStorage)

```js
context.run({ requestId }, next);       // in middleware
log = (m) => console.log(`[${context.getStore()?.requestId}] ${m}`);   // anywhere
```

```text
[req-AAA] GET /orders → [req-BBB] GET /orders → [req-BBB] got 3 → [req-AAA] got 3   ✅ correct under concurrency
```

Use it for log correlation, an `X-Request-Id` for support, tracing (OpenTelemetry). Next.js `cookies()` uses the same mechanism.

### Testing in isolation

```text
node --test → ✔ valid token sets req.user  ✔ missing token 401  ✔ wrong scheme 401
```

Use a fake `req`/`res` + a spy `next`, and **inject dependencies** (`makeAuthenticate(verifyToken)`).

### Cost (autocannon)

```text
0 no-op → 42224 req/s (100%) | 20 → 35213 (83%) | 100 → 28115 (67%)
```

Every global `app.use` runs on every request, so **scope middleware to routers**.

### Anti-patterns

| ❌ | ✅ |
|---|---|
| No `next()` / no response | Every branch: `next()` or `return res…` |
| `next()` **and** a response | `return` early |
| `await next()` for after logic in Express | `res.on('finish')` |
| 3-param error handler | 4 params |
| `throw` inside a timer/stream callback | `next(err)` |
| Heavy global middleware | Scope it |
| Business logic in middleware | Cross-cutting concerns only; logic → services |

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is middleware? | `(req, res, next)` in the pipeline: pass on, respond, or error |
| How is error middleware detected? | `fn.length === 4` |
| `next(err)`? | Skips the normal middleware and runs the error handlers |
| Why does order matter? | An array walked in order: parsers/auth before routes, 404/errors last |
| Async errors 4 vs 5? | 4 hangs (wrapper needed); 5 forwards automatically |
| Callback errors? | `next(err)` manually |
| 401 vs 403? | Not authenticated vs not allowed |
| Middleware factory? | `(opts) => (req, res, next) => {}` |
| Express vs Koa? | Linear vs onion (`await next()`) |
| Response time? | Timer + `res.on('finish')` |
| Request ID everywhere? | Middleware + AsyncLocalStorage |
| Test middleware? | Fake req/res + spy next, injected dependencies |
| Implement `next()`? | Index over the stack, error-mode skipping, try/catch + `promise.catch(next)` |
