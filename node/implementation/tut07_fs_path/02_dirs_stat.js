// Folders, listing, metadata, copy/move/delete.
import { mkdir, writeFile, readdir, stat, rename, copyFile, cp, rm, access } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox, rel } from './sandbox.js';

await withSandbox(async (dir) => {
  await mkdir(path.join(dir, 'src/utils'), { recursive: true });       // creates parents, no error if exists
  await writeFile(path.join(dir, 'src/index.js'), 'console.log(1)');
  await writeFile(path.join(dir, 'src/utils/math.js'), 'export const a = 1;');
  await writeFile(path.join(dir, 'README.md'), '# demo');

  const entries = await readdir(dir, { withFileTypes: true });
  console.log('readdir (top) →', entries.map((e) => `${e.name}${e.isDirectory() ? '/' : ''}`));
  console.log('readdir (recursive) →', (await readdir(dir, { recursive: true })).sort());

  const s = await stat(path.join(dir, 'README.md'));
  console.log('stat →', { size: s.size, isFile: s.isFile(), isDirectory: s.isDirectory(), modified: s.mtime instanceof Date });

  await rename(path.join(dir, 'README.md'), path.join(dir, 'docs.md'));         // move / rename
  await copyFile(path.join(dir, 'docs.md'), path.join(dir, 'docs-copy.md'));
  await cp(path.join(dir, 'src'), path.join(dir, 'backup'), { recursive: true }); // copy a whole folder
  console.log('after rename/copy/cp →', (await readdir(dir)).sort());

  await rm(path.join(dir, 'backup'), { recursive: true, force: true });          // like rm -rf
  console.log('after rm backup →', (await readdir(dir)).sort());

  // "Does it exist?" — prefer try/catch on the real operation; access() if you must ask
  const exists = await access(path.join(dir, 'nope.txt')).then(() => true, () => false);
  console.log('exists(nope.txt) →', exists, '| relative path demo →', rel(dir, path.join(dir, 'src/utils/math.js')));
});
