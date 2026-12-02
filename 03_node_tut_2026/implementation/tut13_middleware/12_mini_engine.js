// Build Express's middleware engine yourself (~40 lines): use(), next(), next(err), 4-arg error handlers.
import http from 'node:http';

function createApp() {
  const stack = [];                                         // ordered layers: { path, fn }
  const app = (req, res) => {
    let i = 0;
    function next(err) {
      const layer = stack[i++];
      if (!layer) {                                         // end of stack → final handler
        res.statusCode = err ? 500 : 404;
        return res.end(err ? `final handler: ${err.message}` : 'final handler: not found');
      }
      if (!req.url.startsWith(layer.path)) return next(err);         // path prefix match
      const isErrorHandler = layer.fn.length === 4;                  // ← how Express tells them apart
      if (err && !isErrorHandler) return next(err);                  // skip normal mw while in error mode
      if (!err && isErrorHandler) return next();                     // skip error mw while all is well
      try {
        const result = err ? layer.fn(err, req, res, next) : layer.fn(req, res, next);
        if (result instanceof Promise) result.catch(next);           // ← Express 5's async error forwarding
      } catch (e) {
        next(e);                                                     // sync throw → error mode
      }
    }
    next();
  };
  app.use = (path, fn) => { if (typeof path === 'function') [fn, path] = [path, '/']; stack.push({ path, fn }); return app; };
  app.listen = (...args) => http.createServer(app).listen(...args);
  return app;
}

// --- use it like Express
const app = createApp();
app.use((req, res, next) => { req.trail = ['logger']; next(); });
app.use('/admin', (req, res, next) => (req.headers.authorization ? next() : (res.statusCode = 401, res.end('401 from auth mw'))));
app.use('/sync', () => { throw new Error('sync boom'); });
app.use('/async', async () => { await null; throw new Error('async boom'); });
app.use('/ok', (req, res) => res.end(`ok via ${req.trail.join(' → ')} → handler`));
app.use((err, req, res, next) => { res.statusCode = 500; res.end(`my error handler caught: ${err.message}`); });

const server = app.listen(0);
const url = `http://localhost:${server.address().port}`;
for (const p of ['/ok', '/admin', '/sync', '/async', '/nothing']) {
  const r = await fetch(url + p);
  console.log(`GET ${p.padEnd(9)} → ${r.status} ${await r.text()}`);
}
server.close();
