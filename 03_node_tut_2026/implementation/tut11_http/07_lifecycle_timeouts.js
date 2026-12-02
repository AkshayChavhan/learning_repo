// Request lifecycle: 'finish' vs 'close' (client gave up), and server timeouts.
import { startServer } from './helpers.js';
import { setTimeout as sleep } from 'node:timers/promises';

const { server, url, close } = await startServer(async (req, res) => {
  const ac = new AbortController();
  res.on('close', () => {
    if (!res.writableFinished) { console.log(`  [server] ${req.url}: client disconnected early → abort work`); ac.abort(); }
  });
  res.on('finish', () => console.log(`  [server] ${req.url}: response fully sent`));
  try {
    if (req.url === '/slow') await sleep(1000, null, { signal: ac.signal });   // e.g. a DB query with a signal
    res.end('done');
  } catch (err) {
    if (err.name !== 'AbortError') throw err;                                 // stop wasting CPU/DB on a dead request
  }
});

await fetch(`${url}/fast`).then((r) => r.text());
try { await fetch(`${url}/slow`, { signal: AbortSignal.timeout(100) }); } catch { console.log('client: gave up after 100ms'); }
await sleep(50);

console.log('server timeouts (defaults):', {
  requestTimeout: server.requestTimeout,     // whole request must arrive within (ms)
  headersTimeout: server.headersTimeout,     // headers must arrive within (slowloris protection)
  keepAliveTimeout: server.keepAliveTimeout, // idle keep-alive socket closed after
});
await close();
