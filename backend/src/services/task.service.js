const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

async function listTasks(ownerId, filters) {
  const criteria = { owner: ownerId };
  if (filters.status) {
    criteria.status = filters.status;
  }
  if (filters.priority) {
    criteria.priority = filters.priority;
  }

  return Task.find(criteria).sort({ createdAt: -1 });
}

async function getTask(taskId, ownerId) {
  const task = await Task.findOne({ _id: taskId, owner: ownerId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
}

async function createTask(ownerId, input) {
  return Task.create({
    title: input.title,
    description: input.description,
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate,
    owner: ownerId,
  });
}

async function updateTask(taskId, ownerId, input) {
  const updates = {};
  for (const field of ['title', 'description', 'status', 'priority', 'dueDate']) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      updates[field] = input[field];
    }
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: ownerId },
    { $set: updates },
    { new: true, runValidators: true },
  );
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
}

async function updateTaskStatus(taskId, ownerId, status) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: ownerId },
    { $set: { status } },
    { new: true, runValidators: true },
  );
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
}

async function deleteTask(taskId, ownerId) {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: ownerId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
}

module.exports = {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
  updateTaskStatus,
};
