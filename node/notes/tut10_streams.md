# Streams

A **stream** processes data **piece by piece (chunks)** as it arrives, instead of loading everything into memory first. Memory stays **constant** whatever the data size, and work can start before all the data has arrived.
Mental model: a **water pipe**. Data flows from a source through filters to a destination, and **backpressure** is the valve that slows the source when the destination can't keep up.

▶ Code: [`implementation/tut10_streams/`](../implementation/tut10_streams/)

```text
      4 TYPES                                   CONNECTING
        \                                          /
 Readable (source) ─\           pipeline() ✅ ────/
 Writable (dest) ────\          .pipe() ❌ leaks /
 Duplex / Transform ──\         for await ──────/
                       ►       STREAMS         ◄
 backpressure/drain ──/          \ custom _read/_write/_transform
 objectMode, HWM ────/            \ generators in pipeline
 split lines/chars ─/              \ Web Streams, AbortSignal
        /                            \
    CORE IDEAS                        EXPERT
```

---

## 🟢 Basics

### Why streams?

| | `readFile` | Stream |
|---|---|---|
| Memory | **Whole file** (tut07: 270 MB for a 210 MB file) | **Constant** (~64 KB chunks) |
| Starts working | After everything is loaded | On the first chunk |
| Big or unknown size (uploads, logs, video) | ❌ | ✅ |

### The 4 types

| Type | Direction | Examples |
|---|---|---|
| **Readable** | Source → you | `fs.createReadStream`, HTTP **`req`** (server), `fetch` body, `process.stdin` |
| **Writable** | You → destination | `fs.createWriteStream`, HTTP **`res`** (server), `process.stdout` |
| **Duplex** | Both, independent | TCP socket, WebSocket |
| **Transform** | Duplex where output = changed input | `zlib.createGzip()`, crypto hash, CSV parser |

All streams are **EventEmitters** (tut08) and carry **Buffers** (tut09) by default.

### Readable (`01`, 5.5 MB file)

```js
createReadStream(file).on('data', (chunk) => …).on('end', …).on('error', …);   // events
for await (const chunk of createReadStream(file)) { … }                        // ✅ modern
```

```text
events    → 88 chunks, first chunk 64 KB
for await → highWaterMark 1 MB → 6 chunks; encoding 'utf8' → chunks are strings
```

### Writable (`02`)

```js
out.write('line 1\n'); out.end('last line\n'); await once(out, 'finish');
```

Writing after `end()` → **`ERR_STREAM_WRITE_AFTER_END`**.

### `pipeline` (`03`)

```js
await pipeline(createReadStream(src), createGzip(), createWriteStream(src + '.gz'));
```

```text
original 14.0 MB → gzip 2.5 MB → unzipped 14.0 MB (same: true)
extra memory ≈ 20 MB (constant, whatever the file size)
```

---

## 🟡 Core Ideas

### Transform (`04`): CSV → filter → JSON lines

```text
bytes ─► splitLines (keep leftover!) ─► parse/filter (objectMode) ─► JSON.stringify ─► file
100,000 CSV rows → 5000 matching rows
```

```js
new Transform({
  transform(chunk, enc, done) { this.push(changed); done(); },   // or done(null, changed)
  flush(done) { /* emit leftovers at the end */ done(); },
});
```

⚠️ **Chunks don't respect lines or characters**: keep a `leftover` (or use `readline`). Multi-byte chars → `setEncoding('utf8')` / StringDecoder (tut09).

### Backpressure (`05`) ⭐

```text
❌ ignore write()'s return value → buffered up to 2000 KB in memory
✅ if (!write()) await once(w, 'drain') → at most 16 KB, paused 125 times
```

| Concept | Meaning |
|---|---|
| `highWaterMark` | Buffer limit (bytes: 64 KB for fs; objectMode: 16 objects) |
| `write()` returns `false` | "Buffer full: STOP" |
| `'drain'` event | "Space again: continue" |
| Ignore it | Memory grows until the process crashes |

**`pipeline()` and `for await` handle backpressure automatically.** Manual `write()` loops must handle it themselves.

### `Readable.from` (`06`)

Any iterable or async generator becomes a stream (objectMode): `Readable.from(fetchPages())`, `.toArray()`.

### `.pipe()` vs `pipeline()` (`07`)

```text
pipe:     error only on the transform | source destroyed? false | sink destroyed? false ← LEAK
pipeline: callback got → bad record: c | source destroyed? true | sink destroyed? true  ← clean
```

| | `.pipe()` | `pipeline()` ✅ |
|---|---|---|
| Forwards errors | ❌ | ✅ One place |
| Destroys all streams on error | ❌ (leaks fds / sockets) | ✅ |
| Promise version | ❌ | `node:stream/promises` |

### HTTP is streams (`08`)

```js
http.createServer(async (req, res) => { await pipeline(createReadStream(file), res); });
```

```text
status 200 | transfer-encoding: chunked | client received 8.3 MB in 258 chunks
```

---

## 🔴 Expert

### Custom streams: the pull model (`09`)

```text
_read() → push(1)  _read() → push(2)  _read() → push(3)   ← fills up to highWaterMark (2)
wrote 1 → _read() → push(4)   wrote 2 → push(null)        ← reads only when the consumer pulls
wrote 3, wrote 4, _final()
```

| Method | Implement |
|---|---|
| Readable `_read()` | `this.push(data)`; `push(null)` = end |
| Writable `_write(chunk, enc, done)` | Call `done()` when ready for the next chunk; `_final` = flush/close |
| Transform `_transform` / `_flush` | Push output; flush leftovers |

### PassThrough & tee (`10`)

```text
progress 0% → 25% → 50% → 75% → 100%           (a PassThrough counting bytes)
tee: saved 5.5 MB + sha256 in ONE read           (one source → two pipelines)
```

### Async generators as pipeline steps (`11`) ✨

```js
await pipeline(
  createReadStream(src),
  async function* (source) { for await (const line of readline.createInterface({ input: source })) yield line; },
  async function* (lines) { for await (const l of lines) yield l.split(',')[2]; },
  async function (statuses) { for await (const s of statuses) stats[s]++; },
);   // → { active: 25000, inactive: 25000 }
```

### Cancel & detect completion (`12`)

```text
pipeline(..., { signal: AbortSignal.timeout(100) }) → AbortError after 9 items, sink destroyed: true
finished(stream, cb) → 'ended cleanly' | ERR_STREAM_PREMATURE_CLOSE (destroyed before end)
```

### Web Streams (`13`)

| Node | Web |
|---|---|
| `Readable` / `Writable` / `Transform` | `ReadableStream` / `WritableStream` / `TransformStream` |
| `Readable.toWeb(r)` / `Readable.fromWeb(w)` | Convert |
| `zlib` | `CompressionStream('gzip')`: 10000 bytes → 45 |
| `StringDecoder` | `TextDecoderStream` (needs **bytes**: string chunks → `ERR_INVALID_ARG_TYPE`) |

`fetch().body` is a web `ReadableStream`, and it supports `for await`.

### Stream helpers (`14`)

```js
await Readable.from([1..8]).filter(even).map(async (n) => n * 10, { concurrency: 2 }).take(3).toArray();
// → [ 20, 40, 60 ]
```

---

## Gotchas & Best Practices

| ✅ Do | ❌ Don't |
|---|---|
| `pipeline()` from `node:stream/promises` | `.pipe()` chains without error handling |
| `for await` to consume | Mix `'data'` events and `for await` on the same stream |
| Respect `write()` → `'drain'` | Write in a loop and ignore the return value |
| Keep leftovers / use `readline` for lines | Assume a chunk = a line or a full character |
| Pass `{ signal }` to cancel | Leave streams hanging (leaked file descriptors) |
| Stream big files and HTTP bodies | `readFile` multi-GB files |

---

## 🎯 Interview Angle

| Q | A |
|---|---|
| What is a stream? | Chunked processing: constant memory, starts early |
| The 4 types? | Readable, Writable, Duplex, Transform |
| Backpressure? | A slow consumer signals the fast producer: `write()` returns false → wait for `'drain'` |
| `highWaterMark`? | Internal buffer limit (64 KB bytes / 16 objects) |
| `pipe` vs `pipeline`? | pipeline forwards errors and destroys all streams; pipe leaks on error |
| How to make a transform? | `new Transform({ transform, flush })` or an async generator in pipeline |
| objectMode? | Chunks are any JS values, not Buffers |
| Is HTTP a stream? | `req` = Readable, `res` = Writable (server side) |
| Cancel a stream? | `pipeline(..., { signal })` / `destroy()` |
| Node vs Web streams? | Different APIs, convertible with `toWeb` / `fromWeb`; fetch uses Web streams |
| Process a 10 GB CSV? | `createReadStream` → line splitter → transform → write, in a pipeline (constant memory) |
