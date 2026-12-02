// .pipe() does NOT forward errors or clean up. pipeline() does.
import { Readable, Transform, Writable, pipeline as pipelineCb } from 'node:stream';

const source = () => Readable.from(['a', 'b', 'c', 'd']);
const failOnC = () => new Transform({
  objectMode: true,
  transform(x, _e, done) { x === 'c' ? done(new Error('bad record: c')) : done(null, x.toUpperCase()); },
});
const sink = (label) => new Writable({ objectMode: true, write(x, _e, done) { console.log(`  ${label} wrote`, x); done(); } });

// ❌ pipe: the error only reaches the stream where it happened; the others stay open
const s1 = source(), t1 = failOnC(), w1 = sink('pipe');
t1.on('error', (e) => console.log('  pipe: error on transform only →', e.message));
s1.pipe(t1).pipe(w1);
await new Promise((r) => setTimeout(r, 50));
console.log(`  pipe: source destroyed? ${s1.destroyed} | sink destroyed? ${w1.destroyed}  ← leaked`);

// ✅ pipeline: one error callback, every stream destroyed
const s2 = source(), w2 = sink('pipeline');
pipelineCb(s2, failOnC(), w2, (err) => {
  console.log('  pipeline: callback got →', err.message);
  console.log(`  pipeline: source destroyed? ${s2.destroyed} | sink destroyed? ${w2.destroyed}  ← cleaned up`);
});
