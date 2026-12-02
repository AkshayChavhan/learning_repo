// Promises: an object for a FUTURE value. States: pending → fulfilled | rejected.
import { readFile } from 'node:fs/promises';
const file = (name) => new URL(`./data/${name}`, import.meta.url);
const readJson = (name) => readFile(file(name), 'utf8').then(JSON.parse);

// 1. Creating your own promise
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const p = wait(50).then(() => 'done waiting');
console.log('state right away:', p);                       // Promise { <pending> }
p.then((v) => console.log('later:', v));

// 2. Same 3-step flow as callback hell — now a FLAT chain
let user, orders;
readJson('user.json')
  .then((u) => { user = u; return readJson(u.ordersFile); })      // return → next .then waits
  .then((o) => { orders = o; return readJson(o.shippingFile); })
  .then((shipping) => {
    for (const id of orders.orders) console.log(`${user.name} → order ${id}: ${shipping[id]}`);
  })
  .catch((err) => console.error('❌ any step failed:', err.code))   // ONE catch for all steps
  .finally(() => console.log('finally: runs on success OR failure'));
