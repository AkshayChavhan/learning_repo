# 05: Navigation

> **Navigation** means moving from one route to another.
> Next.js swaps only the part of the page that changed, so there is no full reload and **shared layouts keep their state**.

---

## 📌 Quick Reference

| Tool | Import from | Runs in | Use it for |
|---|---|---|---|
| `<Link>` | `next/link` | Server or Client Component | Normal links inside the app (**default choice**) |
| `useRouter()` | `next/navigation` | Client Component | Navigating from code, such as after a click |
| `usePathname()` | `next/navigation` | Client Component | Reading the path: `/posts/1` |
| `useSearchParams()` | `next/navigation` | Client Component | Reading the query string: `?q=next` |
| `searchParams` prop | (given to `page.jsx`) | Server or Client page | Reading the query string to fetch data |
| `redirect()` | `next/navigation` | Server code, or a Client Component **during render** | Sending the user to another URL |
| `useLinkStatus()` | `next/link` | Client Component inside a `<Link>` | Showing that a link is pending |

### The big picture

```text
   <Link>                          useRouter()
     href ───────\                   push / replace ───\
     replace ─────\                  back / forward ────\
     prefetch ─────\                 refresh / prefetch ─\
                    ►──────────── NAVIGATION ◄────────────
     usePathname ──/                 redirect() ─────────/
     useSearchParams/                permanentRedirect()/
     searchParams ─/                 next.config, Proxy /
   Reading the URL                 Redirecting
```

---

## 🟢 Beginner

### `<a>` vs `<Link>`

| | `<a>` | `<Link>` |
|---|---|---|
| Full page reload | ✅ Yes | ❌ No |
| Shared layout keeps its state | ❌ No | ✅ Yes |
| Prefetches the page | ❌ No | ✅ Yes (production only) |
| Use for | Other websites, file downloads | Pages inside your app |

```jsx
// Server Component: no "use client" needed
import Link from "next/link";

export default function Nav() {
  return <Link href="/about">About</Link>;
}
```

```html
<!-- The browser receives a real link (simplified) -->
<a href="/about">About</a>
```

### Ways to write `href`

| Need | Code | Goes to |
|---|---|---|
| Static route | `<Link href="/about">` | `/about` |
| Dynamic route | ``<Link href={`/posts/${post.id}`}>`` | `/posts/1` |
| Query string | `<Link href="/posts?sort=new">` | `/posts?sort=new` |
| Object form | `<Link href={{ pathname: "/about", query: { name: "test" } }}>` | `/about?name=test` |
| Section on a page | `<Link href="/about#team">` | `/about`, scrolled to `id="team"` |

---

## 🟡 Intermediate

### `<Link>` props

| Prop | Default | What it does |
|---|---|---|
| `href` | required | Where to go |
| `replace` | `false` | Replaces the current history entry, so Back skips it |
| `scroll` | `true` | `false` stops Next.js scrolling to the new page |
| `prefetch` | `"auto"` | `false` turns prefetching off, `true` prefetches more |
| `onNavigate` | none | Runs on client-side navigation. `e.preventDefault()` cancels it |

### `useRouter`: navigate from code

```jsx
"use client";
import { useRouter } from "next/navigation";      // not "next/router"

export default function GoButton() {
  const router = useRouter();
  return <button onClick={() => router.push("/dashboard")}>Dashboard</button>;
}
```

| Method | What it does |
|---|---|
| `router.push("/x")` | Go to `/x` and add a history entry |
| `router.replace("/x")` | Go to `/x` without adding a history entry |
| `router.back()` / `router.forward()` | Move through history |
| `router.refresh()` | Re-render the current route's Server Components. Keeps `useState` and scroll |
| `router.prefetch("/x")` | Load `/x` ahead of time |

```text
History after push:     /a → /b → /c     Back goes to /b
History after replace:  /a → /c          Back goes to /a   (/b was replaced)
```

> **Rule:** use `<Link>` by default. Use `useRouter` only when code decides when to navigate.

### `usePathname`: active link

```jsx
// components/NavLink.jsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link href={href} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}
```

| URL | `usePathname()` |
|---|---|
| `/` | `"/"` |
| `/dashboard?v=2` | `"/dashboard"` (no query string) |
| `/posts/1` | `"/posts/1"` |

### Reading the query string

| | `useSearchParams()` | `searchParams` prop |
|---|---|---|
| Where | Any Client Component | `page.jsx` only |
| Type | Read-only `URLSearchParams` | **Promise** of an object (Next.js 15+) |
| Read a value | `params.get("q")` | `const { q } = await searchParams` |
| Best for | Client UI such as tabs and filters | Fetching data on the server |

```jsx
// app/posts/page.jsx  (Server Component)
export default async function Posts({ searchParams }) {
  const { q } = await searchParams;
  return <p>Searching: {q ?? "everything"}</p>;
}
```

> With `cacheComponents`, put the part that awaits `searchParams` inside `<Suspense>`, or provide a `loading.jsx`.

| URL | `params.get("a")` |
|---|---|
| `?a=1` | `"1"` |
| `?a=` | `""` |
| `?b=3` | `null` |
| `?a=1&a=2` | `"1"` (use `getAll("a")` for both) |

### Updating the query string

```jsx
"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function SortButton() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function sortByNew() {
    const params = new URLSearchParams(searchParams);   // copy: the original is read-only
    params.set("sort", "new");
    router.replace(`${pathname}?${params}`);
  }

  return <button onClick={sortByNew}>Newest</button>;
}
```

```text
/posts?q=next  →  /posts?q=next&sort=new     (existing params are kept)
```

### `redirect()`

```jsx
import { redirect } from "next/navigation";

export default async function Profile({ params }) {
  const { id } = await params;
  const user = await getUser(id);
  if (!user) redirect("/login");      // stops here, no "return" needed
  return <h1>{user.name}</h1>;
}
```

### Which redirect to use

| Situation | Use | Status |
|---|---|---|
| Server Component or Route Handler | `redirect()` | 307 |
| After a Server Action | `redirect()` | 303 (or a client-side navigation when JS is on) |
| The URL has moved for good | `permanentRedirect()` | 308 |
| Click or other event handler | `router.push()` / `router.replace()` | none |
| Known paths, before rendering | `redirects` in `next.config` | 307 or 308 |
| Based on a condition, before rendering | `NextResponse.redirect` in Proxy | Any |

---

## 🔴 Expert

### What happens on a `<Link>` click

```text
Link is visible  →  route is prefetched in the background (production)
Click            →  URL changes, shared layouts stay mounted
                 →  prefetched shell or loading.jsx shows straight away
Server responds  →  the remaining content streams in
```

### Prefetching: what gets loaded

| `prefetch` | Standard behavior | With `partialPrefetching: true` (**this app**) |
|---|---|---|
| `"auto"` / `null` (default) | Static route: all of it. Dynamic route: down to the nearest `loading` file | One reusable **App Shell** per route |
| `true` | The full route | App Shell plus cached content that depends on the URL |
| `false` | Never | Never |

- **App Shell** = the route's output that does not depend on the link's URL.
- 100 links to `/posts/[id]` share **one** prefetched shell.
- Prefetching is **off in `npm run dev`**. Test it with `npm run build && npm start`.

### `useSearchParams` and `usePathname` need care with prerendering

| Hook | When it needs `<Suspense>` |
|---|---|
| `useSearchParams()` | On a prerendered route. Without it the **build fails**, even if dev works |
| `usePathname()` | With `cacheComponents`, on dynamic params not covered by `generateStaticParams` |

```jsx
<Suspense fallback={<p>Loading...</p>}>
  <SortButton />
</Suspense>
```

> An active-link nav in the **root layout** also runs on `/posts/[id]`, so wrap it in `<Suspense>` too.

### `redirect()` works by throwing

It throws a `NEXT_REDIRECT` error, so a `try/catch` around it swallows the redirect.

```jsx
// ❌ catch swallows the redirect
try {
  await save();
  redirect("/posts");
} catch (e) { /* NEXT_REDIRECT lands here */ }

// ✅ redirect outside try
try {
  await save();
} catch (e) {
  return { error: "Could not save" };
}
redirect("/posts");
```

| Detail | Behavior |
|---|---|
| Streaming already started | Redirect is sent as a meta tag, not as an HTTP status |
| History, in a Server Action | `push` by default |
| History, everywhere else | `replace` by default |

### `router.refresh()` vs `revalidatePath`

| | `router.refresh()` | `revalidatePath()` / `revalidateTag()` |
|---|---|---|
| Runs in | Browser | Server |
| Clears | **Client** cache for the current route | **Server** cache |
| Cached data still looks old? | Yes, if the server cache was not cleared | No (`revalidateTag(tag, "max")` may serve old data once) |

### More tools

| Tool | What it does |
|---|---|
| `useLinkStatus()` | Returns `{ pending }`. Must be used **inside** a `<Link>` |
| `window.history.pushState` / `replaceState` | Changes the URL without a reload. `usePathname` and `useSearchParams` stay in sync |

> **Security:** never pass untrusted input to `router.push` or `router.replace`. A `javascript:` URL would run in your page (XSS).

---

## ⚠️ Common Mistakes

| Mistake | Fix |
|---|---|
| `<a href="/about">` for an internal page | Use `<Link>` |
| Importing `useRouter` from `next/router` | Import from `next/navigation` |
| Using navigation hooks in a Server Component | Add `"use client"`, or use the `searchParams` prop |
| `redirect()` inside `try` | Call it after the `try/catch` |
| `redirect()` in a click handler | Use `router.push()` |
| `useSearchParams` without `<Suspense>` | Wrap the component in `<Suspense>` |
| Changing `searchParams` directly | Copy it: `new URLSearchParams(searchParams)` |
| Testing prefetching in dev | Use a production build |

---

## 🎯 Interview Quick Answers

| Question | Short answer |
|---|---|
| `<Link>` vs `<a>`? | `<Link>` navigates without a reload, keeps shared layouts mounted, and prefetches. |
| `<Link>` vs `useRouter`? | `<Link>` for normal links. `useRouter` when code triggers the navigation. |
| `push` vs `replace`? | `push` adds a history entry. `replace` swaps the current one. |
| What is prefetching? | Loading a route in the background before the click. Production only. |
| `useSearchParams` vs `searchParams`? | The hook is for Client Components. The prop is for pages and is a Promise in Next.js 15+. |
| Why call `redirect` outside `try`? | It works by throwing an error, which `catch` would swallow. |
| Does `router.refresh()` clear the server cache? | No. Use `revalidatePath` or `revalidateTag` for that. |

---

## ✅ Key Takeaways

- Use **`<Link>`** by default and **`useRouter`** when code decides.
- **`usePathname`** reads the path. **`useSearchParams`** reads the query string. Both are client hooks.
- **`redirect()`** throws, so keep it outside `try`.
- Wrap **`useSearchParams`** in `<Suspense>`.
- **Prefetching** only runs in production.

---

## 📚 Sources

Checked against the docs bundled with Next.js 16.4.6 (`node_modules/next/dist/docs/`):

- [Linking and navigating](https://nextjs.org/docs/app/getting-started/linking-and-navigating)
- [Link](https://nextjs.org/docs/app/api-reference/components/link)
- [useRouter](https://nextjs.org/docs/app/api-reference/functions/use-router)
- [usePathname](https://nextjs.org/docs/app/api-reference/functions/use-pathname)
- [useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params)
- [redirect](https://nextjs.org/docs/app/api-reference/functions/redirect)
- [partialPrefetching](https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching)
