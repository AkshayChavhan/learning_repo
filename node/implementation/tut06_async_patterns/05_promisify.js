// util.promisify: turn ANY error-first callback function into a promise-returning one.
import { promisify } from 'node:util';

// An old-style API you can't change (imagine an old npm package)
function getUser(id, callback) {
  setTimeout(() => {
    if (id !== 1) return callback(new Error(`user ${id} not found`));
    callback(null, { id, name: 'Asha' });
  }, 20);
}

const getUserAsync = promisify(getUser);

console.log(await getUserAsync(1));
try {
  await getUserAsync(2);
} catch (err) {
  console.log('caught:', err.message);
}

// Most core modules already have promise versions — prefer them:
//   node:fs/promises, node:timers/promises, node:dns/promises, node:stream/promises
const { setTimeout: sleep } = await import('node:timers/promises');
await sleep(10);
console.log('slept with timers/promises');
