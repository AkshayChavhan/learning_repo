// Streams + HTTP: send a big file without loading it (res is a Writable, req is a Readable).
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { withSandbox, makeTextFile, mb } from './sandbox.js';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'report.csv');
  await makeTextFile(file, 300_000);

  const server = http.createServer(async (req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/csv' });
    try { await pipeline(createReadStream(file), res); }        // streams with backpressure
    catch (err) { console.error('client went away?', err.code); }
  });
  await new Promise((r) => server.listen(0, r));

  const res = await fetch(`http://localhost:${server.address().port}`);
  console.log('status', res.status, '| transfer-encoding:', res.headers.get('transfer-encoding'));
  let chunks = 0, bytes = 0;
  for await (const chunk of res.body) { chunks++; bytes += chunk.length; }      // web ReadableStream
  console.log(`client received ${mb(bytes)} in ${chunks} chunks`);
  server.close();
});
