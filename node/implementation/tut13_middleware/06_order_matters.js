// ORDER = behaviour. Four real bugs caused only by registering middleware in the wrong place.
import express from 'express';
import { start, call } from './helpers.js';

const auth = (req, res, next) => (req.get('authorization') === 'Bearer good' ? next() : res.status(401).json({ error: 'login required' }));

// Bug 1: body parser AFTER the route → req.body undefined
const a = express();
a.post('/users', (req, res) => res.json({ body: req.body ?? 'undefined' }));
a.use(express.json());

// Bug 2: auth AFTER the route → the route is unprotected
const b = express();
b.get('/admin/secret', (req, res) => res.json({ secret: 42 }));
b.use(auth);

// Bug 3: 404 catch-all BEFORE the routes → everything is 404
const c = express();
c.use((req, res) => res.status(404).json({ error: 'not found' }));
c.get('/health', (req, res) => res.json({ ok: true }));

// ✅ Correct order: parsers/security → auth → routes → 404 → error handler
const good = express();
good.use(express.json());
good.use('/admin', auth);
good.post('/users', (req, res) => res.json({ body: req.body }));
good.get('/admin/secret', (req, res) => res.json({ secret: 42 }));
good.get('/health', (req, res) => res.json({ ok: true }));
good.use((req, res) => res.status(404).json({ error: 'not found' }));

for (const [label, app, method, path, body] of [
  ['bug 1 parser after route', a, 'POST', '/users', { name: 'Asha' }],
  ['bug 2 auth after route', b, 'GET', '/admin/secret'],
  ['bug 3 404 first', c, 'GET', '/health'],
  ['✅ good: body', good, 'POST', '/users', { name: 'Asha' }],
  ['✅ good: admin no token', good, 'GET', '/admin/secret'],
  ['✅ good: health', good, 'GET', '/health'],
]) {
  const { url, close } = await start(app);
  process.stdout.write(`${label.padEnd(26)} `);
  await call(url, method, path, body);
  await close();
}
