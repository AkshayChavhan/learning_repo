// Unit-test middleware WITHOUT a server: fake req, fake res, spy next.  Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeAuthenticate } from './lib/auth.js';

const fakeRes = () => {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};
const authenticate = makeAuthenticate((token) => (token === 'good' ? { id: 1 } : null));

test('valid token → sets req.user and calls next()', () => {
  const req = { headers: { authorization: 'Bearer good' } };
  let called = false;
  authenticate(req, fakeRes(), () => { called = true; });
  assert.equal(called, true);
  assert.deepEqual(req.user, { id: 1 });
});

test('missing token → 401 and next() NOT called', () => {
  const res = fakeRes();
  let called = false;
  authenticate({ headers: {} }, res, () => { called = true; });
  assert.equal(called, false);
  assert.equal(res.statusCode, 401);
});

test('wrong scheme → 401', () => {
  const res = fakeRes();
  authenticate({ headers: { authorization: 'Basic good' } }, res, () => {});
  assert.equal(res.statusCode, 401);
});
