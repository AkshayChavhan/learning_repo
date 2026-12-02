// One server per process (started by 14_benchmark.js): node bench/servers.js <kind> <port>
import http from 'node:http';
import express from 'express';

const [kind, port] = process.argv.slice(2);
let server;
if (kind === 'raw') {
  const payload = JSON.stringify({ hello: 'world' });
  server = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(payload); });
} else {
  const app = express();
  if (kind === 'express-200-routes') for (let i = 0; i < 200; i++) app.get(`/route${i}/:id`, (req, res) => res.end());
  app.get('/', (req, res) => res.json({ hello: 'world' }));
  server = app;
}
server.listen(Number(port), () => process.send?.('ready'));
