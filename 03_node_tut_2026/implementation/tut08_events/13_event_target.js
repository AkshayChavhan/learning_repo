// Node ALSO has the browser's EventTarget. Same idea, different API & rules.
import { EventEmitter } from 'node:events';

const target = new EventTarget();
target.addEventListener('order', (event) => console.log('EventTarget got:', event.type, event.detail));
target.addEventListener('order', () => console.log('EventTarget listener 2'), { once: true });
target.dispatchEvent(new CustomEvent('order', { detail: { item: 'Keyboard' } }));
target.dispatchEvent(new CustomEvent('order', { detail: { item: 'Mouse' } }));

// Adding the SAME function twice: EventTarget dedupes, EventEmitter doesn't
const fn = () => {};
target.addEventListener('x', fn); target.addEventListener('x', fn);
const em = new EventEmitter();
em.on('x', fn); em.on('x', fn);
console.log('same fn added twice → EventEmitter count:', em.listenerCount('x'), '| EventTarget: deduped (1)');

// A throwing listener: EventEmitter stops & throws to the emitter; EventTarget reports it and continues
const em2 = new EventEmitter();
em2.on('go', () => { throw new Error('listener 1 crashed'); });
em2.on('go', () => console.log('EventEmitter listener 2'));
try { em2.emit('go'); } catch (e) { console.log('EventEmitter → emit() threw:', e.message, '(listener 2 never ran)'); }

// AbortSignal is an EventTarget — that's why you use addEventListener('abort', …)
const ac = new AbortController();
console.log('AbortSignal is an EventTarget →', ac.signal instanceof EventTarget);

// …while EventTarget keeps going and reports the error later as an uncaughtException
process.on('uncaughtException', (e) => console.log('EventTarget → reported later as uncaughtException:', e.message));
const t2 = new EventTarget();
t2.addEventListener('go', () => { throw new Error('listener 1 crashed'); });
t2.addEventListener('go', () => console.log('EventTarget listener 2 still ran'));
t2.dispatchEvent(new Event('go'));
