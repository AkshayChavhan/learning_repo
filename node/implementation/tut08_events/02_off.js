// Removing listeners: you need a reference to the SAME function.
import { EventEmitter } from 'node:events';

const chat = new EventEmitter();
const onMessage = (msg) => console.log('  got:', msg);

chat.on('message', onMessage);
chat.emit('message', 'hello');

chat.off('message', onMessage);                // same as removeListener
chat.emit('message', 'are you there?');        // nothing printed
console.log('listeners left:', chat.listenerCount('message'));

chat.on('message', (m) => console.log('  arrow:', m));
chat.off('message', (m) => console.log('  arrow:', m));   // ❌ a NEW function → nothing removed
console.log('after off(new arrow fn):', chat.listenerCount('message'), '(still 1!)');
chat.removeAllListeners('message');
console.log('after removeAllListeners:', chat.listenerCount('message'));
