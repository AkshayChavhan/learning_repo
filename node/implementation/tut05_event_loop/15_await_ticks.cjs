// `return somePromise` from an async function costs EXTRA microtask ticks.
const order = [];

async function returnsValue()   { return 'v'; }
async function returnsPromise() { return Promise.resolve('p'); }   // promise gets "adopted": +2 ticks

returnsPromise().then(() => order.push('returnsPromise'));
returnsValue().then(() => order.push('returnsValue'));

Promise.resolve()
  .then(() => order.push('tick1'))
  .then(() => order.push('tick2'))
  .then(() => order.push('tick3'))
  .then(() => { order.push('tick4'); console.log(order.join(' → ')); });
