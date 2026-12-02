// The SAME tiny API in raw node:http (tut11) vs Express.
import http from 'node:http';
import express from 'express';
import { start, call } from './helpers.js';

// --- raw node:http ---
const raw = http.createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://x');
  const m = pathname.match(/^\/users\/([^/]+)$/);
  if (req.method === 'GET' && m) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ id: m[1], fields: searchParams.get('fields') }));
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

// --- Express ---
const app = express();
app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id, fields: req.query.fields });   // sets status 200 + Content-Type + JSON.stringify
});

for (const [label, server] of [['raw http', raw], ['express', app]]) {
  const { url, close } = await start(server);
  console.log(`--- ${label}`);
  await call(url, 'GET', '/users/42?fields=name');
  await call(url, 'GET', '/nope');
  await close();
}
