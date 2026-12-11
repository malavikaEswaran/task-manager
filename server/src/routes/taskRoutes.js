import express from 'express';
import mongoose from 'mongoose';
import Task, { TASK_STATUSES } from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Every task endpoint requires a valid JWT
router.use(requireAuth);

/**
 * Loads a task by ID and verifies that it belongs to the authenticated user.
 */
async function findOwnedTask(taskId, userId) {
  if (!mongoose.isValidObjectId(taskId)) {
    return { errorStatus: 400, errorMessage: 'Invalid task ID' };
  }

  const task = await Task.findById(taskId);
  if (!task) {
    return { errorStatus: 404, errorMessage: 'Task not found' };
  }

  if (task.user.toString() !== userId) {
    return { errorStatus: 403, errorMessage: 'You do not have permission to access this task' };
  }

  return { task };
}

/**
 * Parses an optional dueDate value into a Date or null.
 */
function parseDueDate(value) {
  if (value === undefined || value === null || value === '') {
    return { date: null };
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { invalid: true };
  }

  return { date: parsed };
}

// GET /api/tasks
router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.userId };

    if (req.query.status && TASK_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks
router.post('/', async (req, res, next) => {
  try {
    const { title, description, status, dueDate } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Status must be todo, in-progress, or done' });
    }

    const parsedDate = parseDueDate(dueDate);
    if (parsedDate.invalid) {
      return res.status(400).json({ error: 'Please provide a valid due date' });
    }

    const task = await Task.create({
      user: req.userId,
      title: String(title).trim(),
      description: description !== undefined ? String(description).trim() : '',
      status: status || 'todo',
      dueDate: parsedDate.date
    });

    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id
router.get('/:id', async (req, res, next) => {
  try {
    const result = await findOwnedTask(req.params.id, req.userId);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ error: result.errorMessage });
    }

    res.json({ task: result.task });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res, next) => {
  try {
    const result = await findOwnedTask(req.params.id, req.userId);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ error: result.errorMessage });
    }

    const { task } = result;
    const { title, description, status, dueDate } = req.body || {};

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ error: 'Task title cannot be empty' });
      }
      task.title = String(title).trim();
    }

    if (description !== undefined) {
      task.description = String(description).trim();
    }

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Status must be todo, in-progress, or done' });
      }
      task.status = status;
    }

    if (dueDate !== undefined) {
      const parsedDate = parseDueDate(dueDate);
      if (parsedDate.invalid) {
        return res.status(400).json({ error: 'Please provide a valid due date' });
      }
      task.dueDate = parsedDate.date;
    }

    await task.save();
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await findOwnedTask(req.params.id, req.userId);
    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ error: result.errorMessage });
    }

    await result.task.deleteOne();
    res.json({ message: 'Task deleted', id: result.task._id });
  } catch (err) {
    next(err);
  }
});

export default router;
