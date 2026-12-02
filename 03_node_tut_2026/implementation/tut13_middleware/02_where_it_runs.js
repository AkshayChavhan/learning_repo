// Three scopes: global (app.use), path (app.use('/admin', …)), route-level (app.get(path, mw, handler)).
import express from 'express';
import { start, call } from './helpers.js';

const tag = (name) => (req, res, next) => { (req.ran ??= []).push(name); next(); };
const app = express();

app.use(tag('global'));                              // every request
app.use('/admin', tag('admin-only'));                // only paths starting with /admin
app.get('/public', (req, res) => res.json(req.ran));
app.get('/admin/stats', (req, res) => res.json(req.ran));
app.get('/orders', tag('route-level A'), tag('route-level B'), (req, res) => res.json(req.ran));   // just this route

const { url, close } = await start(app);
for (const p of ['/public', '/admin/stats', '/orders']) await call(url, 'GET', p);
await close();
