// router.param: run shared logic whenever a route has :id (e.g. load the record or 404 once).
import express from 'express';
import { start, call } from './helpers.js';

const db = new Map([['1', { id: '1', title: 'Learn Express' }]]);
const todos = express.Router();

todos.param('id', (req, res, next, id) => {
  const todo = db.get(id);
  if (!todo) return res.status(404).json({ error: `Todo ${id} not found` });
  req.todo = todo;                                     // attach for the handlers below
  next();                                              // continue to the route handler
});

todos.get('/:id', (req, res) => res.json(req.todo));
todos.delete('/:id', (req, res) => { db.delete(req.todo.id); res.sendStatus(204); });

const app = express().use('/todos', todos);
const { url, close } = await start(app);
await call(url, 'GET', '/todos/1');
await call(url, 'GET', '/todos/99');
await call(url, 'DELETE', '/todos/1');
await call(url, 'GET', '/todos/1');
await close();
