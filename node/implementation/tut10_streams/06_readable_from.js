// Readable.from(): turn any iterable / async generator into a stream (often objectMode).
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

async function* fetchPages() {
  for (let page = 1; page <= 3; page++) {
    await new Promise((r) => setTimeout(r, 20));          // "API call"
    yield { page, items: [`item${page}a`, `item${page}b`] };
  }
}

const printer = new Writable({
  objectMode: true,
  write(obj, _enc, done) { console.log('got page', obj.page, obj.items); done(); },
});

await pipeline(Readable.from(fetchPages()), printer);
console.log('strings →', await Readable.from(['a', 'b', 'c']).toArray());
