// Turning events/callbacks into promises: events.once and Promise.withResolvers.
import { EventEmitter, once } from 'node:events';

// 1. events.once: await a single event
const db = new EventEmitter();
setTimeout(() => db.emit('ready', { host: 'localhost', port: 5432 }), 50);
const [info] = await once(db, 'ready');          // resolves with the event's args array
console.log('1. db ready →', info);

setTimeout(() => db.emit('error', new Error('connection lost')), 10);
try { await once(db, 'ready'); } catch (e) { console.log('1. error event rejects →', e.message); }

// 2. Promise.withResolvers: get resolve/reject OUTSIDE the constructor
const { promise, resolve } = Promise.withResolvers();
const pending = new Map([['job-1', resolve]]);   // e.g. match a reply to a request later
setTimeout(() => pending.get('job-1')('job-1 result'), 30);
console.log('2. withResolvers →', await promise);
