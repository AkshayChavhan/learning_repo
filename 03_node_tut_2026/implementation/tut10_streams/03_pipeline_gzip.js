// pipeline(): connect streams source → transforms → destination, with error handling & cleanup.
import { createReadStream, createWriteStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { createGzip, createGunzip } from 'node:zlib';
import path from 'node:path';
import { withSandbox, makeTextFile, mb } from './sandbox.js';

await withSandbox(async (dir) => {
  const src = path.join(dir, 'users.csv');
  await makeTextFile(src, 500_000);
  const before = process.memoryUsage().rss;

  await pipeline(createReadStream(src), createGzip(), createWriteStream(src + '.gz'));       // compress
  await pipeline(createReadStream(src + '.gz'), createGunzip(), createWriteStream(src + '.copy')); // decompress

  const [a, b, c] = await Promise.all([src, src + '.gz', src + '.copy'].map((f) => stat(f)));
  console.log(`original ${mb(a.size)} → gzip ${mb(b.size)} → unzipped ${mb(c.size)} (same: ${a.size === c.size})`);
  console.log('extra memory used ≈', mb(process.memoryUsage().rss - before), '(constant, whatever the file size)');
});
