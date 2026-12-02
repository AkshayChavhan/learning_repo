# File System & Path

**`node:fs`** reads and writes files and folders. **`node:path`** builds and splits file paths safely across operating systems. **`node:os`** describes the machine.
Default choice: **`node:fs/promises` + `await`**. fs work runs on libuv's **thread pool** (tut01), so it doesn't block the event loop.

▶ Code: [`implementation/tut07_fs_path/`](../implementation/tut07_fs_path/) (every demo uses a temp folder from `mkdtemp`, deleted afterwards)

```text
       FILES                                   PATHS & OS
         \                                        /
 readFile/writeFile ─\           join / resolve ──/
 appendFile, flags ───\          dirname/basename /
 mkdir/readdir/stat ───\         os.cpus, tmpdir /
                        ►    FS & PATH       ◄
 atomic write (tmp+rename)/      \ readFileSync in handlers
 FileHandle, await using /        \ check-then-act (TOCTOU)
 watch, glob ───────────/          \ path traversal, EMFILE
         /                           \
     ADVANCED                          PITFALLS & SECURITY
```

---

## 🟢 Read & Write

| Function | Does | Notes |
|---|---|---|
| `readFile(p, 'utf8')` | Read text | Without an encoding → a **Buffer** (`<Buffer 6c 69 …>`) |
| `writeFile(p, data)` | Create **or overwrite** | |
| `appendFile(p, data)` | Add to the end | Logs |
| `writeFile(p, d, { flag: 'wx' })` | Create **only if missing** | Otherwise `EEXIST` |
| `JSON.parse(await readFile(…))` / `writeFile(p, JSON.stringify(o, null, 2))` | JSON round-trip | |

### Error codes you'll see

| Code | Meaning |
|---|---|
| `ENOENT` | No such file or folder |
| `EEXIST` | Already exists |
| `EACCES` / `EPERM` | No permission |
| `EISDIR` / `ENOTDIR` | Expected a file but got a folder (or the reverse) |
| `EMFILE` | Too many open files (leaked handles or a huge `Promise.all`) |
| `ENOTEMPTY` | Folder isn't empty (use `rm` with `recursive`) |

## 🟢 Folders & Metadata

| Function | Example |
|---|---|
| `mkdir(p, { recursive: true })` | Creates parents; no error if it exists |
| `readdir(p, { withFileTypes: true })` | `[ 'README.md', 'src/' ]` with `isDirectory()` |
| `readdir(p, { recursive: true })` | Whole tree: `src/utils/math.js` … |
| `stat(p)` | `{ size, isFile(), isDirectory(), mtime }` |
| `rename(a, b)` | Move / rename |
| `copyFile(a, b)` / `cp(a, b, { recursive: true })` | Copy a file / a folder |
| `rm(p, { recursive: true, force: true })` | Like `rm -rf` |
| `access(p)` | Exists or permission check (but see TOCTOU below) |
| `mkdtemp(prefix)` | Unique temp folder |

## 🟢 `node:path`

```text
path.parse('/home/asha/app/src/utils/math.test.js')
→ { root: '/', dir: '/home/asha/app/src/utils', base: 'math.test.js', ext: '.js', name: 'math.test' }
```

| Function | Input → output |
|---|---|
| `join` | `('/app','src','..','public','logo.png')` → `/app/public/logo.png` (joins + normalizes) |
| `resolve` | `('/app','src','./index.js')` → `/app/src/index.js`, **always absolute**; relative input resolves from `process.cwd()` |
| `dirname` / `basename` / `extname` | Folder / file name (`basename(f, '.js')` strips the extension) / `.js` |
| `normalize` | `/app//src/./utils/../index.js` → `/app/src/index.js` |
| `relative(from, to)` | `../../public/logo.png` |
| `isAbsolute`, `sep`, `path.win32` | `/` vs `\`, Windows paths |

⚠️ `'/app/' + '/src'` → `/app//src`. **Never build paths with `+`**; use `join`.
File next to *this module*: `path.join(import.meta.dirname, 'x.json')`.

## 🟢 `node:os`

| | |
|---|---|
| `os.availableParallelism()` | CPU cores (`8`). Size worker pools with it. |
| `os.totalmem()` / `freemem()` | RAM |
| `os.tmpdir()`, `homedir()` | Temp / home folder |
| `os.EOL` | `\n` (`\r\n` on Windows) |
| `os.platform()`, `arch()`, `loadavg()` | `darwin arm64`, load averages |

---

## 🟡 Choosing an API

| Style | Import | Blocks the loop? | Use |
|---|---|---|---|
| Sync | `fs.readFileSync` | ✅ | Startup config, CLI scripts |
| Callback | `fs.readFile(p, cb)` | ❌ | Old code |
| **Promise** | `node:fs/promises` | ❌ | **Default** |
| Stream | `fs.createReadStream` | ❌ | **Big files** (tut10) |

### Watching files

```js
for await (const e of watch(dir, { signal })) …   // e.eventType: 'rename' | 'change'
```

```text
events → [ 'change:tut07-yTFFFI', 'rename:a.txt' ]
```

Event names and counts **vary by OS**, and editors save via temp files. Real apps use **chokidar** + debounce.

### `fs.glob` (Node 22+)

```text
'**/*.js'            → [ 'src/a.js', 'src/lib/c.js', 'test/a.test.js' ]
'src/*.{js,ts}'      → [ 'src/a.js', 'src/b.ts' ]
exclude test files   → [ 'src/a.js', 'src/lib/c.js' ]
```

---

## 🔴 Expert

### Atomic write (`08`)

```js
await writeFile(tmpInSameFolder, data);
await rename(tmpInSameFolder, file);    // atomic on the same filesystem
```

Readers see the **old or the new** file, never half of one, even if the process crashes mid-write. Use it for config, state and cache files.

### FileHandle & `await using` (`09`)

```js
await using fh = await open(file, 'r');      // auto-closed at the end of the block
await fh.read(buf, 0, 9, 0);                 // → 'HEADER-v1' (read PART of a file)
```

A leaked handle eventually causes **`EMFILE`**. Use `try/finally { fh.close() }` or **`await using`**.

### TOCTOU race (`10`)

```text
check-then-act → [ 'A got the lock', 'B got the lock' ] 😱 BOTH
atomic wx      → [ 'A got the lock', 'B skipped' ]     ✅
```

**Don't check `exists()` and then act.** Do the operation and handle the error code (`wx` → `EEXIST`, read → `ENOENT`).

### Memory: `readFile` vs stream (`11`, 210 MB file)

```text
start    rss  49 MB
stream   rss  72 MB     ← 64 KB chunks
readFile rss 270 MB     ← whole file in memory
```

Large or unknown-size files → **streams**.

### Path traversal (`12`)

```text
"../../../etc/passwd"  unsafe → /etc/passwd   😱    safe → ❌ blocked
```

```js
const full = path.resolve(BASE, userInput);
if (!full.startsWith(BASE + path.sep)) throw new Error('blocked');
```

### More facts

- fs ops use the **4-thread pool**: thousands of parallel reads queue up → limit concurrency (tut06).
- `readFileSync` inside a request handler blocks every user (tut01).
- `writeFile` isn't atomic, and `appendFile` from many processes can interleave.
- `stat` follows symlinks; `lstat` doesn't.
- `fs.watch` isn't 100% reliable across platforms.

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| Sync vs async fs? | Sync blocks the event loop; only use it at startup or in CLIs |
| Which fs API by default? | `node:fs/promises` with await |
| `readFile` vs `createReadStream`? | Whole file in memory vs constant-memory chunks |
| `path.join` vs `path.resolve`? | Join + normalize vs always-absolute (from cwd) |
| Why not `+` for paths? | Double/missing slashes, Windows separators |
| Check if a file exists? | Prefer try the operation + handle `ENOENT`; `access` has a TOCTOU race |
| Atomic write? | Temp file in the same folder + `rename` |
| `EMFILE`? | Too many open files: close handles, limit concurrency |
| Path traversal? | `resolve` + `startsWith(base + sep)` |
| Where do fs ops run? | The libuv thread pool (default 4 threads) |
