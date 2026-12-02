# Node.js Learning Plan — December 2026 (Basic → Intermediate → Expert)

> Mark each topic with `[x]` when done. Format: `- [ ]` = pending, `- [x]` = completed.
> Notes go in `03_node_tut_2026/notes/tutNN_<topic>.md`, code in `03_node_tut_2026/implementation/tutNN_<topic>/`.

**2026 reality check:** modern Node means **ES Modules**, `async/await` and `node:`-prefixed imports.
It has a lot built in that used to need packages: `fetch`, a test runner, `--watch`, `--env-file`
and running TypeScript directly. Use the current **LTS** version.

---

## 🟢 PART 1 — FOUNDATIONS

### 1. What is Node.js? (tut01)
- [x] Runtime = V8 + libuv + core modules
- [x] Node vs browser JavaScript
- [x] Single-threaded + non-blocking I/O (the core idea)
- [x] What Node is good / bad at

### 2. Running Node & npm (tut02)
- [x] `node file.js`, REPL, `--watch`, `--env-file`
- [x] `npm`, `npx`, `package.json`, `package-lock.json`
- [x] Semantic versioning (`^`, `~`), `dependencies` vs `devDependencies`
- [x] npm scripts, `node_modules`, global vs local installs

### 3. Modules: CommonJS vs ES Modules (tut03)
- [x] `require` / `module.exports` vs `import` / `export`
- [x] `"type": "module"`, `.mjs` / `.cjs`
- [x] `node:` prefix, `import.meta.dirname` vs `__dirname`
- [x] Module caching, `require(esm)`, dynamic `import()`

### 4. Globals & `process` (tut04)
- [x] `globalThis`, `process`, `console`, timers
- [x] `process.env`, `process.argv`, `process.exit()` & exit codes
- [x] `process.on('uncaughtException' | 'unhandledRejection' | 'SIGINT')`

---

## 🟡 PART 2 — CORE NODE

### 5. Event Loop In Depth (tut05)
- [x] Phases: timers → pending → poll → check → close
- [x] `process.nextTick` vs Promise microtasks vs `setImmediate` vs `setTimeout`
- [x] libuv thread pool (fs, crypto, dns, zlib)
- [x] Blocking the event loop & how to avoid it

### 6. Async Patterns (tut06)
- [x] Callbacks (error-first) → Promises → `async/await`
- [x] `util.promisify`, `Promise.all` / `allSettled` / `race`
- [x] `AbortController` & timeouts
- [x] Error handling in async code

### 7. File System & Path (tut07)
- [x] `fs/promises`: read, write, append, mkdir, readdir, stat, rm
- [x] Sync vs callback vs promise APIs — when to use which
- [x] `path` (`join`, `resolve`, `extname`), `os`
- [x] Watching files, `fs.glob`

### 8. Events (tut08)
- [x] `EventEmitter`: `on`, `once`, `emit`, `off`
- [x] Building your own emitter class
- [x] Error events & memory-leak warnings

### 9. Buffers (tut09)
- [x] What binary data is & why Buffers exist
- [x] Creating, encoding (`utf8`, `base64`, `hex`), slicing

### 10. Streams (tut10)
- [x] Readable, Writable, Duplex, Transform
- [x] `pipeline()` & backpressure
- [x] Streaming big files vs reading them whole

### 11. The `http` Module (tut11)
- [x] Raw HTTP server: `req`, `res`, status codes, headers
- [x] Routing by hand, parsing JSON bodies
- [x] Built-in `fetch` as a client

---

## 🟡 PART 3 — BUILDING APIs

### 12. Express Basics (tut12)
- [x] App, routes, `req.params` / `query` / `body`
- [x] `express.Router`, project structure (routes → controllers → services)

### 13. Middleware (tut13)
- [x] How middleware works (`req, res, next`)
- [x] Built-in, third-party & custom middleware
- [x] Order of middleware & error-handling middleware

### 14. REST API Design & Validation (tut14)
- [ ] REST conventions, status codes, pagination
- [ ] Input validation with **Zod**
- [ ] Centralized error handling, async errors (Express 5)

### 15. Databases (tut15)
- [ ] Connecting to PostgreSQL / MongoDB
- [ ] Query builders / ORMs (Prisma, Drizzle, Mongoose) — when to use
- [ ] Connection pooling, transactions, SQL injection

### 16. Authentication (tut16)
- [ ] Password hashing (bcrypt / argon2)
- [ ] JWT (access + refresh tokens) vs sessions & cookies
- [ ] Auth middleware, role-based access

### 17. Security (tut17)
- [ ] `helmet`, CORS, rate limiting
- [ ] OWASP top risks in Node APIs
- [ ] Secrets & environment config

### 18. File Uploads & Real-Time (tut18)
- [ ] File uploads (multer), streaming to storage
- [ ] WebSockets / Socket.IO, Server-Sent Events

---

## 🔴 PART 4 — ADVANCED

### 19. Scaling: Workers, Child Processes, Cluster (tut19)
- [ ] `worker_threads` for CPU-heavy work
- [ ] `child_process` (`spawn`, `exec`, `fork`)
- [ ] `cluster` & why PM2 / containers are used instead

### 20. Performance & Debugging (tut20)
- [ ] `--inspect` + Chrome DevTools, profiling
- [ ] Memory leaks: causes & finding them
- [ ] Caching (in-memory, Redis)

### 21. Testing (tut21)
- [ ] Built-in `node:test` + `assert`
- [ ] API tests with Supertest, mocking

### 22. Production Readiness (tut22)
- [ ] Logging (pino), config, health checks
- [ ] Graceful shutdown (`SIGTERM`)
- [ ] Docker, PM2, deployment

### 23. TypeScript in Node & Frameworks (tut23)
- [ ] Running `.ts` directly (type stripping) vs building with `tsc`
- [ ] Express vs Fastify vs NestJS vs Hono — when to use what

---

## 🏁 PART 5 — INTERVIEW & CAPSTONE

### 24. Interview Questions (tut24)
- [ ] Event loop order puzzles
- [ ] Streams, backpressure, clustering, scaling questions
- [ ] Security & auth questions

### 25. Capstone Project (tut25)
- [ ] REST API: auth + CRUD + validation + DB + tests
- [ ] Logging, error handling, graceful shutdown, Docker
