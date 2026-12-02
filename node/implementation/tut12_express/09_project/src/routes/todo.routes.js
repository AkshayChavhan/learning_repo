// ROUTES layer: URL + method → controller. Nothing else.
import { Router } from 'express';
import { todoController } from '../controllers/todo.controller.js';

export const todoRoutes = Router();
todoRoutes.get('/', todoController.list);
todoRoutes.post('/', todoController.create);
todoRoutes.get('/:id', todoController.get);
todoRoutes.patch('/:id/complete', todoController.complete);
todoRoutes.delete('/:id', todoController.remove);
