# Next.js: Interview Revision
Everything to recall before a Next.js App Router interview. Checked against **Next.js 16.4.6 / React 19.3** (bundled docs plus real test builds).
Label used throughout: **[Prev]** = previous caching model (Next 13-15, or 16 without the flag). **[CC]** = Cache Components (`cacheComponents: true`, Next 16+).

## 🗺️ Map
```text
   ROUTING                 RENDERING                 CACHING
     folders, [id], (g)      SSG / ISR / SSR / CSR     memoization (1 render)
     @slot, (.)intercept     streaming + Suspense      data cache / "use cache"
     layout/template/page    PPR (static shell)        full route / static shell
     loading/error/404       hydration                 router (client) cache
          \                      |                        /
           \                     |                       /
 ───────────────────────────►  NEXT.JS  ◄───────────────────────────
           /                     |                       \
          /                      |                        \
   COMPONENTS              DATA + MUTATIONS          PLATFORM
     Server (default)        async/await in RSC        proxy (was middleware)
     Client ("use client")   Server Actions            auth: DAL + cookies
     composition: children   Route Handlers            image / font / metadata
     RSC payload             revalidate / updateTag    Node runtime, deploy
```
**Contents**
- [⚡ 10-minute revision](#-10-minute-revision) · [1. ⭐ What Next.js is, and App vs Pages Router](#1--what-nextjs-is-and-app-vs-pages-router) · [2. 🔥 Routing and special files](#2--routing-and-special-files)
- [3. 🔥 Server vs Client Components](#3--server-vs-client-components) · [4. 🔥 Hydration](#4--hydration) · [5. 🔥 Rendering strategies](#5--rendering-strategies)
- [6. 🔥 Streaming and Suspense](#6--streaming-and-suspense) · [7. 🔥 Caching layers](#7--caching-layers) · [8. 🔥 Previous caching model [Prev]](#8--previous-caching-model-prev)
- [9. 🔥 Cache Components model [CC]](#9--cache-components-model-cc) · [10. 🔥 On-demand revalidation](#10--on-demand-revalidation) · [11. 🔥 Data fetching](#11--data-fetching)
- [12. ⭐ Navigation](#12--navigation) · [13. 🔥 Server Actions](#13--server-actions) · [14. ⭐ Route Handlers](#14--route-handlers)
- [15. 🔥 Proxy (formerly middleware)](#15--proxy-formerly-middleware) · [16. ⭐ Errors and not found](#16--errors-and-not-found) · [17. 🔥 Authentication and authorization](#17--authentication-and-authorization)
- [18. ⭐ Images, fonts, scripts, metadata](#18--images-fonts-scripts-metadata) · [19. ⭐ Performance](#19--performance) · [20. ⭐ Deployment, runtimes, env](#20--deployment-runtimes-env)
- [🧩 Output / coding questions](#-output--coding-questions) · [🎯 Interview Q&A](#-interview-qa) · [⚠️ Traps](#%EF%B8%8F-traps)
- [✅ Last-5-minutes checklist](#-last-5-minutes-checklist)

## ⚡ 10-minute revision
1. Next.js = **React + routing + server rendering + data + APIs + build tooling** (Turbopack is the default bundler in 16).
2. App Router: **folders are URL segments**. A segment is public only if it has `page` or `route`.
3. Components are **Server Components by default**. `"use client"` marks a **boundary**; everything that file imports joins the client bundle.
4. Client Components **also render on the server** for the first HTML. Then they hydrate.
5. Client can't import Server. Pass Server Components as **`children` or props**.
6. **RSC payload** = serialized render result + slots for client components + their props. It is not HTML.
7. `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()` are **async**. Sync access was removed in **16**.
8. Order inside a segment: **layout → template → error → loading → not-found → page**.
9. An `error` file doesn't catch its **own** segment's layout. The root layout needs `global-error`.
10. `fetch` was cached by default in **13/14**. It is **not** cached in **15+**.
11. [Prev] trap: an uncached `fetch` on an otherwise static route still runs **once at build**, and the page is static.
12. [CC]: async data is **uncached unless you add `"use cache"`**. Uncached data must sit under `<Suspense>` or the build fails. Pure sync UI prerenders.
13. `cacheLife`: **stale** = browser, **revalidate** = background refresh, **expire** = hard limit, then the visitor waits.
14. `expire` must be **greater than** `revalidate`. `stale` has no such rule (`minutes` is 5m / 1m / 1h).
15. `revalidateTag(tag, "max")` = stale-while-revalidate. The **one-argument form is deprecated**.
16. `updateTag(tag)` = expire now, read-your-own-writes, **Server Actions only**.
17. `revalidatePath` targets a route, tags target **data on any route**. `refresh()` refetches the current route without clearing the server cache.
18. `fetch` GET is **memoized per render**. For a DB call use React **`cache()`**. Neither applies in Route Handlers.
19. Server Actions are **public POST endpoints**: authenticate, authorize, validate **inside** each one.
20. Client dispatch of Server Actions is **sequential**, so `Promise.all` won't parallelize them.
21. `redirect()` and `notFound()` **throw**. Keep them outside `try`.
22. `middleware.js` is deprecated in 16, renamed **`proxy.js`**. Proxy runs on **Node.js only**; a leftover `middleware.js` still defaults to **Edge**.
23. Proxy is for **optimistic** checks. Real authorization lives in the **Data Access Layer**.
24. Once streaming starts the status is fixed at **200**, so a late `notFound()` can't send a 404.
25. `NEXT_PUBLIC_*` values are **inlined at build time**. Everything else stays on the server.

## 1. ⭐ What Next.js is, and App vs Pages Router
A **React framework**. React renders components. Next.js decides **where** they run and **how** pages reach the user.

Compared with a plain React SPA you get: full first HTML (SEO, FCP), file routing, and a backend in one project.

| Topic | App Router (`app/`) | Pages Router (`pages/`) |
|---|---|---|
| Route | Folder + `page.jsx` | One file per route |
| Layouts | Nested, keep state | `_app` (global) |
| Default component | **Server Component** | Pre-rendered **and fully hydrated** |
| Data | `await` in the component | `getStaticProps`, `getServerSideProps`, `getStaticPaths` |
| API | `route.js` (Web Request/Response) | `pages/api/*.js` (`req, res`) |
| Streaming, RSC, Server Actions | ✅ | ❌ |
| Status | Recommended | Still supported |

**Version timeline**

| Version | What changed |
|---|---|
| 13 | App Router (stable in 13.4), RSC, `fetch` cached by default |
| 14 | Server Actions stable |
| 15 | `fetch` and GET Route Handlers **uncached** by default, async request APIs, router cache for dynamic pages 0s |
| 16 | Turbopack default, Cache Components, `proxy`, `updateTag`/`refresh`, two-argument `revalidateTag`, sync request APIs removed, Node 20.9+ |
| 16.3 | `partialPrefetching`, stable `retry` in `error.jsx`, stable `catchError` |

> **Gotcha:** Pages Router components are **not** "client only". They pre-render, then hydrate everything.

## 2. 🔥 Routing and special files
```text
app/
├── layout.jsx               root layout: required, has <html> and <body>
├── page.jsx                 /
├── (marketing)/about/       /about        (group: not in the URL)
├── _lib/                    private folder, never routed
├── posts/[id]/page.jsx      /posts/42
├── docs/[...slug]/          /docs/a/b     (not /docs)
├── shop/[[...slug]]/        /shop and /shop/a/b
├── dashboard/@stats/        slot → `stats` prop of the layout
├── feed/(..)photo/[id]/     intercepts /photo/1 when coming from /feed
└── api/posts/route.js       /api/posts
```

| Syntax | Matches | `await params` |
|---|---|---|
| `[id]` | exactly one segment | `{ id: "42" }` (always a **string**) |
| `[...slug]` | one or more | `{ slug: ["a","b"] }` |
| `[[...slug]]` | zero or more | `/shop` → `{}` , `/shop/a/b` → `{ slug: ["a","b"] }` |

| File | Job | Remember |
|---|---|---|
| `page` | UI for a URL | Gets `params`, `searchParams` (promises) |
| `layout` | Shared shell | Stays mounted. **No `searchParams`**, no pathname |
| `template` | Shell that re-mounts | New key when **its own** segment changes. Not for deeper segments or search params |
| `loading` | Suspense fallback | Doesn't cover the same segment's **layout** |
| `error` | Error boundary | Must be `"use client"` |
| `not-found` | `notFound()` UI | Root one also handles unmatched URLs |
| `global-error` | Root layout errors | Needs own `<html>`/`<body>` |
| `default` | Slot fallback on hard load | **Required** for each named slot in 16 (build fails without it) |
| `route` | HTTP endpoint | Can't share a segment with `page` |
| `proxy` | Before routing | One per project, next to `app/` (or in `src/`) |
| `instrumentation` | Server startup hook | Tracing, error reporting |

```text
layout                      ← outside its own error boundary
└── template
    └── error               React error boundary
        └── loading         <Suspense>
            └── not-found
                └── page  (or the child segment's layout …)
```
**Layout vs template**

| | `layout` | `template` |
|---|---|---|
| On navigation | Stays mounted, state kept | New instance, state and effects reset |
| Use for | Nav, sidebar | Enter animations, per-page effects, resetting forms |

**Parallel routes (`@slot`)**: one layout renders several pages at once. Slots are props, not URL segments. `children` is an implicit slot.

Unmatched slot: **soft** navigation keeps its previous content; **hard** load shows `default.jsx`.

**Intercepting routes**: show another route inside the current layout, e.g. a photo **modal** with a shareable URL. Refresh shows the full page.
`(.)` same level, `(..)` one up, `(..)(..)` two up, `(...)` from root. Levels count **route segments**, so `@slot` folders don't count.

**Gotchas**
- Two route groups can't resolve to the same URL.
- Several root layouts are allowed (one per group). Moving between them is a **full page load**.
- `params` is a Promise. In a Client Component page, read it with `use(params)`, or call `useParams()`.

**Activity [CC]**: with Cache Components, Next hides the old page with React `<Activity>` instead of unmounting it. Up to **3 routes** keep React and DOM state. Effects clean up while hidden. So "leaving a page resets its state" is no longer always true.

## 3. 🔥 Server vs Client Components
| | Server (default) | Client (`"use client"`) |
|---|---|---|
| Runs | Server only (build or request) | Server for first HTML, **then** browser |
| `async` component | ✅ | ❌ (use `use(promise)`) |
| State, effects, event handlers | ❌ | ✅ |
| Browser APIs | ❌ | ✅ (in effects and handlers) |
| DB, secrets, `fs` | ✅ | ❌ |
| JS shipped | None of its own code | Yes |
| Context | ❌ create/consume | ✅ |

```text
SERVER                                        BROWSER
RSC tree rendered ─► RSC payload ─┐
Client comps pre-rendered ─► HTML ┴─stream─►  1. HTML paints (not interactive)
                                              2. RSC payload rebuilds the React tree
                                              3. JS loads, Client Components hydrate
Later navigation: RSC payload only, no HTML.
```

### The boundary rule
| Direction | OK? | Why |
|---|---|---|
| Server **imports** Client | ✅ | Normal case |
| Client **imports** Server | ❌ | It becomes client code. `fs`/DB then breaks the build |
| Client **receives** Server as `children`/prop | ✅ | It gets the **rendered output**, not the code |

```jsx
// Tabs.jsx
"use client";
import { useState } from "react";
export default function Tabs({ children }) {        // a slot, no import
  const [open, setOpen] = useState(false);
  return <><button onClick={() => setOpen(!open)}>Toggle</button>{open && children}</>;
}

// page.jsx (Server) composes both
<Tabs><ServerInfo /></Tabs>
```
> `ServerInfo` **already ran** on the server even while hidden. Hiding is not access control.

**Props across the boundary must be serializable.** ✅ primitives, plain objects, arrays, **Date, Map, Set**, TypedArrays, Promises, JSX, **Server Actions**. ❌ ordinary functions, class instances, non-global symbols.

**Good habits**
- Push `"use client"` to the **leaves**.
- Providers: a client component that takes `children`, placed as deep as possible.
- Wrap a third-party hook-using component in your own `"use client"` file.
- `import "server-only"` makes a client import a **build error**. `client-only` is the reverse.

**Gotchas**
- `"use client"` goes above the imports. `"use server"` does **not** mark a Server Component; it marks **Server Functions**.
- `"use client"` in a root layout does **not** turn `children` pages into Client Components, because they're passed as props. It's still bad: no `metadata` export, and its imports ship.

## 4. 🔥 Hydration
**Hydration** = React attaches handlers and state to server HTML in the browser. Only **Client Components** hydrate.

A **hydration mismatch** = first client render differs from the server HTML.

| Cause | Fix |
|---|---|
| `Date.now()`, `Math.random()` in render | Compute on the server and pass as a prop, or set in `useEffect` |
| `typeof window` branches, `localStorage` in render | `useEffect`, or `useSyncExternalStore` with a server snapshot |
| Locale/timezone formatting | Fix the locale and timezone, or render after mount |
| Invalid nesting (`<div>` in `<p>`) | Valid HTML |
| Browser extensions, theme scripts | `suppressHydrationWarning` on **that** element (one level only) |
| Browser-only library | `dynamic(() => import("./Map"), { ssr: false })` **inside a Client Component** |

- **Selective hydration**: each Suspense boundary hydrates on its own, and React prioritizes what the user clicks.
- React 19 recovers from a mismatch by client-rendering the nearest Suspense boundary (or the root).

## 5. 🔥 Rendering strategies
| Strategy | HTML made | [Prev] code | [CC] code | Pages Router | Use for |
|---|---|---|---|---|---|
| **SSG** | Build | `force-cache`, or no request-time API | Sync/pure UI, or `"use cache"` | `getStaticProps` | Docs, marketing |
| **SSG + params** | Build, per param | `generateStaticParams` | Same, **at least one** param | `getStaticPaths` | Blog posts |
| **ISR** | Build + background refresh | `next: { revalidate: 60 }` or `export const revalidate` | `"use cache"` + `cacheLife` | `revalidate: 60` | Products, news |
| **On-demand ISR** | When data changes | `revalidateTag` / `revalidatePath` | same, plus `updateTag` | `res.revalidate()` | CMS |
| **SSR** | Each request | `no-store`, `cookies()`, `force-dynamic` | Uncached data in `<Suspense>` | `getServerSideProps` | Per-user pages |
| **CSR** | Browser | `"use client"` + SWR/effect | same | same | Live widgets |
| **Streaming** | Chunks | `<Suspense>` / `loading.jsx` | same | ❌ | Slow sections |
| **PPR** | Shell at build + holes per request | experimental in 15 canaries, removed in 16 | **the default model** | ❌ | Mixed pages |

```text
BUILD ─────────────────────► REQUEST ───────────────► BROWSER
SSG                           SSR                      CSR
ISR  ── stale? refresh in background ──►
PPR  ── static shell ───────► dynamic holes stream in
```
**Build output symbols**: `○` static, `●` SSG (uses `generateStaticParams`), `◐` partial prerender, `ƒ` dynamic.

### [Prev] What makes a whole route dynamic
`cookies()`, `headers()`, `connection()`, `searchParams` prop, `fetch` with `no-store`/`revalidate: 0`, `dynamic = "force-dynamic"`.
Any one of them makes the **entire route** dynamic. A `force-cache` fetch on that route is **still served from the Data Cache**.

### [CC] No whole-route switch
```text
page prerenders ─ static + "use cache" output ──────────► STATIC SHELL
                └ <Suspense fallback> … request data … ─► hole, streams per request
```

| In render | [CC] result |
|---|---|
| Pure sync code, imports, `fs.readFileSync` | In the shell |
| `"use cache"` with a long enough life | In the shell |
| Uncached `fetch`/DB, `cookies()`, `params` (unknown), `searchParams` | Must be inside `<Suspense>` |
| `Date.now()`, `Math.random()`, `crypto.randomUUID()` | Cache it, or `await connection()` first, inside `<Suspense>` |

`<Suspense>` alone **doesn't** make something dynamic. Sync work inside it still prerenders.

## 6. 🔥 Streaming and Suspense
**Streaming** sends HTML in chunks over one response. Each `<Suspense>` is an independent chunk.
```jsx
export default function Page() {
  return (
    <>
      <h1>Dashboard</h1>                                  {/* sent at once */}
      <Suspense fallback={<p>Prices…</p>}><Prices /></Suspense>
      <Suspense fallback={<p>Weather…</p>}><Weather /></Suspense>
    </>
  );
}
```

| | `loading.jsx` | `<Suspense>` |
|---|---|---|
| Scope | Whole page of a segment | Any component |
| Prefetched as instant UI | ✅ | Part of the shell |
| Best for | Simple pages | Independent slow sections |

**Gotchas**
- Put the `await` **inside** the wrapped child. Awaiting in the parent blocks above the boundary.
- `loading.jsx` won't show for a slow **layout** in the same folder.
- The status line goes out first. After streaming starts: `notFound()` → **200** + `noindex` meta; `redirect()` → meta/client redirect. [CC] sends the shell first, so pages with a shell start at 200.
- Pass an un-awaited promise to a Client Component and read it with `use(promise)` to stream data into it.
- A reverse proxy that buffers responses (e.g. nginx defaults) kills streaming.

## 7. 🔥 Caching layers
```text
  BROWSER                              SERVER
┌───────────────────┐   ┌──────────────────────────────────────────────┐
│ ④ Router/Client   │   │ ③ Full Route Cache [Prev] / shell [CC]       │
│   Cache (RSC)     │◄──│ ② Data Cache (fetch, unstable_cache)         │
│                   │   │    "use cache" entries [CC]                  │
│                   │   │ ① Request memoization (one render)           │
└───────────────────┘   └──────────────────────────────────────────────┘
```

| # | Layer | Stores | Lives | Cleared by |
|---|---|---|---|---|
| ① | **Request memoization** (React) | Same GET `fetch` / `cache()` call | One server render pass | End of render |
| ② | **Data Cache** | `fetch` responses, `unstable_cache` | Across requests **and deployments** | Time, tag, path |
| ②' | **`"use cache"`** [CC] | Function/component output | Across requests, in memory by default. **Not across deployments** (build ID is in the key) | `cacheLife`, tag, path |
| ③ | **Full Route Cache** | HTML + RSC payload of static output | Until revalidated; a new deployment starts fresh | Revalidation, deploy |
| ④ | **Router (Client) Cache** | RSC payload per segment, in memory | Session; stale times below | Reload, `router.refresh()`, cookie change or revalidation **in a Server Action** |

- Revalidating ② also refreshes ③. A dynamic page skips ③ but can still read ②.
- **Router Cache times (15+)**: dynamic pages **0s**, static or fully prefetched **5 min**. Change with `experimental.staleTimes`. Back/forward and shared layouts still reuse.
- [CC]: `cacheLife`'s `stale` sets the client time, with a **30s minimum**.
- Route Handler revalidation **doesn't** reach open browsers' Router Cache. A Server Action clears the caller's client cache.

### Request memoization
| Memoized | Not memoized |
|---|---|
| GET `fetch`, same URL **and** options, in layouts, pages, components, `generateMetadata`, `generateStaticParams` | POST, different options, Route Handlers, `fetch` with an `AbortSignal` |
| Functions wrapped in React `cache()` | Raw Prisma/DB calls |

```jsx
import { cache } from "react";
export const getUser = cache((id) => db.user.findUnique({ where: { id } }));  // dedupe per render
```
> `cache()` from **react** dedupes within **one render**. `"use cache"` persists **across requests**. Inside a `"use cache"` scope, `cache()` is isolated from the outside.

## 8. 🔥 Previous caching model [Prev]
Applies when `cacheComponents` is **off**.

### `fetch` options
| Call (15+) | Data Cache | Route becomes |
|---|---|---|
| `fetch(url)` ("auto no cache") | No | Static if nothing else is dynamic (**fetched once at build**), else per request |
| `{ cache: "no-store" }` | No | Dynamic |
| `{ cache: "force-cache" }` | Yes | Can be static |
| `{ next: { revalidate: 60 } }` | Yes, ~60s | ISR |
| `{ next: { revalidate: 0 } }` | No | Dynamic |
| `{ next: { revalidate: false } }` | Yes, no timer | Can be static |
| `{ next: { tags: ["x"] } }` alone | No (a label only) | Same as no option |
| `no-store` + `revalidate: 60` | Both ignored, dev warning | |

| Version | `fetch(url)` default |
|---|---|
| 13, 14 | `force-cache` (unless dynamic code ran first) |
| 15, 16 [Prev] | Not cached |
| 16 [CC] | Not cached, **and** must be in `<Suspense>` or `"use cache"` |

In the **browser**, the `next` option is ignored and `cache` controls the HTTP cache.

### Route segment config
| Export | Values | Meaning |
|---|---|---|
| `dynamic` | `auto` \| `force-dynamic` \| `force-static` \| `error` | `force-static` makes `cookies()`/`headers()` return **empty** values, it doesn't throw. `error` throws |
| `revalidate` | `false` \| `0` \| `n` | Literal only: `600` ok, `60 * 10` not |
| `fetchCache` | `auto`, `force-cache`, … | Override all fetch defaults |
| `dynamicParams` | `true` \| `false` | `false` → unlisted params 404 |
| `runtime` | `nodejs` \| `edge` (deprecated) | |

- **Lowest `revalidate` wins for the route's regeneration.** Each fetch still keeps its own Data Cache entry.
- Non-fetch data: `unstable_cache(fn, ["key"], { tags, revalidate })`. The key array is needed if the function closes over outside variables.

### Stale-while-revalidate
```text
revalidate: 60
t=0   MISS   fetch, store
t=30  HIT    stored copy
t=61  STALE  old copy returned NOW, refresh in background
t=62  HIT    new copy
Refresh failed? Keep the old copy, retry on a later request.
```
> `revalidate: 60` means "at most one refresh per 60s, **triggered by a request**". It's not a cron job.

`x-nextjs-cache` on prerendered pages: `HIT`, `STALE`, `MISS`, or `REVALIDATED`.

## 9. 🔥 Cache Components model [CC]
`cacheComponents: true`. Default for new `create-next-app` projects. Replaces `dynamic`, `revalidate`, `fetchCache`, `dynamicParams`, `runtime` exports: they become **build errors**.
```jsx
import { cacheLife, cacheTag } from "next/cache";

export async function getProduct(id) {
  "use cache";                 // must be async
  cacheLife("hours");
  cacheTag(`product-${id}`);
  return db.product.findUnique({ where: { id } });
}
```

Place it at the top of a **file** (every export must be async), **component**, or **function**.

**Cache key** = build ID (or `deploymentId`) + function ID + serialized arguments **+ captured closure variables**. So `get("1")` and `get(1)` are separate entries.

### The three timers
| Timer | Where | Meaning |
|---|---|---|
| `stale` | Browser router | Reuse without asking the server. **30s minimum** enforced |
| `revalidate` | Server | After this, next request gets the old copy and triggers a background refresh |
| `expire` | Server | After this age with no refresh, next request **blocks** for fresh data |

```text
0 ────────── revalidate ─────────────── expire ─────────►
   FRESH         STALE: serve old,         EXPIRED: visitor
   serve copy    refresh in background     waits for new data
```

| Profile | stale | revalidate | expire |
|---|---|---|---|
| `default` (no `cacheLife`) | 5m | 15m | never |
| `seconds` | 30s | 1s | 1m |
| `minutes` | 5m | 1m | 1h |
| `hours` | 5m | 1h | 1d |
| `days` | 5m | 1d | 1w |
| `weeks` | 5m | 1w | 30d |
| `max` | 5m | 30d | 1y |

Omitted fields inherit from `default`. Custom profiles go in `next.config` under `cacheLife`.

**Too short to prerender → dynamic hole (needs `<Suspense>`)**

| Setting | Effect |
|---|---|
| `revalidate: 0` or `expire` < 5 min | Excluded from prerender |
| `stale` < 30s | Excluded from prerender |
| `stale` 30s to 5 min | Prerendered, but not in the App Shell |

Verified: `{ stale: 10, revalidate: 30, expire: 600 }` builds as `◐`. Changing only `stale` to 60 builds as `○` with `Revalidate 30s, Expire 10m`.

### Rules and variants
- No `cookies()`, `headers()`, `searchParams` **inside**, not even in a helper it calls. Read outside, pass in as arguments.
- Arguments and return values must be serializable. `children` and Server Actions may **pass through** untouched.
- Can't be used directly in a Route Handler body: move it to a helper.

| | `"use cache"` | `"use cache: remote"` | `"use cache: private"` |
|---|---|---|---|
| Server store | Memory (or handler) | Remote handler (Redis/KV) | None |
| Shared by users | ✅ | ✅ | ❌ browser only |
| Reads cookies/headers | ❌ | ❌ | ✅ |
| Cost | None | Network + infra | None |
| Survives deploy | ❌ | ❌ | n/a |

**Serverless note:** memory isn't shared between instances, so a runtime `"use cache"` may miss often. Use `remote`.
`fetch` cache options and `unstable_cache` **still work** under [CC], and they **do** persist across deployments.

### Migration map
| [Prev] | [CC] |
|---|---|
| `export const revalidate = 3600` | `"use cache"` + `cacheLife("hours")` |
| `dynamic = "force-dynamic"` | Delete; wrap in `<Suspense>` |
| `dynamic = "force-static"` | `"use cache"` + `cacheLife("max")` (optional `ensureStatic`, 16.4+) |
| `fetch` `next.revalidate/tags` | `cacheLife` / `cacheTag` around the fetch |
| `unstable_cache` | `"use cache"` (optional) |
| `unstable_noStore()` | Delete, or `await connection()` |
| `dynamicParams = false` | `notFound()` in the page |
| `generateStaticParams` returning `[]` | Must return **at least one** |
| `experimental.ppr` | Removed; this is it |

`export const instant = false` lets a segment **block** without a validation error. It does **not** force dynamic rendering, and doesn't silence `Date.now()` errors.

## 10. 🔥 On-demand revalidation
| Function | Targets | Next read | Allowed in |
|---|---|---|---|
| `revalidateTag(tag, "max")` | Tag | Old copy once, refresh in background | Actions, Route Handlers |
| `revalidateTag(tag, { expire: 0 })` | Tag | Blocks for fresh | Actions, Route Handlers (webhooks) |
| `revalidateTag(tag)` | Tag | Blocks for fresh. **Deprecated**, TypeScript error | (migrate) |
| `updateTag(tag)` | Tag | Blocks for fresh, read-your-own-writes | **Server Actions only** |
| `revalidatePath(path, type?)` | Route | Fresh on next visit | Actions, Route Handlers |
| `refresh()` | Current route's client view | Refetch RSC; server cache untouched | Server Actions only |
| `router.refresh()` | Same idea | same | Client Components |

```text
User saved their own edit      → updateTag
CMS webhook, slight delay ok   → revalidateTag(tag, "max")
Webhook, must be gone now      → revalidateTag(tag, { expire: 0 })
One page changed               → revalidatePath("/products/1")
All pages of a pattern         → revalidatePath("/products/[id]", "page")
Uncached data changed          → refresh()
```
- The **second argument** of `revalidateTag` is how long stale data may be served. Only the profile's `expire` is read.
- `type` is required when the path is a **pattern** with a dynamic segment.
- With rewrites, pass the **destination** path.
- They can't run during render, in Client Components, or in Proxy.
- `revalidateTag(tag, "max")` deliberately doesn't re-render in the action's response. `updateTag`, `revalidatePath`, `refresh`, cookie writes and `redirect` do.
- Other pages aren't rebuilt immediately. They refresh on their **next request**.
- Multi-instance self-hosting: invalidation is **local** unless a cache handler shares tags.

## 11. 🔥 Data fetching
| Where | Use for |
|---|---|
| **Server Component** | Reads (default). Query the DB directly |
| **Server Action** | Writes from your UI |
| **Route Handler** | Public API, webhooks, client-side polling |
| **Client (SWR / TanStack Query)** | Live, user-driven, infinite scroll |

```jsx
// Waterfall: 200 + 300 + 250 = 750ms
const user = await getUser(); const crops = await getCrops(); const w = await getWeather();

// Parallel: 300ms (slowest)
const [user, crops, w] = await Promise.all([getUser(), getCrops(), getWeather()]);
```

| Need | Pattern |
|---|---|
| Independent, all needed | `Promise.all` (fails fast) |
| Show what worked | `Promise.allSettled` (never rejects) |
| Don't block fast parts | Separate `<Suspense>` per section |
| B needs A | Sequential, but stream B |
| Same data in many components | Fetch where needed; memoization dedupes |
| Start early | Preload: `void getItem(id)` with `cache()` |

**Gotchas**
- Don't fetch your **own Route Handler** from a Server Component. It's an extra HTTP hop, and it fails at build (no server). Call the function directly.
- Server-side `fetch` needs an **absolute URL**.
- `fetch` doesn't throw on 404/500: check `res.ok`.
- Axios or Prisma = no `fetch` cache options and no memoization. Use `cache()`, `"use cache"`, or `unstable_cache`.
- In dev, Server Component fetches are kept across **HMR**; hard refresh bypasses. Test caching with `next build && next start`.

## 12. ⭐ Navigation
| Tool | Runs in | For |
|---|---|---|
| `<Link>` | Server or Client | Default choice |
| `useRouter()` (`next/navigation`) | Client | Navigate from code |
| `usePathname()`, `useSearchParams()`, `useParams()` | Client | Read the URL |
| `useSelectedLayoutSegment()` | Client | Active nav in a layout |
| `redirect()` / `permanentRedirect()` | Server code, or Client **during render** | Send elsewhere |
| `useLinkStatus()` | Client, inside `<Link>` | Pending state |

Router methods: `push` (add history), `replace` (swap entry), `back`/`forward`, `refresh` (refetch RSC, keeps client state and scroll), `prefetch`.

**Prefetch (production only)**

| `prefetch` | Without Partial Prefetching | With `partialPrefetching: true` (16.3+, needs [CC]) |
|---|---|---|
| `"auto"`/`null` | Static: full route. Dynamic: down to nearest `loading` | One reusable **App Shell per route** |
| `true` | Full route | App Shell + cached URL-specific content |
| `false` | Never | Never |

**Redirect status**

| Situation | Status |
|---|---|
| `redirect()` in render / Route Handler | 307 |
| `redirect()` in a Server Action | Client navigation, or 303 without JS |
| `permanentRedirect()` | 308 |
| `next.config` `redirects` | 307 / 308 |
| Event handler | Use `router.push()` |

**Gotchas**
- `useSearchParams` needs `<Suspense>` on a prerendered route, or the **build fails** (dev looks fine).
- `useSearchParams()` is read-only. Copy: `new URLSearchParams(params)`.
- 307/308 keep the method and body. 303 becomes GET.
- Never pass user input to `router.push` (`javascript:` URLs, open redirects).

## 13. 🔥 Server Actions
An async **`"use server"`** function the client can call. The browser gets an **ID**, and the call is a **POST** to the current route.

| Where `"use server"` goes | Result |
|---|---|
| Top of a file | Every export is a Server Function (all must be async) |
| Inside a function in a **Server Component** | Inline action; captured variables are encrypted |
| Inside a Client Component | ❌ Not allowed. Import from a `"use server"` file |

```jsx
// actions.js
"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(prevState, formData) {   // prevState comes FIRST with useActionState
  const user = await requireUser();                       // 1. auth inside the action
  const title = formData.get("title")?.toString().trim(); // 2. validate (e.g. zod)
  if (!title) return { error: "Title required" };         // expected error → return it
  let post;
  try { post = await db.post.create({ data: { title, authorId: user.id } }); }
  catch { return { error: "Could not save" }; }
  updateTag("posts");                                     // 3. revalidate
  redirect(`/posts/${post.id}`);                          // 4. last, outside try
}
```
```jsx
"use client";
import { useActionState } from "react";                   // not "react-dom"
const [state, formAction, pending] = useActionState(createPost, null);
// <form action={formAction}> … <button disabled={pending}>
```

| Hook | From | Job |
|---|---|---|
| `useActionState` | `react` | State + pending for an action (replaced `useFormState`) |
| `useFormStatus` | `react-dom` | Pending of the **parent** form; must be in a child component |
| `useOptimistic` | `react` | Show the result before the server replies; auto-reverts |
| `useTransition` | `react` | Call an action outside a form with pending state |

- **Progressive enhancement**: `<form action>` works before JS loads or without it (server-rendered form passing the action or `formAction` directly).
- Extra arguments: `action.bind(null, id)`. Re-validate them; hidden fields are visible and editable.
- After a successful uncontrolled form action, React 19 **resets the form**.
- One response carries the return value **and** the re-rendered UI.

**Security: framework vs you**

| Next.js does | You must do |
|---|---|
| Origin vs Host check (CSRF) | Authenticate and authorize **inside** the action |
| Encrypted action IDs, dead code removal | Validate input at runtime (TS types don't exist there) |
| Closure encryption | Check **ownership** (IDOR): id from client, owner from session |
| 1MB body limit (`bodySizeLimit`) | Return minimal data; rate limit |

**Server Action vs Route Handler**

| | Server Action | Route Handler |
|---|---|---|
| Caller | Your React UI | Anyone (mobile, webhook) |
| Method | POST | Any |
| Cacheable | No | GET can be |
| Parallel from client | No, queued | Yes |
| Built-in UI refresh | ✅ | ❌ |
| Works without JS | ✅ | Plain form only |

> A thrown error's message is **redacted in production**. Return expected errors as values.
> Multi-instance: set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, or you'll see "Failed to find Server Action".

## 14. ⭐ Route Handlers
```js
// app/api/posts/[id]/route.js
export async function GET(request, { params }) {
  const { id } = await params;
  const q = request.nextUrl.searchParams.get("q");
  const post = await getPost(id);
  if (!post) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(post);
}
```

| Topic | Fact |
|---|---|
| Methods | GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS. Others → **405** |
| Body | `await request.json()` / `.formData()` / `.text()` (once only) |
| Webhook signatures | Read raw `await request.text()` first |
| CORS | Export `OPTIONS` and add headers to real responses too |
| Cookies | `(await cookies()).set(...)` is allowed here and in Actions, not in render |
| Layouts / memoization | Neither applies |

**GET caching:** 14 cached by default. 15+ [Prev] dynamic, opt in with `dynamic = "force-static"`. 16 [CC] behaves like a page: prerendered if it touches no request/uncached data; cache via a `"use cache"` helper.

`after(() => log())` (from `next/server`, stable 15.1) runs work after the response is sent.

## 15. 🔥 Proxy (formerly middleware)
Code that runs **before** a route renders: redirect, rewrite, set headers/cookies, or respond.

| | `middleware.js` (12-15; deprecated in 16) | `proxy.js` (16+) |
|---|---|---|
| Export | `middleware` | `proxy` or default |
| Default runtime | **Edge** (Node opt-in: stable 15.5) | **Node.js, not configurable** |
| `runtime` option | Allowed | **Throws** |
| In 16.4.6 | Still works with a warning, still Edge (verified) | ✅ |
| Rename | `npx @next/codemod@canary middleware-to-proxy .` | |

```js
// proxy.js (next to app/)
import { NextResponse } from "next/server";
export function proxy(request) {
  if (!request.cookies.get("session")) {
    const url = new URL("/login", request.url);              // absolute URL required
    url.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  headers.set("x-path", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });        // visible to headers() in the app
}
export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
```

| Return | Effect |
|---|---|
| `NextResponse.next()` | Continue |
| `.redirect(url)` | Browser URL changes |
| `.rewrite(url)` | Different content, **same** URL (A/B, multi-tenant, i18n) |
| `Response.json(...)` | Answer directly (401, 429) |

**Order:** `headers` → `redirects` (next.config) → **Proxy** → `beforeFiles` rewrites → files/routes → `afterFiles` → dynamic routes → `fallback`.

**Gotchas**
- No matcher = runs on **everything**, including static files. Matcher values must be constants.
- One file per project. Split logic into imported modules.
- `fetch` cache options, `"use cache"` and `"use server"` **don't work** here. Keep it fast.
- `response.headers` are for the **browser**. To pass data to the app, forward **request** headers.
- A matcher that skips a path also skips **Server Actions** on that path.
- **CVE-2025-29927**: a spoofed `x-middleware-subrequest` header skipped middleware entirely (fixed in 14.2.25 / 15.2.3). Never make it the only check.

## 16. ⭐ Errors and not found
| Kind | Handle with |
|---|---|
| **Expected** (validation, failed request) | Return a value, render a message |
| **Unexpected** (bug, DB down) | Throw → nearest `error.jsx` |
| **Missing resource** | `notFound()` → nearest `not-found.jsx` |
| **Not allowed** | `redirect("/login")`, or `unauthorized()`/`forbidden()` (experimental `authInterrupts`) |

```jsx
"use client";
export default function Error({ error, retry }) {
  return <button onClick={() => retry()}>Try again ({error.digest})</button>;
}
```

| Prop | Meaning |
|---|---|
| `error.message` | Server errors: **generic text in production**. Client errors: real message |
| `error.digest` | Hash to match the server log |
| `retry()` | **16.3+**: refetch **and** re-render the segment. Preferred |
| `reset()` | **Still exists**: re-render without refetching. Useless for a failed Server Component fetch |

| Error thrown in | Caught by |
|---|---|
| `page`, child segments, nested layouts | `error` in this folder |
| `layout`/`template` of this folder | `error` in the **parent** folder |
| Root layout | `global-error` |
| `error.jsx` itself | Parent error boundary |
| Render, `useEffect` | Error boundary ✅ |
| **Event handler**, `setTimeout`, un-awaited async | ❌ Boundary won't see it. `try/catch` + state (or throw inside `startTransition`) |

- Component-level boundary: `catchError` (stable 16.3).
- Use `unstable_rethrow(e)` in a `catch` to let `redirect`/`notFound` through.

Verified status codes: throw before streaming **500**, `notFound()` before streaming **404**, `notFound()` after a `loading.jsx` started **200**.

## 17. 🔥 Authentication and authorization
**Authentication** = who are you (login, session cookie). **Authorization** = what may you do (role and ownership checks).
```text
login form → Server Action → verify hash → create session → httpOnly cookie
request → Proxy: cookie present? (optimistic, no DB)
        → Page / DAL: verifySession() (secure, near the data)
        → Server Action / Route Handler: verify AGAIN
```

| | Stateless (JWT cookie) | Database session |
|---|---|---|
| DB hit per request | No | Yes |
| Revoke instantly | Hard (short expiry, denylist) | Easy |
| Data in cookie | Signed, **readable** unless encrypted | Random ID |

**Cookie flags:** `httpOnly` (JS can't read it, limits XSS theft), `secure` (HTTPS only), `sameSite: "lax"` (most CSRF), `maxAge`, `path`.

**Data Access Layer (DAL)**: one `server-only` module that checks the session, then returns a minimal **DTO**. Wrap `verifySession` in React `cache()`.

**Why not check in a layout?** Layouts don't re-render on navigation, and a layout hiding `children` doesn't stop the page from rendering or reaching the RSC payload.
- [CC]: read the session in a component inside `<Suspense>`. Pass `userId` into `"use cache"`, or use `"use cache: private"`.
- Never cache per-user data under a key without the user ID.
- Hash passwords with bcrypt/argon2 (slow, salted). Same error for wrong email or password.
- **IDOR**: take identity from the session, never from a client argument.
- Libraries: Auth.js (NextAuth), Better Auth, Clerk, Auth0.

## 18. ⭐ Images, fonts, scripts, metadata
### `next/image`
| Benefit | How |
|---|---|
| No layout shift | `width`+`height`, static import, or `fill` (parent positioned) |
| Right size | `srcset` + `sizes` (always set `sizes` with `fill`) |
| Modern format | WebP by default, AVIF via `formats` |
| Lazy | Default |
| LCP image | `preload` (**16**; `priority` is deprecated), or `loading="eager"` / `fetchPriority="high"` |
| Remote | Must be allowed in `images.remotePatterns` (`domains` deprecated) |

**16 defaults:** `qualities: [75]`, `minimumCacheTTL` 4 hours, local URLs with query strings need `localPatterns`, max 3 redirects.

### `next/font`
Downloads at **build**, self-hosts, no request to Google from the browser, adjusts the fallback to avoid CLS. Use `variable` for CSS variables. Call it at module scope.

### `next/script`
`beforeInteractive` (before Next code, root layout only) · `afterInteractive` (default: analytics) · `lazyOnload` (idle: chat widgets) · `worker` (experimental, not App Router).

### Metadata (Server Components only)
```jsx
export const metadata = { title: { template: "%s | Acme", default: "Acme" } };    // layout

export async function generateMetadata({ params }) {                              // page
  const { id } = await params;
  const post = await getPost(id);            // wrapped in cache(): shared with the page
  return { title: post.title, openGraph: { images: [post.image] } };
}
```
- Merged root → page, **shallowly**: a child's `openGraph` **replaces** the parent's.
- `title.template` applies to **child** segments, not its own.
- Set `metadataBase` for relative OG URLs.
- Dynamic metadata **streams** (15.2+), but HTML-limited bots get it in `<head>`.
- Files: `favicon.ico`, `icon`, `opengraph-image`, `sitemap.js`, `robots.js`, `manifest.js`.

## 19. ⭐ Performance
| Metric | Good | Next.js lever |
|---|---|---|
| **LCP** | ≤ 2.5s | Static shell, `preload` image, `next/font`, streaming |
| **INP** | ≤ 200ms | Less client JS, `useTransition`, React Compiler (`reactCompiler: true`) |
| **CLS** | ≤ 0.1 | Image sizes, font fallback, sized skeletons |
| TTFB | low | Cache, static, stream |

```text
Slow page?
 ├─ big JS?       leaf "use client", next/dynamic, bundle analyzer, optimizePackageImports
 ├─ slow TTFB?    await high in the tree → push down + <Suspense>, cache
 ├─ waterfall?    Promise.all, preload, colocate fetches
 ├─ slow nav?     missing loading.jsx / Suspense, prefetch={false}
 └─ big images?   next/image + sizes
```
```jsx
const Chart = dynamic(() => import("./Chart"), { ssr: false, loading: () => <p>…</p> });
```
`ssr: false` works **only inside a Client Component**. Server Components are code-split automatically.

## 20. ⭐ Deployment, runtimes, env
| Target | Features |
|---|---|
| Node server (`next start`) / Docker | All |
| `output: "standalone"` | Minimal server + traced deps. Copy `public` and `.next/static` yourself |
| `output: "export"` | Static only: no cookies, Proxy, ISR, rewrites, request-reading handlers, default image optimizer |
| Platform adapters (Vercel, …) | Varies |

**Node.js runtime** (default everywhere): all Node APIs, ISR. **Edge runtime**: Web-API subset, no ISR, **deprecated** in 16, not supported with [CC].

**Self-hosting checklist:** shared cache handler (`cacheHandler` for ISR/fetch, `cacheHandlers` for `"use cache"`), same build on all instances, `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, `deploymentId` (version skew), no proxy buffering, reverse proxy in front.

| Env | Rule |
|---|---|
| `DB_URL` | Server only; `undefined` in the browser |
| `NEXT_PUBLIC_X` | Inlined at **build**. Changing it later needs a rebuild |
| Runtime value on the server | Read during dynamic rendering (`await connection()` first) |
| Priority | `process.env` → `.env.[mode].local` → `.env.local` (not in test) → `.env.[mode]` → `.env` |

## 🧩 Output / coding questions
Q1-Q8 and Q10 were run on Next 16.4.6 with `next build && next start`.

**Q1. [Prev] Is this page static or dynamic?**
```jsx
export default async function P() {
  const d = await (await fetch("https://api.site.com/n")).json();
  return <p>{d.n}</p>;
}
```
**`○` Static**, the value is frozen from the build. Why: "not cached" means no Data Cache entry, but nothing forced request-time rendering.

**Q2. Same code with `cacheComponents: true`?**
Build error: `Next.js encountered uncached or runtime data during prerendering.` Why: uncached data needs `<Suspense>` or `"use cache"`.

**Q3. [Prev] Reload twice. Which number changes? (API counts calls)**
```jsx
await cookies();
const a = await (await fetch(A, { cache: "force-cache" })).json();
const b = await (await fetch(B)).json();
```
```text
1st: a=1 b=1
2nd: a=1 b=2
```
Why: dynamic **rendering** doesn't disable the **Data Cache**.

**Q4. Three components call the same `fetch(url)` in one render. API calls?**
**1**. (Two such calls in a Route Handler: **2**.) Why: memoization needs a React render.

**Q5. [Prev] `revalidate: 2`, wait 3s, then request three times.**
`x-nextjs-cache: STALE → HIT → HIT`. Why: the first request gets the old copy and triggers the refresh.

**Q6. What renders?**
```jsx
try { redirect("/plain"); } catch (e) { return <p>caught {e.digest}</p>; }
```
`caught NEXT_REDIRECT;replace;/plain;307;`. Why: `redirect` throws, and the catch swallowed it.

**Q7. `/sp?a=1&a=2&b=` prints `JSON.stringify(await searchParams)`.**
`{"a":["1","2"],"b":""}`. Why: repeated keys become arrays; empty value is `""`.

**Q8. [Prev] `unstable_cache`d value is 1, tag `cu`. What do the next reads show?**
```text
revalidateTag("cu","max")       → 1, then 2   (stale once)
revalidateTag("cu",{expire:0})  → 2, then 2   (blocks)
updateTag in a Route Handler    → throws: "can only be called from within a Server Action"
```
(Each line starting from 1.) Why: profile = how long stale may be served.

**Q9. Why does this always show the fallback late?**
```jsx
export default async function Page() {
  const data = await slow();
  return <Suspense fallback={<p>…</p>}><List data={data} /></Suspense>;
}
```
The `await` is **above** the boundary. Move it into `List`.

**Q10. Can you pass `new Date()` and a `Map` from Server to Client?**
Yes: `instanceof Date` and `instanceof Map` are both `true` in the client component. Why: RSC serialization supports them. Functions (non-actions) fail.

**Q11. Two users see each other's data. Why?**
```jsx
const getMe = unstable_cache(async () => db.user.find(currentId), ["me"]);
```
The key doesn't include the user. Take `id` as an argument (or add it to the key).

**Q12. Write a secure delete action.**
```jsx
"use server";
export async function deletePost(id) {
  const user = await requireUser();
  const { count } = await db.post.deleteMany({ where: { id, authorId: user.id } });
  if (!count) return { error: "Not found" };
  updateTag("posts");
}
```
Why: the ownership check is part of the query.

**Q13. Make one slow widget not block the page, refreshed hourly, cleared on edit [CC].**
```jsx
async function Widget() {
  "use cache"; cacheLife("hours"); cacheTag("widget");
  return <p>{(await getStats()).total}</p>;
}
```
Then `updateTag("widget")` in the edit action. It prerenders into the shell, so no `<Suspense>` is needed.

## 🎯 Interview Q&A
### Beginner
1. **What is Next.js?** A React framework that adds file routing, server rendering, data fetching, APIs and build optimizations. React is only the UI library.
2. **App Router vs Pages Router?** App Router uses nested folders, Server Components, streaming and Server Actions. Pages Router hydrates every page and uses functions like `getServerSideProps`.
3. **What is a Server Component?** A component that runs only on the server. It can await data and use secrets, and its code never reaches the browser.
4. **What does `"use client"` do?** It marks the server-to-client module boundary. That file and its imports go into the browser bundle. It still pre-renders on the server.
5. **How do dynamic routes work?** Brackets in the folder name. The value arrives in `params`, which is a Promise since 15.
6. **Layout vs template?** Layout stays mounted and keeps state. Template gets a new key and resets.
7. **What does `loading.jsx` do?** It wraps the page in Suspense, so the fallback shows instantly while content streams.
8. **`<Link>` vs `<a>`?** `Link` navigates without a reload, keeps shared layouts, and prefetches in production.
9. **What's hydration?** React attaching events and state to server HTML. Only Client Components do it.

### Intermediate
10. **SSG, SSR, ISR, CSR?** Build time, per request, build time plus background refresh, and in the browser. I pick by how fresh and how personal the data is.
11. **Is `fetch` cached by default?** It was in 13 and 14. From 15 it isn't. But in the previous model a static route still calls it once at build.
12. **Explain stale-while-revalidate.** After the window, the next visitor gets the old copy right away while a refresh runs in the background. Later visitors get the new copy.
13. **`revalidate` vs `expire`?** `revalidate` starts a background refresh, and nobody waits. `expire` is the hard limit: past it, the next visitor waits.
14. **`revalidateTag` vs `updateTag`?** `revalidateTag(tag, "max")` serves stale once and works in actions and handlers. `updateTag` expires now, for read-your-own-writes, only in Server Actions.
15. **`router.refresh()` vs `revalidatePath`?** Refresh refetches the current route's payload on the client. It doesn't clear the server cache.
16. **What can cross the boundary as props?** Serializable values, including Dates, Maps, promises and Server Actions. Not ordinary functions or class instances.
17. **What causes hydration errors?** Server and first client render differ: dates, random values, window checks, invalid HTML. I fix it with props or effects.
18. **What is request memoization?** Identical GET fetches in one render make one request. For databases I use React `cache()`.
19. **Server Action vs Route Handler?** Actions for mutations from my own UI. Handlers for public APIs, webhooks, or client polling.
20. **Why keep `redirect` outside `try`?** It throws a special error, so `catch` would swallow it.
21. **How do you show form errors?** Return them from the action and read them with `useActionState`. Thrown messages are hidden in production.
22. **Does `error.jsx` catch layout errors?** Not from its own folder's layout. The parent's error file does, or `global-error` for the root.
23. **`retry` vs `reset`?** `retry`, stable in 16.3, refetches and re-renders. `reset` only clears the error state.
24. **What is middleware now?** It's called Proxy in 16 and runs on Node.js. I use it for redirects, rewrites, headers and optimistic auth checks.

### Advanced
25. **What is the RSC payload?** A serialized description of the rendered server tree, with references to client components and their props. React merges it into the page without losing client state.
26. **RSC vs SSR?** SSR makes HTML, then hydrates everything. RSC decides which components ship JS at all. They work together.
27. **Name the caching layers.** Memoization per render, Data Cache or `"use cache"` for data, Full Route Cache or static shell for output, and the Router Cache in the browser.
28. **What is PPR?** One route gets a static shell at build, and Suspense holes stream per request in the same response. In 16 it's on through `cacheComponents`.
29. **What changed with Cache Components?** Caching is opt-in with `"use cache"`, lifetimes sit next to the data, and route segment config is gone. Static or dynamic is per component, not per route.
30. **What's in a `"use cache"` key?** Build ID, function ID, arguments, and captured variables. So a new deployment starts cold.
31. **Why can't you call `cookies()` inside `"use cache"`?** The result is shared, so it can't depend on one request. I read it outside and pass it in, or use `"use cache: private"`.
32. **`"use cache"` on serverless?** Memory isn't shared, so runtime hits are rare. `"use cache: remote"` uses a shared store.
33. **`cache()` vs `"use cache"` vs `unstable_cache`?** One render, across requests within a deployment, and across requests and deployments.
34. **Why is `notFound()` returning 200?** The response had started streaming, so the status was already sent. Check before streaming, for example in Proxy, if the code matters.
35. **Are Server Actions secure?** Next checks origin and encrypts IDs, but they're public POST endpoints. I authenticate, authorize, validate and limit the return value in each.
36. **Why not authorize in a layout?** Layouts don't re-render on navigation, and child segments still render into the payload. I check in the data layer.
37. **Why not only in Proxy?** It's far from the data, matchers can miss paths, and CVE-2025-29927 showed it could be skipped.
38. **Multi-instance caching problems?** Each instance has its own cache, and tag invalidation is local. I use a shared cache handler, the same encryption key, and a deployment ID.
39. **How would you speed up a slow dashboard?** Measure, then parallelize fetches, push awaits into Suspense children, cache shared data, and shrink client components.
40. **Design: hourly prices, live stock, per-user cart.** Prices cached with `cacheLife("hours")` and a tag. Stock uncached in Suspense. Cart reads the session in its own Suspense.
41. **Edge or Node?** Node. Edge is deprecated for routes in 16, lacks Node APIs and ISR, and Cache Components doesn't support it.

## ⚠️ Traps
| Wrong belief | Truth |
|---|---|
| Client Components run only in the browser | They also pre-render on the server |
| `"use server"` makes a Server Component | It makes Server **Functions**. Server Components need no directive |
| Every child of a Client Component is client code | Only what it **imports**. `children` from the server stay server |
| Uncached `fetch` = dynamic page | [Prev]: can be baked at build. [CC]: build error without Suspense |
| `cookies()` disables `force-cache` fetches | Rendering is dynamic; the Data Cache still serves them |
| `tags` alone caches a fetch | It only labels it |
| `revalidate: 60` refreshes every minute | At most, and only when a request arrives |
| `stale ≤ revalidate ≤ expire` is required | Only `expire > revalidate` |
| `cacheLife({ stale: 10 })` prerenders fine | Under 30s → dynamic hole |
| `unstable_cache` breaks under [CC] | Still works, and outlives deployments |
| `instant = false` forces dynamic | It only allows blocking |
| `reset` was removed in 16 | Still there. `retry` is preferred |
| `error.jsx` catches event handler errors | No. Render and effect errors only |
| `error.message` shows the real server error | Redacted in production; use `digest` |
| Middleware is always Edge | `proxy.js` is Node. Legacy `middleware.js` defaults to Edge |
| Proxy can't read the body | It can (`await request.text()`), but keep it light |
| Dates can't be passed to Client Components | They can |
| `<Suspense>` makes content dynamic | It only gives a fallback |
| Typed action arguments are safe | Types vanish at runtime. Validate |

## ✅ Last-5-minutes checklist
Can you explain, out loud:
- [ ] The special-file order, and who catches a layout error?
- [ ] Server vs Client, the boundary, and the `children` trick?
- [ ] RSC payload vs HTML, and what hydrates?
- [ ] SSG / ISR / SSR / CSR / streaming / PPR, with one use each?
- [ ] The four caching layers and what clears each?
- [ ] `fetch` defaults in 14, 15, and 16 with Cache Components?
- [ ] `stale` vs `revalidate` vs `expire`?
- [ ] `revalidateTag` vs `updateTag` vs `revalidatePath` vs `refresh`?
- [ ] A Server Action with auth, validation, revalidation, redirect?
- [ ] Proxy: new name, Node runtime, what it's not for?
- [ ] Why streaming returns 200 for a 404?
- [ ] DAL, cookie flags, JWT vs DB session?
- [ ] How to fix a slow page (JS, waterfall, TTFB, images)?
- [ ] What breaks with several instances, and the fix?
