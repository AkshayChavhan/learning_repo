// You already use emitters: http servers, streams, process are all EventEmitters.
import http from 'node:http';
import { EventEmitter } from 'node:events';
import { createReadStream } from 'node:fs';

const server = http.createServer((req, res) => res.end('ok'));
console.log('http.Server is an EventEmitter →', server instanceof EventEmitter);
console.log('ReadStream  is an EventEmitter →', createReadStream(import.meta.filename) instanceof EventEmitter);
console.log('process     is an EventEmitter →', process instanceof EventEmitter);

server.on('listening', () => {
  console.log('event: listening on', server.address().port);
  server.close();
});
server.on('close', () => console.log('event: close'));
server.listen(0);
