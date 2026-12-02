// Temp folder per demo (deleted afterwards) + helper to create a big test file.
import { mkdtemp, rm, open } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export async function withSandbox(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'tut10-'));
  try { await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

export async function makeTextFile(file, lines) {
  await using fh = await open(file, 'w');
  let batch = '';
  for (let i = 1; i <= lines; i++) {
    batch += `${i},user${i},${i % 2 ? 'active' : 'inactive'},${(i * 37) % 1000}\n`;
    if (i % 10_000 === 0) { await fh.write(batch); batch = ''; }
  }
  if (batch) await fh.write(batch);
}
export const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
