// Atomic write: write to a temp file, then rename. Readers see OLD or NEW — never half a file.
import { writeFile, rename, readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { withSandbox } from './sandbox.js';

async function writeFileAtomic(file, data) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${randomUUID()}.tmp`); // same folder = same disk
  await writeFile(tmp, data);
  await rename(tmp, file);                       // rename on the same filesystem is atomic
}

await withSandbox(async (dir) => {
  const file = path.join(dir, 'config.json');
  await writeFileAtomic(file, JSON.stringify({ version: 1 }));
  await writeFileAtomic(file, JSON.stringify({ version: 2 }));
  console.log('atomic result →', await readFile(file, 'utf8'));
});
