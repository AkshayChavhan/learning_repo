// Independent calls awaited one-by-one = slow. Start them together = fast.
import { fetchUser, fetchOrders, fetchWeather } from './fake_api.js';

let start = Date.now();
const user = await fetchUser();          // 300ms
const orders = await fetchOrders();      // +200ms (didn't need to wait for user!)
const weather = await fetchWeather();    // +100ms
console.log(`sequential : ${Date.now() - start}ms`, user.name, orders, weather);

start = Date.now();
const [u, o, w] = await Promise.all([fetchUser(), fetchOrders(), fetchWeather()]);
console.log(`Promise.all: ${Date.now() - start}ms`, u.name, o, w);

start = Date.now();
const userP = fetchUser();               // start both NOW (no await yet)…
const ordersP = fetchOrders();
const u2 = await userP;                  // …then await
const o2 = await ordersP;
console.log(`start-then-await: ${Date.now() - start}ms`, u2.name, o2);
