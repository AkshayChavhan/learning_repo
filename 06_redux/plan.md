# Redux Learning Plan — December 2026 (Basic → Intermediate → Expert)

> Mark each topic with `[x]` when done. Format: `- [ ]` = pending, `- [x]` = completed.
> Notes go in `06_redux/notes/tutNN_<topic>.md`.

**2026 reality check:** "Redux" today means **Redux Toolkit (RTK 2.x) + React-Redux 9.x**.
Hand-written `switch` reducers, `createStore`, `connect()` and action-type constants are
**legacy**. Learn them only enough to read old code and answer interview questions.

---

## 🟢 PART 1 — FOUNDATIONS (the "why")

### 1. Why Redux? (tut01)
- [x] The problem: prop drilling, shared state, "who changed this?"
- [x] Redux vs Context vs `useReducer` vs Zustand vs TanStack Query — when to use what
- [x] Server state vs client/UI state (the key 2026 decision)
- [x] When **not** to use Redux

### 2. Core Concepts (tut02)
- [ ] Store, state, action, reducer, dispatch, subscribe
- [ ] One-way data flow diagram
- [ ] The 3 principles: single source of truth, read-only state, pure reducers
- [ ] Immutability: why it matters, how to update nested data immutably

### 3. Plain Redux by Hand — Legacy, Read-Only Knowledge (tut03)
- [ ] `createStore`, `combineReducers`, `switch` reducers, action creators
- [ ] Why it was "boilerplate-heavy" and how RTK fixes that
- [ ] Build a 20-line mini Redux store yourself (interview favorite)

---

## 🟡 PART 2 — REDUX TOOLKIT (the modern standard)

### 4. `configureStore` (tut04)
- [ ] Default middleware (thunk, immutability & serializability checks)
- [ ] DevTools setup out of the box
- [ ] Redux DevTools: time travel, action log, state diff

### 5. `createSlice` (tut05)
- [ ] `name`, `initialState`, `reducers`, generated actions
- [ ] **Immer**: "mutating" code that is actually immutable
- [ ] Return new state vs mutate the draft (and never both)
- [ ] `prepare` callbacks, `extraReducers` with `builder`
- [ ] Slice `selectors` field (RTK 2.0)

### 6. React-Redux Hooks (tut06)
- [ ] `<Provider store={store}>`
- [ ] `useSelector` — subscriptions, re-render rules, reference equality
- [ ] `useDispatch`
- [ ] `shallowEqual` and why returning new objects/arrays causes re-renders
- [ ] Legacy `connect()` / `mapStateToProps` (recognize only)

### 7. Folder Structure & Typing (tut07)
- [ ] "Feature folder" / ducks pattern (`features/todos/todosSlice.js`)
- [ ] Typed hooks: `useDispatch.withTypes()` / `useSelector.withTypes()`
- [ ] `RootState` / `AppDispatch` (TypeScript, optional but common in jobs)

---

## 🟡 PART 3 — ASYNC LOGIC

### 8. Thunks & `createAsyncThunk` (tut08)
- [ ] What a thunk is (a function that receives `dispatch`, `getState`)
- [ ] `pending` / `fulfilled` / `rejected` lifecycle
- [ ] Loading/error state pattern (`status: 'idle' | 'loading' | ...`)
- [ ] `rejectWithValue`, `condition`, cancellation with `AbortSignal`
- [ ] `unwrap()` in components

### 9. Middleware (tut09)
- [ ] Middleware signature `store => next => action`
- [ ] Writing a logger middleware
- [ ] Where thunks fit in the middleware chain

### 10. Listener Middleware (tut10)
- [ ] `createListenerMiddleware`: reacting to actions (side effects)
- [ ] `take`, `condition`, `delay`, cancelling previous runs
- [ ] Why it replaces most **redux-saga** / **redux-observable** use cases

---

## 🔴 PART 4 — RTK QUERY (data fetching & caching)

### 11. RTK Query Basics (tut11)
- [ ] `createApi`, `fetchBaseQuery`, `baseUrl`
- [ ] Queries → auto-generated `useGetXQuery` hooks
- [ ] `isLoading` vs `isFetching`, `error`, `refetch`
- [ ] Adding `api.reducer` + `api.middleware` to the store

### 12. Mutations & Cache Invalidation (tut12)
- [ ] Mutations → `useAddXMutation`
- [ ] `providesTags` / `invalidatesTags` (automatic refetching)
- [ ] Cache lifetime: `keepUnusedDataFor`, polling, `refetchOnFocus`

### 13. Advanced RTK Query (tut13)
- [ ] Optimistic updates & pessimistic updates (`onQueryStarted`, `updateQueryData`)
- [ ] `transformResponse`, custom `baseQuery` (auth headers, token refresh)
- [ ] `injectEndpoints` (code-splitting an API)
- [ ] Infinite queries (`build.infiniteQuery`, RTK 2.6+)
- [ ] Streaming updates (WebSocket / SSE)
- [ ] RTK Query vs TanStack Query: honest comparison

---

## 🔴 PART 5 — ADVANCED PATTERNS & PERFORMANCE

### 14. Selectors & Memoization (tut14)
- [ ] `createSelector` (Reselect 5): input selectors → result function
- [ ] Why un-memoized derived data re-renders everything
- [ ] Selectors with arguments, `weakMapMemoize`
- [ ] Normalizing state shape (`byId` + `allIds`)

### 15. `createEntityAdapter` (tut15)
- [ ] Normalized CRUD helpers (`addOne`, `upsertMany`, `removeOne`, ...)
- [ ] Generated selectors (`selectAll`, `selectById`)
- [ ] Sorting with `sortComparer`

### 16. Scaling the Store (tut16)
- [ ] `combineSlices` + lazy-loaded slices (`inject`) for code splitting
- [ ] Persisting state (`redux-persist`, and its pitfalls)
- [ ] Serializable-state rule: no Dates, Maps, class instances, Promises

---

## 🔴 PART 6 — REDUX WITH NEXT.JS (App Router)

### 17. Redux in Next.js 15/16 (tut17)
- [ ] Why there must be **no global store** on the server (one store per request)
- [ ] `makeStore()` + `StoreProvider` client component with `useRef`
- [ ] Redux only in **Client Components**; Server Components don't use Redux
- [ ] Seeding the store from server-fetched data
- [ ] When Server Components + Server Actions remove the need for Redux

---

## 🔴 PART 7 — TESTING, BEST PRACTICES & INTERVIEW

### 18. Testing (tut18)
- [ ] Test reducers as pure functions
- [ ] Integration tests: real store + React Testing Library (`renderWithProviders`)
- [ ] Mock the network with **MSW** (not the store)

### 19. Best Practices & Anti-Patterns (tut19)
- [ ] Redux Style Guide (official): "Essential", "Strongly Recommended" rules
- [ ] Anti-patterns: putting form state or server data in slices, non-serializable values, giant selectors
- [ ] Model actions as **events** (`orderPlaced`), not setters (`setOrderStatus`)

### 20. Interview Questions (tut20)
- [ ] Redux vs Context (re-render behavior)
- [ ] How does Immer work? (Proxies + structural sharing)
- [ ] Implement `createStore`, `combineReducers`, thunk middleware from scratch
- [ ] Why must reducers be pure? Why serializable?
- [ ] RTK Query cache lifecycle explained

---

## 🏁 PART 8 — CAPSTONE PROJECT

### 21. Build It (tut21)
- [ ] Next.js app: auth slice + cart slice + RTK Query for products API
- [ ] Optimistic "add to cart", tag-based invalidation, DevTools debugging
- [ ] Tests with RTL + MSW
