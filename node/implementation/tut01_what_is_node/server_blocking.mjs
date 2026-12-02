// tut01 — One slow (CPU) request blocks ALL other users.
// Run: node server_blocking.mjs  → open /slow in one tab, then /fast in another.
import http from 'node:http';

http
  .createServer((req, res) => {
    if (req.url === '/slow') {
      const end = Date.now() + 5000;
      while (Date.now() < end) {} // 5s of CPU work → event loop blocked
      return res.end('slow done\n');
    }
    res.end('fast!\n');
  })
  .listen(3001, () => console.log('http://localhost:3001  (/slow, /fast)'));
