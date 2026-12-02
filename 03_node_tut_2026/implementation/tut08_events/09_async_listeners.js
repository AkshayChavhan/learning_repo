// emit() does NOT await async listeners, and their rejections are NOT 'error' events by default.
import { EventEmitter } from 'node:events';

process.on('unhandledRejection', (r) => console.log('⚠️  unhandledRejection:', r.message, '(emitter never saw it)'));

const plain = new EventEmitter();
plain.on('error', (e) => console.log('plain error listener:', e.message));
plain.on('job', async () => { await null; throw new Error('async listener failed'); });
plain.emit('job');
console.log('emit returned immediately — it did not wait for the async listener');

await new Promise((r) => setTimeout(r, 10));

// ✅ captureRejections: rejected async listeners are routed to the 'error' event
const safe = new EventEmitter({ captureRejections: true });
safe.on('error', (e) => console.log('✅ captured to error event:', e.message));
safe.on('job', async () => { await null; throw new Error('async listener failed'); });
safe.emit('job');
