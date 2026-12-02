// tut01 — Inside an I/O callback, setImmediate ALWAYS runs before setTimeout(0).
import { readFile } from 'node:fs';

readFile(import.meta.filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
