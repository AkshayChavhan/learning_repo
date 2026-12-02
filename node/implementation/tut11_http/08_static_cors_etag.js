// Serving static files safely + CORS preflight + ETag caching (what express.static/cors do).
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { startServer } from './helpers.js';

const PUBLIC = path.join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const ALLOWED_ORIGINS = new Set(['https://app.example.com']);

const { url, close } = await startServer(async (req, res) => {
  // CORS: browsers send a preflight OPTIONS for "non-simple" cross-origin requests
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '600' });
    return res.end();
  }

  // Static files: decode, resolve, and BLOCK path traversal (tut07)
  const { pathname } = new URL(req.url, 'http://x');
  const file = path.resolve(PUBLIC, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }

  let info;
  try { info = await stat(file); } catch { res.writeHead(404); return res.end('Not Found'); }
  if (!info.isFile()) { res.writeHead(404); return res.end('Not Found'); }

  const etag = `"${info.size}-${info.mtimeMs}"`;                       // cheap validator
  if (req.headers['if-none-match'] === etag) { res.writeHead(304); return res.end(); }   // browser cache still valid

  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size, ETag: etag, 'Cache-Control': 'no-cache' });
  await pipeline(createReadStream(file), res);                          // stream, don't readFile
});

const show = async (label, p, opts) => {
  const r = await fetch(url + p, opts);
  const body = r.status === 200 ? (await r.text()).trim() : '';
  console.log(`${label.padEnd(26)} → ${r.status} ${r.headers.get('content-type') ?? ''} ${body} ${r.headers.get('access-control-allow-origin') ?? ''}`);
  return r;
};
const first = await show('GET /', '/');
await show('GET / with If-None-Match', '/', { headers: { 'If-None-Match': first.headers.get('etag') } });
await show('GET /style.css', '/style.css');
await show('GET /%2e%2e/… (fetch fixes)', '/%2e%2e/04_json_api.js');       // client normalizes '..' away → 404
await show('GET /..%2f04_json_api.js', '/..%2f04_json_api.js');             // encoded slash reaches the server → blocked
await show('OPTIONS preflight (allowed)', '/api', { method: 'OPTIONS', headers: { Origin: 'https://app.example.com' } });
await show('GET from allowed origin', '/style.css', { headers: { Origin: 'https://app.example.com' } });
await show('GET from evil origin', '/style.css', { headers: { Origin: 'https://evil.example' } });
console.log('↑ server still answers; NO Allow-Origin header → the BROWSER blocks the page\'s JS from reading it');
await close();
