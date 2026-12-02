// The 3 places input comes from: req.params (path), req.query (?query), req.body (JSON body).
import express from 'express';
import { start, call } from './helpers.js';

const app = express();
app.use(express.json());                              // parse JSON bodies → req.body (without it: undefined)

app.get('/users/:userId/orders/:orderId', (req, res) => {
  res.json({ params: req.params, types: typeof req.params.userId });   // always strings!
});

app.get('/search', (req, res) => {
  res.json({ query: req.query });                     // ?q=node&page=2&tag=a&tag=b
});

app.post('/users', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
  res.status(201).json({ id: 1, name, email });
});

app.get('/headers', (req, res) => res.json({ auth: req.get('authorization') ?? null, ip: req.ip, path: req.path, host: req.hostname }));

const { url, close } = await start(app);
await call(url, 'GET', '/users/42/orders/7');
await call(url, 'GET', '/search?q=node&page=2&tag=a&tag=b');
await call(url, 'POST', '/users', { name: 'Asha', email: 'asha@example.com' });
await call(url, 'POST', '/users', { name: 'Asha' });
await call(url, 'GET', '/headers');
await close();
