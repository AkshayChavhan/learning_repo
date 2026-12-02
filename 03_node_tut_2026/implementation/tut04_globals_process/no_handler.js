// No handler: an unhandled rejection CRASHES the process (default since Node 15).
Promise.reject(new Error('nobody caught this promise'));
setTimeout(() => console.log('never printed'), 100);
