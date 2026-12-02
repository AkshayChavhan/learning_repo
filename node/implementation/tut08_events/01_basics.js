// EventEmitter: "when X happens, call these functions" (publish / subscribe).
import { EventEmitter } from 'node:events';

const shop = new EventEmitter();

// SUBSCRIBE: register listeners
shop.on('order', (item, qty) => console.log(`📦 warehouse: pack ${qty} × ${item}`));
shop.on('order', (item) => console.log(`📧 email: thanks for buying ${item}`));
shop.once('order', () => console.log('🎉 first order ever! (once = only the first time)'));

// PUBLISH: emit an event with any arguments
console.log('emit #1 →', shop.emit('order', 'Keyboard', 2));
console.log('---');
console.log('emit #2 →', shop.emit('order', 'Mouse', 1));
console.log('---');
console.log('emit with no listeners →', shop.emit('refund', 'Mouse'));   // false: nobody listening
