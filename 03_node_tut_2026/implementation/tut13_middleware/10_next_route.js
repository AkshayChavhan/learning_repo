// next('route') skips the REST of this route's handlers and jumps to the next matching route.
import express from 'express';
import { start, call } from './helpers.js';

const app = express();
app.get('/users/:id',
  (req, res, next) => (req.params.id === 'me' ? next('route') : next()),   // "me" → skip to the other route
  (req, res) => res.json({ handler: 'by id', id: req.params.id }));
app.get('/users/:id', (req, res) => res.json({ handler: 'current user' }));

// next('router') exits the whole router back to the app
const beta = express.Router();
beta.use((req, res, next) => (req.query.beta ? next() : next('router')));
beta.get('/feature', (req, res) => res.json({ version: 'beta' }));
app.use(beta);
app.get('/feature', (req, res) => res.json({ version: 'stable' }));

const { url, close } = await start(app);
for (const p of ['/users/42', '/users/me', '/feature', '/feature?beta=1']) await call(url, 'GET', p);
await close();
