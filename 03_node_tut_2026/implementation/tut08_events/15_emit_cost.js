// Performance: emit() is a plain synchronous loop — cheap, but a slow listener blocks everyone.
import { EventEmitter } from 'node:events';

const e = new EventEmitter();
let sum = 0;
e.on('n', (x) => { sum += x; });

let t = performance.now();
for (let i = 0; i < 1_000_000; i++) e.emit('n', i);
console.log(`1M emits, 1 listener: ${(performance.now() - t).toFixed(0)}ms`);

e.on('n', () => { const end = performance.now() + 0.002; while (performance.now() < end); }); // 2µs of work
t = performance.now();
for (let i = 0; i < 100_000; i++) e.emit('n', i);
console.log(`100k emits with a 2µs "slow" listener: ${(performance.now() - t).toFixed(0)}ms (blocks the loop the whole time)`);
