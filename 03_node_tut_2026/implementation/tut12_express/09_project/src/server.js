// SERVER: the entry point — read config, start listening, handle shutdown.
import { app } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const server = app.listen(port, () => console.log(`Todo API on http://localhost:${port}`));

process.on('SIGTERM', () => server.close(() => process.exit(0)));   // graceful shutdown (tut04)
