// Watch a folder for changes (fs/promises watch = async iterator + AbortSignal).
import { watch, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox } from './sandbox.js';

await withSandbox(async (dir) => {
  const ac = new AbortController();
  const seen = [];
  const watching = (async () => {
    try {
      for await (const event of watch(dir, { signal: ac.signal })) seen.push(`${event.eventType}:${event.filename}`);
    } catch (err) {
      if (err.name !== 'AbortError') throw err;
    }
  })();

  const pause = () => new Promise((r) => setTimeout(r, 100));
  await pause();
  await writeFile(path.join(dir, 'a.txt'), 'hello'); await pause();
  await writeFile(path.join(dir, 'a.txt'), 'hello again'); await pause();
  await rm(path.join(dir, 'a.txt')); await pause();

  ac.abort();                      // stop watching
  await watching;
  console.log('events →', [...new Set(seen)]);
  console.log('(event names vary by OS; editors may save via temp files → use chokidar/debounce in real apps)');
});
