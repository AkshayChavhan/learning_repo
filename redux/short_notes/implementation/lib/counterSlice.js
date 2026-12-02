// STEP 1 — A slice = state + reducers + auto-generated actions, in one place.
import { createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter', // action types become 'counter/incremented', ...
  initialState: { value: 0 },
  reducers: {
    // Looks like mutation, but Immer turns it into an immutable update.
    incremented: (state) => {
      state.value += 1;
    },
    decremented: (state) => {
      state.value -= 1;
    },
    incrementedBy: (state, action) => {
      state.value += action.payload;
    },
    reset: () => ({ value: 0 }), // or return a brand-new state
  },
  selectors: {
    selectCount: (state) => state.value, // receives this slice's state
  },
});

export const { incremented, decremented, incrementedBy, reset } = counterSlice.actions;
export const { selectCount } = counterSlice.selectors;
export default counterSlice.reducer;
