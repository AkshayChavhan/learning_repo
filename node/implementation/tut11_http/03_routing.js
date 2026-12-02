// Routing by hand: method + path → handler, with :params and query strings.
import { startServer } from './helpers.js';

const routes = [];
const route = (method, path, handler) => {
  // '/users/:id' → /^\/users\/(?<id>[^/]+)$/
  const pattern = new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$');
  routes.push({ method, pattern, handler });
};

route('GET', '/', (req, res) => send(res, 200, { home: true }));
route('GET', '/users/:id', (req, res, { params }) => send(res, 200, { userId: params.id }));
route('GET', '/users/:id/posts/:postId', (req, res, { params }) => send(res, 200, params));
route('GET', '/search', (req, res, { query }) => send(res, 200, { q: query.get('q'), page: Number(query.get('page') ?? 1), tags: query.getAll('tag') }));

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

const { url, close } = await startServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');   // never parse req.url by hand
  const samePath = routes.filter((r) => r.pattern.test(pathname));
  const match = samePath.find((r) => r.method === req.method);
  if (match) return match.handler(req, res, { params: pathname.match(match.pattern).groups ?? {}, query: searchParams });
  if (samePath.length) {                                                    // path exists, wrong method
    res.setHeader('Allow', samePath.map((r) => r.method).join(', '));
    return send(res, 405, { error: 'Method Not Allowed' });
  }
  send(res, 404, { error: `No route for ${req.method} ${pathname}` });
});

for (const [method, path] of [['GET', '/'], ['GET', '/users/42'], ['GET', '/users/7/posts/99'],
  ['GET', '/search?q=node%20js&page=2&tag=a&tag=b'], ['DELETE', '/users/42'], ['GET', '/nope']]) {
  const r = await fetch(url + path, { method });
  console.log(`${method.padEnd(6)} ${path.padEnd(38)} → ${r.status} ${await r.text()}${r.headers.get('allow') ? '  Allow: ' + r.headers.get('allow') : ''}`);
}
await close();
