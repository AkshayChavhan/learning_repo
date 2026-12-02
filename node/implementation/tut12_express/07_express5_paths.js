// Express 5 route-path syntax (path-to-regexp v8) — several Express 4 patterns changed!
import express from 'express';
import { start, call } from './helpers.js';

const app = express();
app.get('/files/*filepath', (req, res) => res.json({ filepath: req.params.filepath }));   // named wildcard (array of segments)
app.get('/users{/:id}', (req, res) => res.json({ id: req.params.id ?? 'ALL' }));           // optional segment with { }
app.get('/download/:name.:ext', (req, res) => res.json(req.params));                       // two params in one segment

for (const old of ['/old/*', '/old/:id?']) {
  try { app.get(old, () => {}); } catch (err) { console.log(`Express 4 syntax '${old}' → ${err.constructor.name}: ${err.message.split(';')[0]}`); }
}

const { url, close } = await start(app);
for (const p of ['/files/docs/2026/report.pdf', '/users', '/users/7', '/download/invoice.pdf']) await call(url, 'GET', p);
await close();
