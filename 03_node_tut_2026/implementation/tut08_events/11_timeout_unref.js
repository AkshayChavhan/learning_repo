// Gotcha: AbortSignal.timeout() does NOT keep the process alive (its timer is unref'd).
// If nothing else is pending, Node exits before the timeout fires → exit code 13.
import { EventEmitter, once } from 'node:events';

const e = new EventEmitter();
try {
  await once(e, 'never', { signal: AbortSignal.timeout(50) });
} catch (err) {
  console.log('never printed:', err.name);
}
