// Await events: events.once (one event) and events.on (async iterator over many).
import { EventEmitter, once, on } from 'node:events';

const sensor = new EventEmitter();
const keepAlive = setInterval(() => {}, 1000);   // AbortSignal.timeout() is unref'd → see 11_timeout_unref.js

// 1. once + timeout
setTimeout(() => sensor.emit('ready', 'v2.1'), 20);
const [version] = await once(sensor, 'ready', { signal: AbortSignal.timeout(500) });
console.log('1. ready, firmware', version);

try {
  await once(sensor, 'never', { signal: AbortSignal.timeout(50) });
} catch (err) {
  console.log('1. once timed out →', err.name);
}

// 2. on: treat a stream of events like a for-await loop
let n = 0;
const id = setInterval(() => sensor.emit('reading', 20 + n++), 10);
const ac = new AbortController();
try {
  for await (const [temp] of on(sensor, 'reading', { signal: ac.signal })) {
    console.log('2. reading', temp);
    if (temp >= 22) ac.abort();                    // stop listening
  }
} catch (err) {
  if (err.name !== 'AbortError') throw err;
}
clearInterval(id);
console.log('2. stopped; listeners left:', sensor.listenerCount('reading'));
clearInterval(keepAlive);
