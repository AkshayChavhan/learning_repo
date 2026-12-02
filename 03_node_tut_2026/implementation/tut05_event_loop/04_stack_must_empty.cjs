// Callbacks only run when the call stack is EMPTY. A 0ms timer waits for a 300ms loop.
const start = Date.now();
setTimeout(() => console.log(`timer(0) actually ran after ${Date.now() - start}ms`), 0);

const end = Date.now() + 300;
while (Date.now() < end) {}          // the stack is busy for 300ms
console.log('sync loop done');
