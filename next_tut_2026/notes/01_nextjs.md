# 01: What is Next.js?

> **Next.js** is a **React framework**. It adds **routing**, **server rendering**, **data fetching**, and **API routes** on top of React, and it runs on **Node.js**.
> React gives you components. Next.js decides **where** those components run and **how** pages are delivered.

---

## 📌 Quick Reference

| Term | One-line definition |
|---|---|
| **Framework** | React plus the tools to build a full app: routing, data, rendering, and APIs |
| **App Router** | Routing based on folders inside the `app/` directory (the current default) |
| **Server Component** | A component that runs **only on the server**. The default in the App Router |
| **Client Component** | A component that runs in the browser. Marked with `"use client"` at the top of the file |
| **Route segment** | A folder in `app/` that becomes part of a URL |
| **Dynamic segment** | A folder in square brackets, like `[id]`, that matches any value in that URL position |

---

## 🟢 Beginner

### The big idea

Components can run on the **server**, in the **browser**, or **both**. Next.js decides this for each component.

```text
Server Component  →  runs on the server, sends only HTML/result to the browser
Client Component  →  runs in the browser, handles clicks, state, and effects
```

**Pre-rendered HTML** = Next.js builds the full HTML on the server and sends it to the browser instantly — you see content fast.

**Hydration** = Then React "wakes up" only the Client Components (adds event listeners, state) so buttons/forms become interactive.

Server Components = never hydrated (no JS sent).

Client Components = hydrated (JS sent to browser).

## Server vs Client Components — Rendering & Hydration

| Aspect                                                 | 🟢 Server Component | 🔵 Client Component                                                                                                                                          |
| ------------------------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Renders on server**                                  | ✅ Always            | ✅ (initial HTML only) server renders a first-look snapshot once, so the page shows up fast. From then on, the component lives and re-renders in the browser. |
| **Runs on client (browser)**                           | ❌ Never             | ✅ Yes                                                                                                                                                        |
| **HTML sent to browser**                               | ✅ Yes               | ✅ Yes                                                                                                                                                        |
| **JS bundle sent to browser**                          | ❌ No                | ✅ Yes                                                                                                                                                        |
| **Hydration**                                          | ❌ Not needed        | ✅ Yes (after HTML loads)                                                                                                                                     |
| **Can use state/hooks** (`useState`, `useEffect`)      | ❌ No                | ✅ Yes                                                                                                                                                        |
| **Can access browser APIs** (`window`, `localStorage`) | ❌ No                | ✅ Yes                                                                                                                                                        |
| **Default in Next.js (App Router)**                    | ✅ Yes               | ❌ No (`"use client"` needed)                                                                                                                                 |

**Flow (both types):**

```text
Server pre-renders HTML → HTML sent to browser → (Client Component only) JS bundle loads → Hydration on client
```

**Rule of thumb:** Server Component code *never* leaves the server. Client Component code runs once on the server (for the first HTML) **and again** in the browser (for interactivity).

### Folders are routes

In the App Router, the folder structure inside `app/` **is** the routing.

```text
app/
├── page.jsx              →  /
├── about/
│   └── page.jsx          →  /about
└── posts/
    └── [id]/
        └── page.jsx      →  /posts/42, /posts/7, ...
```

| Rule                                   | Example                                                  |
| -------------------------------------- | -------------------------------------------------------- |
| A folder becomes a URL segment         | `app/about/` → `/about`                                  |
| A `page` file renders that URL         | `app/about/page.jsx.` export default function About() {} |
| `[name]` in brackets matches any value | `app/posts/[id]/` → `/posts/anything`                    |

---

## 🟡 Intermediate

|     |     |     |
| --- | --- | --- |
|     |     |     |

```jsx
// app/counter/page.jsx  (Client Component)
"use client";

import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

> **Rule:** keep components on the server by default. Add `"use client"` only where you need interactivity or browser APIs.

### Data fetching in Server Components

++**A Server Component can be**++ `async` ++**and**++ `await` ++**the data directly. No**++ `useEffect` ++**is needed.**++

```jsx
// app/posts/page.jsx  (Server Component)
export default async function Posts() {
  const res = await fetch("https://api.example.com/posts");
  const posts = await res.json();

  return (
    <ul>
      {posts.map(post => <li key={post.id}>{post.title}</li>)}
    </ul>
  );
}
```

- The `fetch` runs on the server.
- Only the **rendered result** is sent to the browser, not the fetch code.

### API routes with `route.js`

Create a `route.js` file in a folder, and export functions named after HTTP methods.

```javascript
// app/api/hello/route.js
export async function GET() {
  return Response.json({ message: "hello" });
}
```

```text
GET /api/hello  →  {"message":"hello"}
The api/ folder is only a naming convention, not a requirement.
```

### Dynamic routes

Put a name in square brackets to create a dynamic segment. The value comes in through `params`.

```jsx
// app/posts/[id]/page.jsx
export default async function PostPage({ params }) {
  const { id } = await params;     // Next.js 15+: params is a Promise
  return <h1>Post {id}</h1>;
}
```

```text
/posts/42   →  Post 42
/posts/7    →  Post 7
```

> **Version note:** in Next.js 15 and later, `params` is a **Promise**, so you `await` it. In older versions, `params` was a plain object.

---

## 🔴 Expert

### Router comparison: App Router vs Pages Router

| Topic | App Router (`app/`) | Pages Router (`pages/`) |
|---|---|---|
| Route definition | Folder with a `page` file: `app/about/page.jsx` | One file per route: `pages/about.jsx` |
| Layouts | Nested `layout` files wrap child routes | A custom `_app` file wraps all pages |
| Default component type | **Server Components** | React components rendered on the server, then hydrated in the browser |
| Data fetching | `await` inside async Server Components | `getServerSideProps`, `getStaticProps`, and similar functions |
| API routes | `route.js` with HTTP-method exports | `pages/api/*.js` |
| Status | **Recommended** for new projects | Still supported, considered the older approach |

> **Correction to a common claim:** Pages Router components are not "client only". They are rendered on the server (or at build time), then the browser takes over (hydration).

### Composition: mixing Server and Client Components

| Direction | Allowed? |
|---|---|
| **Server** imports **Client** | ✅ Yes, directly (the normal case) |
| **Client** imports **Server** | ❌ It silently becomes client code, and breaks if it uses `fs`, DB, or secrets |
| **Server** passed into **Client** as `children` or a prop | ✅ Yes (the workaround) |

**Why:** `"use client"` is a boundary. **Everything a client file imports becomes client code** and goes into the JS bundle.

**❌ Client imports Server**

```jsx
// app/components/Tabs.jsx
"use client";
import ServerInfo from "./ServerInfo";   // ServerInfo uses fs → now bundled for the browser

export default function Tabs() {
  return <ServerInfo />;
}
```

```text
Error: Module not found: Can't resolve 'fs'
```

**✅ Pass it as `children` from a Server parent**

```jsx
// app/components/Tabs.jsx
"use client";
import { useState } from "react";

export default function Tabs({ children }) {      // no import, just a slot
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && children}
    </div>
  );
}
```

```jsx
// app/page.jsx  (Server Component, puts the pieces together)
import Tabs from "./components/Tabs";
import ServerInfo from "./components/ServerInfo";

export default function Page() {
  return (
    <Tabs>
      <ServerInfo />     {/* rendered on the server, handed to Tabs as finished output */}
    </Tabs>
  );
}
```

```text
 SERVER (page.jsx)
   ├── renders <ServerInfo />  → finished output ─┐
   └── renders <Tabs> (client)                    │
                                                  ▼
 BROWSER
   Tabs gets `children` = the result, not the code
   Tabs only decides WHERE / WHEN to show it
```

- **Import** = you bring in the component's **code**, which then has to run in the browser.
- **`children` / props** = you pass in its **rendered output**. The server already ran it.
- Any prop works, not just `children`: `<Layout sidebar={<ServerSidebar />} />`.

> **Rule of thumb:** Server → Client: import freely. Client → Server: never import. Compose through `children` or props from a Server parent.

### Where to put the `"use client"` line

```jsx
"use client";          // must be the first line, before imports

import { useState } from "react";
```

---

## ⚠️ Common Mistakes

| Mistake | Fix |
|---|---|
| Using `useState` in a Server Component | Add `"use client"` at the top of the file |
| `"use client"` below imports | Put it as the first line |
| Using `useEffect` to fetch data that a Server Component could fetch | `await` the fetch in an async Server Component |
| Forgetting that `params` is a Promise (Next.js 15+) | `const { id } = await params;` |
| Putting `page.jsx` directly in a folder that should be a route | Create a folder for each route segment |
| Adding `"use client"` to every file | Keep components on the server unless they need interactivity |
| Importing a Server Component inside a Client Component | Pass it as `children` or a prop from a Server parent |

---

## 🎯 Interview Quick Answers

| Question | Short answer |
|---|---|
| What is Next.js? | A React framework for routing, server rendering, data fetching, and API routes. It runs on Node.js. |
| App Router vs Pages Router? | App Router uses folders in `app/` and Server Components by default. Pages Router uses files in `pages/` and is the older system. |
| What is a Server Component? | A component that runs only on the server. It can `await` data and sends no component code to the browser. |
| What does `"use client"` do? | Marks a file as a Client Component, which runs in the browser and can use state, effects, and event handlers. |
| How do you create an API route? | Add a `route.js` file and export functions named after HTTP methods, like `GET`. |
| How do dynamic routes work? | A bracketed folder name like `[id]` matches any value. The value is available in `params`. |
| Can a Client Component use a Server Component? | Not by importing it. A Server parent passes it in as `children` or a prop, already rendered. |

---

## ✅ Key Takeaways

- Next.js = **React + routing + server rendering + data + APIs**.
- In the **App Router**, folders are routes, `page` files render them, and components are **Server Components** by default.
- Add `"use client"` only where you need interactivity.
- Fetch data in **async Server Components** with `await`.
- In **Next.js 15+**, `params` is a Promise.
