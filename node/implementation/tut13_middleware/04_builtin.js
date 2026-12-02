// Express's 3 built-in middleware: json, urlencoded (HTML forms), static (files).
import express from 'express';
import path from 'node:path';
import { start } from './helpers.js';

const app = express();
app.use(express.json());                                       // Content-Type: application/json → req.body
app.use(express.urlencoded({ extended: false }));              // HTML <form> posts → req.body
app.use(express.static(path.join(import.meta.dirname, 'public')));   // serves ./public/index.html at /

app.post('/echo', (req, res) => res.json({ contentType: req.get('content-type'), body: req.body }));

const { url, close } = await start(app);
const show = async (label, r) => console.log(`${label.padEnd(18)} →`, r.status, (await r.text()).trim());
await show('POST JSON', await fetch(`${url}/echo`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"name":"Asha"}' }));
await show('POST form', await fetch(`${url}/echo`, { method: 'POST', body: new URLSearchParams({ name: 'Asha', city: 'Pune' }) }));
await show('POST text/plain', await fetch(`${url}/echo`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'hi' }));
await show('GET / (static)', await fetch(`${url}/`));
await close();
