// APP: build & configure Express. NO app.listen() here → tests can import the app (tut21).
import express from 'express';
import { todoRoutes } from './routes/todo.routes.js';

export const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/todos', todoRoutes);

// JSON 404 for anything no route matched (instead of Express's HTML page)
app.use((req, res) => res.status(404).json({ error: `Cannot ${req.method} ${req.path}` }));

// Error handler (4 args) — Express 5 forwards rejected async handlers here automatically (tut13/14)
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status === 500) console.error('  [server] unexpected error:', err);
  res.status(status).json({ error: status === 500 ? 'Internal Server Error' : err.message });
});
