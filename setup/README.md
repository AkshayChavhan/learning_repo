# Project Setup Guides

> How to **create** a new project from scratch, for each stack.
> These are **setup-only** guides: the commands to scaffold a project and get it running. They don't cover building features.

---

## 📂 Guides

| Stack | Guide | Main tool |
|---|---|---|
| Node.js project | [nodejs/README.md](nodejs/README.md) | `npm init` |
| React project | [react/README.md](react/README.md) | Vite |
| React + Node.js (frontend + backend) | [react-nodejs/README.md](react-nodejs/README.md) | Vite + Express |
| Next.js project | [nextjs/README.md](nextjs/README.md) | `create-next-app` |
| HTML + CSS + JS project | [html-css-js/README.md](html-css-js/README.md) | No tooling (plain files) |

---

## ✅ Prerequisites (all stacks)

| Tool | Check command | Version used here |
|---|---|---|
| **Node.js** | `node -v` | v24.x (LTS or newer) |
| **npm** | `npm -v` | 11.x (comes with Node.js) |
| **Git** | `git --version` | any recent version |
| **Editor** | (none) | VS Code |

```bash
node -v    # v24.22.1
npm -v     # 11.19.1
```

> No Node.js yet? Install the **LTS** version from https://nodejs.org, or use a version manager like `nvm`.

---

## 🧭 Which setup should I pick?

```text
Need only a static page?                → HTML + CSS + JS
Need a script / CLI / API only?         → Node.js
Need an interactive UI (SPA)?           → React
Need a UI + your own separate API?      → React + Node.js
Need UI + server rendering + API in one → Next.js
```

---

## 🧰 Common commands (every npm-based project)

| Command | What it does |
|---|---|
| `npm install` | Installs everything listed in `package.json` |
| `npm install <pkg>` | Adds a dependency |
| `npm install -D <pkg>` | Adds a dev-only dependency |
| `npm run dev` | Starts the dev server (if the project defines a `dev` script) |
| `npm run build` | Makes a production build |

> **Never commit** `node_modules/` or `.env`. Put them in `.gitignore`.
