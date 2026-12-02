// Security: never join user input into a path without checking where it ends up.
import path from 'node:path';

const PUBLIC_DIR = '/srv/app/public';

function unsafePath(userInput) {
  return path.join(PUBLIC_DIR, userInput);
}

function safePath(userInput) {
  const full = path.resolve(PUBLIC_DIR, userInput);
  if (!full.startsWith(PUBLIC_DIR + path.sep)) throw new Error(`blocked: ${userInput}`);
  return full;
}

for (const input of ['images/logo.png', '../../../etc/passwd', '/etc/passwd']) {
  console.log(`input ${JSON.stringify(input).padEnd(24)} unsafe → ${unsafePath(input)}`);
  try { console.log(`${' '.repeat(31)}safe   → ${safePath(input)}`); }
  catch (e) { console.log(`${' '.repeat(31)}safe   → ❌ ${e.message}`); }
}
