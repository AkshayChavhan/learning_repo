// Route ORDER matters: the first match wins. Specific routes before :param routes.
import express from 'express';
import { start, call } from './helpers.js';

const buggy = express.Router();
buggy.get('/users/:id', (req, res) => res.json({ route: ':id', id: req.params.id }));
buggy.get('/users/me', (req, res) => res.json({ route: 'me' }));          // never reached!

const fixed = express.Router();
fixed.get('/users/me', (req, res) => res.json({ route: 'me' }));          // specific first
fixed.get('/users/:id', (req, res) => res.json({ route: ':id', id: req.params.id }));

const app = express();
app.use('/buggy', buggy);
app.use('/fixed', fixed);
const { url, close } = await start(app);
await call(url, 'GET', '/buggy/users/me');
await call(url, 'GET', '/fixed/users/me');
await call(url, 'GET', '/fixed/users/42');
await close();
