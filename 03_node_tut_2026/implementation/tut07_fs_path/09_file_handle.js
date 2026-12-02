// Low level: open a FileHandle, read only PART of a file, always close it.
import { open, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'big.log');
  await writeFile(file, 'HEADER-v1\n' + 'x'.repeat(1_000_000));     // ~1 MB file

  // Classic: try/finally to guarantee close (leaking handles → EMFILE "too many open files")
  const fh = await open(file, 'r');
  try {
    const buf = Buffer.alloc(9);
    const { bytesRead } = await fh.read(buf, 0, 9, 0);              // 9 bytes from position 0
    console.log('try/finally →', bytesRead, 'bytes:', buf.toString());
  } finally {
    await fh.close();
  }

  // Modern: `await using` closes it automatically at the end of the block
  {
    await using fh2 = await open(file, 'r');
    const { size } = await fh2.stat();
    console.log('await using →', `size ${size.toLocaleString()} bytes, closed automatically`);
  }
});
