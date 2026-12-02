# 08: Error Handling

> **Error Handling** means catching mistakes and showing helpful messages instead of blank pages.
> Next.js provides `error.jsx` for segment errors, `not-found.jsx` for 404s, and `notFound()` to trigger them.
> Errors are caught by the nearest boundary and don't crash the whole app.

---

## 📌 Quick Reference

| File | Runs in | Catches | Shows |
|------|---------|---------|-------|
| **`error.jsx`** | Client Component | Errors in that segment and children | Error UI with retry button |
| **`global-error.jsx`** | Client Component | Errors in root layout (must have `<html>` + `<body>`) | Error UI for whole app |
| **`not-found.jsx`** | Server or Client | 404s triggered by `notFound()` | 404 page |
| **`try/catch`** | Server Component | Thrown errors | Caught as an object |
| **`notFound()`** | Server Component or Server Action | Trigger a 404 deliberately | Renders nearest `not-found.jsx` |

---

## 🟢 Beginner

### Error Boundary: `error.jsx`

An `error.jsx` file catches errors in its segment and all children.

```jsx
// app/posts/[id]/error.jsx
"use client";

export default function Error({ error, reset }) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

| Prop | Type | What it is |
|-----|------|-----------|
| `error` | `Error` object | The thrown error |
| `reset` | Function | Re-render the segment (retry) |

```jsx
// app/posts/[id]/page.jsx
export default async function Post({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  
  if (!post) {
    throw new Error("Post not found");  // Caught by error.jsx
  }
  
  return <article>{post.title}</article>;
}
```

**Flow:**
```
Error thrown  →  error.jsx catches it  →  User sees error UI  →  "Try again" calls reset()
```

### Not Found: `notFound.jsx`

A `not-found.jsx` file shows when `notFound()` is called.

```jsx
// app/posts/[id]/not-found.jsx
import Link from "next/link";

export default function PostNotFound() {
  return (
    <>
      <h1>Post Not Found</h1>
      <p>Sorry, that post doesn't exist.</p>
      <Link href="/posts">Back to posts</Link>
    </>
  );
}
```

```jsx
// app/posts/[id]/page.jsx
import { notFound } from "next/navigation";

export default async function Post({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  
  if (!post) {
    notFound();  // Renders app/posts/[id]/not-found.jsx
  }
  
  return <article>{post.title}</article>;
}
```

| Use `notFound()` when | Use `throw Error()` when |
|---|---|
| Data doesn't exist (404) | Something went wrong (500) |
| Item is deleted or hidden | Query failed or permission denied |
| URL is valid but content missing | Server error |

---

## 🟡 Intermediate

### Error Boundary Tree

Errors bubble up to the nearest `error.jsx`. If none, they bubble to `global-error.jsx`.

```text
app/
├── error.jsx                    (catches errors from layout + children)
├── layout.jsx
└── posts/
    ├── error.jsx                (catches errors from posts segment + children)
    ├── layout.jsx
    └── [id]/
        ├── error.jsx            (catches errors from /posts/[id] only)
        ├── page.jsx
        └── not-found.jsx
```

**Which error boundary catches the error?**

```jsx
// If error in /posts/1/page.jsx:
1. Try /posts/[id]/error.jsx      ← catches it
2. If not: Try /posts/error.jsx
3. If not: Try app/error.jsx
4. If not: Try global-error.jsx
5. If not: Default Next.js error page
```

### Global Error: `global-error.jsx`

Catches errors in the **root layout**. Must render `<html>` and `<body>`.

```jsx
// app/global-error.jsx
"use client";

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <h1>Application Error</h1>
        <p>Something went wrong in the root layout.</p>
        <button onClick={() => reset()}>Reload app</button>
      </body>
    </html>
  );
}
```

> **Important:** `error.jsx` files don't need `<html>` tags (they wrap inside the layout).
> Only `global-error.jsx` needs them.

### Try/Catch in Server Components

You can catch errors manually and handle them.

```jsx
export default async function Dashboard() {
  let data = null;
  let error = null;

  try {
    data = await fetchDashboardData();
  } catch (err) {
    error = err.message;
  }

  if (error) {
    return <p>Error loading dashboard: {error}</p>;
  }

  return <div>{data}</div>;
}
```

| Approach | Use when |
|----------|----------|
| `throw Error()` → `error.jsx` catches | You want a consistent error UI for the whole segment |
| `try/catch` → show fallback | You want specific error handling for one part of the page |

### Error Recovery: Segments vs Full Page

```jsx
// App stays loaded. Only the segment reloads.
// app/dashboard/stats/error.jsx
export default function StatsError({ error, reset }) {
  return (
    <section>
      <p>Stats failed: {error.message}</p>
      <button onClick={() => reset()}>Retry stats</button>
    </section>
  );
}

// User keeps scrolling above. Stats section shows error.
```

```jsx
// app/global-error.jsx
export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <h1>App crashed</h1>
        <button onClick={() => reset()}>Reload entire app</button>
      </body>
    </html>
  );
}

// User loses everything. Whole app reloads.
```

### Logging Errors

Log errors to a service, don't just show the message.

```jsx
// app/error.jsx
"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log to error tracking service (Sentry, LogRocket, etc.)
    console.error("Logged to Sentry:", error);
    logErrorToService({
      message: error.message,
      stack: error.stack,
      timestamp: new Date(),
    });
  }, [error]);

  return (
    <div>
      <h2>Oops!</h2>
      <p>We've been notified. Please try again.</p>
      <button onClick={() => reset()}>Retry</button>
    </div>
  );
}
```

---

## 🔴 Expert

### Error vs Not Found: Which One?

```jsx
export default async function Item({ params }) {
  const { id } = await params;

  // ❌ WRONG: This is "not found", not an error
  if (!item) {
    throw new Error("Item not found");  // Don't do this
  }

  // ✅ RIGHT: This is a 404
  if (!item) {
    notFound();  // Use notFound()
  }

  // ✅ RIGHT: This is an error (query failed)
  const item = await db.item.findUnique({ where: { id } });  // Throws if DB fails
}
```

| Scenario | Use | HTTP Status |
|----------|-----|-------------|
| Data doesn't exist | `notFound()` | 404 |
| Data found but permission denied | `throw Error()` | 500 |
| Query failed or timeout | `throw Error()` | 500 |
| URL is invalid structure | route doesn't exist | 404 |

### Error Serialization

Error objects from Server Components can't send functions. Only serializable data crosses the boundary.

```jsx
// app/posts/[id]/page.jsx
export default async function Post({ params }) {
  try {
    const post = await getPost(id);
  } catch (err) {
    // ❌ err.customFunction is lost
    // ✅ err.message crosses the boundary
    throw new Error(err.message);
  }
}

// app/posts/[id]/error.jsx receives:
// error.message = string ✅
// error.stack = string ✅
// error.customMethod = undefined ❌
```

### Catching Async Component Errors

Errors in async components are caught **at render time**, not at fetch time.

```jsx
// If this throws, error.jsx catches it
export default async function AsyncComponent() {
  const data = await fetch(...);  // If fails, throws, caught by error.jsx
  return <div>{data}</div>;
}

// If this throws in useEffect, error.jsx does NOT catch it
"use client";
export default function ClientComponent() {
  useEffect(() => {
    throw new Error("This is NOT caught by error.jsx");  // Caught by global-error
  }, []);
}
```

### Not Found at Different Levels

```jsx
// app/not-found.jsx (whole app)
// app/posts/not-found.jsx (posts section)
// app/posts/[id]/not-found.jsx (single post)

// When notFound() is called in /posts/1/page.jsx:
// 1. Check /posts/[id]/not-found.jsx   ← found, use this
// 2. Check /posts/not-found.jsx
// 3. Check app/not-found.jsx
```

### Matching Errors with User Context

Show different messages based on the error type.

```jsx
"use client";

export default function Error({ error, reset }) {
  const isDatabaseError = error.message.includes("ECONNREFUSED");
  const isValidationError = error.message.includes("validation");

  return (
    <div>
      {isDatabaseError && (
        <p>Database is down. We're working on it. Try again in a few minutes.</p>
      )}
      {isValidationError && (
        <p>Your input was invalid. Check the form and try again.</p>
      )}
      {!isDatabaseError && !isValidationError && (
        <p>Something went wrong. Please try again.</p>
      )}
      <button onClick={() => reset()}>Retry</button>
    </div>
  );
}
```

---

## ⚠️ Common Mistakes

| Mistake | Fix |
|---------|-----|
| Using `error.jsx` for 404s | Use `notFound()` and `not-found.jsx` instead |
| `global-error.jsx` without `<html>` tags | Always include `<html>` and `<body>` |
| Throwing error in `error.jsx` itself | Will cause infinite loop; show a fallback instead |
| Not logging errors | Errors disappear; always log to a service |
| Catching errors in layout then throwing again | They bubble up; handle or let them bubble |
| Using `try/catch` for everything | Use error boundaries for consistent UI |
| Resetting state that's tied to the error | `reset()` re-renders; manage state carefully |

---

## 🎯 Interview Quick Answers

| Question | Short answer |
|----------|--------------|
| What is `error.jsx`? | A Client Component that catches errors in its segment and children. |
| Where does `error.jsx` NOT catch errors? | In the root layout (use `global-error.jsx` for that). |
| When do you use `notFound()` vs `throw Error()`? | `notFound()` for 404s (data missing), `throw Error()` for server errors (500s). |
| Does `error.jsx` need `<html>` tags? | No, only `global-error.jsx` does. |
| What does the `reset` function do? | Re-renders the segment, clearing the error state. |
| Can you nest error boundaries? | Yes; each segment can have its own `error.jsx`. |
| What happens if `error.jsx` itself throws? | The error bubbles up to the parent error boundary. |
| Should you show the error message to the user? | Only the user-friendly version. Log the full error server-side. |

---

## ✅ Key Takeaways

- **`error.jsx`** catches errors in the segment; **`global-error.jsx`** for root layout.
- **`notFound()`** triggers `not-found.jsx` for 404s; **`throw Error()`** for 500s.
- Errors bubble up to the nearest boundary; no boundary = default error page.
- **`reset()`** function retries the segment.
- Always **log errors** to a service; don't rely on user messages.
- **Error boundaries are per-segment**; granular error UI.

---

## 📚 Sources

Checked against Next.js 16.4.6 bundled docs:

- [Error Handling](https://nextjs.org/docs/app/building-your-application/error-handling)
- [error.jsx](https://nextjs.org/docs/app/api-reference/file-conventions/error)
- [global-error.jsx](https://nextjs.org/docs/app/api-reference/file-conventions/global-error)
- [not-found.jsx](https://nextjs.org/docs/app/api-reference/file-conventions/not-found)
- [notFound()](https://nextjs.org/docs/app/api-reference/functions/not-found)
