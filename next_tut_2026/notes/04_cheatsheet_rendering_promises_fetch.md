# 04: Cheat Sheet: Rendering Strategies, Promises & `fetch` Cache Options

> Three quick-reference tables: **when HTML is made** (SSG, SSR, ISR…), **how promises combine**, and **how** `fetch` **caches** in Next.js.

---

## 1. 🖥️ Rendering Strategies (App Router)

| Strategy | When HTML is made | Code | Pages Router equivalent | Use for |
|---|---|---|---|---|
| **SSG** (Static Site Generation) | Once, at **build** | `fetch(url, { cache: "force-cache" })` or `"use cache"` | `getStaticProps` | Blogs, docs, marketing pages |
| **SSG + dynamic routes** | At build, one page per param | `export async function generateStaticParams() { return [{ id: "1" }] }` | `getStaticPaths` | `/posts/[id]` known ahead of time |
| **SSR** (Server-Side Rendering) | On **every request** | `fetch(url, { cache: "no-store" })` or `await cookies()` / `await headers()` | `getServerSideProps` | Dashboards, user-specific pages |
| **ISR** (Incremental Static Regeneration) | At build, then **refreshed every N s** | `fetch(url, { next: { revalidate: 60 } })` or `cacheLife({ revalidate: 60 })` | `getStaticProps` + `revalidate: 60` | Product pages, news |
| **On-demand ISR** | At build, refreshed **when data changes** | `cacheTag("posts")` + `updateTag("posts")` / `revalidateTag("posts", "max")` | `res.revalidate("/path")` | CMS content, admin edits |
| **CSR** (Client-Side Rendering) | In the **browser**, after JS loads | `"use client"` + `useEffect(() => { fetch(url) }, [])` | Same (`useEffect`) | Highly interactive widgets |
| **Streaming** | Server sends HTML **in chunks** | `<Suspense fallback={<p>Loading…</p>}>` or `loading.jsx` | ❌ Not available | Slow parts shouldn't block the page |
| **PPR** (Partial Prerendering) | **Static shell** at build + **dynamic holes** per request | `cacheComponents: true` + `<Suspense>` around dynamic parts | ❌ Not available | Mixed pages (static layout, live cart) |

```text
Build time ─────────────────────── Request time ─────────────── Browser
   SSG                                SSR                          CSR
   ISR (rebuilt in bg) ──────────►
   PPR shell ───────────────────────► PPR dynamic holes
```

---

## 2. ⏳ Promises

### States

| State | Meaning | Code |
|---|---|---|
| **Pending** | Not finished yet | `new Promise(() => {})` |
| **Fulfilled** | Finished with a value | `Promise.resolve(42)` |
| **Rejected** | Failed with an error | `Promise.reject(new Error("x"))` |
| **Settled** | Fulfilled **or** rejected (no longer pending) | — |

### Static methods (combine several promises)

| Method | Resolves when | Rejects when | Result | Code |
|---|---|---|---|---|
| `Promise.all` | **All** succeed | **Any one** fails (fail-fast) | `[v1, v2]` | `await Promise.all([p1, p2])` |
| `Promise.allSettled` | **All** settle | Never | `[{status:"fulfilled",value}, {status:"rejected",reason}]` | `await Promise.allSettled([p1, p2])` |
| `Promise.race` | The **first** to settle succeeds | The **first** to settle fails | First settled value | `await Promise.race([p1, timeout])` |
| `Promise.any` | The **first** to succeed | **All** fail | First fulfilled value / `AggregateError` | `await Promise.any([mirror1, mirror2])` |
| `Promise.resolve` | Immediately | — | A fulfilled promise | `Promise.resolve(42)` |
| `Promise.reject` | — | Immediately | A rejected promise | `Promise.reject(err)` |
| `Promise.withResolvers` | When you call `resolve` | When you call `reject` | `{ promise, resolve, reject }` | `const { promise, resolve } = Promise.withResolvers()` |

### Instance methods (on one promise)

| Method | Runs when | Code |
|---|---|---|
| `.then()` | Fulfilled | `p.then(v => console.log(v))` |
| `.catch()` | Rejected | `p.catch(e => console.error(e))` |
| `.finally()` | Either (cleanup) | `p.finally(() => setLoading(false))` |

### Which one to pick

| Use case | Pick |
|---|---|
| Load several things, need all of them | `all` |
| Load several things, show whatever worked | `allSettled` |
| Add a timeout | `race` |
| Fastest working server/mirror | `any` |

---

## 3. 🌐 `fetch` Cache Options (Next.js server)

| Option                    | Code                                                        | Cached?                      | Refresh                            | Rendering result                                         |
| ------------------------- | ----------------------------------------------------------- | ---------------------------- | ---------------------------------- | -------------------------------------------------------- |
| **No option** (Next 15+)  | `fetch(url)`                                                | ❌ No                         | Every request                      | Dynamic                                                  |
| `no-store`                | `fetch(url, { cache: "no-store" })`                         | ❌ No                         | Every request                      | Dynamic (SSR), needs `<Suspense>` with `cacheComponents` |
| `force-cache`             | `fetch(url, { cache: "force-cache" })`                      | ✅ Yes                        | Only on-demand (tag/path)          | Static (SSG)                                             |
| `revalidate: N`           | `fetch(url, { next: { revalidate: 60 } })`                  | ✅ Yes                        | Every N s (stale-while-revalidate) | ISR                                                      |
| `revalidate: 0`           | `fetch(url, { next: { revalidate: 0 } })`                   | ❌ No                         | Every request                      | Same as `no-store`                                       |
| `revalidate: false`       | `fetch(url, { next: { revalidate: false } })`               | ✅ Yes                        | Never by timer                     | Same as `force-cache`                                    |
| `tags`                    | `fetch(url, { next: { tags: ["posts"] } })`                 | Depends on the other options | On `revalidateTag("posts", "max")` | Adds on-demand refresh                                   |
| `revalidate` **+** `tags` | `fetch(url, { next: { revalidate: 60, tags: ["posts"] } })` | ✅ Yes                        | Every 60s **or** on demand         | ISR + on-demand                                          |
| ❌ **Conflict**            | `{ cache: "no-store", next: { revalidate: 60 } }`           | —                            | —                                  | Ignored, with a dev warning                              |

### Where `fetch` runs

| Where | Next.js options work? |
|---|---|
| Server Component / `route.js` / Server Action | ✅ Yes |
| Client Component (browser) | ❌ `next` is ignored. Only browser modes apply (`"default"`, `"no-cache"`, `"reload"`, `"force-cache"`, `"no-store"`), and they control the **browser HTTP cache**, not the Next.js Data Cache. |

---

## ✅ Key Takeaways

- **SSG / ISR / SSR** in the App Router are chosen by **how you fetch**, not by special page functions.
- **PPR** = static shell + dynamic holes wrapped in `<Suspense>`.
- `Promise.all` fails fast, `allSettled` never fails, `race` takes the first to settle, `any` takes the first success.
- `fetch` is **not cached by default** in Next 15+. Opt in with `force-cache` or `revalidate`.
- `next` options only work **on the server**.
