// tut01 — Node is JavaScript outside the browser, with access to the OS.
import { readFile } from 'node:fs/promises';
import os from 'node:os';

console.log('Node version :', process.version);
console.log('Platform     :', os.platform());
console.log('This file    :', import.meta.filename);

// Non-blocking I/O: start reading a file, DON'T wait, keep going.
console.log('1. Start');
readFile(import.meta.filename, 'utf8').then((text) => {
  console.log('3. File read finished, lines:', text.split('\n').length);
});
console.log('2. End of script (did not wait for the file)');
