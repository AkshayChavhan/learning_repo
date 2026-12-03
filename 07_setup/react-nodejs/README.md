# React + Node.js Setup (Frontend + Backend)

> Two separate apps in one folder: a **React (Vite) frontend** and a **Node.js (Express) backend API**.
> In development, Vite **proxies** `/api` calls to the backend, so you avoid CORS problems.

```text
 Browser ── http://localhost:5173 ──► Vite (React)
                                        │  /api/* proxied
                                        ▼
                               http://localhost:4000 ──► Express (Node.js)
```

---

## 1. Create the root folder

```bash
mkdir my-fullstack-app
cd my-fullstack-app
```

## 2. Backend (Express)

```bash
mkdir backend
cd backend
npm init -y
npm install express cors
mkdir src
touch src/index.js
```

Edit `backend/package.json`:

```json
{
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js"
  }
}
```

```js
// backend/src/index.js
import express from "express";
import cors from "cors";

const app = express();

// Dev: the Vite proxy makes calls same-origin, so CORS isn't used.
// Prod: frontend on another domain → only allow the origins listed here.
app.use(cors({
  origin: ["http://localhost:5173", "https://myapp.com"],
}));
app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello from backend" }));

app.listen(4000, () => console.log("API on http://localhost:4000"));
```

### Do I need CORS here?

| Situation | CORS used? | Why |
|---|---|---|
| **Dev** (`fetch("/api/...")` via the Vite proxy) | ❌ No | The browser only talks to `:5173`, so it's same-origin |
| **Prod**, frontend and API on the **same** domain | ❌ No | Same origin |
| **Prod**, frontend on a **different** domain (`myapp.com` → `api.myapp.com`) | ✅ Yes | Only origins in the `origin` list are allowed |

> Avoid plain `cors()` with no options: it allows **every** website to call your API. Replace `https://myapp.com` with your real frontend URL. Add `credentials: true` if you send cookies (it can't be combined with `*`).

```bash
cd ..
```

## 3. Frontend (React + Vite)

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
```

Add a proxy in `frontend/vite.config.js`:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:4000",   // /api/* → backend
    },
  },
});
```

Call the API from React:

```jsx
// frontend/src/App.jsx
import { useEffect, useState } from "react";

export default function App() {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/hello")                  // proxied to :4000
      .then(r => r.json())
      .then(d => setMsg(d.message));
  }, []);

  return <h1>{msg || "Loading..."}</h1>;
}
```

```bash
cd ..
```

## 4. Run both

Open **two terminals**:

```bash
# terminal 1
cd backend && npm run dev
```

```bash
# terminal 2
cd frontend && npm run dev
```

```text
Backend:  API on http://localhost:4000
Frontend: ➜ Local: http://localhost:5173/   → shows "hello from backend"
```

### Optional: run both from one command

At the root:

```bash
npm init -y
npm install -D concurrently
```

```json
"scripts": {
  "dev": "concurrently \"npm run dev --prefix backend\" \"npm run dev --prefix frontend\""
}
```

```bash
npm run dev     # starts both
```

---

## 📁 Final structure

```text
my-fullstack-app/
├── backend/
│   ├── src/index.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/App.jsx
│   ├── vite.config.js
│   └── package.json
├── .gitignore         ← node_modules/, .env, dist/
└── package.json       ← optional (concurrently)
```

| Part | Port | Command |
|---|---|---|
| Frontend (Vite) | 5173 | `npm run dev` in `frontend/` |
| Backend (Express) | 4000 | `npm run dev` in `backend/` |

> ⚠️ Don't use port **5000** on macOS: AirPlay Receiver already uses it.
