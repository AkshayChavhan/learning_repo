// STEP 3 — Client Component that creates the store ONCE and provides it.
'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '../lib/store';

export default function StoreProvider({ children }) {
  const storeRef = useRef(null);
  if (!storeRef.current) {
    storeRef.current = makeStore(); // runs only on the first render
  }
  return <Provider store={storeRef.current}>{children}</Provider>;
}
