// Start a server on a random free port, return its URL + a close() function.
import http from 'node:http';

export async function startServer(handler, options = {}) {
  const server = http.createServer(options, handler);
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://localhost:${server.address().port}`;
  return { server, url, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}
