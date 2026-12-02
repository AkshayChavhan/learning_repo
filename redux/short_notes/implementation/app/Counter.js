// STEP 5 — Use Redux in a Client Component: read with useSelector, change with useDispatch.
'use client';

import { useDispatch, useSelector } from 'react-redux';
import { decremented, incremented, incrementedBy, reset, selectCount } from '../lib/counterSlice';

export default function Counter() {
  const count = useSelector(selectCount); // re-renders only when this value changes
  const dispatch = useDispatch();

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={() => dispatch(decremented())}>-1</button>{' '}
      <button onClick={() => dispatch(incremented())}>+1</button>{' '}
      <button onClick={() => dispatch(incrementedBy(5))}>+5</button>{' '}
      <button onClick={() => dispatch(reset())}>Reset</button>
    </div>
  );
}
