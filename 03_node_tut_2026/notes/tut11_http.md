# The `http` Module

**`node:http`** lets Node act as a **web server** (`http.createServer`) and as a **client** (`http.request`, or the built-in **`fetch`**). Express, Fastify and Next.js are all built on top of it.
Mental model: every request gives you **`req`** (a **Readable** stream: method, URL, headers, body) and **`res`** (a **Writable** stream: status, headers, body). You **must** end every response.

▶ Code: [`implementation/tut11_http/`](../implementation/tut11_http/) (each demo starts a server on a random port, calls it with `fetch`, then closes it; `00_server.js` stays running on :3000 so you can try it with curl)

```text
       SERVER                                   CLIENT
         \                                        /
 req (Readable) ─────\            fetch() ───────/
 res (Writable) ──────\           res.ok ≠ throw /
 status + headers ─────\          AbortSignal.timeout
                        ►       node:http       ◄
 routing + :params ────/          \ keep-alive agents
 JSON body limits ────/            \ timeouts, client disconnect
 static + ETag + CORS/              \ errors → 500, graceful close
         /                            \
   BUILD AN API                         PRODUCTION
```

---

## 🟢 Server Basics

```js
http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Hello from raw Node ₹');                 // MUST call end()
}).listen(3000);
```

```text
server saw → { method: 'GET', url: '/greet?lang=en', httpVersion: '1.1', userAgent: 'node', custom: 'abc-123' }
client got → 200 OK | text/plain; charset=utf-8 | Hello from raw Node ₹
content-length → 23 (bytes, not characters!)
```

| `req` | `res` |
|---|---|
| `req.method`, `req.url` (path + query only) | `res.statusCode`, `res.setHeader(k, v)` |
| `req.headers` (**lowercase** names) | `res.writeHead(status, headers)` |
| Body = **stream** (`for await (const c of req)`) | `res.write(chunk)` / **`res.end(body)`** |
| | `res.headersSent` (can't change headers after) |

### Status codes (`02`)

| Code | Meaning | Real response |
|---|---|---|
| 200 | OK | JSON body |
| 201 | Created | `Location: /items/42` |
| 204 | No Content | **No body allowed** |
| 301 / 302 / 307 / 308 | Redirect | `Location` header (fetch follows by default) |
| 304 | Not Modified | Cache still valid (ETag) |
| 400 / 401 / 403 / 404 / 405 | Bad input / not logged in / not allowed / missing / wrong method | |
| 413 / 415 / 422 | Body too large / wrong content type / validation failed | |
| 500 / 503 | Server bug / unavailable | |

### Common headers

| Header | Example |
|---|---|
| `Content-Type` | `application/json`, `text/html; charset=utf-8` |
| `Set-Cookie` | `session=abc; HttpOnly; Secure; SameSite=Lax; Path=/` (an array for several) |
| `Cache-Control` + `ETag` | `public, max-age=3600`, `"v1"` |
| `Location` | Redirects, 201 Created |
| `Allow` | With a 405 |

---

## 🟡 Building an API by Hand

### Routing (`03`)

```js
const { pathname, searchParams } = new URL(req.url, 'http://localhost');   // never parse by hand
'/users/:id' → /^\/users\/(?<id>[^/]+)$/  → match.groups
```

```text
GET    /users/7/posts/99                      → 200 {"id":"7","postId":"99"}
GET    /search?q=node%20js&page=2&tag=a&tag=b → 200 {"q":"node js","page":2,"tags":["a","b"]}
DELETE /users/42                              → 405 Method Not Allowed  Allow: GET
GET    /nope                                  → 404
```

Query values are **strings** (`Number(page)`); repeated keys → `getAll()`. `URLPattern` is also available as a global in Node 24.

### Safe JSON body parsing + REST CRUD (`04`)

```js
async function readJson(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, …);
  for await (const chunk of req) { size += chunk.length; if (size > MAX) throw new HttpError(413, …); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new HttpError(400, 'Invalid JSON'); }
}
```

```text
POST   /todos   → 201 {"id":1,"title":"Learn http module","done":false}
PATCH  /todos/1 → 200 {…"done":true}
DELETE /todos/2 → 204
GET    /todos/2 → 404 Todo 2 not found
POST bad JSON   → 400 | empty title → 422 | form data → 415 | 20 KB → 413
```

**Always:** check the content-type · **limit body size** (DoS) · `concat` before decoding · validate fields · never leak stack traces (`500 → "Internal Server Error"`).

### `fetch` as a client (`05`)

| Case | Behaviour |
|---|---|
| GET / POST JSON | `await res.json()`; send `JSON.stringify(body)` + `Content-Type` |
| **4xx / 5xx** | **Does NOT throw**: check `res.ok` / `res.status` |
| Network failure | Throws `TypeError: fetch failed` (`cause.code` = `ECONNREFUSED`) |
| Blocked ports (e.g. `:1`) | `bad port` (fetch spec safety list) |
| Timeout | `{ signal: AbortSignal.timeout(ms) }` → `TimeoutError` |

```js
async function getJson(path) {
  const res = await fetch(url + path, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`, { cause: await res.text() });
  return res.json();
}
```

### Static files, ETag & CORS (`08`)

```text
GET /                       → 200 text/html   (streamed with pipeline)
GET / + If-None-Match       → 304             (ETag = size-mtime → browser reuses its cache)
GET /%2e%2e/…               → 404             (fetch normalizes '..' on the client)
GET /..%2f04_json_api.js    → 403             (encoded slash reaches the server → traversal blocked)
OPTIONS preflight (allowed) → 204 + Access-Control-Allow-Origin
GET from evil origin        → 200 but NO Allow-Origin header → the BROWSER blocks JS from reading it
```

- **CORS is enforced by browsers, not servers.** It doesn't protect your API from curl or other servers.
- Add `Vary: Origin` when you echo the origin.

---

## 🔴 Production Concerns

### Keep-alive (`06`)

```text
keepAlive: false → 200 requests, 200 TCP connections, 105ms
keepAlive: true  → 200 requests,   1 TCP connection,   20ms   (~5× faster)
```

`fetch` and `http.globalAgent` (Node 19+) keep connections alive by default. Tune `maxSockets` for high-volume upstream calls.

### Lifecycle & timeouts (`07`)

```text
[server] /fast: response fully sent                       ← 'finish'
client: gave up after 100ms
[server] /slow: client disconnected early → abort work    ← 'close' before writableFinished
```

| Setting | Default | Protects against |
|---|---|---|
| `requestTimeout` | 300000 ms | Requests that never finish arriving |
| `headersTimeout` | 60000 ms | **Slowloris** (dripping headers slowly) |
| `keepAliveTimeout` | 5000 ms | Idle sockets (set it **above** the load balancer's idle timeout to avoid 502s) |

Use `res.on('close')` + an AbortController to **cancel DB or upstream work** when the client leaves.

### Errors & graceful shutdown (`09`)

```text
1. /boom → 500 {"error":"Internal Server Error"}   (details logged server-side only)
2. second server on same port → EADDRINUSE          (server.on('error'))
3. shutdown while /slow is in flight → it still completes; new requests → ECONNREFUSED
```

```js
const safe = (h) => async (req, res) => { try { await h(req, res); } catch (e) { log(e); if (!res.headersSent) res.writeHead(500); res.end(…); } };
process.on('SIGTERM', () => { server.close(done); server.closeIdleConnections(); });   // tut04
```

### Low-level `http.request` (`10`)

```js
const req = http.request(url, { method: 'POST' }, (res) => { … });
req.write('chunk'); req.end();            // streamed upload → 'transfer-encoding: chunked'
```

It's what `fetch`, axios and SDKs build on. Use it for fine control (agents, streaming uploads, sockets).

### Why frameworks exist

| You wrote by hand | Express / Fastify gives you |
|---|---|
| Regex routing, 405 `Allow` | Routers, `req.params` |
| `readJson` with limits | `express.json({ limit })` |
| try/catch wrappers | Error middleware |
| Static + ETag + traversal guard | `express.static` |
| CORS headers | The `cors` middleware |

HTTP/2 and HTTPS: `node:http2`, `node:https` (same ideas plus TLS certificates; usually terminated at a proxy or load balancer).

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What are `req` and `res`? | `IncomingMessage` (Readable) and `ServerResponse` (Writable) |
| Forget `res.end()`? | The request hangs until the client times out |
| Read a POST body? | Stream it (`for await`), limit the size, concat, `JSON.parse` in a try |
| `req.url` contents? | Path + query only; parse with `new URL(req.url, base)` |
| Does fetch throw on 404/500? | **No**: check `res.ok`; it throws only on network errors or aborts |
| 401 vs 403? | Not authenticated vs authenticated but not allowed |
| 301 vs 302 vs 304? | Permanent / temporary redirect / not modified (cache) |
| CORS? | Browser-enforced; the server sends `Access-Control-Allow-*`; preflight = OPTIONS |
| ETag? | Content validator → `If-None-Match` → 304 saves bandwidth |
| Keep-alive? | Reuses TCP connections, much faster |
| Slowloris? | Slow headers holding sockets open → `headersTimeout` |
| Client disconnects mid-request? | `res.on('close')` without finishing → abort the work |
| Graceful shutdown? | `server.close()` + `closeIdleConnections()`, let in-flight requests finish |
| Why Express? | Routing, body parsing, middleware, error handling, static files |
