# Next.js Project Setup

> A **Next.js** app: React UI, server rendering and API routes in **one** project, running on Node.js.

---

## 1. Create the project

```bash
npx create-next-app@latest my-next-app
```

The tool asks a few questions. These are the usual answers:

| Prompt | Recommended |
|---|---|
| Use recommended defaults? | **Yes**, or pick **customize** to choose each option below |
| TypeScript? | No (JS) or Yes (TS), your choice |
| ESLint / Biome? | ESLint |
| Tailwind CSS? | Yes |
| `src/` directory? | No (keeps `app/` at the root) |
| **App Router?** | **Yes** (the current default) |
| Turbopack? | Yes |
| Customize import alias (`@/*`)? | No (keep `@/*`) |

**Skip the prompts** by passing the flags directly:

```bash
npx create-next-app@latest my-next-app --js --app --tailwind --eslint --no-src-dir --import-alias "@/*" --use-npm --yes
```

> `--yes` accepts the defaults for anything you didn't pass. The tool also runs `npm install` and `git init` for you.

## 2. Run it

```bash
cd my-next-app
npm run dev
```

```text
▲ Next.js 16.x (Turbopack)
- Local:         http://localhost:3000
✓ Ready in 180ms
- Cache Components enabled
```

Open http://localhost:3000.

---

## 📜 Scripts you get

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload (port **3000**) |
| `npm run build` | Production build into `.next/` |
| `npm run start` | Runs the production build (run `build` first) |
| `npm run lint` | Runs the linter |

> Test caching and performance with `npm run build && npm run start`, not `dev`.

---

## 📁 Structure

```text
my-next-app/
├── app/
│   ├── layout.js        ← root layout (<html>, <body>)
│   ├── page.js          ← the "/" route
│   ├── globals.css
│   └── favicon.ico
├── public/              ← static files (images, etc.)
├── AGENTS.md            ← notes for AI coding agents (generated)
├── eslint.config.mjs
├── next.config.mjs      ← Next.js config
├── package.json
└── jsconfig.json        ← "@/*" import alias
```

| Add this | To get |
|---|---|
| `app/about/page.js` | `/about` page |
| `app/api/hello/route.js` | `/api/hello` API endpoint |
| `.env.local` | Env variables (`NEXT_PUBLIC_` prefix = visible in the browser) |

---

## Generated config

```js
// next.config.mjs  (what create-next-app 16.4 generates)
const nextConfig = {
  cacheComponents: true,      // "use cache" / cacheLife caching model, ON by default
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },   // Tailwind
    },
  },
};

export default nextConfig;
```

> With `cacheComponents: true`, route configs like `export const revalidate` and `export const dynamic` aren't allowed. Use `"use cache"` + `cacheLife` instead.
