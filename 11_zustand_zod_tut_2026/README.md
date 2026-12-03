# Zustand + Zod Project Setup

> A **React (Vite)** app with **Zustand** for global state and **Zod** for validation.
> The working project is in [`setup/`](setup/): a form validated by Zod that saves users into a Zustand store.

| Library | Job | One-line mental model |
|---|---|---|
| **Zustand** | Global state | A hook-based store: state + actions in one object, no Provider |
| **Zod** | Validation | A schema describes valid data, then `safeParse()` checks real data against it |

```text
 <form>  ──FormData──►  userSchema.safeParse()  ──✅ valid──►  addUser()  ──►  Zustand store  ──►  UI re-renders
                               │                                                    │
                               └──❌ invalid──► field errors shown                   └──► localStorage (persist)
```

---

## 1. Create the React app

```bash
npm create vite@latest setup -- --template react
cd setup
npm install
```

## 2. Install Zustand and Zod

```bash
npm install zustand zod
```

| Package | Version used | Note |
|---|---|---|
| `zustand` | 5.x | No Provider needed. Middleware from `zustand/middleware` |
| `zod` | 4.x | `z.email()` is top-level now (`z.string().email()` is the old v3 style) |

## 3. Create the folders

```bash
mkdir -p src/schemas src/store
```

## 4. Zod schema

```js
// src/schemas/userSchema.js
import { z } from "zod";

export const userSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.email("Enter a valid email"),
  age: z.coerce.number().int().min(18, "Must be 18 or older"), // form values are strings → coerce
});
```

```text
safeParse({ name: "Ak", email: "a@b.com", age: "25" })
→ { success: true, data: { name: "Ak", email: "a@b.com", age: 25 } }   ← age is a number now

safeParse({ name: "A", email: "bad", age: "10" })  →  z.flattenError(error).fieldErrors
→ { name: ["Name must be at least 2 characters"], email: ["Enter a valid email"], age: ["Must be 18 or older"] }
```

| Method | Invalid data | Use |
|---|---|---|
| `schema.parse(data)` | **Throws** a `ZodError` | Server code, where a throw is fine |
| `schema.safeParse(data)` | Returns `{ success: false, error }` | ✅ Forms and UI |
| `z.flattenError(error).fieldErrors` | (none) | Turns errors into `{ field: [messages] }` |

## 5. Zustand store

```js
// src/store/useUserStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useUserStore = create(
  persist(
    (set) => ({
      users: [],
      addUser: (user) =>
        set((state) => ({ users: [...state.users, { id: crypto.randomUUID(), ...user }] })),
      removeUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),
      clearUsers: () => set({ users: [] }),
    }),
    { name: "users-storage" } // localStorage key
  )
);
```

| Piece | What it does |
|---|---|
| `create(...)` | Makes the store and returns a hook (`useUserStore`) |
| `set(state => ({...}))` | Updates state. It **merges** at the top level, so you don't spread the whole state |
| `persist(..., { name })` | Saves the store in `localStorage`, so data survives a page reload (optional) |

## 6. Use both in a component

```jsx
// src/App.jsx (core part)
import { z } from "zod";
import { userSchema } from "./schemas/userSchema";
import { useUserStore } from "./store/useUserStore";

const users = useUserStore((s) => s.users);      // select only what you need
const addUser = useUserStore((s) => s.addUser);

function handleSubmit(e) {
  e.preventDefault();
  const result = userSchema.safeParse(Object.fromEntries(new FormData(e.target)));

  if (!result.success) return setErrors(z.flattenError(result.error).fieldErrors);

  addUser(result.data);   // only validated data reaches the store
}
```

> ⚠️ **Select slices, not the whole store.** `useUserStore()` with no selector re-renders on **every** change.
> To read several values in one call, wrap the selector with `useShallow` from `zustand/react/shallow`.

## 7. Run it

```bash
npm run dev
```

```text
  VITE v8.x  ready
  ➜  Local:   http://localhost:5173/
```

Fill the form with bad values and you'll see the Zod errors. Add a valid user, then reload the page: the user is still there because of `persist`.

---

## 📁 Final structure

```text
11_zustand_zod_tut_2026/
├── README.md                  ← this guide
└── setup/
    ├── src/
    │   ├── schemas/
    │   │   └── userSchema.js  ← Zod: rules + error messages
    │   ├── store/
    │   │   └── useUserStore.js← Zustand: state + actions (+ persist)
    │   ├── App.jsx            ← form → safeParse → addUser
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Optional add-ons

| Need | Command / import |
|---|---|
| TypeScript | Use `--template react-ts`, then get types from a schema with `type User = z.infer<typeof userSchema>` |
| Forms library | `npm install react-hook-form @hookform/resolvers`, then `useForm({ resolver: zodResolver(userSchema) })` |
| Redux DevTools | `import { devtools } from "zustand/middleware"` and wrap: `create(devtools(persist(...)))` |
| Immutable-style updates | `npm install immer`, then `import { immer } from "zustand/middleware/immer"` |
