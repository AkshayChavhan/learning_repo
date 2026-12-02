// Error-first callbacks: callback(err, result). Node's ORIGINAL async style.
import fs from 'node:fs';

const file = (name) => new URL(`./data/${name}`, import.meta.url);

fs.readFile(file('user.json'), 'utf8', (err, data) => {
  if (err) return console.error('❌ user.json:', err.code);   // ALWAYS check err first
  console.log('✅ user.json:', JSON.parse(data).name);
});

fs.readFile(file('missing.json'), 'utf8', (err, data) => {
  if (err) return console.error('❌ missing.json:', err.code);
  console.log(data);
});

console.log('(reads started — callbacks run later)');
