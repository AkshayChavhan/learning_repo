// Listener order tools + introspection.
import { EventEmitter } from 'node:events';

const e = new EventEmitter();
e.on('newListener', (name) => name !== 'newListener' && console.log(`  (newListener: someone subscribed to '${name}')`));

e.on('save', () => console.log('2. normal listener'));
e.prependListener('save', () => console.log('1. prependListener runs FIRST (validation, auth…)'));
e.prependOnceListener('save', () => console.log('0. prependOnceListener (first, only once)'));

e.emit('save');
console.log('--- second emit');
e.emit('save');
console.log('eventNames →', e.eventNames());

// `this` inside a NORMAL function listener = the emitter; arrow functions don't get it
e.on('who', function () { console.log('function listener this === e ?', this === e); });
e.on('who', () => console.log('arrow listener this === e ?', this === e));
e.emit('who');
