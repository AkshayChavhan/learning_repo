// Concurrency limit: run MANY async tasks, but at most N at a time (APIs, DB pools, rate limits).
import { setTimeout as sleep } from 'node:timers/promises';

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;                       // safe: JS is single-threaded, no race here
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let inFlight = 0, maxInFlight = 0;
const task = async (n) => {
  inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
  await sleep(100);
  inFlight--;
  return n * n;
};

const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
for (const limit of [1, 3, 10]) {
  maxInFlight = 0;
  const start = Date.now();
  const out = await mapLimit(items, limit, task);
  console.log(`limit ${String(limit).padStart(2)} → ${String(Date.now() - start).padStart(4)}ms, max in flight ${maxInFlight}, results ${out.slice(0, 4)}…`);
}
