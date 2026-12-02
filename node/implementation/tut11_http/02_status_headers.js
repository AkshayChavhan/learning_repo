// Status codes & headers in practice.
import { startServer } from './helpers.js';

const { url, close } = await startServer((req, res) => {
  switch (req.url) {
    case '/ok':       res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"ok":true}');
    case '/created':  res.writeHead(201, { Location: '/items/42' }); return res.end();
    case '/empty':    res.writeHead(204); return res.end();                                  // no body allowed
    case '/old':      res.writeHead(301, { Location: '/ok' }); return res.end();             // permanent redirect
    case '/cookie':   res.writeHead(200, { 'Set-Cookie': ['session=abc; HttpOnly; Secure; SameSite=Lax; Path=/', 'theme=dark; Path=/'] }); return res.end('cookies set');
    case '/cached':   res.writeHead(200, { 'Cache-Control': 'public, max-age=3600', ETag: '"v1"' }); return res.end('cache me');
    case '/crash':    throw new Error('bug');                                                 // see 10_errors_graceful.js
    default:          res.writeHead(404); return res.end('Not Found');
  }
});

for (const path of ['/ok', '/created', '/empty', '/old', '/cookie', '/cached', '/nope']) {
  const r = await fetch(url + path, { redirect: 'manual' });
  const extra = r.headers.get('location') ?? r.headers.get('set-cookie') ?? r.headers.get('cache-control') ?? '';
  console.log(`${path.padEnd(9)} → ${r.status} ${r.statusText.padEnd(17)} ${extra}`);
}
const followed = await fetch(url + '/old');                                 // fetch follows redirects by default
console.log('/old followed →', followed.status, followed.url.replace(url, ''), await followed.text());
await close();
