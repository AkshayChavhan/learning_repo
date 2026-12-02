// Built-in fetch as an HTTP CLIENT: JSON, errors, timeouts, streaming.
import { startServer } from './helpers.js';
import { setTimeout as sleep } from 'node:timers/promises';

const { url, close } = await startServer(async (req, res) => {
  if (req.url === '/user') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"name":"Asha"}'); }
  if (req.url === '/echo') {
    const body = Buffer.concat(await Array.fromAsync(req)).toString();
    res.writeHead(201, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ youSent: JSON.parse(body), auth: req.headers.authorization }));
  }
  if (req.url === '/slow') { await sleep(2000); return res.end('finally'); }
  res.writeHead(500); res.end('server exploded');
});

// 1. GET JSON
const r1 = await fetch(`${url}/user`);
console.log('1. GET  →', r1.status, await r1.json());

// 2. POST JSON with headers
const r2 = await fetch(`${url}/echo`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token123' },
  body: JSON.stringify({ title: 'hi' }),
});
console.log('2. POST →', r2.status, await r2.json());

// 3. ⚠️ fetch does NOT throw on 4xx/5xx — check res.ok yourself
const r3 = await fetch(`${url}/broken`);
console.log('3. 500  → no exception! res.ok =', r3.ok, '| status', r3.status);

// 4. It DOES throw on network errors (server down, DNS, refused)
try { await fetch('http://127.0.0.1:59999/'); } catch (e) { console.log('4. network error → TypeError:', e.message, '| cause:', e.cause?.code); }

// 5. Timeout
try { await fetch(`${url}/slow`, { signal: AbortSignal.timeout(300) }); } catch (e) { console.log('5. timeout →', e.name); }

// 6. A reusable helper (what libraries like ky/axios do for you)
async function getJson(path, { timeout = 5000, ...opts } = {}) {
  const res = await fetch(url + path, { ...opts, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} for ${path}`, { cause: await res.text() });
  return res.json();
}
try { await getJson('/broken'); } catch (e) { console.log('6. helper →', e.message, '| body:', e.cause); }
await close();
