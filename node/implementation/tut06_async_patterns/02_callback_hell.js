// Callback hell: each step depends on the previous one → nesting grows sideways.
import fs from 'node:fs';
const file = (name) => new URL(`./data/${name}`, import.meta.url);

fs.readFile(file('user.json'), 'utf8', (err, userData) => {
  if (err) return console.error(err.code);
  const user = JSON.parse(userData);
  fs.readFile(file(user.ordersFile), 'utf8', (err, ordersData) => {
    if (err) return console.error(err.code);
    const orders = JSON.parse(ordersData);
    fs.readFile(file(orders.shippingFile), 'utf8', (err, shipData) => {
      if (err) return console.error(err.code);
      const shipping = JSON.parse(shipData);
      for (const id of orders.orders) {
        console.log(`${user.name} → order ${id}: ${shipping[id]}`);
      }
    });
  });
});
