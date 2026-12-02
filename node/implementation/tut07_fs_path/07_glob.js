// fs.glob — find files by pattern (built in since Node 22, no "glob" package needed).
import { glob, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  for (const f of ['src/a.js', 'src/b.ts', 'src/lib/c.js', 'test/a.test.js', 'README.md']) {
    await mkdir(path.dirname(path.join(dir, f)), { recursive: true });
    await writeFile(path.join(dir, f), '');
  }
  const find = async (pattern, opts = {}) => (await Array.fromAsync(glob(pattern, { cwd: dir, ...opts }))).sort();
  console.log("'**/*.js'          →", await find('**/*.js'));
  console.log("'src/*.{js,ts}'    →", await find('src/*.{js,ts}'));
  console.log("'**/*.js' minus test →", await find('**/*.js', { exclude: (f) => f.includes('test') }));
});
