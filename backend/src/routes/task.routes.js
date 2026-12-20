const express = require('express');
const taskController = require('../controllers/task.controller');
const { authenticate } = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  createTaskRules,
  listTaskRules,
  taskIdRule,
  updateTaskRules,
  updateTaskStatusRules,
} = require('../validators/task.validators');

const router = express.Router();

router.use(authenticate);
router.get('/', validate(listTaskRules), taskController.listTasks);
router.post('/', validate(createTaskRules), taskController.createTask);
router.get('/:id', validate([taskIdRule]), taskController.getTask);
router.patch('/:id/status', validate([taskIdRule, ...updateTaskStatusRules]), taskController.updateTaskStatus);
router.patch('/:id', validate([taskIdRule, ...updateTaskRules]), taskController.updateTask);
router.delete('/:id', validate([taskIdRule]), taskController.deleteTask);

module.exports = router;
