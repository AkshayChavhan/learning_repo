// DATA layer: the ONLY place that knows how todos are stored (in-memory now; Postgres/Mongo later — tut15).
const todos = new Map();
let nextId = 1;

export const todoRepository = {
  findAll: async () => [...todos.values()],
  findById: async (id) => todos.get(id) ?? null,
  create: async (data) => { const todo = { id: nextId++, done: false, ...data }; todos.set(todo.id, todo); return todo; },
  update: async (id, data) => { const todo = { ...todos.get(id), ...data }; todos.set(id, todo); return todo; },
  remove: async (id) => todos.delete(id),
};
