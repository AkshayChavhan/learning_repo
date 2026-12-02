// Build your own Readable & Writable: the PULL model and highWaterMark in action.
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

class Counter extends Readable {
  constructor(max) { super({ objectMode: true, highWaterMark: 2 }); this.n = 0; this.max = max; }
  _read() {                                          // called when the consumer WANTS more data
    this.n++;
    console.log(`  _read() → push(${this.n <= this.max ? this.n : 'null'})`);
    this.push(this.n <= this.max ? this.n : null);   // push(null) = end of stream
  }
}

class SlowLogger extends Writable {
  constructor() { super({ objectMode: true, highWaterMark: 1 }); }
  _write(n, _enc, done) { setTimeout(() => { console.log('  wrote', n); done(); }, 20); }   // done() = ready for next
  _final(done) { console.log('  _final(): flush & close resources'); done(); }
}

await pipeline(new Counter(4), new SlowLogger());
console.log('objectMode default highWaterMark =', new Readable({ objectMode: true }).readableHighWaterMark, 'objects');
console.log('byte stream default highWaterMark =', new Readable().readableHighWaterMark / 1024, 'KB (fs streams: 64 KB)');
