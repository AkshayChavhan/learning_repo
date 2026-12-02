// express.Router: a mini-app for one area of the API, mounted at a prefix.
import express from 'express';
import { start, call } from './helpers.js';

// --- users router (normally its own file: routes/users.routes.js)
const users = express.Router();
users.get('/', (req, res) => res.json(['asha', 'ravi']));            // → GET /api/users
users.get('/:id', (req, res) => res.json({ user: req.params.id }));  // → GET /api/users/:id

// --- nested router: needs mergeParams to see :userId from the parent path
const posts = express.Router({ mergeParams: true });
posts.get('/', (req, res) => res.json({ postsOf: req.params.userId }));
users.use('/:userId/posts', posts);                                   // → /api/users/:userId/posts

// --- same router, two mount points (versioning)
const health = express.Router();
health.get('/', (req, res) => res.json({ status: 'ok', mountedAt: req.baseUrl }));

const app = express();
app.use('/api/users', users);
app.use('/api/v1/health', health);
app.use('/api/v2/health', health);

const { url, close } = await start(app);
for (const p of ['/api/users', '/api/users/42', '/api/users/42/posts', '/api/v1/health', '/api/v2/health']) await call(url, 'GET', p);
await close();
