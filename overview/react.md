# React: Interview Revision
> One file to re-read before a React interview. Basic → advanced, with version labels where React 18 and 19 differ.
> Marks: 🔥 asked very often · ⭐ often · 💡 good to know. `[18]` = added in React 18, `[19]` = added in React 19, `[19.2]` / `[19.3]` = that minor.

## <a id="map"></a>🗺️ Map
```text
        FOUNDATIONS                 STATE & DATA                  HOOKS
   JSX ─────┐              props ────┐                 useState/useReducer ──┐
   components┤             state ────┤                 useEffect/Layout ─────┤
   lists+keys┤             batching ─┤                 useRef/Imperative ────┤
   events ───┤             lifting ──┤                 useMemo/useCallback ──┤
   forms ────┤             context ──┤                 rules + closures ─────┤
             ▼                       ▼                                       ▼
  ═══════════════════════════════════════════════════════════════════►  REACT
             ▲                       ▲                                       ▲
   Fiber ────┤             memo ─────┤                 createRoot [18] ──────┤
   render ───┤             virtualize┤                 transitions [18] ─────┤
   reconcile ┤             splitting ┤                 Actions, use [19] ────┤
   commit ───┤             Profiler ─┤                 Compiler ─────────────┤
   keys ─────┘             colocate ─┘                 Server Components ────┘
        INTERNALS                 PERFORMANCE               MODERN REACT

  PATTERNS: custom hooks · HOC · render props · error boundary · portal · router
  REAL-TIME: short polling · long polling · SSE · WebSocket
```
- ⚡ [10-minute revision](#ten)
- **Foundations:** 1. [What React is](#s1) · 2. [JSX and elements](#s2) · 3. [Components, props, purity](#s3) · 4. [State and batching](#s4) · 5. [Render, reconcile, commit, Fiber](#s5) · 6. [Keys and lists](#s6)
- **Hooks and state:** 7. [Hooks: the list and the rules](#s7) · 8. [useEffect family](#s8) · 9. [Stale closures](#s9) · 10. [useRef and refs](#s10) · 11. [memo, useMemo, useCallback](#s11) · 12. [Context](#s12) · 13. [useReducer](#s13) · 14. [State management choices](#s14) · 15. [Custom hooks](#s15)
- **Patterns and tools:** 16. [HOC, render props, composition](#s16) · 17. [Error boundaries and portals](#s17) · 18. [Forms](#s18) · 19. [Events](#s19) · 20. [React Router](#s20) · 21. [Code splitting and Suspense](#s21) · 22. [Performance](#s22) · 23. [Debounce and throttle](#s23)
- **Modern React:** 24. [React 18: concurrent](#s24) · 25. [React 19: Actions, use, more](#s25) · 26. [React Compiler](#s26) · 27. [Server Components in brief](#s27) · 28. [Data fetching](#s28) · 29. [Polling, SSE, WebSocket](#s29) · 30. [Class lifecycle and testing](#s30)
- 🧩 [Coding questions](#code) · 🎯 [Q&A](#qa) · ⚠️ [Traps](#traps) · ✅ [Checklist](#check)

## <a id="ten"></a>⚡ 10-minute revision
1. **UI = f(props, state).** Render must be **pure**. Side effects go in event handlers first, effects second.
2. **Re-render ≠ DOM update.** Re-render calls your function. The DOM changes only where the diff found a difference.
3. A component renders because of: **its own state**, **its parent rendering**, or **a context it reads**. "Props changed" is not a trigger by itself.
4. **Render phase** can be paused, repeated or thrown away. **Commit phase** is synchronous and runs once.
5. **Fiber** = one JS object per element, forming a linked tree that React can work on in small units.
6. Diffing is O(n) thanks to two guesses: **different type → rebuild the subtree**, and **key = identity among siblings**.
7. State belongs to a **position in the tree + type + key**. Change the key to reset state.
8. State is a **snapshot** per render. The setter never changes the variable in the running function.
9. Next value depends on the previous one → **`setX(prev => ...)`**.
10. `[18]` with `createRoot`: **automatic batching everywhere**, including promises and timers.
11. Never mutate state. React compares with **`Object.is`**, so the same reference means "nothing changed".
12. Hooks are matched by **call order**. Top level only. `use` `[19]` is the exception.
13. `useEffect` runs after commit, usually after paint. `useLayoutEffect` runs after DOM changes, **before paint**.
14. Cleanup runs **before the next run** of that effect and **on unmount**, and sees the **old** values.
15. StrictMode in dev: double render, plus mount → cleanup → mount for effects. Production runs once.
16. An effect callback cannot be `async`. It must return nothing or a cleanup function.
17. **Stale closure** = a function remembers the values of the render that created it.
18. `useMemo` caches a value, `useCallback` caches a function, `memo` skips a component render. They work **as a team**.
19. `useRef` = mutable box, no re-render. Do not read or write it during render.
20. Context re-renders **every consumer** when `value` changes by `Object.is`. `memo` does not block it.
21. Error boundaries catch **render, lifecycle and effect** errors. They do not catch event handler or plain async errors.
22. `useTransition` wraps the **update**. `useDeferredValue` wraps the **value**. Neither makes code faster. Both make it interruptible.
23. React 19: **Actions**, `useActionState`, `useOptimistic`, `useFormStatus`, `use`, **ref as a prop**, `<Context>` as provider.
24. React Compiler 1.0 memoizes automatically at build time. It needs code that follows the Rules of React.
25. Server Components run only on the server, ship no JS, and cannot use state, effects or handlers.

## <a id="s1"></a>1. What React is 🔥
**React** is a **declarative, component-based library** for building UIs. You describe the UI for a state. React works out the DOM steps.

**React element** = plain object `{ type, props, key }`. **Virtual DOM** = the tree of them. **`react`** = components and hooks. **`react-dom`** = the browser renderer. **One-way data flow:** data down by props, events up by callbacks.
```jsx
import { createRoot } from "react-dom/client";        // [18] and later
createRoot(document.getElementById("root")).render(<App />);
// ReactDOM.render: legacy mode in 18, REMOVED in 19
```
**Gotcha:** "Virtual DOM is faster than the DOM" is wrong. Hand-written minimal DOM changes are faster. VDOM makes declarative code **fast enough** and batches the work.

## <a id="s2"></a>2. JSX and elements 🔥
**JSX** is syntax that a compiler (Babel, SWC, esbuild, Oxc) turns into function calls.
```text
<h1 className="t">Hi</h1>
   │ compile
   ▼
jsx("h1", { className: "t", children: "Hi" })        automatic runtime, React 17+ (no React import needed)
React.createElement("h1", { className: "t" }, "Hi")  classic runtime
   │ run
   ▼
{ $$typeof: Symbol, type: "h1", key: null, props: { className: "t", children: "Hi" } }
```
| Rule | Detail |
|---|---|
| **Expressions only** in `{ }` | Ternary, `&&`, `.map()`, calls. No `if` / `for` |
| **One root** | A function returns one value. Use `<>...</>` |
| `<Fragment key={id}>` | The long form takes a `key`. `<>` takes none |
| `className`, `htmlFor` | Match DOM property names. `class` and `for` are reserved words |
| `style={{ color: "red" }}` | An object with camelCase keys |
| **Capital letter** | `<Btn>` → variable `Btn`. `<btn>` → string `"btn"` (HTML tag) |
| Not rendered | `false`, `null`, `undefined`, `true`, `""` |
| **Rendered** | `0` and `NaN` (numbers print) |
| Objects as children | Throw: "Objects are not valid as a React child" |
| Functions as children | Not rendered, dev warning |

**`$$typeof`** is a Symbol. JSON cannot hold Symbols, so data from an API cannot pose as an element. The Symbol is `react.element` in 18 and `react.transitional.element` in 19.

**XSS:** JSX escapes text. The hole is `dangerouslySetInnerHTML={{ __html }}`. Sanitize first (DOMPurify). Also check `href={userInput}`: React 19 blocks `javascript:` URLs, 18 only warns.
```jsx
{items.length && <List />}      // ❌ prints 0 for an empty array
{items.length > 0 && <List />}  // ✅
```

## <a id="s3"></a>3. Components, props, purity 🔥
A **component** is a function that takes props and returns JSX, a string, a number, an array or `null`.

| | Props | State |
|---|---|---|
| Owner | Parent | The component |
| Writable? | No, read-only | Yes, through the setter |
| Analogy | Function arguments | Function memory |

| Props feature | How |
|---|---|
| Default value | `function Btn({ label = "Click" })`. Function `defaultProps`: warns in 18, **ignored in 19** |
| `children` | What sits between the tags. Enables composition |
| Spread | `<Child {...props} />`. The last one written wins |
| `key` | **Not** passed as a prop |
| `ref` | Not a prop in 18 (needs `forwardRef`). **Normal prop in 19** |
| Types | TypeScript. Runtime `propTypes` checks are **ignored in 19** |

**Pure render rules**

**Allowed in render:** compute from props/state, mutate objects you just created, call hooks. **Not allowed:** fetch, timers, subscriptions, mutating props/state/outside variables, using `ref.current` (except lazy init), random or time-based output.

**Why pure:** React may call render twice (StrictMode), pause it, or discard it.

**Never define a component inside a component.** Each render makes a new type, so React unmounts the old one and state is lost.
```jsx
function Parent() {
  function Inner() { return <input /> }   // ❌ remounts on every Parent render
  return <Inner />;
}
```
**Function vs class:** functions use hooks, have no `this`, and setters replace. Classes use `this.state` (merging `setState`) and lifecycle methods. Only classes can be error boundaries.

## <a id="s4"></a>4. State and batching 🔥
```jsx
const [count, setCount] = useState(0);           // initial value used on mount only
const [big, setBig]   = useState(() => heavy()); // lazy init: heavy() runs on mount only
```
```text
setCount(1) → queued → React schedules a render → component runs again
            → count is 1 in the NEW render; the old closure still holds 0
```
| Call | Queue meaning |
|---|---|
| `setCount(count + 1)` | "Replace with 1" (value from the snapshot) |
| `setCount(c => c + 1)` | "Add 1 to whatever is in the queue" |

**Batching:** many setters → one render.

| Where | React 17 | React 18+ with `createRoot` |
|---|---|---|
| React event handler | Batched | Batched |
| `setTimeout`, promise, native listener | **Not** batched | **Batched** |
| Opt out | `flushSync` | `flushSync(() => setX(1))` from `react-dom` (rare) |

Code after an `await` resumes later, so updates before and after it are **two** batches.

**Immutable updates**

| Want | Write |
|---|---|
| Add | `[...a, x]` |
| Remove | `a.filter(i => i.id !== id)` |
| Update | `a.map(i => i.id === id ? { ...i, done: true } : i)` |
| Sort / reverse | `a.toSorted()` / `a.toReversed()`, or copy first |
| Nested object | `{ ...u, addr: { ...u.addr, city } }` or Immer |

**Gotchas**
- Unlike class `setState`, the hook setter **replaces**. It does not merge.
- Setting the same value (`Object.is`) **bails out**. React may still call the component once more before bailing out.
- Storing a function: `setFn(() => myFn)`. A bare function is treated as an updater.
- **Don't store derived values.** Compute them in render.
- **Don't copy props into state.** The copy goes stale. Use the prop, or reset with `key`.
- **Lift state up** to the nearest common parent when siblings share it. **Push it down** when only one part needs it.

## <a id="s5"></a>5. Render, reconcile, commit, Fiber 🔥
```text
 TRIGGER              RENDER PHASE                     COMMIT PHASE             AFTER
 setState   ──►  call components                ──►  insertion effects    ──►  browser paint
 parent          build work-in-progress fibers       DOM mutations, refs       useEffect
 context         diff (reconcile) against current    useLayoutEffect
                 pure, interruptible [18]            synchronous, not interruptible
```
**Diff rules**

| Case | What React does |
|---|---|
| Different type (`div` → `span`, `A` → `B`) | **Destroy** old subtree and its state, build new |
| Same DOM type | Keep the node, change only differing attributes |
| Same component type, same position | Keep the instance **and its state**, render with new props |
| List children | Match by **key** |

A full tree diff is O(n³). These rules make it **O(n)**.

### Fiber ⭐
**Fiber** (React 16) is React's reconciler. A fiber is also the JS object for one element (component **or** DOM tag).
```text
      App               each fiber links to:
       │ child            child    → first child
       ▼                  sibling  → next brother
     Header ─sibling─► Main         return   → parent
       │                  alternate → its twin in the other tree
       ▼                  also: type, key, props, hooks list, flags, lanes
     Logo
```
| Idea | Why it matters |
|---|---|
| **Double buffering** | `current` tree (on screen) and `workInProgress` tree. Commit swaps them |
| **Units of work** | React can stop between fibers and give the browser time |
| **Lanes** | Priority of each update. Clicks beat transitions |
| **Scheduler** | A **separate package** that decides *when* to run work. Fiber is *what* is worked on |
| **Hooks storage** | A linked list on the fiber, walked in call order |

**Before Fiber** the "stack reconciler" was recursive, so it could not stop midway. **Concurrent rendering** that uses this ability became available in React 18.

**Parent and child:** when a parent renders, all children render by default. **Skip cases:** `memo` with equal props, or the **same element reference** (for example `children` passed from above).

## <a id="s6"></a>6. Keys and lists 🔥
A **key** tells React which sibling is which between renders.
```text
Remove A from [A, B, C]
key=index:  0:A 1:B 2:C  →  0:B 1:C      React reuses item 0's state for B ❌
key=id:     a:A b:B c:C  →  b:B c:C      React removes a, keeps b and c ✅
```
| Key | Verdict |
|---|---|
| Database id / slug | ✅ |
| `index` | Only if the list never reorders, inserts or deletes, and items hold no state |
| `Math.random()` / `crypto.randomUUID()` in render | ❌ New key each render → remount everything |
| `useId()` | ❌ Not for keys |

- Keys must be unique **among siblings** only, and stable.
- Put the key on the outermost element returned by `map`.
- **Reset trick:** `<Form key={userId} />` gives a fresh form per user, with no effect needed.

## <a id="s7"></a>7. Hooks: the list and the rules 🔥
| Hook | Since | Purpose |
|---|---|---|
| `useState` | 16.8 | Local state |
| `useReducer` | 16.8 | State through actions |
| `useEffect` | 16.8 | Sync with outside systems after commit |
| `useLayoutEffect` | 16.8 | Measure/mutate DOM before paint |
| `useContext` | 16.8 | Read nearest provider |
| `useRef` | 16.8 | Mutable box / DOM access |
| `useImperativeHandle` | 16.8 | Choose what a ref exposes |
| `useMemo` / `useCallback` | 16.8 | Cache value / function |
| `useDebugValue` | 16.8 | DevTools label for a custom hook |
| `useId` | **18** | Stable id for SSR and a11y |
| `useTransition` / `useDeferredValue` | **18** | Lower the priority of an update / a value |
| `useSyncExternalStore` | **18** | Subscribe to non-React stores, no tearing |
| `useInsertionEffect` | **18** | Inject styles (CSS-in-JS libraries) |
| `useActionState` | **19** | State + pending of an Action |
| `useOptimistic` | **19** | Temporary value during an Action |
| `useFormStatus` (`react-dom`) | **19** | Pending state of the parent form |
| `use` | **19** | Read a promise or context, can be conditional |
| `useEffectEvent` | **19.2** | Non-reactive logic called from effects |

**Rules of Hooks**

| Rule | Why |
|---|---|
| Top level only: no `if`, loop, nested function, `try/catch`, or after an early return | React matches each hook to its slot by **call order** |
| Only in components or custom hooks | Hooks need the fiber being rendered |
| Custom hooks start with `use` | Lets the linter check them |
```text
Render 1:  useState → slot 0   useEffect → slot 1   useState → slot 2
Render 2:  useState → slot 0   (skipped!)           useState → slot 1 ❌ wrong slot
```
Breaking it throws: *Rendered more hooks than during the previous render* or *Rendered fewer hooks than expected*.

**`use` limits:** allowed in `if`, loops and after returns. Not inside `try/catch` or event handlers.

**`useId`:** same id on server and client. Use for `id`, `htmlFor`, `aria-*`. The format differs by version (`:r1:` in 18, `_r_1_` from 19.2), so never hard-code it.

**`useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)`** 💡
```jsx
const subscribe = cb => {                     // outside the component: stable
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const width = useSyncExternalStore(subscribe, () => window.innerWidth, () => 1024);
```
`getSnapshot` must return the **same reference** while data is unchanged, or you get an infinite loop. **Tearing** = two components show different values of one store in the same render.

## <a id="s8"></a>8. useEffect family 🔥
**Purpose:** keep a component in sync with something **outside** React.

| Deps | Runs |
|---|---|
| none | After every commit of the component |
| `[]` | After mount (StrictMode dev: twice) |
| `[a, b]` | After mount, and when `a` or `b` changes by `Object.is` |
```text
MOUNT     render → DOM → layoutEffect → paint → effect
UPDATE    render → DOM → layout cleanup(old) → layoutEffect(new) → paint → cleanup(old) → effect(new)
UNMOUNT   layout cleanup → effect cleanup
ORDER     child effects run BEFORE parent effects (render is parent first)
```
| Hook | When | Blocks paint? | Use |
|---|---|---|---|
| `useInsertionEffect` `[18]` | Before layout effects | Yes | CSS-in-JS. Cannot set state, refs not attached |
| `useLayoutEffect` | After DOM change, before paint | **Yes** | Measure, tooltip position, avoid flicker |
| `useEffect` | Usually after paint | No | Everything else |

`useEffect` from a discrete event such as a click may run before paint in 18+. Do not rely on exact paint timing.

**You might not need an effect:** derive a value → compute in render · click logic → event handler · reset on prop change → `key` · heavy calculation → `useMemo` · fetching → framework or query library.

**Correct fetch: avoid the race**
```jsx
useEffect(() => {
  const ctrl = new AbortController();
  (async () => {
    try {
      const res = await fetch(`/api/users/${id}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error(res.status);   // fetch does not reject on 404/500
      setUser(await res.json());
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    }
  })();
  return () => ctrl.abort();
}, [id]);
```
**Gotchas**
- Object, array or function created in render as a dep → runs every render. Use primitives, move it inside the effect, or memoize.
- `setState` in an effect with no deps → infinite loop.
- StrictMode's double run is not a bug. Fix the cleanup, do not add a "ran once" ref.
- `finally { setLoading(false) }` also runs for an aborted call and can hide the newer spinner. Guard it.

### useEffectEvent `[19.2]` 💡
Reads the **latest** values without making the effect re-run.
```jsx
const onTick = useEffectEvent(() => console.log(count));   // always fresh
useEffect(() => {
  const id = setInterval(() => onTick(), 1000);
  return () => clearInterval(id);
}, []);                                  // Effect Event is not a dependency
```
Call it only from effects. Don't pass it to other components.

## <a id="s9"></a>9. Stale closures 🔥
Each render has its **own** props, state and functions. A function created in render 1 sees render 1's values forever.
```text
render 1: count = 0 ─► interval callback created, closes over 0
render 2: count = 1     the interval still holds the callback from render 1 → reads 0
```
| Fix | When |
|---|---|
| Add the value to **deps** | Default answer. The effect re-creates the callback |
| **Functional update** `setCount(c => c + 1)` | You only need the previous state |
| **Ref** holding the latest value (written in an effect) | Long-lived callbacks, needed in 18 |
| **`useEffectEvent`** | `[19.2]` same need, built in |
| **`useReducer`** | Next state depends on many values |
```jsx
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);   // ❌ stuck at 1
  return () => clearInterval(id);
}, []);
// ✅ setCount(c => c + 1)
```

## <a id="s10"></a>10. useRef and refs 🔥
`useRef(initial)` returns the **same** `{ current }` object for the component's life.

| | State | Ref |
|---|---|---|
| Change re-renders? | Yes | No |
| Update timing | Next render | Immediate |
| Read in render | Yes | Avoid |
| Use for | What is on screen | DOM nodes, timer ids, previous values, latest callback |
```text
render  → ref.current is old (null on first render)
commit  → React sets ref.current = node
effects / handlers → safe to read
unmount → React sets it back to null
```
| Topic | React 18 | React 19 |
|---|---|---|
| Receive a ref in a function component | `forwardRef((props, ref) => ...)` | `function Input({ ref })` (forwardRef still works) |
| Ref callback cleanup | Called with `null` on unmount | May **return a cleanup function** |
| `useRef()` with no argument in TypeScript | Allowed | Argument **required** |
| Ref on `<Fragment ref>` | No | `[19.3]` gives a FragmentInstance, no wrapper node |
```jsx
function MyInput({ ref }) {                       // React 19
  const inner = useRef(null);
  useImperativeHandle(ref, () => ({ focus: () => inner.current.focus() }), []);
  return <input ref={inner} />;
}
// the parent gets only focus(), not the DOM node
```
**Callback ref** `ref={node => ...}`: use it for lists of nodes, or to run code when a node appears.

**Lazy init (allowed):** `if (ref.current === null) ref.current = new Player();`

## <a id="s11"></a>11. memo, useMemo, useCallback 🔥
| API | Caches | Skips |
|---|---|---|
| `memo(Comp, areEqual?)` | Last render output | Render when props are shallowly equal |
| `useMemo(fn, deps)` | Result of `fn` | Recalculation |
| `useCallback(fn, deps)` | The function itself | New reference (= `useMemo(() => fn, deps)`) |
```text
Parent renders → are Child's props equal (Object.is each)?
                    ├─ yes → memo skips Child
                    └─ no  → Child renders   ← inline {} [] ()=>{} land here
```
| Combination | Child skipped? |
|---|---|
| `memo` + stable props | ✅ |
| `memo` + inline `{}`, `[]`, `() => {}` or JSX `children` | ❌ |
| `useCallback` + plain child | ❌ |
| `memo` + own state or context changed | ❌ |

- `useCallback` does **not** stop the function from running, and the inline function is still created each render. React just hands back the old one.
- `areEqual(prev, next)` returns **true to skip**. This is the opposite of `shouldComponentUpdate`.
- `useMemo` is a **hint**. Code must stay correct if React recalculates.
- **Skip it** when the work is cheap, the child is not memoized, or props change every time anyway. Measure first.

**Before memo, try structure:** move state down, or pass the slow part as `children`.
```jsx
function ColorBox({ children }) {           // color changes → ColorBox renders
  const [color, setColor] = useState("red");
  return <div style={{ color }}>{children}</div>;   // same children reference → skipped
}
<ColorBox><SlowTree /></ColorBox>
```

## <a id="s12"></a>12. Context 🔥
**Context** passes a value deep without prop drilling. It is **transport**, not state management.
```jsx
const ThemeCtx = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const value = useMemo(() => ({ theme, setTheme }), [theme]);   // stable object
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
  // React 19: <ThemeCtx value={value}> also works
}
function useTheme() {
  const v = useContext(ThemeCtx);
  if (v === null) throw new Error("useTheme must be inside ThemeProvider");
  return v;
}
```
| Fact | Detail |
|---|---|
| Default value | Used only when there is **no provider**. `value={undefined}` does **not** fall back |
| Which provider | The nearest one **above** the caller |
| Update rule | `value` changed by `Object.is` → all consumers render, even for unused parts |
| `memo` | Does not stop a context update |
| Read conditionally | `use(Ctx)` `[19]`. `useContext` cannot |

**Reduce renders:** memoize the value · split by concern · split **state** and **dispatch** contexts · keep fast values (mouse, typing) local · use a store with selectors.

## <a id="s13"></a>13. useReducer ⭐
```jsx
const [state, dispatch] = useReducer(reducer, initialArg, init?);
```
```text
event ─► dispatch({ type, payload }) ─► reducer(state, action) ─► new state ─► render
                                        pure, no mutation
```
```jsx
function reducer(state, action) {
  switch (action.type) {
    case "added":   return { ...state, items: [...state.items, action.item] };
    case "removed": return { ...state, items: state.items.filter(i => i.id !== action.id) };
    default:        throw new Error("Unknown action: " + action.type);
  }
}
```
**Use it when** fields change together, there are many transitions, or you want to unit-test the logic. Otherwise `useState`.
- `dispatch` is **stable**. So are `useState` setters.
- Lazy init: `useReducer(reducer, id, init)` calls `init(id)` on mount only.
- Same speed as `useState`. Choose by clarity.
- StrictMode calls reducers twice in dev, which exposes mutation bugs.
- Unknown action: **throw** to catch typos, or return `state` when reducers are combined.
- `useReducer` + Context = small Redux, without middleware, DevTools or selectors.

## <a id="s14"></a>14. State management choices ⭐
```text
Server data?                      → query library (TanStack Query, SWR, RTK Query)
Belongs in the URL (filter, page)? → search params
One component?                    → useState / useReducer
Few nearby components?            → lift up, or composition
Rarely changes, app-wide?         → Context
Frequent / complex / large team   → Zustand, Redux Toolkit, Jotai
```
| | Context | Zustand | Redux Toolkit |
|---|---|---|---|
| Selectors | No | Yes | Yes |
| Provider | Yes | No | Yes |
| DevTools / middleware | No | Optional | Built in |
| Best for | Slow-changing globals | Small to medium apps | Large apps, strict rules |

**Server state ≠ client state.** Server state needs caching, dedupe, refetch, and staleness rules.

## <a id="s15"></a>15. Custom hooks 🔥
A function starting with `use` that calls other hooks. It shares **logic, not state**: each call has its own state.
```jsx
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; }
    catch { return initial; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
```
| Hook | Core idea |
|---|---|
| `useFetch(url)` | data/loading/error + abort on cleanup |
| `useDebounce(value, ms)` | `setTimeout` in effect, clear in cleanup |
| `usePrevious(v)` | Ref written in an effect. Returns the value from the last render |
| `useOnClickOutside(ref, fn)` | Document listener + `ref.current.contains(target)` |
| `useToggle()` | `[on, () => setOn(o => !o)]` |
| `useInterval(fn, ms)` | Latest `fn` in a ref or `useEffectEvent` |

**Hook vs utility:** if it calls no hooks, make it a plain function without `use`.

**localStorage gotchas:** strings only, wrap `JSON.parse` in `try/catch`, and it does not exist on the server.

## <a id="s16"></a>16. HOC, render props, composition ⭐
| Pattern | Shape | Good | Bad |
|---|---|---|---|
| **HOC** | `withAuth(Comp)` → new component | Wraps any component, cross-cutting | Wrapper nesting, prop clashes, statics lost |
| **Render prop** | `<Mouse>{pos => <Cat {...pos} />}</Mouse>` | Caller controls UI | Nested callbacks, new function each render |
| **Custom hook** | `const { user } = useAuth()` | Flat, composable | Cannot wrap JSX by itself |
| **Compound components** | `<Tabs><Tabs.List/><Tabs.Panel/></Tabs>` | Flexible API (shared context) | More setup |
```jsx
function withAuth(Wrapped) {
  function WithAuth(props) {
    const { user } = useAuth();
    if (!user) return <p>Please log in</p>;
    return <Wrapped {...props} user={user} />;
  }
  WithAuth.displayName = `withAuth(${Wrapped.displayName || Wrapped.name || "Component"})`;
  return WithAuth;
}
const SafeProfile = withAuth(Profile);   // module level, never inside render
```
**HOC rules:** pass props through, set `displayName`, do not mutate the original, create at module level, hoist statics if needed. **Ref:** use `forwardRef` in 18. In 19 the `ref` prop passes through `{...props}`.

**React prefers composition over inheritance.** `children` and slot props (`header={<H />}`) also cut prop drilling.

## <a id="s17"></a>17. Error boundaries and portals 🔥
**Error boundary** = a class that catches errors below it and shows a fallback.
```jsx
class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }        // render phase: fallback
  componentDidCatch(error, info) { report(error, info.componentStack); } // commit phase: log
  render() {
    if (this.state.error) return <button onClick={() => this.setState({ error: null })}>Retry</button>;
    return this.props.children;
  }
}
```
| Caught | Not caught |
|---|---|
| Render, constructors, lifecycle | Event handlers → `try/catch` |
| Effects (`useEffect`, `useLayoutEffect`) | `setTimeout`, plain promises |
| Failed `lazy` chunk, rejected `use(promise)` | The boundary's own errors |
| Errors thrown in an Action / async transition `[19]` | Server rendering |

- No hook version. Most teams use `react-error-boundary` (`resetKeys`, `onReset`, `useErrorBoundary`).
- An **uncaught** render error unmounts the whole root (since 16).
- `[19]` root options: `onCaughtError`, `onUncaughtError`. `onRecoverableError` exists from 18.
- **Layers:** app → route → widget.

### Portal ⭐
`createPortal(children, domNode)` from `react-dom` renders elsewhere in the DOM but keeps the place in the **React tree**.

| | DOM tree | React tree |
|---|---|---|
| Position | `document.body` | Under the component |
| CSS overflow / z-index | Escapes the parent | — |
| Context | — | Still works |
| React events | — | **Bubble to the React parent** |

Use for modals, tooltips, toasts, dropdowns. For a modal also handle focus trap, `Esc`, scroll lock, and `role="dialog"`. The native `<dialog>` gives much of this.

## <a id="s18"></a>18. Forms 🔥
| | Controlled | Uncontrolled |
|---|---|---|
| Source of truth | React state | The DOM |
| Props | `value` + `onChange` | `defaultValue` + ref / `FormData` |
| Re-render per key | Yes | No |
| Live validation, formatting | Easy | Harder |
| File input | Not possible | **Always** |
```jsx
<input value={name} onChange={e => setName(e.target.value)} />
<input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />
<select value={city} onChange={e => setCity(e.target.value)}>...</select>
<textarea value={bio} onChange={e => setBio(e.target.value)} />
```
| Gotcha | Fix |
|---|---|
| `value` goes from `undefined` to a string → warning | Start with `""` |
| `value` without `onChange` → read-only | Add handler, `defaultValue` or `readOnly` |
| Page reloads on submit | `e.preventDefault()` in `onSubmit` (not needed with `action={fn}` `[19]`) |
| One handler for many fields | `setForm(f => ({ ...f, [e.target.name]: e.target.value }))` |
| `<form action={fn}>` clears inputs | `[19]` resets **uncontrolled** fields after a successful Action |

Large forms: React Hook Form (uncontrolled, few renders) + Zod for validation.

## <a id="s19"></a>19. Events ⭐
| | Native DOM | React |
|---|---|---|
| Listener | Per `addEventListener` | One per event type at the **root container** (17+. `document` in 16) |
| Object | `MouseEvent` | **SyntheticEvent**, original in `e.nativeEvent` |
| Path | DOM tree | **React tree** (matters with portals) |
| Capture | `{ capture: true }` | `onClickCapture` |
| `focus` / `blur` | Do not bubble | `onFocus` / `onBlur` bubble |
| `onChange` | Fires on commit of the value | Fires on **every input** |
| Stop default | `return false` works in inline attributes | Only `e.preventDefault()` |

- **Event pooling** was removed in 17. `e.persist()` is no longer needed.
- `e.stopPropagation()` stops React handlers **and** calls it on the native event. Since 17, a native bubble listener on `document` (above the root) therefore does **not** fire.
- It cannot stop native listeners **below** the root. They ran before the event reached React.
- SyntheticEvent has no `stopImmediatePropagation()`. Use `e.nativeEvent.stopImmediatePropagation()` to block other listeners on the **same root node**.
- `onClick={fn}` passes it. `onClick={fn()}` calls it during render.

## <a id="s20"></a>20. React Router ⭐
Client-side routing: the URL changes, components swap, no full reload.

**Import from:** v6 `react-router-dom` · v7 `react-router` (`react-router-dom` is a re-export) · v8 (2026, needs React 19) `react-router`, DOM-only parts in `react-router/dom`, and `react-router-dom` is gone.
```jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>           {/* Layout renders <Outlet /> */}
      <Route index element={<Home />} />
      <Route path="users/:userId" element={<User />} />
      <Route path="settings" element={<RequireAuth><Settings /></RequireAuth>} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>
```
| API | Use |
|---|---|
| `<Link>` / `<NavLink>` | Navigate / plus `isActive` styling |
| `useNavigate()` | Navigate from code: `navigate("/x", { replace: true })`, `navigate(-1)` |
| `useParams()` | `/users/:userId` → `{ userId }` (always strings) |
| `useSearchParams()` | Read and write `?q=...`. Setting it **replaces** the whole query |
| `useLocation()` | `pathname`, `search`, `hash`, `state` |
| `<Navigate to replace />` | Redirect in render |
| `<Outlet />` | Where the child route renders |
| `createBrowserRouter` + `<RouterProvider>` | Data mode: `loader`, `action`, `errorElement` |
```jsx
function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
```
**BrowserRouter:** clean URLs, server must send `index.html` for every path. **HashRouter:** `/#/users/1`, no server setup.

**Gotchas:** changing only `:id` keeps the same component mounted, so state stays (use `key`). A client guard is **UX, not security**: the API must check too. `replace` removes one history entry only.

## <a id="s21"></a>21. Code splitting and Suspense ⭐
**Every dynamic `import()` is a split point.** Static imports stay in the importer's chunk.
```jsx
const Reports = lazy(() => import("./Reports"));                 // module level, default export
const Chart = lazy(() => import("./charts").then(m => ({ default: m.LineChart })));  // named

<ErrorBoundary fallback={<Retry />}>        {/* failed chunk */}
  <Suspense fallback={<Skeleton />}>        {/* pending chunk */}
    <Reports />
  </Suspense>
</ErrorBoundary>
```
**Split** routes, editors, charts, rare modals. **Don't split** first-screen code or tiny components.

| Topic | Note |
|---|---|
| Preload | Call the same `import()` on hover or focus |
| After a deploy | Old chunk names 404 → boundary + reload |
| `lazy` inside a component | ❌ new type each render → state lost |
| Vendor chunk in Vite | Vite 5-7: Rollup `manualChunks`. Vite 8 (Rolldown): object form is an error, use `rolldownOptions.output.codeSplitting` |
| No Suspense above | Nothing to show while pending. A **synchronous** update threw in React 18 |

**Suspense** shows a fallback while a child **suspends**: `lazy`, `use(promise)` `[19]`, or Suspense-aware libraries. It does **not** detect a `fetch` in `useEffect`.

First load shows the fallback. An update **inside a transition** keeps old content with `isPending`. Outside one, the fallback replaces it.

## <a id="s22"></a>22. Performance 🔥
```text
MEASURE (Profiler) → FIND why it renders → FIX structure → then memoize → MEASURE again
```
| Symptom | Fix, in this order |
|---|---|
| Whole page renders on typing | **Colocate state** lower |
| Child renders for nothing | `children` trick, then `memo` + stable props |
| Slow calculation | `useMemo`, worker, or the server |
| Typing lags because of a big list | `useDeferredValue` / `useTransition` + `memo` list |
| Thousands of rows | **Virtualize** (`react-window`, TanStack Virtual) or paginate |
| Context storms | Split, memoize value, selectors |
| Big bundle | Route splitting, tree shaking, drop heavy libs |
| Too many requests | Debounce, cache, dedupe |
| Request waterfall | Start requests in parallel, higher up |

**Tools:** React DevTools Profiler (who rendered, why, how long) · `<Profiler onRender>` · Performance tracks `[19.2]` · bundle visualizer · Lighthouse.

**Core Web Vitals (good):** **LCP** ≤ 2.5 s (main content) · **INP** ≤ 200 ms (input response, replaced FID in 2024) · **CLS** ≤ 0.1 (layout jumps).

**Profile a production build.** Dev mode and StrictMode are slower.

`react-window` v2 uses `<List rowComponent rowCount rowHeight rowProps />`. `FixedSizeList` is the v1 API.

## <a id="s23"></a>23. Debounce and throttle ⭐
```text
events    x x x x x x . . . . . x x
debounce                  ▲           ▲   once, after silence
throttle  ▲     ▲     ▲         ▲         at most once per interval
```
**Debounce** resets its timer on each event (search, autosave). **Throttle** ignores events in its cooldown (scroll, resize, drag).
```jsx
function useDebounce(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}
```
**Classic bug:** `const f = debounce(fn, 500)` in the body makes a **new timer each render**, so old ones still fire. Keep one instance (`useMemo`/`useRef`) and call `f.cancel()` on unmount.

**Debounce vs `useDeferredValue`:** debounce waits a fixed time and cuts **network** calls. Deferred values adapt to the device and cut **render** blocking, but still request each settled value.

## <a id="s24"></a>24. React 18: concurrent rendering 🔥
**Concurrent rendering** = React can prepare several UI versions, interrupt a render for urgent work, and resume or discard it. It is **not** multi-threading.

**React 18 adds:** `createRoot`/`hydrateRoot`, automatic batching, transitions, `useDeferredValue`, streaming SSR with selective hydration, stricter StrictMode, and `useId`, `useSyncExternalStore`, `useInsertionEffect`.
```jsx
const [isPending, startTransition] = useTransition();
function onChange(e) {
  setText(e.target.value);                       // urgent
  startTransition(() => setQuery(e.target.value)); // non-urgent: SlowList renders in background
}
<SlowList query={query} />                       // filter INSIDE the memoized list
```
| | `useTransition` | `useDeferredValue` |
|---|---|---|
| Wraps | The state update | A value |
| Need access to setter? | Yes | No (props, library values) |
| Pending flag | `isPending` | Compare `value !== deferred` |
| React 19 addition | Async functions (Actions) | Second argument: `initialValue` |

**vs `setTimeout`:** a timer starts later and then blocks. A transition starts now and can be interrupted.

**Gotchas**
- Work done **inside** the callback (like `bigList.filter`) runs **synchronously**. Only the resulting **render** is interruptible.
- Do not use a transition for the input's own value.
- A deferred value helps only if the slow child is **memoized**.
- One slow component cannot be split. React yields **between** fibers.

## <a id="s25"></a>25. React 19: Actions, use and more 🔥
**Action** = an async function run in a transition. React tracks pending, errors, optimistic values and order.

| API | Gives | Import |
|---|---|---|
| `startTransition(async () => {})` | Pending + errors to the boundary | `react` |
| `<form action={fn}>` | Calls `fn(formData)`, resets uncontrolled fields | — |
| `useActionState(fn, init)` | `[state, action, isPending]`, `fn(prev, payload)` | `react` |
| `useFormStatus()` | `{ pending, data, method, action }` | `react-dom` |
| `useOptimistic(value, reducer?)` | `[optimistic, setOptimistic]` | `react` |
| `use(promise \| context)` | The value, suspends if pending | `react` |
```jsx
function Submit() {                          // child of the form
  const { pending } = useFormStatus();
  return <button disabled={pending}>Save</button>;
}
function NameForm() {
  const [msg, action] = useActionState(async (prev, fd) => {
    const name = fd.get("name");
    if (!name) return "Name required";       // expected errors: return them
    await save(name);
    return `Saved ${name}`;
  }, "");
  return <form action={action}><input name="name" /><Submit /><p>{msg}</p></form>;
}
```
```text
useOptimistic:  real=1 ─ set(99) ─► shows 99 ─ action ends ─┬─ success, real=2 → shows 2
                                                            └─ failure         → shows 1 (auto revert)
```
| Rule | Why |
|---|---|
| `useFormStatus` in a **child** of the form | It reads the form above |
| Call `setOptimistic` inside an Action or transition | The value lives only while it is pending. Not limited to forms |
| After `await`, wrap setters in `startTransition` again | Async context is lost. The update would be urgent |
| Don't create a promise in client render for `use` | New promise each render → suspends again. Cache it or pass it down |
| `useActionState` queues calls | Each one gets the previous result |

**More in 19**

| Change | 18 | 19 |
|---|---|---|
| Ref | `forwardRef` | Normal prop |
| Provider | `<Ctx.Provider>` | `<Ctx>` too |
| Ref callback | `null` call | Can return cleanup |
| `<title>`, `<meta>`, `<link>` | Manual / Helmet | Hoisted to `<head>` |
| Stylesheets, async scripts | Manual | `precedence`, dedupe |
| Preload APIs | — | `preload`, `preinit`, `preconnect` |
| Custom elements | Partial | Properties supported |
| Hydration errors | Many messages | One diff |
| `useDeferredValue(v, initial)` | 1 arg | 2 args |

**Removed in 19:** `ReactDOM.render`, `hydrate`, `unmountComponentAtNode`, `findDOMNode`, string refs, legacy context, `createFactory`, function `defaultProps`, `propTypes` checks, `react-test-renderer/shallow`, UMD builds. `act` comes from `react`.

**Later minors** 💡

| Version | Adds |
|---|---|
| **19.2** | `<Activity mode="visible \| hidden">` (hide, keep state, effects cleaned up), `useEffectEvent`, `cacheSignal` (RSC), partial pre-rendering APIs, performance tracks |
| **19.3** | `<ViewTransition>` and `addTransitionType` stable, Fragment refs, `use(browser())`, Trusted Types, Context rendered in Server Components, independent transitions |

## <a id="s26"></a>26. React Compiler ⭐
A **build-time** tool (`babel-plugin-react-compiler`, 1.0 in Oct 2025) that adds memoization for you.

| Point | Detail |
|---|---|
| Does | Caches JSX, values and functions inside components and hooks, even after early returns |
| Replaces | Most manual `memo`, `useMemo`, `useCallback` |
| Needs | Code that follows the **Rules of React** (pure, no mutation, hook rules) |
| Versions | Output targets 17, 18 and 19. 17/18 need `react-compiler-runtime` |
| Unsafe code | It **skips** that component rather than break it |
| Opt out | `"use no memo"` directive |
| Lint | Rules ship in `eslint-plugin-react-hooks` |
| Not fixed | Bad state placement, huge lists, slow network, work outside components/hooks |

Manual hooks stay useful as an escape hatch, for example for a precise effect dependency.

## <a id="s27"></a>27. Server Components in brief ⭐
Stable in **React 19**. They need a framework or bundler that supports them.

| | Server Component | Client Component (`"use client"`) |
|---|---|---|
| Runs | On the server or at build | Browser, **and** server for SSR HTML |
| JS sent | None | Yes |
| State, effects, handlers | ❌ | ✅ |
| `async` component / `await` | ✅ | ❌ (use `use`) |
| DB, secrets, file system | ✅ | ❌ |
| Can import | Both | Client code. Receives server parts as `children` |

| Term | Meaning |
|---|---|
| **SSR** | HTML on the server for a first view, then hydrate. All the JS still ships |
| **RSC** | Component output sent as a serialized tree. Its code never ships |
| **`"use client"`** | Marks the **boundary** where client code starts |
| **`"use server"`** | Marks **Server Functions** callable from the client. It does not mark Server Components |
| **Hydration** | Attaching React to server HTML. First client render must match |
| **`cache(fn)`** | Per-request dedupe in RSC |

Props that cross the boundary must be **serializable**: no plain functions (Server Functions are fine). Promises are fine. **Treat Server Functions as public endpoints**: check auth and validate.

**Hydration mismatch causes:** `Date.now()`, `Math.random()`, `window` checks, locale formats, invalid HTML nesting.

## <a id="s28"></a>28. Data fetching ⭐
| Way | Good | Bad |
|---|---|---|
| `useEffect` + `fetch` | No library | Race, waterfall, no cache, no SSR |
| TanStack Query / SWR | Cache, dedupe, retry, refetch | A library |
| Router loaders | Fetch **before** render | Tied to the router |
| Server Components | Near the data, no client JS | Framework |
| `use(promise)` + Suspense `[19]` | Clean reads | Needs a cached promise |
```text
Fetch-on-render:   render → fetch → render child → fetch   (waterfall)
Fetch-then-render: fetch all → render
Render-as-you-fetch: start fetch, render now, Suspense fills in
```
**Race fix:** `ignore` flag drops the late result. `AbortController` cancels the request.

## <a id="s29"></a>29. Polling, SSE, WebSocket ⭐
```text
Short poll: C→req→S→res … wait … C→req→S→res
Long poll:  C→req→S (holds) …news… res → C→req at once
SSE:        C→req→S → event → event → event        one HTTP response, kept open
WebSocket:  C ⇄ S                                  one connection, both ways
```
| | Short polling | Long polling | SSE | WebSocket |
|---|---|---|---|---|
| Direction | Client asks | Client asks, server delays | **Server → client** | **Both** |
| Protocol | HTTP | HTTP | HTTP `text/event-stream` | `ws://` / `wss://` after upgrade |
| Latency | Up to the interval | Low | Low | Lowest |
| Reconnect | Next tick | You write it | **Built in** (`Last-Event-ID`) | You write it |
| Data | Any | Any | UTF-8 text | Text + binary |
| Custom headers | Yes | Yes | **No** with `EventSource` | No in browser API |
| Use | Rare updates | Fallback | Feeds, notifications, AI tokens | Chat, games, collaboration |
```jsx
useEffect(() => {
  const es = new EventSource("/events");
  es.onmessage = e => setMessages(m => [...m, e.data]);
  return () => es.close();
}, []);

useEffect(() => {
  const ws = new WebSocket("wss://example.com/chat");
  ws.onopen = () => ws.send("hello");          // send only after open
  ws.onmessage = e => setMessages(m => [...m, e.data]);
  return () => ws.close();
}, []);
```
| Gotcha | Fix |
|---|---|
| SSE event never fires | End each event with a **blank line** `\n\n` |
| SSE + auth header | Cookies, or `fetch` + stream reader |
| SSE limit of about 6 connections per host (HTTP/1.1) | HTTP/2 |
| Proxy or compression buffers the stream | Flush, disable buffering |
| `decoder.decode(chunk)` breaks characters | `{ stream: true }`, and buffer partial events |
| Short-poll requests overlap | Schedule the next `setTimeout` after the reply |
| Long-poll loop after unmount | `AbortController` in cleanup |
| Server down / dead socket | **Backoff + jitter** / heartbeat ping |
| Many server instances | Pub/sub (Redis) |

## <a id="s30"></a>30. Class lifecycle and testing 💡
**Class → hooks:** `componentDidMount` → effect with `[]` (timing matches `useLayoutEffect`) · `componentDidUpdate` → effect with deps · `componentWillUnmount` → cleanup · `shouldComponentUpdate`/`PureComponent` → `memo` · `getDerivedStateFromProps` → compute in render or `key` · `getSnapshotBeforeUpdate`, `getDerivedStateFromError`, `componentDidCatch` → **no hook**.

Think **synchronize**, not lifecycle: an effect starts and stops syncing for its deps.

**Testing:** React Testing Library. Query by role and text, act with `user-event`, use `findBy` for async UI, mock the network (MSW). Test **behavior**, not state or implementation. `renderHook` tests custom hooks.

`getBy` throws when missing, `queryBy` returns `null` (assert absence), `findBy` waits (promise).
**Accessibility basics:** semantic tags, labels (`useId`), keyboard support, focus management, `aria-*` only when needed.

## <a id="code"></a>🧩 Output / coding questions
**1. Three setters**
```jsx
const [c, setC] = useState(0);
onClick={() => { setC(c + 1); setC(c + 1); setC(c + 1); console.log(c); }}
```
```text
log: 0     screen: 1
Why: all three read the snapshot c = 0. With setC(x => x + 1) the screen shows 3.
```
**2. Mixed queue**
```jsx
// c = 0
setC(c + 5); setC(x => x + 1); setC(42); setC(x => x + 1);
```
```text
43
Why: the queue is 5 → 6 → 42 → 43. A value replaces, an updater transforms.
```
**3. Interval with `[]`**
```jsx
useEffect(() => { const id = setInterval(() => setC(c + 1), 1000); return () => clearInterval(id); }, []);
```
```text
screen goes 0 → 1 and stays at 1
Why: the closure always has c = 0. Fix: setC(x => x + 1).
```
**4. Order of logs** (Parent and Child both log in render, layout effect, effect)
```text
parent render → child render → child layout → parent layout → child effect → parent effect
Why: render goes down the tree. Effects run bottom-up.
```
**5. Cleanup order on update** (effects depend on `c`, 0 → 1)
```text
render 1 → layout cleanup 0 → layout 1 → effect cleanup 0 → effect 1
Why: cleanup belongs to the old render and runs just before the new effect of its type.
```
**6. What is on screen?**
```jsx
<div>{0 && <p/>}|{false}{null}{undefined}{true}|{NaN}|{""}</div>
```
```text
0||NaN|
Why: numbers print. Booleans, null, undefined and empty strings do not.
```
**7. Is Child skipped?**
```jsx
const Child = memo(() => { console.log("kid"); return null; });
function P() { const [c, setC] = useState(0); return <Child o={{}} />; }   // then setC(1)
```
```text
kid
kid
Why: {} is a new reference each render. The same happens with <Child><p/></Child>.
```
**8. Children as props**
```jsx
function W({ children }) { const [c, setC] = useState(0); console.log("W"); return children; }
<W><Kid /></W>      // Kid logs "kid"; then setC(1)
```
```text
W, kid, W
Why: the <Kid /> element was created above W, so its reference is unchanged and React bails out.
```
**9. Index keys** (each Row shows `name:nameAtMount`. `[A, B, C]` → `[B, C]`)
```text
key=index  →  B:A C:B
key=name   →  B:B C:C
Why: an index key keeps state by position, not by item.
```
**10. Same position, same type**
```jsx
return flag ? <Counter start="A" /> : <Counter start="B" />;   // Counter: useState(start)
```
```text
After flag flips the Counter still shows A
Why: same type in the same slot keeps its state. Add different keys to reset.
```
**11. Write `usePrevious`**
```jsx
function usePrevious(value) {
  const ref = useRef();                 // TypeScript with React 19: useRef(undefined)
  useEffect(() => { ref.current = value; });
  return ref.current;                   // value from the previous render
}
```
Why: the effect writes after render, so this render still reads the old value. Reading a ref in render bends the rules. A pure version keeps the previous value in state.

## <a id="qa"></a>🎯 Interview Q&A
### Beginner
1. **What is React?** A declarative library for building UIs from components. I describe the UI for a state and React updates the DOM.
2. **What is the Virtual DOM?** A tree of plain objects describing the UI. React compares the new one with the current one and applies only the differences.
3. **What is JSX?** Syntax that compiles to `jsx()` or `createElement` calls, which return plain objects. Browsers never see JSX.
4. **Props vs state?** Props come from the parent and are read-only. State is owned by the component and changed by its setter.
5. **Why not mutate state?** React compares references with `Object.is`. Same reference means no update, and mutation also breaks memo and old snapshots.
6. **Why do lists need keys?** Keys give items identity, so React can match, move or remove them and keep the right state with each one.
7. **Why a capital letter?** Lowercase compiles to a string tag, uppercase compiles to a variable reference.
8. **Controlled vs uncontrolled?** Controlled: React state is the source of truth. Uncontrolled: the DOM holds the value and I read it by ref or FormData.
9. **What does StrictMode do?** Dev only. It renders twice and re-runs effects (and, in 19, ref callbacks) on mount to expose impure code and missing cleanup. It also warns about deprecated APIs.

### Intermediate
10. **What triggers a re-render?** Own state change, parent render, or a change in a context it reads.
11. **Why use the updater function?** It receives the latest queued state, so it avoids stale snapshots.
12. **useEffect vs useLayoutEffect?** Layout runs before paint and blocks it, for measuring. Effect normally runs after paint, for everything else.
13. **When does cleanup run?** Before the effect runs again and on unmount. In StrictMode dev, also once right after mount.
14. **Why can't the effect be async?** An async function returns a promise, and React expects a cleanup function or nothing.
15. **What is a stale closure?** A callback that keeps values from an old render. I fix it with correct deps, updater functions, a ref, or `useEffectEvent` in 19.2.
16. **useMemo vs useCallback vs memo?** Value, function, component. The first two keep props stable so `memo` can skip.
17. **memo isn't working, why?** A prop is a new object, array, function or JSX each render, or the child's own state or context changed.
18. **useRef vs useState?** A ref persists without rendering and changes at once. State renders and gives a snapshot.
19. **useReducer vs useState?** Reducer for related fields or many transitions. Same performance.
20. **How do you stop context re-renders?** Memoize the value, split contexts, separate state and dispatch, or use a store with selectors.
21. **HOC vs hook?** A HOC wraps and injects props. A hook is flat with no extra layers. I prefer hooks, and HOCs when I must wrap rendering.
22. **What can't error boundaries catch?** Event handlers, plain async code, server rendering and their own errors. In React 19 they do catch errors from Actions.
23. **What is a portal?** Rendering into another DOM node while staying in the same React tree, so context and React events still work.
24. **How does React.lazy work?** It wraps a dynamic import. On first render it suspends and the nearest Suspense shows a fallback.
25. **How do you avoid race conditions in fetch?** Abort the old request in cleanup or ignore its result. A query library handles it for me.

### Advanced
26. **Explain Fiber.** A fiber is a unit of work for one element, linked by child, sibling and return. Because it is a loop over a linked list, React can pause, prioritize and discard render work.
27. **Render phase vs commit phase?** Render is pure and interruptible. Commit applies DOM changes synchronously, then runs layout effects.
28. **How is diffing O(n)?** Different types rebuild the subtree, and keys match siblings, so React never compares arbitrary pairs.
29. **How does React know which state belongs to which hook?** Hooks are stored as a linked list on the fiber and read in call order.
30. **What is concurrent rendering?** React can interrupt a low-priority render for urgent work. It is cooperative on one thread, not parallel.
31. **useTransition vs useDeferredValue?** I wrap the update when I own the setter, and I defer the value when I only receive it.
32. **Transition vs debounce?** Debounce delays by fixed time and reduces calls. A transition starts right away and stays interruptible.
33. **What is tearing?** Parts of one screen showing different versions of an external store. `useSyncExternalStore` prevents it.
34. **What are Actions?** In React 19, async functions in transitions. React manages pending state, errors, optimistic updates and form reset.
35. **useActionState vs useFormStatus?** The first owns the result and pending state of an action. The second reads the parent form's status from a child.
36. **How does useOptimistic roll back?** Its value exists only while the Action is pending. When it ends, React shows the real state again.
37. **How is `use` different from a hook?** It can be called conditionally and it can suspend on a promise. It still must run during render of a component or hook.
38. **What does React Compiler do?** Adds fine-grained memoization at build time, provided the code follows the Rules of React.
39. **SSR vs Server Components?** SSR produces initial HTML for code that still ships. Server Components never ship their code and cannot be interactive. They work together.
40. **What is hydration and why do mismatches happen?** React attaches to server HTML. If the first client render differs, for example through time or random values, React reports it and may re-render on the client.
41. **SSE vs WebSocket?** SSE is one-way over HTTP with automatic reconnect. WebSocket is two-way, and I handle reconnect.
42. **How would you debug a slow page?** Profile a production build, find what renders and why, fix state placement, then memoize, virtualize or split, and measure again.

## <a id="traps"></a>⚠️ Traps
| Wrong belief | Truth |
|---|---|
| "Changed props cause the re-render" | The **parent render** does. Props matter only with `memo` |
| "setState is async like a promise" | It is **queued**. You cannot `await` it |
| "`[]` means run once" | It means no reactive deps. StrictMode and remounts run it again |
| "useEffect(fn, []) = componentDidMount" | DidMount runs before paint, like a layout effect |
| "useCallback makes things faster" | It stabilizes a reference, at a small cost |
| "Only dispatch is stable, setters are not" | Both are stable |
| "Fiber is the scheduler" | Fiber is the reconciler. The scheduler is separate |
| "Work in startTransition is deferred" | The callback runs now. Only its **render** is low priority |
| "memo blocks context updates" | It does not |
| "`value={undefined}` uses the context default" | The default needs **no provider** at all |
| "Index keys are fine with no warning" | They still mix up state on reorder |
| "React stopPropagation lets document listeners fire" | Since 17 it stops the native event at the root, so they don't |
| "Error boundaries never catch async" | `[19]` They catch Action errors |
| "useOptimistic works only in forms" | Any Action or transition works |
| "Suspense works with fetch in useEffect" | Only with sources that suspend |
| "forwardRef was removed in 19" | Still works. Just rarely needed |
| "`use client` runs only in the browser" | It also renders on the server for SSR HTML |
| "`use server` marks a Server Component" | It marks Server Functions |
| "fetch rejects on 404" | Only on network failure. Check `res.ok` |

## <a id="check"></a>✅ Last-5-minutes checklist
Can you explain, out loud:
- [ ] Trigger → render → commit → paint → effects, and which part is interruptible?
- [ ] What a fiber is and why it replaced recursion?
- [ ] The two diffing rules and what a bad key breaks?
- [ ] Snapshot, updater function, and batching 17 vs 18?
- [ ] Why hooks need call order, and why `use` does not?
- [ ] Effect order for parent and child, and when cleanup runs?
- [ ] Three fixes for a stale closure?
- [ ] When `memo` fails and what to try before it?
- [ ] Why context re-renders everyone and four ways to reduce it?
- [ ] What an error boundary catches, including the React 19 change?
- [ ] How portal events bubble?
- [ ] `useTransition` vs `useDeferredValue` vs debounce?
- [ ] `useActionState`, `useOptimistic`, `useFormStatus`, `use`, one line each?
- [ ] What React Compiler does and does not fix?
- [ ] RSC vs SSR, and the two directives?
