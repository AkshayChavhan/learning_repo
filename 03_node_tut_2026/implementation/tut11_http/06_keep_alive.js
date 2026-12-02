// Connection reuse: opening a TCP connection costs time. Keep-alive reuses it.
import http from 'node:http';
import { startServer } from './helpers.js';

const { server, url, close } = await startServer((req, res) => res.end('ok'));
let connections = 0;
server.on('connection', () => connections++);

async function hit(agent, n) {
  connections = 0;
  const t = performance.now();
  for (let i = 0; i < n; i++) {
    await new Promise((resolve, reject) => {
      http.get(url, { agent }, (res) => { res.resume(); res.on('end', resolve); }).on('error', reject);
    });
  }
  return { ms: (performance.now() - t).toFixed(0), connections };
}

const noReuse = await hit(new http.Agent({ keepAlive: false }), 200);
const reuse = await hit(new http.Agent({ keepAlive: true, maxSockets: 10 }), 200);
console.log(`keepAlive: false → 200 requests, ${noReuse.connections} TCP connections, ${noReuse.ms}ms`);
console.log(`keepAlive: true  → 200 requests, ${reuse.connections} TCP connection(s), ${reuse.ms}ms`);
console.log('(fetch & Node 19+ http.globalAgent keep connections alive by default)');
await close();
