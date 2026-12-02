// The low-level client: http.request (what fetch/axios are built on). Useful for streaming uploads.
import http from 'node:http';
import { startServer } from './helpers.js';

const { url, close } = await startServer(async (req, res) => {
  let bytes = 0;
  for await (const chunk of req) bytes += chunk.length;
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ receivedBytes: bytes, encoding: req.headers['transfer-encoding'] }));
});

const body = await new Promise((resolve, reject) => {
  const req = http.request(`${url}/upload`, { method: 'POST', headers: { 'Content-Type': 'text/plain' } }, (res) => {
    let data = '';
    res.setEncoding('utf8');
    res.on('data', (c) => (data += c));
    res.on('end', () => resolve({ status: res.statusCode, data }));
  });
  req.on('error', reject);
  for (let i = 0; i < 5; i++) req.write('chunk of data ' + i + '\n');   // stream the body piece by piece
  req.end();                                                             // MUST end the request
});
console.log('http.request →', body);
await close();
