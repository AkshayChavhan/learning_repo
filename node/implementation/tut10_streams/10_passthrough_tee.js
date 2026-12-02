// PassThrough (observe without changing) + "tee" one source into two destinations.
import { PassThrough, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox, makeTextFile, mb } from './sandbox.js';

await withSandbox(async (dir) => {
  const src = path.join(dir, 'upload.csv');
  await makeTextFile(src, 200_000);
  const total = (await stat(src)).size;

  // 1. Progress meter: a PassThrough that counts bytes flowing through
  let seen = 0, lastPct = -1;
  const progress = new PassThrough();
  progress.on('data', (c) => {
    seen += c.length;
    const pct = Math.floor((seen / total) * 4) * 25;
    if (pct !== lastPct) { lastPct = pct; console.log(`  progress ${pct}%`); }
  });
  await pipeline(createReadStream(src), progress, createWriteStream(path.join(dir, 'copy.csv')));

  // 2. Tee: hash AND save in ONE read of the source
  const hash = createHash('sha256');
  const toHash = new Writable({ write(c, _e, done) { hash.update(c); done(); } });
  const source = createReadStream(src);
  await Promise.all([
    pipeline(source, createWriteStream(path.join(dir, 'saved.csv'))),
    pipeline(source, toHash),
  ]);
  console.log(`tee: saved ${mb(total)} and sha256 = ${hash.digest('hex').slice(0, 16)}… (file read once)`);
});
