// Iterator-style helpers on Readable: map / filter / take / toArray.
import { Readable } from 'node:stream';

const result = await Readable.from([1, 2, 3, 4, 5, 6, 7, 8])
  .filter((n) => n % 2 === 0)
  .map(async (n) => n * 10, { concurrency: 2 })      // async map with a concurrency limit!
  .take(3)
  .toArray();
console.log('filter → map → take →', result);
