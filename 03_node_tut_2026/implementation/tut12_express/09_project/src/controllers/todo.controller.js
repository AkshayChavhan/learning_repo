// CONTROLLER layer: HTTP in/out only — read req, call the service, shape the response.
import { todoService } from '../services/todo.service.js';

export const todoController = {
  list: async (req, res) => res.json(await todoService.list()),
  get: async (req, res) => res.json(await todoService.get(Number(req.params.id))),
  create: async (req, res) => res.status(201).json(await todoService.create(req.body ?? {})),
  complete: async (req, res) => res.json(await todoService.complete(Number(req.params.id))),
  remove: async (req, res) => { await todoService.remove(Number(req.params.id)); res.sendStatus(204); },
};
