# Running Node & npm

**Node** runs your JS files. **npm** is Node's package manager: a **registry** (npmjs.com), a **CLI** (`npm install`, `npm run`) and **`package.json`**, your project's "ID card".
Mental model: `package.json` = **what you want**; `package-lock.json` = **exactly what you got**; `node_modules/` = **the downloaded code** (rebuildable, never committed).

▶ Code: [`implementation/tut02_running_node_npm/`](../implementation/tut02_running_node_npm/)

```text
     RUNNING NODE                          VERSIONS
          \                                    /
 node file ─\                   ^ minor+patch /
 REPL, -p/-e ─\                 ~ patch only ─/
 --watch ──────\                lock file ───/
 --env-file ────►    NODE & npm    ◄
 deps / devDeps /                 \ resolution: walk up node_modules
 scripts, .bin ─/                  \ hoisting → phantom deps
 npm vs npx ───/                    \ supply-chain attacks
          /                          \
     npm BASICS                       UNDER THE HOOD / SECURITY
```

---

## 🟢 Basics

### Ways to run Node

| Way | Command | When |
|---|---|---|
| File | `node app.js` | Normally |
| REPL | `node` → `> 2 + 3` → `5`; `_` = last result, `.exit` | Experiments |
| One-liner | `node -e "code"` / `node -p "expr"` (prints the result) | Quick checks |
| Watch | `node --watch app.js` | Development: auto-restart, no nodemon needed |

### A project from zero

```text
npm init -y          → package.json
npm install dayjs    → package.json "dependencies" + package-lock.json + node_modules/
```

| File | What | Commit? |
|---|---|---|
| `package.json` | Names + allowed version **ranges** | ✅ |
| `package-lock.json` | **Exact** versions + integrity hashes | ✅ |
| `node_modules/` | Downloaded code | ❌ Never (`.gitignore`) |

- `import dayjs from 'dayjs'` has no `./`, so Node looks in `node_modules/`.
- Edit `package.json` from the CLI: `npm pkg set scripts.dev="node --watch app.js"`.

### npm scripts

```json
"scripts": { "start": "node app.js", "dev": "node --watch app.js" }
```

| Command | Runs |
|---|---|
| `npm start` / `npm test` | Special names: no `run` needed |
| `npm run dev` | Every other script needs `run` |
| `npm run` | Lists the scripts |

### `npm` vs `npx`

| `npm` | `npx` |
|---|---|
| **Installs / manages** packages | **Runs** a package's command |
| `npm install dayjs` | `npx create-next-app@latest`, `npx eslint .` |
| Saved to the project | Temporary cache or local `.bin`, not saved |

---

## 🟡 Intermediate

### Semantic versioning: `MAJOR.MINOR.PATCH`

```text
1 . 11 . 23
│    │    └ PATCH: bug fixes          → safe
│    └───── MINOR: new features       → should be safe
└────────── MAJOR: breaking changes   → ⚠️
```

| Range | Allowed (real `semver_demo.js` output) |
|---|---|
| `1.11.23` | 1.11.23 only |
| `~1.11.23` | 1.11.23, 1.11.30 (patch only) |
| **`^1.11.23`** (default) | 1.11.23 … 1.99.0 (same major) |
| `*` | Anything ❌ |
| `^0.2.3` | 0.2.3, 0.2.9 (**for 0.x, `^` = patch only**) |

### Dependency types

| Type | Install | Examples | Rule |
|---|---|---|---|
| `dependencies` | `npm i pkg` | express, zod, pg | Imported at **runtime** |
| `devDependencies` | `npm i -D pkg` | eslint, typescript, vitest | Tools only (skipped by `--omit=dev`) |
| `peerDependencies` | Library authors | `"react": "^19"` | The **host app** provides it |
| `optionalDependencies` | `npm i -O pkg` | Platform binaries | Failures are OK |

### `npm install` vs `npm ci`

| | `npm install` | `npm ci` |
|---|---|---|
| Source | `package.json` | **Lock file only** |
| Updates the lock file | ✅ | ❌ Never |
| `node_modules` | Updates it | **Deletes it**, fresh install |
| Lock file out of sync | Fixes it | **Errors** |
| Use | Local development | **CI / Docker / deploys** |

### Environment variables

```text
$ node env_demo.js                    $ node --env-file=.env env_demo.js
PORT     : undefined                  PORT     : 4000
API_KEY  : MISSING ⚠️                 API_KEY  : ***set***
                                      typeof PORT: string   ← ALWAYS strings
```

| | |
|---|---|
| Load `.env` | `--env-file=.env` (built in), `--env-file-if-exists`, `process.loadEnvFile()`, or the old `dotenv` package |
| `.env` | Real secrets, ❌ never commit |
| `.env.example` | Variable names only, ✅ commit |
| Numbers | `Number(process.env.PORT) \|\| 3000` |

### Script power-ups

| Feature | Example |
|---|---|
| `node_modules/.bin` is on the PATH | `"range": "semver -r '^1.11.0' …"` (how `"dev": "next dev"` works) |
| `pre` / `post` hooks | `prestart` → `start` → `poststart` run automatically |
| Pass arguments | `npm run dev -- --port=4000` |
| Quiet output | `npm run env --silent` |
| Chain scripts | `"build": "npm run lint && npm run compile"` |
| Faster runner | `node --run dev` (no npm overhead, **no pre/post hooks**) |

### Global vs local installs
**Prefer local + `npx`.** Global installs (`-g`) mean one version per machine, which causes "works on my machine" bugs.

### Everyday commands

| Command | Does |
|---|---|
| `npm i pkg@2.1.0` / `@latest` | Install a specific / the newest version |
| `npm uninstall pkg` | Remove it |
| `npm outdated` / `npm update` | Show newer versions / update within the allowed ranges |
| `npm ls pkg` / `npm explain pkg` | Why a package is installed |
| `npm view pkg versions` | Published versions |
| `npm audit` | Known vulnerabilities |

---

## 🔴 Expert

### Module resolution

```text
'node:fs'     → built-in
'./x.js'      → relative to THIS file
'dayjs'       → ./node_modules → ../node_modules → ../../node_modules … (walk UP to /)
                  └ in the package: "exports" → "main" → index.js
```

A stray `node_modules` in a **parent folder** can be picked up by accident.

### Hoisting & phantom dependencies ⚠️

```text
Real tree:              On disk (flat / hoisted):
└─┬ debug@4.4.3         node_modules/
  └── ms@2.1.3          ├── debug
                        └── ms      ← hoisted to the top level
```

```js
import ms from 'ms';            // not in package.json, but it works!
ms('2 days')                    // 172800000
```

**Phantom dependency** = importing an undeclared, hoisted sub-dependency. It breaks when the parent package changes. **Fix:** install whatever you import.
**Version conflicts** cause nesting: `old-lib/node_modules/lodash@3`, which is why `node_modules` gets huge.

### Package managers

| | npm | **pnpm** | Yarn (Berry) | Bun |
|---|---|---|---|---|
| Layout | Flat | Symlinks + a global store | Plug'n'Play | Flat |
| Phantom deps | ✅ possible | ❌ strict | ❌ | ✅ possible |
| Disk use | Copy per project | **One copy per machine** | Zip cache | Copy per project |
| Lock file | `package-lock.json` | `pnpm-lock.yaml` | `yarn.lock` | `bun.lock` |
| Strength | Default | Speed, monorepos | PnP | Fastest |

Use **one** package manager per project and commit only its lock file.

### Supply-chain security

**`npm install` runs code**: `preinstall` / `install` / `postinstall` scripts in **any** package in the tree.

| Attack | Example |
|---|---|
| Malicious install script | Steals env vars and tokens (npm worms, 2025) |
| Compromised maintainer | Popular packages (`debug`, `chalk`) briefly hijacked, Sept 2025 |
| Typosquatting | `expres`, `reacct` |
| Sabotage / protestware | `event-stream` (2018), `colors` (2022) |
| Dependency confusion | A public package shadows your private one |

| Defense |
|---|
| Commit the lock file + use `npm ci` (integrity hashes) |
| `npm ci --ignore-scripts` (pnpm 10+ blocks dependency scripts by default) |
| `npm audit`, `npm audit signatures` |
| Use built-ins (`fetch`, `node:test`, `--env-file`, `--watch`) instead of packages |
| Check downloads, maintainers and name spelling before installing; let new versions age a few days |
| Scoped private packages (`@company/pkg`) |

### Advanced `package.json` fields

| Field | Purpose |
|---|---|
| **`exports`** | Modern, **strict** entry points; unlisted deep imports fail with `ERR_PACKAGE_PATH_NOT_EXPORTED` |
| Conditional exports | `{ "import": "./x.mjs", "require": "./x.cjs" }` |
| `main` | Legacy entry point |
| `type` | `"module"` / `"commonjs"` (tut03) |
| `engines` | `{ "node": ">=22" }` |
| `overrides` | Force a sub-dependency's version (patch a vulnerability) |
| `packageManager` | Pin pnpm/Yarn + version (Corepack; newer Node versions no longer bundle it) |
| `private: true` | Blocks accidental `npm publish` |
| `workspaces` | Monorepos |
| `bin` / `files` | CLI command / what gets published |

Pin the Node version with `.nvmrc` + nvm / fnm / Volta, and `FROM node:24-alpine` in Docker.

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| `^` vs `~`? | `^` = minor + patch, `~` = patch only; for 0.x, `^` = patch only |
| Why commit the lock file? | Exact versions + integrity hashes → reproducible, tamper-checked installs |
| `install` vs `ci`? | `ci` = clean, lock file only, never updates the lock file, fails if out of sync → CI/Docker |
| deps / devDeps / peerDeps? | Runtime / tools / provided by the host app |
| How is `'pkg'` resolved? | Built-in? → walk up `node_modules` → `exports` / `main` / `index.js` |
| Phantom dependency? | Importing an undeclared hoisted package; pnpm prevents it |
| npm vs pnpm? | pnpm: global store + symlinks, faster, saves disk, strict |
| Is `npm install` safe? | No. Install scripts run arbitrary code; use a lock file, `npm ci`, `--ignore-scripts`, audits |
| `exports` vs `main`? | `exports` is modern and strict (encapsulation, ESM/CJS conditions) |
| `npm` vs `npx`? | npx **runs**, npm **installs** |
| Env vars? | Strings, loaded with `--env-file`; commit `.env.example`, never `.env` |
