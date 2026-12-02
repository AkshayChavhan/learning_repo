// Under the hood: await works on ANY "thenable" (an object with a .then method).
const thenable = {
  then(resolve) {
    console.log('  .then() was called by await');
    setTimeout(() => resolve('value from a thenable'), 10);
  },
};
console.log('1.', await thenable);

const p = Promise.resolve(1);
console.log('2. Promise.resolve(p) === p ?', Promise.resolve(p) === p);   // no re-wrapping

// A promise resolves ONCE; later resolve/reject calls are ignored
const once = new Promise((resolve, reject) => { resolve('first'); resolve('second'); reject(new Error('x')); });
console.log('3. settles once →', await once);

// Errors thrown inside the executor become rejections
const boom = new Promise(() => { throw new Error('thrown in executor'); });
console.log('4.', await boom.catch((e) => `rejected: ${e.message}`));
