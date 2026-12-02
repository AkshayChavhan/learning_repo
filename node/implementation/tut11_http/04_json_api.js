// A small in-memory REST API with safe JSON body parsing (size limit, content-type, bad JSON).
import { startServer } from './helpers.js';

const MAX_BODY = 1024 * 10;                                   // 10 KB
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function readJson(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Expected application/json');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {                            // req is a Readable stream
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'Body too large');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }   // concat BEFORE decoding (tut09)
  catch { throw new HttpError(400, 'Invalid JSON'); }
}

const todos = new Map();
let nextId = 1;
const send = (res, status, body) => {
  res.writeHead(status, body === undefined ? {} : { 'Content-Type': 'application/json' });
  res.end(body === undefined ? undefined : JSON.stringify(body));
};

const { url, close } = await startServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x');
    const id = Number(pathname.match(/^\/todos\/(\d+)$/)?.[1]);

    if (pathname === '/todos' && req.method === 'GET') return send(res, 200, [...todos.values()]);
    if (pathname === '/todos' && req.method === 'POST') {
      const { title } = await readJson(req);
      if (typeof title !== 'string' || !title.trim()) throw new HttpError(422, '"title" is required');
      const todo = { id: nextId++, title, done: false };
      todos.set(todo.id, todo);
      res.setHeader('Location', `/todos/${todo.id}`);
      return send(res, 201, todo);
    }
    if (id && !todos.has(id)) throw new HttpError(404, `Todo ${id} not found`);
    if (id && req.method === 'GET') return send(res, 200, todos.get(id));
    if (id && req.method === 'PATCH') {
      const patch = await readJson(req);
      const updated = { ...todos.get(id), ...('done' in patch ? { done: Boolean(patch.done) } : {}) };
      todos.set(id, updated);
      return send(res, 200, updated);
    }
    if (id && req.method === 'DELETE') { todos.delete(id); return send(res, 204); }
    throw new HttpError(404, 'Not Found');
  } catch (err) {
    const status = err.status ?? 500;
    if (status === 500) console.error('  [server] unexpected:', err);
    send(res, status, { error: status === 500 ? 'Internal Server Error' : err.message });  // never leak stacks
  }
});

const call = async (method, path, body, headers = { 'Content-Type': 'application/json' }) => {
  const r = await fetch(url + path, { method, headers, body: typeof body === 'string' ? body : body && JSON.stringify(body) });
  const text = await r.text();
  console.log(`${method.padEnd(6)} ${path.padEnd(9)} → ${r.status} ${text}`);
};
await call('POST', '/todos', { title: 'Learn http module' });
await call('POST', '/todos', { title: 'Learn Express' });
await call('GET', '/todos');
await call('PATCH', '/todos/1', { done: true });
await call('DELETE', '/todos/2');
await call('GET', '/todos/2');
await call('POST', '/todos', '{ bad json');
await call('POST', '/todos', { title: '' });
await call('POST', '/todos', 'title=x', { 'Content-Type': 'application/x-www-form-urlencoded' });
await call('POST', '/todos', { title: 'x'.repeat(20_000) });
await close();
