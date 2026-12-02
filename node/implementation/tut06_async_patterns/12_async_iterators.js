// Async generators + for await: consume data that arrives over time, piece by piece.
import { setTimeout as sleep } from 'node:timers/promises';
import { createReadStream } from 'node:fs';
import readline from 'node:readline';

// A paginated API (e.g. GitHub, Stripe) as an async generator
async function* fetchAllUsers() {
  for (let page = 1; page <= 3; page++) {
    await sleep(50);                                   // "network request"
    console.log(`  (fetched page ${page})`);
    yield* [`user${page}a`, `user${page}b`];
  }
}

for await (const user of fetchAllUsers()) {
  console.log('got', user);
  if (user === 'user2b') { console.log('stop early → pages after 2 are never fetched'); break; }
}

console.log('Array.fromAsync →', await Array.fromAsync(fetchAllUsers()));

// Built-in async iterables: read a file line by line without loading it all
const lines = readline.createInterface({ input: createReadStream(new URL('./data/user.json', import.meta.url)) });
for await (const line of lines) console.log('line:', line);
