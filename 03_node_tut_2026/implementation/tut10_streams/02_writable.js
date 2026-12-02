// WRITABLE stream: write() pieces, end() when done, 'finish' when everything is flushed.
import { createWriteStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'log.txt');
  const out = createWriteStream(file);
  out.write('line 1\n');
  out.write('line 2\n');
  out.end('last line\n');                 // write + close
  await once(out, 'finish');              // all data handed to the OS
  console.log('written →', JSON.stringify(await readFile(file, 'utf8')));

  out.write('too late', (err) => console.log('write after end →', err.code));
  await new Promise((r) => setTimeout(r, 10));
});
