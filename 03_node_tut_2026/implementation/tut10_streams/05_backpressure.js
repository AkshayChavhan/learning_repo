// BACKPRESSURE: a fast producer must slow down for a slow consumer.
import { Writable } from 'node:stream';
import { once } from 'node:events';

const slowDisk = () => new Writable({
  highWaterMark: 16 * 1024,                                 // buffer limit: 16 KB
  write(chunk, _enc, done) { setTimeout(done, 1); },        // "slow" consumer: 1ms per chunk
});
const chunk = Buffer.alloc(1024);                           // 1 KB
const N = 2000;

// ❌ Ignoring write()'s return value → everything piles up in memory
let w = slowDisk();
let peak = 0;
for (let i = 0; i < N; i++) { w.write(chunk); peak = Math.max(peak, w.writableLength); }
console.log(`❌ ignore backpressure: buffered up to ${(peak / 1024).toFixed(0)} KB in memory`);
w.end(); await once(w, 'finish');

// ✅ Respect it: when write() returns false, wait for 'drain'
w = slowDisk();
peak = 0;
let pauses = 0;
for (let i = 0; i < N; i++) {
  const ok = w.write(chunk);
  peak = Math.max(peak, w.writableLength);
  if (!ok) { pauses++; await once(w, 'drain'); }
}
console.log(`✅ respect backpressure: buffered at most ${(peak / 1024).toFixed(0)} KB, paused ${pauses} times`);
w.end(); await once(w, 'finish');
console.log('(pipeline() and for-await handle this for you automatically)');
