const Task = require('../models/Task');
const { AppError } = require('../middleware/errorHandler');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/tasks
 * List only the authenticated user's tasks, with optional status, priority, and search filters.
 */
async function getTasks(req, res, next) {
  try {
    const filter = { user: req.user.id };
    const { status, priority, search } = req.query;
    const now = new Date();

    if (status === 'pending') {
      filter.completed = false;
    } else if (status === 'completed') {
      filter.completed = true;
    } else if (status === 'overdue') {
      filter.completed = false;
      filter.dueDate = { $ne: null, $lt: now };
    } else if (status === 'upcoming') {
      filter.completed = false;
      filter.dueDate = { $gt: now };
    }

    if (priority) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/tasks
 * Create a new task owned by the authenticated user.
 */
async function createTask(req, res, next) {
  try {
    const { title, description, priority, dueDate } = req.body;

    const task = await Task.create({
      user: req.user.id,
      title: title.trim(),
      description: description !== undefined ? description.trim() : '',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/tasks/:id
 * Update an owned task. Returns 404 if not found or owned by another user.
 */
async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return next(new AppError(404, 'Task not found.'));
    }

    const { title, description, priority, dueDate, completed } = req.body;

    if (title !== undefined) {
      task.title = title.trim();
    }
    if (description !== undefined) {
      task.description = description.trim();
    }
    if (priority !== undefined) {
      task.priority = priority;
    }
    if (dueDate !== undefined) {
      task.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (completed !== undefined) {
      task.completed = Boolean(completed);
      task.completedAt = task.completed ? new Date() : null;
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 * Delete an owned task. Returns 404 if not found or owned by another user.
 */
async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return next(new AppError(404, 'Task not found.'));
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/tasks/:id/toggle
 * Toggle completion state of an owned task. Returns 404 if not found or owned by another user.
 */
async function toggleTask(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return next(new AppError(404, 'Task not found.'));
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    return res.status(200).json({
      success: true,
      message: task.completed ? 'Task marked as completed.' : 'Task reopened.',
      task,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
};
