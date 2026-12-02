// readFile loads the WHOLE file into memory. Streams process it in small chunks (tut10).
import { open, readFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

const mb = () => (process.memoryUsage().rss / 1024 / 1024).toFixed(0) + ' MB';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'big.txt');
  {                                                  // build a 200 MB file 1 MB at a time
    await using fh = await open(file, 'w');
    const chunk = Buffer.alloc(1024 * 1024, 'x');
    for (let i = 0; i < 200; i++) await fh.write(chunk);
  }
  console.log('start                   rss', mb());

  let count = 0;
  for await (const chunk of createReadStream(file)) count += chunk.length;   // 64 KB chunks
  console.log(`stream   (${(count / 1e6).toFixed(0)} MB read)  rss`, mb());

  const all = await readFile(file);
  console.log(`readFile (${(all.length / 1e6).toFixed(0)} MB read)  rss`, mb(), '← the whole file is in memory');
});
