# Modules: CommonJS vs ES Modules

A **module** is a **file with its own private scope**: only what you **export** leaves it, and other files get it by **importing**.
Node has two systems: **CommonJS** (`require`, the 2009 original) and **ES Modules** (`import`, the JS standard). **Write ESM in 2026; be able to read CJS.**

▶ Code: [`implementation/tut03_modules/`](../implementation/tut03_modules/) — `cjs/`, `esm/`, `mixed/`, `expert/`

```text
        SYNTAX                              INTEROP
          \                                    /
 require/module.exports ─\      ESM→CJS default ✅ /
 import/export ───────────\     require(esm) ✅  ─/
 named vs default ─────────\    import() anywhere /
                            ►   CJS vs ESM   ◄
 wrapper fn (5 vars) ──────/     \ copies vs live bindings
 cache = singletons ──────/       \ circular deps
 sync vs 3-phase load ───/         \ dual-package hazard
          /                          \
     UNDER THE HOOD                    GOTCHAS
```

---

## 🟢 Basics

| | **CommonJS** | **ES Modules** |
|---|---|---|
| Import | `const x = require('./x')` | `import x from './x.js'` |
| Export | `module.exports = …` / `exports.a = …` | `export …` / `export default …` |
| File extension in relative paths | Optional | **Required** |
| Status | Legacy, everywhere | ✅ **Modern standard** |

```js
// ESM math.js
export function add(a, b) { return a + b; }          // named
export default function square(n) { return n * n; }  // default (max ONE)

// app.js
import square, { add } from './math.js';
```

| | Named | Default |
|---|---|---|
| Per file | Many | One |
| Import | `{ add }`, exact name | Any name, no `{}` |
| Rename | `{ add as sum }` | `import anything from …` |

### How Node picks the system

```text
.mjs → ESM    .cjs → CJS    .js → nearest package.json "type": "module" → ESM | otherwise CJS
```

| Gotcha | Fix |
|---|---|
| `import './math'` → `ERR_MODULE_NOT_FOUND … Did you mean "./math.js"?` | Add `.js` (bundlers like Next.js resolve it for you; plain Node doesn't) |
| `import fs from 'fs'` is ambiguous | `import fs from 'node:fs'` (`node:test` / `node:sqlite` require the prefix) |

---

## 🟡 Intermediate

### `__dirname` in ESM

| CJS | ESM (20.11+) | ESM (older) |
|---|---|---|
| `__filename` | `import.meta.filename` | `fileURLToPath(import.meta.url)` |
| `__dirname` | `import.meta.dirname` | `path.dirname(fileURLToPath(import.meta.url))` |
| `require` | `import` / `import()` | `createRequire(import.meta.url)` |

- Relative paths in `fs` resolve from **`process.cwd()`**, not from the file. Use `path.join(import.meta.dirname, 'x.json')`.
- Declaring `const __dirname` lower in the same module → "Cannot access before initialization" (**TDZ**).

### CJS trap: `exports` vs `module.exports`

```text
exports.a = 1       ✅ adds to the shared object
exports = { b: 2 }  ❌ re-points the local variable only → require() returns { a: 1 }
```

**`require` returns `module.exports`.** To export a whole object or function: `module.exports = …`.

### Mixing CJS & ESM

| Direction | Works? | Notes |
|---|---|---|
| **ESM → CJS** | ✅ | Default import = `module.exports`; named imports only if Node can **statically detect** them |
| **CJS → ESM** `require(esm)` | ✅ Node 22.12+/20.19+ | Namespace object; default export under `.default` |
| CJS → ESM with top-level await | ❌ | `ERR_REQUIRE_ASYNC_MODULE` → use `import()` |
| `import()` | ✅ from both | Always works; returns a Promise |

⚠️ `module.exports = { greet: (n) => … }` → `import { greet }` fails: *"Named export 'greet' not found."*
✅ Fix: `import pkg from './x.cjs'; const { greet } = pkg;`

### JSON

| Way | Cached | Notes |
|---|---|---|
| `require('./x.json')` | ✅ | CJS only |
| `import x from './x.json' with { type: 'json' }` | ✅ | **Modern**; `with` is required for security |
| `JSON.parse(await readFile(…))` | ❌ | Fresh read each time (for files that change) |

### Static `import` vs dynamic `import()`

| | Static | `import()` |
|---|---|---|
| Loads | Before any code runs | When that line runs |
| Where | Top level | Anywhere (`if`, functions) |
| Path | Fixed string | **Computed** at runtime |
| Returns | Bindings | **A Promise** |
| In CJS | ❌ | ✅ |
| Use | Normal imports | Lazy loading, plugins, ESM from CJS (like `React.lazy`) |

**Top-level `await`** works only in ESM.

---

## 🔴 Under the Hood

### The CJS module wrapper

```text
(function (exports, require, module, __filename, __dirname) { …your code… })
→ arguments.length = 5, this === module.exports

require(): RESOLVE → CACHE? → LOAD (sync) → WRAP → EXECUTE → CACHE → return module.exports
```

ESM: no wrapper, top-level `this` is `undefined`, **always strict mode**.

### Caching = singletons

- Code runs **once**; later imports get the **same instance** (that's why one `db.js` pool is shared).
- Cache key = **resolved path**. CJS: `require.cache` (deletable). ESM: can't be cleared (`?v=2` URL trick only).

### Copies vs live bindings

| | CJS | ESM |
|---|---|---|
| Exported primitive | **Copied** (`count` stays `0`) | **Live** (`count` → `2`) |
| Importer reassigns | Allowed | ❌ `TypeError: Assignment to constant variable.` |

### Load order

```text
CJS:  require() = read + run right there (sync, in order)
ESM:  1. CONSTRUCT (parse + fetch the whole graph, async)
      2. LINK (wire live bindings)
      3. EVALUATE (dependencies first)

order.mjs → dep: evaluated, main: line 1, main: line 3   (imports hoisted)
order.cjs → main: line 1, dep: evaluated, main: line 3
```

**Static imports** → the graph is known without running code → **tree-shaking** + top-level await.

### Circular dependencies

| | CJS | ESM |
|---|---|---|
| Mid-cycle you get | A **partial** `exports` (missing keys → `undefined`) + a Node warning | Hoisted functions ✅; `const`/`let` → **ReferenceError (TDZ)** |
| Fails | Silently 😱 | Loudly |
| Fix | Move shared code into a third module, or import lazily inside a function | Same |

### Module syntax detection

A `.js` file + no `"type"` + ESM syntax → Node re-parses it as ESM. It's **slower** and Node prints `MODULE_TYPELESS_PACKAGE_JSON`. **Always set `"type"`.**

### Dual-package hazard ⚠️

```text
app.mjs  ──import──►  lib/index.mjs  ← instance #1
dep.cjs  ──require──► lib/index.cjs  ← instance #2  → split state, instanceof fails
```

Fix: ESM-only packages (realistic now that `require(esm)` works), or a thin wrapper around one shared implementation.

### What to use in 2026

| Situation | Choice |
|---|---|
| New app / library | **ESM** (`"type": "module"`) |
| Old CJS codebase | Keep CJS; `import()` / `require(esm)` for ESM-only packages |
| One odd file | `.mjs` / `.cjs` |
| TypeScript | `import` syntax + `"module": "nodenext"` |

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| CJS vs ESM? | CJS: sync, dynamic, copies. ESM: static, 3-phase async loading, live bindings, strict mode, tree-shakeable |
| Where do `__dirname`/`require` come from? | The module wrapper function's parameters |
| `__dirname` in ESM? | `import.meta.dirname` |
| `exports` vs `module.exports`? | `exports` is a shortcut reference; reassigning it breaks it |
| Are modules cached? | Yes, by resolved path → singletons |
| Live binding? | A read-only view of the exporter's variable; sees updates |
| Why are imports hoisted? | ESM links and evaluates dependencies before the module body |
| Circular deps? | CJS: partial exports. ESM: TDZ for `const`/`let` |
| `require` ESM? | Yes (22.12+), except with top-level await; `import()` always works |
| Named CJS import fails? | Names weren't detectable → default import + destructure |
| Dual-package hazard? | ESM + CJS builds both load → two instances |
