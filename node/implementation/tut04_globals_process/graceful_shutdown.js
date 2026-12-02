// Graceful shutdown: on SIGINT (Ctrl+C) / SIGTERM (docker stop, k8s), stop accepting
// new requests, finish in-flight ones, close resources, then exit.
import http from 'node:http';

const server = http.createServer((req, res) => res.end('ok\n'));
server.listen(3002, () => console.log(`pid ${process.pid} listening on :3002`));

function shutdown(signal) {
  console.log(`\n${signal} received → closing server…`);
  server.close(() => {                       // waits for open connections to finish
    console.log('server closed, DB/queues would close here → bye 👋');
    process.exit(0);
  });
  setTimeout(() => { console.error('forced exit after 10s'); process.exit(1); }, 10_000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
