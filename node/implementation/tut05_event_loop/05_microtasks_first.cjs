// ALL microtasks run before the NEXT macrotask — even microtasks added by microtasks.
setTimeout(() => console.log('timeout 1'), 0);
setTimeout(() => console.log('timeout 2'), 0);

Promise.resolve()
  .then(() => {
    console.log('promise 1');
    setTimeout(() => console.log('timeout 3 (added from promise 1)'), 0);
  })
  .then(() => console.log('promise 2 (chained)'));

queueMicrotask(() => console.log('queueMicrotask'));
