// A long-running server you can play with: node 00_server.js → curl http://localhost:3000/hello?name=Asha
import http from 'node:http';

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  console.log(`${req.method} ${url.pathname}`);
  if (req.method === 'GET' && url.pathname === '/hello') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ message: `Hello, ${url.searchParams.get('name') ?? 'World'}!` }));
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(3000, () => console.log('http://localhost:3000/hello?name=Asha   (Ctrl+C to stop)'));
