// SERVICE layer: business rules. Knows nothing about HTTP (no req/res) → reusable from CLI, jobs, tests.
import { todoRepository } from '../repositories/todo.repository.js';

export class NotFoundError extends Error { status = 404; }
export class ValidationError extends Error { status = 400; }

export const todoService = {
  list: () => todoRepository.findAll(),

  async get(id) {
    const todo = await todoRepository.findById(id);
    if (!todo) throw new NotFoundError(`Todo ${id} not found`);
    return todo;
  },

  async create({ title }) {
    if (typeof title !== 'string' || title.trim().length < 3) throw new ValidationError('title must be at least 3 characters');
    return todoRepository.create({ title: title.trim() });
  },

  async complete(id) {
    const todo = await this.get(id);
    if (todo.done) throw new ValidationError(`Todo ${id} is already done`);   // a business rule
    return todoRepository.update(id, { done: true });
  },

  async remove(id) {
    await this.get(id);
    await todoRepository.remove(id);
  },
};
