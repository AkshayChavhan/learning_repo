// Sync first → then microtasks (promises) → then macrotasks (timers).
console.log('1. sync: start');

setTimeout(() => console.log('4. macrotask: setTimeout 0'), 0);

Promise.resolve().then(() => console.log('3. microtask: promise.then'));

console.log('2. sync: end');
