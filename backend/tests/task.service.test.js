const Task = require('../src/models/Task');
const taskService = require('../src/services/task.service');

const taskId = '507f1f77bcf86cd799439012';
const ownerId = '507f1f77bcf86cd799439011';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('task ownership in the service layer', () => {
  test('always scopes list queries to the owner, regardless of supplied owner filters', async () => {
    const sort = jest.fn().mockResolvedValue([]);
    jest.spyOn(Task, 'find').mockReturnValue({ sort });

    await taskService.listTasks(ownerId, {
      status: 'TODO',
      priority: 'HIGH',
      owner: 'another-owner',
    });

    expect(Task.find).toHaveBeenCalledWith({
      owner: ownerId,
      status: 'TODO',
      priority: 'HIGH',
    });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('scopes detail, update, status, and delete queries by both task ID and owner', async () => {
    const findOne = jest.spyOn(Task, 'findOne').mockResolvedValue(null);
    const findOneAndUpdate = jest.spyOn(Task, 'findOneAndUpdate').mockResolvedValue(null);
    const findOneAndDelete = jest.spyOn(Task, 'findOneAndDelete').mockResolvedValue(null);

    await expect(taskService.getTask(taskId, ownerId)).rejects.toMatchObject({ statusCode: 404 });
    await expect(taskService.updateTask(taskId, ownerId, {
      title: 'Updated',
      owner: 'another-owner',
    })).rejects.toMatchObject({ statusCode: 404 });
    await expect(taskService.updateTaskStatus(taskId, ownerId, 'COMPLETED'))
      .rejects.toMatchObject({ statusCode: 404 });
    await expect(taskService.deleteTask(taskId, ownerId)).rejects.toMatchObject({ statusCode: 404 });

    expect(findOne).toHaveBeenCalledWith({ _id: taskId, owner: ownerId });
    expect(findOneAndUpdate).toHaveBeenNthCalledWith(
      1,
      { _id: taskId, owner: ownerId },
      { $set: { title: 'Updated' } },
      { new: true, runValidators: true },
    );
    expect(findOneAndUpdate).toHaveBeenNthCalledWith(
      2,
      { _id: taskId, owner: ownerId },
      { $set: { status: 'COMPLETED' } },
      { new: true, runValidators: true },
    );
    expect(findOneAndDelete).toHaveBeenCalledWith({ _id: taskId, owner: ownerId });
  });

  test('assigns the authenticated owner and ignores an owner supplied in task input', async () => {
    const create = jest.spyOn(Task, 'create').mockResolvedValue({});

    await taskService.createTask(ownerId, {
      title: 'New task',
      owner: 'another-owner',
    });

    expect(create).toHaveBeenCalledWith({
      title: 'New task',
      description: undefined,
      status: undefined,
      priority: undefined,
      dueDate: undefined,
      owner: ownerId,
    });
  });
});
