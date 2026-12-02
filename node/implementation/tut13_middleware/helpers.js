// Start an Express app on a random port (for self-testing demos), return url + close().
export async function start(app) {
  const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  const url = `http://localhost:${server.address().port}`;
  return { url, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}

// Print "METHOD path → status body"
export async function call(url, method, path, body) {
  const res = await fetch(url + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  console.log(`${method.padEnd(6)} ${path.padEnd(28)} → ${res.status} ${text}`);
  return res;
}
