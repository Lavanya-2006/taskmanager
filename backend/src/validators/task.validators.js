const { body, param, query } = require('express-validator');

const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'COMPLETED'];
const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const EDITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const taskIdRule = param('id')
  .isMongoId()
  .withMessage('A valid task ID is required.');

const listTaskRules = [
  query('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status filter is invalid.'),
  query('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority filter is invalid.'),
];

const createTaskRules = [
  body('title')
    .isString()
    .withMessage('Title must be a string.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title is required.')
    .bail()
    .isLength({ max: 120 })
    .withMessage('Title must be 120 characters or fewer.'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string.')
    .bail()
    .isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status is invalid.'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority is invalid.'),
  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date.')
    .bail()
    .toDate(),
];

const updateTaskRules = [
  body().custom((value) => (
    value !== null
    && typeof value === 'object'
    && !Array.isArray(value)
    && EDITABLE_FIELDS.some((field) => Object.prototype.hasOwnProperty.call(value, field))
  )).withMessage('At least one editable task field is required.'),
  body('title')
    .optional()
    .isString()
    .withMessage('Title must be a string.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty.')
    .bail()
    .isLength({ max: 120 })
    .withMessage('Title must be 120 characters or fewer.'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string.')
    .bail()
    .isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status is invalid.'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority is invalid.'),
  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date.')
    .bail()
    .toDate(),
];

const updateTaskStatusRules = [
  body('status')
    .isIn(TASK_STATUSES)
    .withMessage('Status is invalid.'),
];

module.exports = {
  createTaskRules,
  listTaskRules,
  taskIdRule,
  updateTaskRules,
  updateTaskStatusRules,
};
