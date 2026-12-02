// emit() is SYNCHRONOUS: all listeners run immediately, in order, before emit() returns.
import { EventEmitter } from 'node:events';

const e = new EventEmitter();
e.on('ping', () => console.log('  2. listener A'));
e.on('ping', () => console.log('  3. listener B'));

console.log('1. before emit');
e.emit('ping');
console.log('4. after emit');
