// Behind a load balancer / reverse proxy, the real client IP is in X-Forwarded-For.
import express from 'express';
import { start } from './helpers.js';

const headers = { 'X-Forwarded-For': '203.0.113.7', 'X-Forwarded-Proto': 'https' };   // what a proxy adds

for (const setting of [false, 1, true]) {
  const app = express();
  app.set('trust proxy', setting);
  app.get('/', (req, res) => res.json({ ip: req.ip, protocol: req.protocol, secure: req.secure }));
  const { url, close } = await start(app);
  const r = await (await fetch(url, { headers })).json();
  console.log(`trust proxy ${String(setting).padEnd(5)} → ip ${r.ip.padEnd(12)} protocol ${r.protocol.padEnd(5)} secure ${r.secure}`);
  await close();
}

// ⚠️ 'true' trusts EVERY hop → a client can fake its own IP (bypassing IP rate limits)
const app = express().set('trust proxy', true).get('/', (req, res) => res.json({ ip: req.ip }));
const { url, close } = await start(app);
const spoofed = await (await fetch(url, { headers: { 'X-Forwarded-For': '1.2.3.4, 203.0.113.7' } })).json();
console.log("spoofed with trust proxy true →", spoofed.ip, "😱 (use the number of proxies, e.g. 1, or the proxy's IP)");
await close();
