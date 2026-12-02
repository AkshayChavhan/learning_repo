// Auth middleware: authenticate (WHO are you? → 401) then authorize (are you ALLOWED? → 403).
import express from 'express';
import { start } from './helpers.js';

const TOKENS = { 'tok-asha': { id: 1, name: 'Asha', role: 'admin' }, 'tok-ravi': { id: 2, name: 'Ravi', role: 'user' } };

function authenticate(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  const user = scheme === 'Bearer' ? TOKENS[token] : undefined;       // real apps: verify a JWT/session (tut16)
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  req.user = user;                                                    // ← available to everything after
  next();
}

const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ error: `Requires role: ${roles.join(' or ')}` });

const app = express();
app.get('/public', (req, res) => res.json({ open: true }));

const api = express.Router();
api.use(authenticate);                                               // protects EVERY route in this router
api.get('/me', (req, res) => res.json(req.user));
api.delete('/users/:id', authorize('admin'), (req, res) => res.json({ deleted: req.params.id, by: req.user.name }));
app.use('/api', api);

const { url, close } = await start(app);
for (const [method, path, token] of [['GET', '/public'], ['GET', '/api/me'], ['GET', '/api/me', 'tok-ravi'],
  ['DELETE', '/api/users/9', 'tok-ravi'], ['DELETE', '/api/users/9', 'tok-asha'], ['GET', '/api/me', 'tok-fake']]) {
  const r = await fetch(url + path, { method, headers: token ? { Authorization: `Bearer ${token}` } : {} });
  console.log(`${method.padEnd(6)} ${path.padEnd(13)} token=${(token ?? '-').padEnd(9)} → ${r.status} ${await r.text()}`);
}
await close();
