const taskService = require('../services/task.service');

async function listTasks(req, res) {
  const tasks = await taskService.listTasks(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: { tasks },
  });
}

async function getTask(req, res) {
  const task = await taskService.getTask(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: { task },
  });
}

async function createTask(req, res) {
  const task = await taskService.createTask(req.user.id, req.body);
  res.status(201).json({
    success: true,
    data: { task },
  });
}

async function updateTask(req, res) {
  const task = await taskService.updateTask(req.params.id, req.user.id, req.body);
  res.status(200).json({
    success: true,
    data: { task },
  });
}

async function updateTaskStatus(req, res) {
  const task = await taskService.updateTaskStatus(
    req.params.id,
    req.user.id,
    req.body.status,
  );
  res.status(200).json({
    success: true,
    data: { task },
  });
}

async function deleteTask(req, res) {
  await taskService.deleteTask(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: { message: 'Task deleted successfully.' },
  });
}

module.exports = {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
  updateTaskStatus,
};
