# Redux — Interview Crash Course (2026)

**Redux** is a single central **store** for app-wide shared state. Components **read** from it with selectors and change it **only** by dispatching **actions**, which pure **reducers** turn into the next state.
**2026 standard:** **Redux Toolkit (RTK 2.x) + React-Redux 9.x**. `createStore`, `switch` reducers and `connect()` are legacy.

> 🗣 **30-second pitch:** "Redux is a predictable state container. All shared state lives in one store, which is read-only. To change it you dispatch a plain action object, and a pure reducer returns the new state immutably. That makes every change traceable, testable and replayable in DevTools. Today we write it with Redux Toolkit: `createSlice` uses Immer so updates look mutable, `createAsyncThunk` handles async, and RTK Query handles server data fetching and caching."

```text
       CORE                           ASYNC
         \                              /
 store ───\                 thunks ────/
 action ───\                RTK Query ─/
 reducer ───\               listeners /
             ►       REDUX (RTK)     ◄
 useSelector /              selectors  \
 useDispatch/               Next.js SSR \
 Provider  /                testing ─────\
         /                                \
     REACT-REDUX                       ADVANCED
```

▶ **Runnable Next.js example:** [`implementation/`](implementation/), covered in §11

---

## 1. Why Redux & when (not)

| Problem | How Redux fixes it |
|---|---|
| **Prop drilling** | Any component reads from the store directly |
| **Shared state far apart in the tree** | One store for the whole app |
| **"Who changed this?"** | Every change is a named action, logged in DevTools |

| Tool | Use for |
|---|---|
| `useState` / `useReducer` | State used by one component or a small subtree (**start here**) |
| Context | Values that rarely change: theme, auth user, locale |
| **Redux Toolkit** | Widely shared, frequently changing **client** state, complex logic, big teams |
| Zustand | The same, for small/medium apps with minimal setup |
| **RTK Query / TanStack Query** | **Server** state: caching, loading, refetching |

**Server vs client state:** server state (products, users) is owned by the backend and can go stale, so it needs caching and refetching. Client state (theme, cart, filters) is owned by the UI. **Use different tools for each.**

**Don't use Redux for:** small apps, form input state, data that Next.js Server Components already fetch.

### Context vs Redux (asked in every interview)

| | Context | Redux |
|---|---|---|
| What it is | A way to **pass** a value down the tree | A **state manager** |
| Re-renders | **Every** consumer, whenever the value changes | Only components whose **selected** value changed |
| Logic | Scattered `setState` calls | Centralized reducers |
| DevTools, middleware | ❌ | ✅ |

---

## 2. Core concepts

| Piece | What | Shape |
|---|---|---|
| **State** | Current app data | Plain object tree |
| **Action** | Describes **what happened** | `{ type: 'todos/todoAdded', payload }` |
| **Action creator** | Function that returns an action | `(text) => ({ type, payload: text })` |
| **Reducer** | Pure function that calculates the next state | `(state, action) => newState` |
| **Store** | Holds state | `getState()`, `dispatch()`, `subscribe()` |
| **Dispatch** | The **only** way to change state | `store.dispatch(action)` |
| **Selector** | Reads one piece of state | `(state) => state.todos.items` |
| **Middleware** | Runs between dispatch and the reducer (async, logging) | `store => next => action => {}` |

### One-way data flow

```text
  UI ──click──► dispatch(action) ──► middleware ──► reducer(state, action)
   ▲                                                      │
   └──── re-render ◄── useSelector (=== check) ◄── store saves newState
```

### The three principles

| Principle | Meaning |
|---|---|
| **Single source of truth** | One store, one state tree |
| **State is read-only** | Change it only by dispatching actions |
| **Changes via pure functions** | Reducers: same input → same output, no side effects |

### Reducer rules ❌

Inside a reducer, never:
- mutate state (unless using Immer)
- call an API or use `async`
- use `Math.random()`, `Date.now()` or `uuid()` (create these in the action creator or `prepare` instead)
- read anything outside `(state, action)`

### Immutability: why?

Redux and `useSelector` detect changes by **reference (`===`)**. If you mutate, the reference stays the same, so the UI doesn't update and DevTools history breaks.

| Goal | Immutable way (no Immer) |
|---|---|
| Update a field | `{ ...state, status: 'done' }` |
| Update a nested field | `{ ...state, user: { ...state.user, city: 'Pune' } }` |
| Add to an array | `[...arr, x]` |
| Remove from an array | `arr.filter((t) => t.id !== id)` |
| Update an array item | `arr.map((t) => t.id === id ? { ...t, done: true } : t)` |
| Sort / insert | `arr.toSorted()`, `arr.toSpliced(i, 0, x)` |

⚠️ **Spread is shallow:** `{ ...state }` copies only the top level, so you must copy **every level you change**.
**Structural sharing:** unchanged parts keep their reference, so components selecting them don't re-render.

**Why is it called a "reducer"?** It has the same shape as the `Array.reduce` callback: `actions.reduce(reducer, initialState)` = the final state.

---

## 3. Legacy Redux vs Redux Toolkit

| Legacy | RTK (2026) |
|---|---|
| `createStore` + `applyMiddleware` + DevTools setup | `configureStore` (all built in) |
| `switch` reducer + action-type constants + action creators | `createSlice` (generates all of it) |
| Hand-written immutable spreads | **Immer**: write "mutating" code safely |
| `redux-thunk` installed separately | Thunk middleware included |
| Manual `loading` / `error` for every fetch | `createAsyncThunk` / **RTK Query** |
| `connect(mapStateToProps, mapDispatchToProps)` HOC | `useSelector` / `useDispatch` hooks |
| redux-saga for side effects | `createListenerMiddleware` |

---

## 4. Redux Toolkit essentials

### `createSlice` + Immer

```js
import { createSlice } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], filter: 'all' },
  reducers: {
    todoAdded: {
      reducer: (state, action) => { state.items.push(action.payload); }, // Immer makes this safe
      prepare: (text) => ({ payload: { id: crypto.randomUUID(), text, done: false } }), // side effects go here
    },
    todoToggled: (state, action) => {
      const todo = state.items.find((t) => t.id === action.payload);
      todo.done = !todo.done;
    },
    filterChanged: (state, action) => { state.filter = action.payload; },
  },
  selectors: { selectTodos: (state) => state.items },
});

export const { todoAdded, todoToggled, filterChanged } = todosSlice.actions; // action creators
export const { selectTodos } = todosSlice.selectors;
export default todosSlice.reducer;
// todoAdded('Learn') → { type: 'todos/todoAdded', payload: { id, text: 'Learn', done: false } }
```

**How Immer works:** your reducer gets a **Proxy "draft"**. Immer records your "mutations" and produces a **new immutable object**, with structural sharing.
⚠️ **Either mutate the draft OR return a new value, never both.** `state = x` does nothing; write `return x` instead.

### `configureStore`

```js
export const store = configureStore({
  reducer: { todos: todosReducer, counter: counterReducer }, // combineReducers happens automatically
  middleware: (getDefault) => getDefault().concat(logger),   // default = thunk + dev checks
});
```

Included automatically: **thunk**, **immutability check** and **serializability check** (dev only), and **Redux DevTools**.

### React-Redux hooks

```jsx
<Provider store={store}><App /></Provider>

const todos = useSelector(selectTodos);    // subscribe to one piece
const dispatch = useDispatch();
dispatch(todoAdded('Learn Redux'));
```

TypeScript: `export const useAppDispatch = useDispatch.withTypes<AppDispatch>()` and `useSelector.withTypes<RootState>()`.

### `useSelector` re-render rules ⚠️

- It re-runs the selector after **every dispatch** and compares the result with **`===`**. It re-renders only if the result changed.
- ❌ `useSelector(s => ({ a: s.a, b: s.b }))` or `s.todos.filter(...)` returns a **new reference every time**, so the component re-renders on every dispatch.
- ✅ Select primitives separately, use `shallowEqual` as the second argument, or **memoize with `createSelector`**.

---

## 5. Async logic

### Thunks & `createAsyncThunk`

A **thunk** is a function that you dispatch instead of an action. It receives `(dispatch, getState)`.

```js
export const fetchUsers = createAsyncThunk('users/fetch', async (page, { rejectWithValue, signal }) => {
  const res = await fetch(`/api/users?page=${page}`, { signal });
  if (!res.ok) return rejectWithValue(await res.json());
  return res.json(); // becomes action.payload of 'fulfilled'
});

// in the slice
extraReducers: (builder) => {
  builder
    .addCase(fetchUsers.pending,   (state) => { state.status = 'loading'; })
    .addCase(fetchUsers.fulfilled, (state, action) => { state.status = 'succeeded'; state.list = action.payload; })
    .addCase(fetchUsers.rejected,  (state, action) => { state.status = 'failed'; state.error = action.payload ?? action.error.message; });
}

// in a component
await dispatch(fetchUsers(1)).unwrap(); // throws on rejected → use try/catch
```

| Lifecycle action | When |
|---|---|
| `users/fetch/pending` | Before the request |
| `users/fetch/fulfilled` | Promise resolved |
| `users/fetch/rejected` | Error, `rejectWithValue`, or abort |

`reducers` handle **this slice's own** actions. `extraReducers` handle **outside** actions (thunks, other slices).

### Middleware

```js
const logger = (store) => (next) => (action) => {
  console.log('dispatching', action.type);
  const result = next(action);         // pass the action on to the next middleware or the reducer
  console.log('next state', store.getState());
  return result;
};
```

**Why curried?** `store` is given once at setup, `next` once when building the chain, and `action` on every dispatch.

### Side effects: listener middleware vs saga

| | `createListenerMiddleware` (RTK) | redux-saga (legacy) |
|---|---|---|
| Syntax | `async/await` | Generators (`function*`, `yield`) |
| Reacts to actions | `startListening({ actionCreator, effect })` | `takeEvery` / `takeLatest` |
| Cancel previous run | `listenerApi.cancelActiveListeners()` | `takeLatest` |
| Size / learning curve | Small, built in | Larger, separate library |

---

## 6. RTK Query (server state)

```js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Post'],
  endpoints: (build) => ({
    getPosts: build.query({ query: () => 'posts', providesTags: ['Post'] }),
    addPost: build.mutation({
      query: (body) => ({ url: 'posts', method: 'POST', body }),
      invalidatesTags: ['Post'], // → getPosts refetches automatically
    }),
  }),
});
export const { useGetPostsQuery, useAddPostMutation } = api;

// store: reducer: { [api.reducerPath]: api.reducer }, middleware: (g) => g().concat(api.middleware)

// component
const { data, isLoading, isFetching, error, refetch } = useGetPostsQuery();
const [addPost, { isLoading: saving }] = useAddPostMutation();
```

| Feature | How |
|---|---|
| Caching + de-duplication | Automatic: 2 components using the same query = **1 request** |
| `isLoading` vs `isFetching` | `isLoading` = **first** load with no data; `isFetching` = **any** request in flight, including refetches |
| Refetch after a mutation | `providesTags` / `invalidatesTags` |
| Cache lifetime | `keepUnusedDataFor` (default 60 s after the last subscriber unmounts) |
| Polling / refetch on focus | `pollingInterval`, `refetchOnFocus` (needs `setupListeners(store.dispatch)`) |
| Conditional fetching | `useGetPostQuery(id, { skip: !id })` |
| Fetch on click | `useLazyGetPostsQuery()` |
| Optimistic update | `onQueryStarted` → `dispatch(api.util.updateQueryData(...))` → `patch.undo()` on error |
| Auth header | `fetchBaseQuery({ prepareHeaders })` |

**RTK Query vs TanStack Query:** both handle server state well. RTK Query lives **inside the Redux store** (visible in DevTools, uses tags). TanStack Query doesn't depend on Redux and has a larger ecosystem.

---

## 7. Performance & scaling

| Tool | Purpose |
|---|---|
| `createSelector` (Reselect) | **Memoized** derived data: recalculates only when its inputs change |
| `createEntityAdapter` | **Normalized** state `{ ids: [], entities: {} }` + CRUD reducers + selectors |
| `combineSlices` + `.inject()` | Lazy-load slices (code splitting) |
| `React.memo` + small selectors | Fewer re-renders |

```js
const selectVisibleTodos = createSelector(
  [(s) => s.todos.items, (s) => s.todos.filter],               // input selectors
  (items, filter) => filter === 'done' ? items.filter((t) => t.done) : items // runs only if inputs changed
);
```

**Normalization:** store items by id (`entities[id]`) instead of nested arrays. This gives O(1) lookups, no duplicated data, and easy updates.

---

## 8. Redux in Next.js (App Router) ⭐

| Rule | Why |
|---|---|
| **No global store**: use a `makeStore()` factory | A module-level store on the server is **shared across requests**, so user data could leak between users |
| `StoreProvider` is a `'use client'` component that creates the store **once** with `useRef` | One store per browser tab, and it doesn't reset on re-render |
| Redux hooks **only in Client Components** | Server Components can't use hooks or context |
| Server Components fetch data themselves | Don't put server-fetched data into Redux unless the client needs to change it |
| Seed from the server: `storeRef.current.dispatch(initialize(data))` inside the `if` | Fill the store with server data once |

```text
app/layout.js  (Server)
└── <StoreProvider>  ('use client', useRef → makeStore())
    └── page.js  (Server)
        └── <Counter/>  ('use client' → useSelector / useDispatch)
```

---

## 9. Testing

| What | How |
|---|---|
| Reducers | Pure functions: `expect(reducer(state, action)).toEqual(expected)` |
| Components | **Real store** + React Testing Library: a `renderWithProviders(ui, { preloadedState })` helper |
| API calls | Mock the **network** with **MSW**, not the store |

---

## 10. Build Redux from scratch (common interview task)

```js
function createStore(reducer, enhancer) {
  if (enhancer) return enhancer(createStore)(reducer);
  let state, listeners = [];
  const getState = () => state;
  const subscribe = (fn) => { listeners.push(fn); return () => (listeners = listeners.filter((l) => l !== fn)); };
  const dispatch = (action) => { state = reducer(state, action); listeners.forEach((l) => l()); return action; };
  dispatch({ type: '@@INIT' }); // fills in each reducer's default state
  return { getState, dispatch, subscribe };
}

function combineReducers(reducers) {
  return (state = {}, action) => {
    let changed = false;
    const next = {};
    for (const key in reducers) {
      next[key] = reducers[key](state[key], action);
      if (next[key] !== state[key]) changed = true;
    }
    return changed ? next : state; // keep the same reference if nothing changed
  };
}

const thunk = (store) => (next) => (action) =>
  typeof action === 'function' ? action(store.dispatch, store.getState) : next(action);

function applyMiddleware(...mws) {
  return (createStore) => (reducer) => {
    const store = createStore(reducer);
    let dispatch;
    const api = { getState: store.getState, dispatch: (a) => dispatch(a) };
    dispatch = mws.map((m) => m(api)).reduceRight((next, mw) => mw(next), store.dispatch);
    return { ...store, dispatch };
  };
}

// usage
const counter = (state = 0, a) => (a.type === 'counter/incremented' ? state + 1 : state);
const todos = (state = [], a) => (a.type === 'todos/added' ? [...state, a.payload] : state);
const store = createStore(combineReducers({ counter, todos }), applyMiddleware(thunk, logger));

store.dispatch({ type: 'counter/incremented' });
store.dispatch((dispatch) => setTimeout(() => dispatch({ type: 'todos/added', payload: 'Learn Redux' }), 10));
```

```text
dispatching counter/incremented
next state { counter: 1, todos: [] }
dispatching todos/added
next state { counter: 1, todos: [ 'Learn Redux' ] }
```

(The thunk function itself isn't logged, because `thunk` runs before `logger` and catches it.)

---

## 11. Smallest Next.js + Redux example → [`implementation/`](implementation/)

```text
implementation/
├── lib/counterSlice.js   STEP 1  createSlice: state + reducers + actions + selectors
├── lib/store.js          STEP 2  makeStore() factory (no global store!)
├── app/StoreProvider.js  STEP 3  'use client' + useRef → create the store once
├── app/layout.js         STEP 4  wrap children in <StoreProvider>
├── app/Counter.js        STEP 5  'use client' → useSelector + useDispatch
└── app/page.js           Server Component that renders <Counter/>
```

```bash
cd 06_redux/short_notes/implementation
npm install
npm run dev        # → http://localhost:3000
```

---

## 12. Best practices & anti-patterns

| ✅ Do | ❌ Don't |
|---|---|
| Use RTK (`createSlice`, `configureStore`) | Hand-write `switch` reducers in new code |
| Name actions as **events**: `cart/itemAdded` | Write setter-style actions: `setCartItems` |
| Keep logic in reducers | Calculate the new state in a component and dispatch it |
| Keep state minimal and calculate derived data with selectors | Store derived/duplicated data |
| Normalize collections (`createEntityAdapter`) | Deeply nested arrays of objects |
| Keep only serializable values in state and actions | Store Dates, Maps, Promises, class instances or functions |
| Use RTK Query for server data | Copy API data into slices by hand |
| Keep form and other local UI state local | Dispatch on every keystroke |
| One store per request in SSR | A module-level store in Next.js |

---

## 13. 🎯 Rapid-fire interview Q&A

| Q | A |
|---|---|
| What is Redux? | A predictable state container: one store, read-only state, changes through pure reducers |
| Three principles? | Single source of truth, state is read-only, changes via pure functions |
| Data flow? | UI → dispatch(action) → middleware → reducer → new state → subscribers re-render |
| Why must reducers be pure? | Predictable and testable; makes time travel and replay possible |
| Why immutability? | Change detection is a cheap `===` reference check; also keeps history intact |
| What is Immer? | A library that turns "mutations" on a Proxy draft into immutable updates; built into `createSlice` |
| Mutate and return in the same reducer? | ❌ Do one or the other. `state = x` does nothing |
| What is middleware? | Code between dispatch and the reducer: `store => next => action`. Used for async, logging, analytics |
| What is a thunk? | A function you dispatch, which gets `(dispatch, getState)`; used for async/conditional logic |
| `createAsyncThunk` actions? | `pending`, `fulfilled`, `rejected` |
| `reducers` vs `extraReducers`? | Own actions (generates action creators) vs outside actions (thunks, other slices) |
| Context vs Redux? | Context passes values and re-renders every consumer; Redux has selectors, DevTools and middleware |
| Redux vs Zustand? | Zustand is minimal, needs no Provider and has less structure; Redux has more structure, better DevTools and RTK Query |
| Redux vs Flux? | Redux: single store, no dispatcher, pure reducers. Flux: multiple stores plus a dispatcher |
| How does `useSelector` decide to re-render? | Runs the selector after each dispatch and compares with `===` |
| Why does my component re-render on every dispatch? | The selector returns a new object/array each time. Fix with `createSelector` or `shallowEqual` |
| What is `createSelector`? | A memoized selector that recalculates only when its input selectors' results change |
| What is normalization? | Store items by id `{ ids, entities }`, without nesting or duplicates; `createEntityAdapter` |
| RTK vs RTK Query? | Same package. RTK core is for client state; RTK Query fetches and caches server state |
| `isLoading` vs `isFetching`? | First load with no data vs any request in flight |
| How does RTK Query refetch after a mutation? | Tags: a mutation's `invalidatesTags` matches a query's `providesTags` |
| Optimistic update? | `onQueryStarted` → `updateQueryData` patch → `undo()` if the request fails |
| Why must state be serializable? | So DevTools, persistence and SSR hydration work; RTK warns if it isn't |
| `connect` vs hooks? | `connect` is a legacy HOC (mapStateToProps); hooks are simpler and the modern way |
| Saga vs thunk vs listener? | Thunk: simple async. Saga: generators, complex flows (legacy). Listener: RTK's `async/await` replacement for saga |
| Redux in Next.js? | `makeStore` per request, a `useRef` StoreProvider, hooks only in Client Components |
| Is `dispatch` sync? | Yes. Reducers run synchronously; async work happens in middleware (thunks) |
| What does `@@INIT` do? | The store dispatches it on creation so every reducer returns its default state |
| Time-travel debugging? | Pure reducers plus an action log let DevTools replay or skip actions |
| When NOT to use Redux? | Small apps, mostly server data, local form state |
