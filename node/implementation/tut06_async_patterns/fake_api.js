// Fake "API calls" with a delay, used by the intermediate demos.
import { setTimeout as sleep } from 'node:timers/promises';

export const t0 = Date.now();
export const elapsed = () => `${String(Date.now() - t0).padStart(4)}ms`;

export async function fetchUser()    { await sleep(300); return { name: 'Asha' }; }
export async function fetchOrders()  { await sleep(200); return [101, 102]; }
export async function fetchWeather() { await sleep(100); return '28°C'; }
export async function failAfter(ms, msg) { await sleep(ms); throw new Error(msg); }
export async function okAfter(ms, value) { await sleep(ms); return value; }
