// Read, write, append — the promise API (node:fs/promises) is the default choice.
import { readFile, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  const file = path.join(dir, 'notes.txt');

  await writeFile(file, 'line 1\n');                 // creates OR overwrites
  await appendFile(file, 'line 2\n');                // adds to the end
  console.log('utf8 text →', JSON.stringify(await readFile(file, 'utf8')));
  console.log('no encoding →', await readFile(file)); // a Buffer (raw bytes)

  try {
    await writeFile(file, 'oops', { flag: 'wx' });   // 'wx' = create only, fail if it exists
  } catch (err) {
    console.log('flag wx →', err.code);
  }

  try {
    await readFile(path.join(dir, 'missing.txt'), 'utf8');
  } catch (err) {
    console.log('missing file →', err.code);
  }

  // JSON helpers
  const jsonFile = path.join(dir, 'settings.json');
  await writeFile(jsonFile, JSON.stringify({ theme: 'dark', fontSize: 14 }, null, 2));
  const settings = JSON.parse(await readFile(jsonFile, 'utf8'));
  console.log('json round-trip →', settings);
});
