// Cancelling a pipeline with AbortSignal, and detecting when a stream is really done.
import { Readable, Writable, finished } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const infinite = () => Readable.from((async function* () { let i = 0; while (true) { yield `tick ${i++}`; await new Promise((r) => setTimeout(r, 10)); } })());
let count = 0;
const sink = new Writable({ objectMode: true, write(_x, _e, done) { count++; done(); } });

try {
  await pipeline(infinite(), sink, { signal: AbortSignal.timeout(100) });
} catch (err) {
  console.log(`pipeline aborted → ${err.name} after ${count} items | sink destroyed: ${sink.destroyed}`);
}

// finished(): one callback for end, finish, error OR premature close
const r = Readable.from(['a', 'b']);
finished(r, (err) => console.log('finished() →', err ? err.code : 'ended cleanly'));
r.resume();

const r2 = Readable.from(['a', 'b', 'c']);
finished(r2, (err) => console.log('finished() →', err ? err.code : 'ended cleanly'));
r2.destroy();                                         // closed before 'end'
