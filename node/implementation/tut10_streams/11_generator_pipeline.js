// Modern idiom: async generator functions as pipeline steps (no Transform class needed).
import { pipeline } from 'node:stream/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { withSandbox, makeTextFile } from './sandbox.js';

await withSandbox(async (dir) => {
  const src = path.join(dir, 'users.csv');
  await makeTextFile(src, 50_000);

  const stats = { active: 0, inactive: 0 };
  await pipeline(
    createReadStream(src),
    async function* (source) {                          // bytes → lines
      for await (const line of readline.createInterface({ input: source, crlfDelay: Infinity })) yield line;
    },
    async function* (lines) {                           // lines → status
      for await (const line of lines) yield line.split(',')[2];
    },
    async function (statuses) {                         // final step: consume (no yield)
      for await (const s of statuses) stats[s]++;
    },
  );
  console.log('generator pipeline →', stats);
});
