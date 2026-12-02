// READABLE stream: data arrives in CHUNKS (default 64 KB for files).
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox, makeTextFile, mb } from './sandbox.js';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'users.csv');
  await makeTextFile(file, 200_000);
  console.log('file size:', mb((await stat(file)).size));

  // Style 1: events
  await new Promise((resolve, reject) => {
    let chunks = 0, bytes = 0;
    createReadStream(file)
      .on('data', (chunk) => { chunks++; bytes += chunk.length; })   // chunk is a Buffer
      .on('end', () => { console.log(`events    → ${chunks} chunks, ${mb(bytes)}, first chunk 64 KB`); resolve(); })
      .on('error', reject);
  });

  // Style 2: for await (modern, recommended) + custom chunk size + text encoding
  let chunks = 0;
  for await (const chunk of createReadStream(file, { highWaterMark: 1024 * 1024, encoding: 'utf8' })) {
    if (chunks++ === 0) console.log('for await → first chunk is a', typeof chunk, 'of', chunk.length, 'chars');
  }
  console.log(`for await → ${chunks} chunks with highWaterMark = 1 MB`);
});
