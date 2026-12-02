// What does each global middleware cost? 0 vs 20 vs 100 no-op middleware (autocannon, separate process).
import { fork } from 'node:child_process';
import { once } from 'node:events';
import autocannon from 'autocannon';

const results = [];
for (const [i, count] of [0, 20, 100].entries()) {
  const child = fork(new URL('./bench/server.js', import.meta.url), [String(count), String(4200 + i)]);
  await once(child, 'message');
  const r = await autocannon({ url: `http://localhost:${4200 + i}`, connections: 50, duration: 3 });
  child.kill();
  results.push([count, Math.round(r.requests.average)]);
}
for (const [count, rps] of results) console.log(`${String(count).padStart(3)} no-op middleware → ${String(rps).padStart(6)} req/s (${Math.round((rps / results[0][1]) * 100)}%)`);
