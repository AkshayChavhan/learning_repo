// App-level event bus: decouple modules ("order placed" → email, stock, analytics).
import { EventEmitter } from 'node:events';

export const bus = new EventEmitter({ captureRejections: true });
bus.on('error', (err) => console.error('[bus] listener failed:', err.message));   // one handler for all

// Event names as constants = no typo bugs ('order:placed' vs 'orderPlaced')
export const EVENTS = Object.freeze({ ORDER_PLACED: 'order:placed' });

// Independent modules subscribe — the order module doesn't know they exist
bus.on(EVENTS.ORDER_PLACED, (o) => console.log(`[email]     receipt sent to ${o.email}`));
bus.on(EVENTS.ORDER_PLACED, (o) => console.log(`[inventory] -${o.qty} × ${o.sku}`));
bus.on(EVENTS.ORDER_PLACED, async () => { await null; throw new Error('analytics API down'); });

function placeOrder(order) {
  // …save to DB…
  bus.emit(EVENTS.ORDER_PLACED, order);       // fire and forget (in-process, NOT durable)
  return 'order saved';
}
console.log(placeOrder({ sku: 'KB-1', qty: 2, email: 'asha@example.com' }));
