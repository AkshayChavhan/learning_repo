# React Project Setup (Vite)

> A **React** single-page app built with **Vite**, which is fast and is the recommended way to start a plain React app.
> (`create-react-app` is deprecated. Don't use it for new projects.)

---

## 1. Create the project

```bash
npm create vite@latest my-react-app -- --template react
```

| Part | Meaning |
|---|---|
| `npm create vite@latest` | Runs the latest Vite project generator |
| `my-react-app` | Folder / project name |
| `--` | Passes the next flags to Vite, not npm |
| `--template react` | React with JavaScript. Use `react-ts` for TypeScript. |

> If you leave out `--template`, Vite asks you interactively: pick **React**, then **JavaScript**.
> Newer Vite versions may also ask "Install and start now?". Add `--no-interactive` to skip all prompts.

## 2. Install and run

```bash
cd my-react-app
npm install
npm run dev
```

```text
  VITE v8.x  ready in 140 ms

  ➜  Local:   http://localhost:5173/
```

Open http://localhost:5173 and you'll see the Vite + React starter page.

---

## 📜 Scripts you get

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload (port **5173**) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the `dist/` build locally to test it |
| `npm run lint` | Runs the linter (**oxlint** in current Vite templates) |

---

## 📁 Structure

```text
my-react-app/
├── public/            ← static files served as-is (favicon, etc.)
├── src/
│   ├── assets/
│   ├── App.jsx        ← root component (start editing here)
│   ├── App.css
│   ├── index.css
│   └── main.jsx       ← entry: renders <App /> into #root
├── .gitignore
├── .oxlintrc.json     ← linter config
├── index.html         ← the single HTML page
├── package.json
└── vite.config.js
```

```text
index.html  →  loads src/main.jsx  →  renders <App />  →  into <div id="root">
```

---

## Optional add-ons

| Need | Command |
|---|---|
| Routing | `npm install react-router` |
| Tailwind CSS | `npm install tailwindcss @tailwindcss/vite`, then add `tailwindcss()` to `plugins` in `vite.config.js` and `@import "tailwindcss";` in `index.css` |
| Env variables | Create `.env` with `VITE_API_URL=...`, then read it with `import.meta.env.VITE_API_URL` |

> Only variables starting with **`VITE_`** reach the browser. Never put secrets in them.
