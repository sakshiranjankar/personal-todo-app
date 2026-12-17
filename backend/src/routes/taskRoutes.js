const express = require('express');
const { body, param, query } = require('express-validator');
const authenticate = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');
const { PRIORITIES } = require('../models/Task');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
} = require('../controllers/taskController');

const router = express.Router();

const STATUS_FILTERS = ['pending', 'completed', 'overdue', 'upcoming'];

// All task routes require a valid JWT
router.use(authenticate);

router.get(
  '/',
  [
    query('status')
      .optional({ values: 'falsy' })
      .isIn(STATUS_FILTERS)
      .withMessage(`Status filter must be one of: ${STATUS_FILTERS.join(', ')}.`),
    query('priority')
      .optional({ values: 'falsy' })
      .isIn(PRIORITIES)
      .withMessage(`Priority filter must be one of: ${PRIORITIES.join(', ')}.`),
    query('search').optional().isString().withMessage('Search query must be a string.'),
    handleValidationErrors,
  ],
  getTasks
);

router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Task title is required.')
      .isLength({ max: 200 })
      .withMessage('Task title cannot exceed 200 characters.'),
    body('description')
      .optional()
      .isString()
      .withMessage('Description must be a string.')
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters.'),
    body('priority')
      .optional()
      .isIn(PRIORITIES)
      .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}.`),
    body('dueDate')
      .optional({ nullable: true, values: 'falsy' })
      .isISO8601()
      .withMessage('Due date must be a valid ISO 8601 date.'),
    handleValidationErrors,
  ],
  createTask
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid task ID format.'),
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Task title cannot be empty.')
      .isLength({ max: 200 })
      .withMessage('Task title cannot exceed 200 characters.'),
    body('description')
      .optional()
      .isString()
      .withMessage('Description must be a string.')
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters.'),
    body('priority')
      .optional()
      .isIn(PRIORITIES)
      .withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}.`),
    body('dueDate')
      .optional({ nullable: true, values: 'falsy' })
      .isISO8601()
      .withMessage('Due date must be a valid ISO 8601 date.'),
    body('completed').optional().isBoolean().withMessage('Completed must be a boolean.'),
    handleValidationErrors,
  ],
  updateTask
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task ID format.'), handleValidationErrors],
  deleteTask
);

router.patch(
  '/:id/toggle',
  [param('id').isMongoId().withMessage('Invalid task ID format.'), handleValidationErrors],
  toggleTask
);

module.exports = router;
