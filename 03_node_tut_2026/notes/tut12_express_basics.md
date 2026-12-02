# Express Basics

**Express** is a minimal framework on top of **`node:http`** (tut11). It adds **routing**, **`req`/`res` helpers** and **middleware**, the parts you wrote by hand before. We use **Express 5** (5.3.0); Express 4 is still common in existing code.
Mental model: an app is an **ordered list of layers** (middleware + routes). Each request walks it **top to bottom**, and the **first** layer that responds ends it.

▶ Code: [`implementation/tut12_express/`](../implementation/tut12_express/) (`npm run dev` → `00_server.js`; `npm run project` → the layered Todo API in `09_project/`)

```text
       ROUTING                                   INPUT / OUTPUT
         \                                          /
 app.METHOD(path) ──\            req.params/query ─/
 first match wins ───\           req.body + express.json()
 Router + mergeParams \          res.status().json() /
                       ►        EXPRESS            ◄
 routes→controllers ──/           \ layer stack, next()
 services→repositories/            \ Express 4 vs 5
 app.js vs server.js /              \ trust proxy, defaults, perf
         /                            \
     STRUCTURE                         EXPERT
```

---

## 🟢 Basics

### Raw http vs Express

```js
app.get('/users/:id', (req, res) => res.json({ id: req.params.id, fields: req.query.fields }));
// replaces: URL parsing + regex + writeHead + JSON.stringify + a manual 404
```

⚠️ The default 404 is an **HTML page** (`Cannot GET /nope`), so APIs add a JSON 404 handler.

### Routes

| Method | REST meaning | Typical status |
|---|---|---|
| `app.get` | Read | 200 |
| `app.post` | Create | **201** |
| `app.put` / `app.patch` | Replace / partial update | 200 |
| `app.delete` | Remove | **204** |
| `app.route('/cart').get().post()` | Several methods on one path | |
| `app.all('/ping')` | Any method | |

- **The first match wins** (top to bottom).
- ⚠️ A wrong method on an existing path → **404, not 405** (no automatic `Allow` header).

### Input

| Source | Example | Gotcha |
|---|---|---|
| `req.params` | `/users/:id` → `{ id: '42' }` | **Always strings** |
| `req.query` | `?page=2&tag=a&tag=b` → `{ page: '2', tag: ['a','b'] }` | Strings **or arrays** |
| `req.body` | JSON | Needs **`app.use(express.json())`**, otherwise `undefined` |
| `req.get('authorization')`, `req.ip`, `req.path`, `req.hostname` | | Headers are case-insensitive |

**Convert + validate everything** (Zod in tut14).

### Output

| Method | Result |
|---|---|
| `res.status(201).json(obj)` | ✅ APIs (`application/json`) |
| `res.send('text')` | ⚠️ `text/html` |
| `res.sendStatus(204)` | Status only |
| `res.redirect(301, '/x')` | `Location` header |
| `res.set()` / `res.type('csv')` / `res.cookie()` | Headers, `Set-Cookie` |
| `res.attachment()` / `res.download()` / `res.sendFile()` | Files |

⚠️ **Exactly one response.** Responding twice → **`ERR_HTTP_HEADERS_SENT`** (a missing `return`); not responding → the request **hangs**.

---

## 🟡 Routers & Structure

### `express.Router`

```js
const users = express.Router();
const posts = express.Router({ mergeParams: true });   // sees the parent's :userId
users.use('/:userId/posts', posts);
app.use('/api/users', users);                            // paths inside are RELATIVE
app.use('/api/v1/health', health); app.use('/api/v2/health', health);   // req.baseUrl differs
```

### Route order

```text
'/users/:id' before '/users/me' → GET /users/me → {"route":":id","id":"me"} 😱
'/users/me' first               → {"route":"me"} ✅
```

### Express 5 path syntax ⚠️

| Need | Express 4 | **Express 5** | Demo |
|---|---|---|---|
| Wildcard | `/files/*` → **PathError** | `/files/*filepath` | `["docs","2026","report.pdf"]` (an array) |
| Optional | `/:id?` → **PathError** | `/users{/:id}` | `/users` → ALL, `/users/7` → 7 |
| Catch-all | `'*'` | `'/*splat'` or `app.use()` | |
| Two params in a segment | | `/:name.:ext` | `{"name":"invoice","ext":"pdf"}` |
| Inline regex `/:id(\\d+)` | ✅ | ❌ Removed | Validate in the handler |

### `router.param`

```js
todos.param('id', (req, res, next, id) => { const t = db.get(id); if (!t) return res.status(404)…; req.todo = t; next(); });
```

Shared "load or 404" logic for every `:id` route.

### Layered project ⭐ (`09_project/`)

```text
src/server.js        listen, PORT, SIGTERM          (process concerns)
src/app.js           express(), middleware, routers, JSON 404, error handler — EXPORTS app
routes/              URL + method → controller
controllers/         req → service → res            (HTTP only)
services/            business rules, throw errors   (NO req/res → reusable + testable)
repositories/        storage (in-memory → DB in tut15)
```

| Layer | Must not know | Benefit |
|---|---|---|
| Routes | Logic | The API at a glance |
| Controllers | Storage | Thin HTTP adapter |
| **Services** | **`req`/`res`** | Reuse from jobs, CLIs, tests |
| Repositories | HTTP, rules | Swap the DB freely |

```text
POST {title:'x'}           → 400 title must be at least 3 characters   (service rule)
PATCH /1/complete twice    → 400 Todo 1 is already done                 (business rule)
GET /api/nothing           → 404 {"error":"Cannot GET /api/nothing"}    (JSON 404)
```

The services just `throw`. **Express 5 forwards async errors** to the 4-argument error handler, so there's no try/catch in the controllers.

---

## 🔴 Expert

### The layer stack

```text
• middleware (start)  • middleware (logger)  • route GET /a  • middleware (/api)  • route GET /api/b  • middleware (404)
GET /a    → start → logger → handler 1 → handler 2 → respond
GET /api/b→ start → logger → /api middleware → respond
GET /zzz  → start → logger → 404 catch-all
```

- Order = behaviour; the 404 handler goes last.
- Several handlers per route (`auth, validate, handler`).
- Matching is **linear**.
- No response + no `next()` = a hung request.

### Express 4 vs 5 (both run side by side)

| | Express 4 | **Express 5** |
|---|---|---|
| Async throw | **Request hangs** + `unhandledRejection` 😱 | **500 via the error handler** ✅ |
| `?user[name]=asha` | `{"user":{"name":"asha"}}` (extended `qs`) | `{"user[name]":"asha"}` (simple) |
| POST with no body | `req.body = {}` | **`undefined`** → write `req.body ?? {}` |
| Paths | `*`, `:id?`, regex | `/*name`, `{/:id}` |
| Removed | | `app.del`, `req.param()`, `res.send(status)`, `res.json(obj, status)` |
| Express 4 fix | try/catch + `next(err)`, or `express-async-errors` | Built in |

### `trust proxy`

```text
false → ip ::1 (the proxy), protocol http
1     → ip 203.0.113.7, protocol https, secure true   ✅
true  → a client-spoofed X-Forwarded-For → ip 1.2.3.4 😱 (bypasses IP rate limits)
```

Set it to the **number of proxies** (or their IPs). It affects `req.ip`, `req.protocol`, `req.secure` and secure cookies.

### Defaults to change

| Default | Demo | Fix |
|---|---|---|
| `X-Powered-By: Express` | Header present | `app.disable('x-powered-by')` / helmet |
| Query arrays | `?name=a&name=b` → 500 `toUpperCase is not a function` | Validate the types (Zod) |
| `express.json` limit 100kb | 200 KB → **413** `entity.too.large` | Keep it small; raise per route |
| ETag on | `W/"10-…"` | Usually keep |

### Performance (autocannon, separate processes)

```text
raw node:http       93045 req/s (100%)
express             44656 req/s (48%)
express +200 routes 31963 req/s (34%)   ← linear matching
```

- The overhead is real but **rarely the bottleneck**: DB and network time dominate.
- **Fastify** is closer to raw (radix router + schema serialization).
- ⚠️ Benchmark with the server in a **separate process** and a real load tool. An in-process `fetch` loop showed Express "beating" raw, which was noise.

### Production starter

```js
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use('/api/v1', apiRouter);
app.use(notFoundJson);      // after all the routes
app.use(errorHandler);      // last, 4 args
```

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is Express? | Minimal framework over `node:http`: routing, helpers, middleware |
| `app.get` vs `app.use`? | Exact path + method vs any method + path prefix |
| params vs query vs body? | Path / `?query` / parsed body; all untrusted strings (or arrays) |
| Routing internals? | An ordered layer stack, linear walk, `next()` |
| Route order? | The first match wins: specific routes before `/:id` |
| Router? | A mountable mini-app; `mergeParams` for parent params |
| Express 4 vs 5? | Async error forwarding, simple query parser, path syntax, `req.body` undefined, removed APIs |
| `app.js` vs `server.js`? | Import the app in tests without listening |
| Layered architecture? | Routes → controllers → services (no `req`/`res`) → repositories |
| `trust proxy`? | Real IP from `X-Forwarded-For`; `true` allows spoofing |
| Handler hangs? | No response and no `next()`, or an async throw in Express 4 |
| Is Express slow? | ~50% of raw, rarely the bottleneck; Fastify if needed |
