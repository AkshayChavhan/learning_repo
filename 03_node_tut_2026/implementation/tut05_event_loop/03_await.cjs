// `await` pauses the async function and puts the REST of it in the microtask queue.
async function task() {
  console.log('B. task: before await (still sync!)');
  await null;
  console.log('D. task: after await (microtask)');
}

console.log('A. script start');
task();
console.log('C. script end');
