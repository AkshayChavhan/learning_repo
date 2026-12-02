# Why Redux?

**Redux** is one central **store** for app-wide shared state. Components **read** from it, and change it **only** by dispatching named **actions** that **reducers** handle.
Mental model: **`useReducer` lifted up to the whole app**, plus a subscription system.

> 2026: "Redux" = **Redux Toolkit (RTK 2.x) + React-Redux 9.x**. Legacy `createStore` / `connect()` are for reading old code only.

```text
        PROBLEMS SOLVED                     ALTERNATIVES
             \                                   /
 prop drilling ─\           Context (transport) ─/
 distant shared ─\          Zustand (light)    ─/
 "who changed?" ──\         TanStack Query     /
                   ►        WHY REDUX?        ◄
 small app ───────/         useSyncExternalStore \
 server data ────/          === selector check  ──\
 form state ────/           immutability ──────────\
             /                                       \
       WHEN NOT TO USE                         UNDER THE HOOD
```

---

## 🟢 The Problem

```text
App  (cartCount, setCartCount)
├── Navbar            ← passes it down, doesn't use it 😩
│   └── CartIcon      ← NEEDS cartCount
└── ProductPage       ← passes it down 😩
    └── ProductCard   ← passes it down 😩
        └── AddToCartButton  ← NEEDS setCartCount
```

| Problem | Meaning |
|---|---|
| **Prop drilling** | Middle components pass props they never use |
| **Shared state far apart** | Unrelated branches need the same data |
| **"Who changed this?"** | No record of which component changed the state, or when |

With Redux, the middle components aren't involved:

```text
              ┌──────────────┐
              │    STORE     │  { cartCount: 2 }
              └──────────────┘
          read ▲          │ dispatch({ type: 'cart/itemAdded' })
               │          ▼
          CartIcon    AddToCartButton
```

### Mental model: the bank 🏦

| Bank | Redux |
|---|---|
| Ledger | **Store**: single source of truth |
| You can't edit the ledger | State is **read-only** |
| Deposit slip | **Action** `{ type, payload }` |
| Handing the slip to the teller | **Dispatch** |
| Teller's fixed rules | **Reducer** (pure function) |
| App shows the new balance | **Subscribers** re-render |

### The idea in 15 lines (no library)

```js
let state = { cartCount: 0 };
const listeners = [];

function getState() { return state; }
function subscribe(fn) { listeners.push(fn); }
function dispatch(action) {
  if (action.type === 'cart/itemAdded') {
    state = { ...state, cartCount: state.cartCount + 1 }; // new object, no mutation
  }
  listeners.forEach((fn) => fn());
}

subscribe(() => console.log('Navbar badge:', getState().cartCount));
subscribe(() => console.log('Checkout page:', getState().cartCount));

dispatch({ type: 'cart/itemAdded' });
dispatch({ type: 'cart/itemAdded' });
```

```text
Navbar badge: 1
Checkout page: 1
Navbar badge: 2
Checkout page: 2
```

---

## 🟡 Redux vs the Alternatives

### Context is a way to pass values down, not a state manager

When the Provider's `value` changes, **every consumer re-renders**. `useSelector` re-renders **only the components whose selected piece changed**.

```text
Click theme toggle:
  Context →  ThemeToggle rendered, UserName rendered  😩 (user didn't change)
  Redux   →  ThemeToggle rendered                     ✅
```

| | Context | Redux |
|---|---|---|
| What it is | Passes a value down the tree | State manager with rules |
| Re-renders | **Every** consumer | Only components whose **selected** piece changed |
| Update logic | Scattered `setState` calls | Centralized reducers |
| DevTools / time travel | ❌ | ✅ |
| Middleware | ❌ | ✅ |
| Setup | Very low | Higher |

**Context + `useReducer`** is like a lightweight Redux: fine for small/medium apps, but no selectors, middleware or DevTools.

### Server state vs client state (the key 2026 idea)

| | 🌐 Server state | 💻 Client (UI) state |
|---|---|---|
| Owned by | Backend/database | Browser app |
| Examples | Products, profile, orders | Theme, sidebar, cart, filters, modal step |
| Goes stale? | ✅ | ❌ |
| Needs | Cache, loading/error, refetch, de-dup | Predictable updates |
| Tool | **TanStack Query / RTK Query** | `useState` → Context → **RTK** / Zustand |

### The options compared

| Tool | Best for | App size |
|---|---|---|
| `useState` / `useReducer` | One component / small subtree | Any (start here) |
| Context | Values that rarely change (theme, auth user, locale) | Small–medium |
| **Redux Toolkit** | Widely shared, frequently changing client state, complex logic, big teams | Medium–large |
| Zustand | Shared client state, minimal setup, no Provider | Small–medium |
| TanStack Query | Server state only | Any |
| RTK Query | Server state inside a Redux app | Medium–large |

### Which one should I use?

```text
Is it data from the server/API?
├── YES → TanStack Query / RTK Query  (Next.js: maybe just Server Components)
└── NO
    ├── One component?                         → useState
    ├── Shared, rarely changes?                → Context
    └── Shared widely, changes often, complex? → Redux Toolkit (Zustand if small)
```

### Redux Toolkit vs RTK Query

**Both come from the same package** (`@reduxjs/toolkit`). RTK Query is a tool *inside* RTK, built on top of slices and middleware.

```text
@reduxjs/toolkit
├── RTK core   → CLIENT state:  configureStore, createSlice, createAsyncThunk, createSelector
└── RTK Query  → SERVER state:  createApi, fetchBaseQuery, auto hooks
                 (import from '@reduxjs/toolkit/query/react')
```

| | RTK core | RTK Query |
|---|---|---|
| Job | Client state | Fetch + cache server state |
| Loading/error | You write it | Automatic |
| Caching / de-dup | You build it | Automatic |
| Refetch after change | Manual | Automatic with tags |

**Rule of thumb:** slices for what your **app** owns, RTK Query for what your **server** owns. A real app uses both in one store.

### When NOT to use Redux
- Small app with a few shared values → Context / `useState`
- Mostly server data → query library or Server Components
- Form input → keep it local / React Hook Form (no dispatch per keystroke)

---

## 🔴 Under the Hood

### How `useSelector` decides to re-render

```text
dispatch(action)
   ▼
rootReducer runs ALL slice reducers → newState
   ▼
store notifies every subscriber (via useSyncExternalStore)
   ├── CartIcon:    3     vs prev 2      → !==  → RE-RENDER
   ├── UserName:    'Guest' vs 'Guest'   → ===  → skip ✅
   └── ThemeToggle: 'dark'  vs 'dark'    → ===  → skip ✅
```

### ⚠️ The selector trap: new reference = re-render on every dispatch

```js
// ❌ new object / new array every time
useSelector((s) => ({ name: s.user.name, theme: s.ui.theme }));
useSelector((s) => s.todos.filter((t) => t.done));

// ✅ select primitives separately; memoize derived data with createSelector (tut14)
const name  = useSelector((s) => s.user.name);
const theme = useSelector((s) => s.ui.theme);
```

React-Redux 9 warns about this in development: *"Selector returned a different result when called with the same parameters."*

### Costs of Redux

| Cost | Mitigation |
|---|---|
| Every dispatch runs **all reducers** | Keep reducers pure and fast |
| Every dispatch runs **all mounted selectors** | Keep selectors cheap, memoize derived data |
| Indirection (action → reducer → selector) | `createSlice` removes boilerplate |
| Bundle size + learning curve | Worth it for medium/large apps |

### Why the rules pay off

| Rule | What it makes possible |
|---|---|
| Single store | Inspect, persist, hydrate state during SSR |
| Changes only via actions | Full action log in DevTools |
| Pure reducers | Time travel, replay, undo/redo, easy tests |
| Serializable actions/state | Log, save, replay, send over the network |
| Immutable updates | Change detection with a cheap `===` |

### More internals
- **Tearing:** concurrent React can pause a render. An external store could change mid-render, so the screen shows mixed old/new values. `useSyncExternalStore` prevents this, so Redux is safe with `useTransition` and Suspense.
- **SSR gotcha:** a module-level `store` is **shared across requests** on the server, so user data can leak between users. Use one store per request (tut17).

---

## Myths

| Myth | Reality |
|---|---|
| "Redux is dead" | Maintained and widely used; now used **for less** (server data moved to query libraries) |
| "Context replaces Redux" | Different tools: Context passes values, Redux manages state |
| "Redux = boilerplate" | That was legacy Redux; RTK cut most of it |
| "Put all state in Redux" | Keep form and component-only state local |

## 🎯 Interview Angle

| Q | Answer |
|---|---|
| Why does Context re-render more than Redux? | Every consumer re-renders when the value changes; `useSelector` re-renders only when its selected result changes (`===`) |
| How does `useSelector` decide? | Re-runs the selector after each dispatch and compares with the previous result |
| Why pure reducers? | Predictable, testable, replayable; enables time travel |
| Why immutability? | Cheap reference-equality change detection |
| Server vs client state? | Server state is owned remotely and can go stale (cache/refetch); client state is owned by the UI |
| RTK vs RTK Query? | Same package; RTK core is for client state, RTK Query for fetching and caching server state |
| When not to use Redux? | Small apps, mostly server data, local form state |
