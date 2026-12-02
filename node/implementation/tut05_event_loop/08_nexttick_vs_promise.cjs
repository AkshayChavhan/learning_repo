// nextTick queue drains first, then the promise queue — and they can feed each other.
Promise.resolve().then(() => {
  console.log('promise 1');
  process.nextTick(() => console.log('nextTick (added by promise 1)'));
});
Promise.resolve().then(() => console.log('promise 2'));

process.nextTick(() => {
  console.log('nextTick 1');
  Promise.resolve().then(() => console.log('promise (added by nextTick 1)'));
});
process.nextTick(() => console.log('nextTick 2'));
