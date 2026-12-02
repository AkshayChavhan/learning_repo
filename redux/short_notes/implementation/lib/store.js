// STEP 2 — A store FACTORY, not a global store.
// On the server, a module-level store would be shared by every request
// (user A's data could leak to user B). So we create one store per request/browser tab.
import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './counterSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      counter: counterReducer, // state.counter
    },
    // Thunk middleware + dev checks + Redux DevTools are included by default.
  });
