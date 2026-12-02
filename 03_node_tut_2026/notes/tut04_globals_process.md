# Globals & `process`

**Globals** are available in every file without importing (`process`, `console`, `fetch`, timers…). Node's global object is **`globalThis`** (alias `global`; there's no `window`).
**`process`** is info about, and control over, **the currently running Node program**: its env vars, CLI arguments, exit codes, signals, memory and stdin/stdout.

▶ Code: [`implementation/tut04_globals_process/`](../implementation/tut04_globals_process/)

```text
        GLOBALS                              INPUT
          \                                    /
 globalThis = global ─\         process.argv ─/
 fetch, URL, timers ───\        util.parseArgs /
 no window/require(ESM) \       process.env ──/
                         ►     process       ◄
 exit() vs exitCode ────/        \ SIGINT / SIGTERM
 exit codes 0/1/13/130 /          \ uncaughtException
 'exit' = sync only ──/            \ unhandledRejection → crash
          /                          \
      EXITING                          SIGNALS & ERRORS
```

---

## 🟢 Globals

```text
globalThis === global : true
built-in globals      : process, Buffer, console, setTimeout, setImmediate, queueMicrotask,
                        fetch, URL, AbortController, structuredClone, crypto, performance, WebSocket
window in Node?       : undefined
require in ESM?       : undefined   (CJS-only, from the module wrapper)
```

| Global | Use |
|---|---|
| `globalThis` / `global` | The global object (`globalThis` works in browsers too) |
| `process` | The current program (this note) |
| `console`, timers, `queueMicrotask` | Output, scheduling |
| `fetch`, `URL`, `AbortController`, `WebSocket` | Web-standard APIs, built in |
| `Buffer` | Binary data (tut09) |
| `structuredClone`, `crypto`, `performance` | Deep copy, `randomUUID()`, timing |

⚠️ **Avoid creating your own globals** (`globalThis.x = …`): hidden coupling, name clashes. Use modules instead.

## 🟢 `process` info

| Property / method | Example output |
|---|---|
| `process.pid` | `98414` |
| `process.platform`, `arch` | `darwin arm64` |
| `process.version`, `versions.v8` | `v24.22.1 / 13.6…` |
| `process.cwd()` | Folder you ran `node` from (**not** the file's folder) |
| `process.uptime()` | `0.015` s |
| `process.memoryUsage()` | `rss 46.6 MB \| heapUsed 4.1 MB` |
| `process.hrtime.bigint()` | Nanosecond timer for benchmarks |

---

## 🟡 Input: argv & env

### Command-line arguments

```bash
node argv.js report.csv -n Asha --port 8080 -v
```

```text
raw argv : [ '…/node', '…/argv.js', 'report.csv', '-n', 'Asha', '--port', '8080', '-v' ]
            └ [0] node └ [1] script  └ [2+] YOUR arguments
```

```js
import { parseArgs } from 'node:util';     // built in, no yargs/commander needed
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name:    { type: 'string',  short: 'n', default: 'World' },
    port:    { type: 'string',  short: 'p', default: '3000' },
    verbose: { type: 'boolean', short: 'v', default: false },
  },
});
// values → { name: 'Asha', port: '8080', verbose: true }   positionals → [ 'report.csv' ]
```

`parseArgs` has only `string` and `boolean` types, so convert numbers yourself: `Number(values.port)`.

### Environment variables

```text
$ node env.js                                $ PORT=5000 NODE_ENV=production DATABASE_URL=… node env.js
NODE_ENV : development                       NODE_ENV : production
PORT     : 3000 number                       PORT     : 5000 number
RETRIES  : 3 string    ← assigned a number!  RETRIES  : 3 string
❌ Missing env vars: DATABASE_URL  [exit 1]   [exit 0]
```

| Rule | Code |
|---|---|
| Always strings, even when you assign a number | `process.env.X = 3` → `'3'` |
| Default + convert | `Number(process.env.PORT ?? 3000)` |
| **Validate at startup, fail fast** | Check required keys → `console.error` + `process.exitCode = 1` |
| Set for one command | `PORT=5000 node app.js` or `--env-file=.env` |
| `NODE_ENV` | Convention: `development` / `production` / `test` (libraries like Express change behaviour) |

### stdin / stdout / stderr

| Stream | Use | Shell |
|---|---|---|
| `process.stdout` | Normal output (`console.log`) | `> out.txt` |
| `process.stderr` | Errors and logs (`console.error`) | `2> err.txt`, `2>/dev/null` hides it |
| `process.stdin` | Piped input: `for await (const chunk of process.stdin)` | `echo "hi" \| node app.js` |

---

## 🟡 Exiting

```text
node exit_codes.js            → ⏰ timer ran … exit event → code 0
node exit_codes.js exit       → exit event → code 1        ← timer DROPPED
node exit_codes.js exitCode   → ⏰ timer ran … exit event → code 1
```

| | `process.exit(code)` | `process.exitCode = code` |
|---|---|---|
| When it stops | **Immediately** | When the event loop is empty |
| Pending async (writes, timers, logs) | ❌ **Lost** | ✅ Finishes |
| Use | CLI fatal errors, after a graceful shutdown | **Preferred** way to signal failure |

| Event | When | Note |
|---|---|---|
| `'beforeExit'` | Loop empty, no explicit exit | Can schedule more work |
| `'exit'` | Always, just before exiting | **Sync code only**; async is ignored |

### Exit codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1` | Uncaught exception, unhandled rejection, or a general failure |
| `13` | Unsettled top-level `await` (*"Detected unsettled top-level await"*) |
| `130` / `143` | Killed by SIGINT (Ctrl+C) / SIGTERM (128 + signal number) |

`echo $?` shows the last exit code. CI, Docker and npm scripts treat **non-zero as failure**.

---

## 🔴 Errors & Signals

### Uncaught errors

```text
node no_handler.js   → Error: nobody caught this promise   [exit 1]   ← unhandled rejection CRASHES (Node 15+)
node uncaught.js throw  → 💥 uncaughtException: bug in a timer          [exit 1]
node uncaught.js reject → 💥 unhandledRejection: nobody caught this promise [exit 1]
```

```js
process.on('uncaughtException', (err, origin) => { log(err); process.exit(1); });
process.on('unhandledRejection', (reason) => { log(reason); process.exit(1); });
```

| ✅ Do | ❌ Don't |
|---|---|
| **Log → clean up → exit**, and let PM2/Docker/k8s restart the app | Swallow the error and keep running (the app state may be corrupted) |
| Fix the actual missing `try/catch` / `.catch()` | Use these handlers as normal error handling |
| Use them as a **last-resort safety net** | Do async cleanup without a forced-exit timeout |

### Signals & graceful shutdown

| Signal | Sent by | Catchable? |
|---|---|---|
| `SIGINT` | Ctrl+C | ✅ |
| `SIGTERM` | `kill <pid>`, `docker stop`, Kubernetes | ✅ |
| `SIGKILL` | `kill -9`, OOM killer | ❌ Instant death |

```js
function shutdown(signal) {
  server.close(() => { /* close DB, queues */ process.exit(0); });   // stop new, finish in-flight
  setTimeout(() => process.exit(1), 10_000).unref();                 // forced-exit fallback
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
```

```text
pid 98441 listening on :3002
ok
SIGTERM received → closing server…
server closed, DB/queues would close here → bye 👋     [exit 0]
```

**Why it matters:** without it, `docker stop` kills in-flight requests and can leave half-written data. Docker waits ~10 s after SIGTERM, then sends SIGKILL.

---

## Gotchas & best practices

| Gotcha | Fix |
|---|---|
| `process.cwd()` ≠ the file's folder | `import.meta.dirname` for file paths |
| Env vars are strings (`'false'` is truthy!) | `process.env.DEBUG === 'true'` |
| `process.exit()` in a library or server code | Throw or set `exitCode`; only the app's entry point decides when to exit |
| Async work in `'exit'` | Use graceful shutdown before calling `exit` |
| Secrets in `argv` | Visible in `ps`/shell history; use env vars or files |

## 🎯 Interview Angle

| Q | A |
|---|---|
| `global` vs `globalThis` vs `window`? | `globalThis` is universal; `global` is Node's alias; `window` is browser-only |
| What is `process`? | A global object for the running program: env, argv, exit, signals, memory, stdio |
| Read CLI arguments? | `process.argv.slice(2)` or `util.parseArgs` |
| Types of env vars? | Always strings |
| `process.exit()` vs `exitCode`? | `exit` stops now and drops async work; `exitCode` exits after the loop drains |
| Unhandled rejection? | Crashes with exit 1 (Node 15+) |
| `uncaughtException` handler to keep running? | ❌ State may be corrupt; log, exit, restart |
| SIGINT vs SIGTERM vs SIGKILL? | Ctrl+C / polite termination (catchable) / forced (not catchable) |
| Graceful shutdown? | On SIGTERM: stop accepting, finish in-flight requests, close resources, exit, with a forced-exit timeout |
| `process.cwd()` vs `__dirname`? | Where you ran node vs where the file lives |
