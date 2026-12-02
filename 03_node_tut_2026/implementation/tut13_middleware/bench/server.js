// node bench/server.js <middlewareCount> <port>
import express from 'express';
const [count, port] = process.argv.slice(2).map(Number);
const app = express();
for (let i = 0; i < count; i++) app.use((req, res, next) => next());   // no-op middleware
app.get('/', (req, res) => res.json({ ok: true }));
app.listen(port, () => process.send('ready'));
