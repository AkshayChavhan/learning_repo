// async/await: promises written like normal top-to-bottom code.
import { readFile } from 'node:fs/promises';
const file = (name) => new URL(`./data/${name}`, import.meta.url);
const readJson = async (name) => JSON.parse(await readFile(file(name), 'utf8'));

async function showShipping(userFile) {
  try {
    const user = await readJson(userFile);
    const orders = await readJson(user.ordersFile);
    const shipping = await readJson(orders.shippingFile);
    for (const id of orders.orders) console.log(`${user.name} → order ${id}: ${shipping[id]}`);
  } catch (err) {
    console.error(`❌ failed for ${userFile}:`, err.code);
  } finally {
    console.log(`finally (${userFile})`);
  }
}

await showShipping('user.json');      // top-level await (ESM)
await showShipping('nobody.json');

const result = showShipping('user.json');
console.log('an async function ALWAYS returns a promise:', result instanceof Promise);
await result;
