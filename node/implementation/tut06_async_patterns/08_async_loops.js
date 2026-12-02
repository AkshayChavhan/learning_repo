// forEach does NOT wait for async callbacks. Use for...of (sequential) or map + Promise.all (parallel).
import { okAfter } from './fake_api.js';
const ids = [1, 2, 3];

let start = Date.now();
ids.forEach(async (id) => {
  await okAfter(100, id);
  console.log(`  forEach finished ${id}`);
});
console.log(`forEach: "done" after ${Date.now() - start}ms ❌ (nothing finished yet)`);
await okAfter(150);                                    // let them finish for the demo

start = Date.now();
for (const id of ids) await okAfter(100, id);          // one at a time
console.log(`for...of (sequential): ${Date.now() - start}ms`);

start = Date.now();
await Promise.all(ids.map((id) => okAfter(100, id)));   // all at once
console.log(`map + Promise.all (parallel): ${Date.now() - start}ms`);

start = Date.now();
const results = [];
for (const id of ids) results.push(await okAfter(100, id * 10)); // when order/rate limits matter
console.log('sequential results:', results);
