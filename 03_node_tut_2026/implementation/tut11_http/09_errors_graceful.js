// Production basics: catch handler errors → 500, port-in-use errors, graceful shutdown.
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

// 1. Wrap async handlers so a thrown error becomes a 500 (instead of a hung request / crash)
const safe = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (err) {
    console.error(`  [server] ${req.method} ${req.url} failed: ${err.message}`);   // log details server-side
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error' }));                   // generic message to client
  }
};

const server = http.createServer(safe(async (req, res) => {
  if (req.url === '/boom') throw new Error('db connection lost');
  if (req.url === '/slow') await sleep(300);
  res.end(`ok ${req.url}`);
}));
await new Promise((r) => server.listen(0, r));
const { port } = server.address();
const url = `http://localhost:${port}`;

const r = await fetch(`${url}/boom`);
console.log('1. /boom →', r.status, await r.text());

// 2. 'error' on the server (e.g. port already taken) — tut08: always listen for 'error'
const second = http.createServer();
second.on('error', (err) => console.log('2. second server on same port →', err.code));
second.listen(port);
await sleep(50);

// 3. Graceful shutdown: stop accepting, let in-flight requests finish, then exit
const inFlight = fetch(`${url}/slow`).then((res) => res.text());
await sleep(50);
console.log('3. SIGTERM-style shutdown starts while /slow is in flight…');
server.close(() => console.log('3. server closed: all requests finished'));
server.closeIdleConnections();                     // drop idle keep-alive sockets now
console.log('3. in-flight request still completed →', await inFlight);
try { await fetch(`${url}/new`); } catch (e) { console.log('3. new request after close →', e.cause?.code); }
