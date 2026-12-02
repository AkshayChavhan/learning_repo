// Every demo works inside a fresh temp folder that is deleted afterwards.
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export async function withSandbox(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'tut07-'));   // e.g. /tmp/tut07-a1B2c3
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });               // always clean up
  }
}
export const rel = (dir, p) => path.relative(dir, p) || '.';
