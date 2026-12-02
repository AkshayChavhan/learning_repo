// Exercise the layered Todo API (09_project/) end to end.
import { app } from './09_project/src/app.js';
import { start, call } from './helpers.js';

const { url, close } = await start(app);
await call(url, 'POST', '/api/todos', { title: 'Learn Router' });
await call(url, 'POST', '/api/todos', { title: 'Learn layers' });
await call(url, 'POST', '/api/todos', { title: 'x' });
await call(url, 'GET', '/api/todos');
await call(url, 'PATCH', '/api/todos/1/complete');
await call(url, 'PATCH', '/api/todos/1/complete');
await call(url, 'DELETE', '/api/todos/2');
await call(url, 'GET', '/api/todos/2');
await call(url, 'GET', '/api/nothing');
await close();
