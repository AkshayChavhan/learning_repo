// TOCTOU (time-of-check to time-of-use): "check then act" is a race condition.
import { access, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  const lock = path.join(dir, 'job.lock');

  // ❌ BAD: two workers both check "no lock" before either creates it
  const badWorker = async (name) => {
    const exists = await access(lock).then(() => true, () => false);   // CHECK
    await new Promise((r) => setTimeout(r, 10));                       // (other worker runs here)
    if (!exists) { await writeFile(lock, name); return `${name} got the lock`; } // ACT
    return `${name} skipped`;
  };
  console.log('check-then-act →', await Promise.all([badWorker('A'), badWorker('B')]), '😱 BOTH');

  // ✅ GOOD: one atomic operation — create only if absent ('wx'), handle EEXIST
  await rm(lock);                                                      // reset for the next demo
  const goodWorker = async (name) => {
    try { await writeFile(lock, name, { flag: 'wx' }); return `${name} got the lock`; }
    catch (err) { if (err.code === 'EEXIST') return `${name} skipped`; throw err; }
  };
  console.log('atomic wx      →', await Promise.all([goodWorker('A'), goodWorker('B')]), '✅ only one');
  console.log('lock owner     →', await readFile(lock, 'utf8'));
});
