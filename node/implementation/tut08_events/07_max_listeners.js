// Memory-leak warning: more than 10 listeners for one event (default limit).
import { EventEmitter } from 'node:events';

const bus = new EventEmitter();

// Classic leak: adding a listener on EVERY request and never removing it
function handleRequest(id) {
  bus.on('config-changed', () => console.log(`request ${id} saw change`));
}
for (let i = 1; i <= 11; i++) handleRequest(i);
console.log('listeners:', bus.listenerCount('config-changed'));

// Fix A: remove listeners when done (off / once / AbortSignal)
// Fix B: if many listeners are legit, raise the limit explicitly
const hub = new EventEmitter();
hub.setMaxListeners(50);
for (let i = 0; i < 20; i++) hub.on('tick', () => {});
console.log('hub with setMaxListeners(50): 20 listeners, no warning');

// Fix C: tie the listener's lifetime to an AbortSignal (e.g. "until this request ends")
const ac = new AbortController();
const onChange = () => {};
bus.on('config-changed', onChange);
ac.signal.addEventListener('abort', () => bus.off('config-changed', onChange), { once: true });
console.log('before abort:', bus.listenerCount('config-changed'));
ac.abort();
console.log('after abort :', bus.listenerCount('config-changed'));
