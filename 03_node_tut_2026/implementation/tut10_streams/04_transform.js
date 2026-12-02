// TRANSFORM stream: read chunks in, push changed chunks out. Example: CSV → filter → JSON lines.
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { withSandbox, makeTextFile } from './sandbox.js';

// 1. Split arbitrary byte chunks into complete LINES (a chunk can end mid-line!)
function splitLines() {
  let leftover = '';
  return new Transform({
    readableObjectMode: true,                       // outputs strings/objects, not bytes
    transform(chunk, _enc, done) {
      const lines = (leftover + chunk).split('\n');
      leftover = lines.pop();                       // last piece may be incomplete
      for (const line of lines) if (line) this.push(line);
      done();
    },
    flush(done) { if (leftover) this.push(leftover); done(); },   // end of input
  });
}

// 2. Parse + filter: keep only active users with score > 900
const toActiveUsers = () => new Transform({
  objectMode: true,
  transform(line, _enc, done) {
    const [id, name, status, score] = line.split(',');
    if (status === 'active' && Number(score) > 900) this.push({ id: Number(id), name, score: Number(score) });
    done();
  },
});

// 3. Objects → JSON lines (bytes again)
const toJsonLines = () => new Transform({
  writableObjectMode: true,
  transform(obj, _enc, done) { done(null, JSON.stringify(obj) + '\n'); },  // done(null, data) = push + done
});

await withSandbox(async (dir) => {
  const src = path.join(dir, 'users.csv');
  await makeTextFile(src, 100_000);
  const out = path.join(dir, 'active.jsonl');

  await pipeline(createReadStream(src), splitLines(), toActiveUsers(), toJsonLines(), createWriteStream(out));

  const lines = (await readFile(out, 'utf8')).trim().split('\n');
  console.log(`100,000 CSV rows → ${lines.length} matching rows`);
  console.log('first 2 →', lines.slice(0, 2));
});
