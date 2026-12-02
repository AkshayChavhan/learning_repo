// Routing: app.METHOD(path, handler). First matching route wins (top → bottom).
import express from 'express';
import { start, call } from './helpers.js';

const app = express();
app.get('/products', (req, res) => res.json(['keyboard', 'mouse']));
app.post('/products', (req, res) => res.status(201).json({ created: true }));
app.put('/products/:id', (req, res) => res.json({ replaced: req.params.id }));
app.patch('/products/:id', (req, res) => res.json({ updated: req.params.id }));
app.delete('/products/:id', (req, res) => res.sendStatus(204));

app.route('/cart')                                   // same path, several methods
  .get((req, res) => res.json({ items: [] }))
  .post((req, res) => res.status(201).json({ added: true }));

app.all('/ping', (req, res) => res.send(`pong (${req.method})`));   // any method

const { url, close } = await start(app);
for (const [m, p] of [['GET', '/products'], ['POST', '/products'], ['PUT', '/products/7'], ['PATCH', '/products/7'],
  ['DELETE', '/products/7'], ['GET', '/cart'], ['POST', '/cart'], ['PUT', '/ping'], ['DELETE', '/cart']]) {
  await call(url, m, p);
}
await close();
