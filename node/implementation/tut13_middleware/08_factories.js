// Middleware FACTORIES: a function that takes options and RETURNS a middleware (like express.json({ limit })).
import express from 'express';
import { start, call } from './helpers.js';

const requireFields = (...fields) => (req, res, next) => {
  const missing = fields.filter((f) => req.body?.[f] === undefined);
  if (missing.length) return res.status(400).json({ error: `missing: ${missing.join(', ')}` });
  next();
};

const timeout = (ms) => (req, res, next) => {
  const timer = setTimeout(() => { if (!res.headersSent) res.status(503).json({ error: `timed out after ${ms}ms` }); }, ms);
  res.on('finish', () => clearTimeout(timer));
  res.on('close', () => clearTimeout(timer));
  next();
};

const cacheFor = (seconds) => (req, res, next) => { res.set('Cache-Control', `public, max-age=${seconds}`); next(); };

const app = express();
app.use(express.json());
app.post('/users', requireFields('name', 'email'), (req, res) => res.status(201).json(req.body));
app.get('/slow', timeout(100), async (req, res) => { await new Promise((r) => setTimeout(r, 300)); if (!res.headersSent) res.json({ ok: true }); });
app.get('/catalog', cacheFor(3600), (req, res) => res.json(['a', 'b']));

const { url, close } = await start(app);
await call(url, 'POST', '/users', { name: 'Asha', email: 'a@x.com' });
await call(url, 'POST', '/users', { name: 'Asha' });
await call(url, 'GET', '/slow');
const r = await call(url, 'GET', '/catalog');
console.log('  Cache-Control:', r.headers.get('cache-control'));
await close();
