// Under the hood: an Express app is an ordered LIST of layers. Each request walks it top → bottom.
import express from 'express';
import { start } from './helpers.js';

const app = express();
const trace = (name) => (req, res, next) => { req.visited.push(name); next(); };

app.use((req, res, next) => { req.visited = ['start']; next(); });
app.use(trace('logger'));
app.get('/a', trace('GET /a handler 1'), (req, res) => res.json(req.visited.concat('GET /a handler 2 → respond')));
app.use('/api', trace('/api middleware'));
app.get('/api/b', (req, res) => res.json(req.visited.concat('GET /api/b → respond')));
app.use((req, res) => res.status(404).json(req.visited.concat('404 catch-all')));

console.log('layer stack:');
for (const layer of app.router.stack) {
  const what = layer.route ? `route ${Object.keys(layer.route.methods).join(',').toUpperCase()} ${layer.route.path}` : `middleware ${layer.name}`;
  console.log('  •', what);
}

const { url, close } = await start(app);
for (const p of ['/a', '/api/b', '/zzz']) console.log(`GET ${p.padEnd(7)} visited →`, (await (await fetch(url + p)).json()).join(' → '));
await close();
