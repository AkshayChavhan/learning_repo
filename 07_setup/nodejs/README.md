# Node.js Project Setup

> A plain **Node.js** project, for scripts, CLIs or a backend API. It starts from an empty folder plus `npm init`.

---

## 1. Create the folder and `package.json`

```bash
mkdir my-node-app
cd my-node-app
npm init -y            # -y = accept all defaults
```

```text
Wrote to /.../my-node-app/package.json
```

## 2. Use modern `import` syntax (ES Modules)

Open `package.json` and add `"type": "module"`, plus the scripts below:

```json
{
  "name": "my-node-app",
  "version": "1.0.0",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js"
  }
}
```

| Field | Why |
|---|---|
| `"type": "module"` | Lets you use `import` / `export` instead of `require` |
| `"dev"` | `node --watch` restarts the app on file save (built into Node 18.11+, so you don't need `nodemon`) |
| `"start"` | Runs the app normally |

## 3. Create the entry file

```bash
mkdir src
touch src/index.js
```

```js
// src/index.js
console.log("Hello from Node.js");
```

## 4. Run it

```bash
npm run dev
```

```text
Hello from Node.js
```

---

## Optional: turn it into an API with Express

```bash
npm install express
```

```js
// src/index.js
import express from "express";

const app = express();
app.use(express.json());

app.get("/api/hello", (req, res) => res.json({ message: "hello" }));

app.listen(4000, () => console.log("Server on http://localhost:4000"));
```

```text
Server on http://localhost:4000
GET /api/hello → {"message":"hello"}
```

> ⚠️ **Avoid port 5000 on macOS.** AirPlay Receiver already uses it, so `localhost:5000` answers `403 Forbidden (AirTunes)` instead of your API.

## Optional: CORS (let a browser frontend call the API)

CORS is a **browser-only** rule. A page on one origin (e.g. `http://localhost:5173`) can't read responses from another origin (`http://localhost:4000`) unless the API allows it.

| Who calls the API | Need CORS? |
|---|---|
| `curl`, Postman, another server | ❌ No |
| Browser page on the **same** origin, or through a dev proxy | ❌ No |
| Browser page on a **different** origin (port or domain) | ✅ Yes |

```bash
npm install cors
```

```js
// src/index.js
import express from "express";
import cors from "cors";

const app = express();

// CORS: only these browser origins may call the API (comma-separated in .env)
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());
```

| Option | Use |
|---|---|
| `cors()` (no options) | Allows **every** origin (`*`). OK for a public API with no cookies |
| `cors({ origin: [list] })` | ✅ The usual choice: only your own frontends |
| `credentials: true` | Needed to send cookies / auth headers. **Can't** be combined with `*` |

> Put `app.use(cors(...))` **before** your routes, so it also answers the browser's `OPTIONS` preflight request.

## Optional: environment variables

```bash
touch .env
```

```text
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

```json
"dev": "node --watch --env-file=.env src/index.js"
```

> `--env-file` is built into Node 20.6+, so you don't need the `dotenv` package. Read values with `process.env.PORT`.
> For several frontends, separate them with commas: `CORS_ORIGIN=http://localhost:5173,https://myapp.com`.

## `.gitignore`

```text
node_modules/
.env
```

---

## 📁 Final structure

```text
my-node-app/
├── node_modules/
├── src/
│   └── index.js
├── .env
├── .gitignore
├── package.json
└── package-lock.json
```
