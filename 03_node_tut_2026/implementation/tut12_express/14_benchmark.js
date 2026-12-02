// Throughput: raw node:http vs Express vs Express with 200 routes registered first.
// Each server runs in its OWN process; autocannon is the load generator (10s total).
import { fork } from 'node:child_process';
import { once } from 'node:events';
import autocannon from 'autocannon';

async function bench(kind, port) {
  const child = fork(new URL('./bench/servers.js', import.meta.url), [kind, String(port)]);
  await once(child, 'message');
  const result = await autocannon({ url: `http://localhost:${port}`, connections: 50, duration: 3 });
  child.kill();
  return Math.round(result.requests.average);
}

const results = [];
for (const [i, kind] of ['raw', 'express', 'express-200-routes'].entries()) {
  results.push([kind, await bench(kind, 4100 + i)]);
}
const base = results[0][1];
for (const [kind, rps] of results) console.log(`${kind.padEnd(20)} ${String(rps).padStart(7)} req/s  (${Math.round((rps / base) * 100)}% of raw)`);
