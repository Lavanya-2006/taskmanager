jest.mock('../src/services/task.service', () => ({
  createTask: jest.fn(),
  deleteTask: jest.fn(),
  getTask: jest.fn(),
  listTasks: jest.fn(),
  updateTask: jest.fn(),
  updateTaskStatus: jest.fn(),
}));

const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/task.service');
const User = require('../src/models/User');
const { createAuthToken } = require('../src/utils/authToken');
const ApiError = require('../src/utils/ApiError');

const ownerId = '507f1f77bcf86cd799439011';
const taskId = '507f1f77bcf86cd799439012';
const testUser = {
  id: ownerId,
  email: 'owner@example.com',
  toJSON() {
    return { id: this.id, email: this.email };
  },
};
const testTask = {
  id: taskId,
  title: 'Review release',
  status: 'TODO',
  priority: 'HIGH',
  owner: ownerId,
};
const authCookie = `taskflow_token=${createAuthToken(ownerId)}`;

beforeEach(() => {
  jest.spyOn(User, 'findById').mockResolvedValue(testUser);
  taskService.createTask.mockResolvedValue(testTask);
  taskService.deleteTask.mockResolvedValue(undefined);
  taskService.getTask.mockResolvedValue(testTask);
  taskService.listTasks.mockResolvedValue([testTask]);
  taskService.updateTask.mockResolvedValue(testTask);
  taskService.updateTaskStatus.mockResolvedValue({ ...testTask, status: 'COMPLETED' });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('task API', () => {
  test('requires authentication before reaching task services', async () => {
    const response = await request(app).get('/api/tasks');

    expect(response.status).toBe(401);
    expect(taskService.listTasks).not.toHaveBeenCalled();
  });

  test('lists the signed-in user tasks with validated filters', async () => {
    const response = await request(app)
      .get('/api/tasks?status=TODO&priority=HIGH')
      .set('Cookie', authCookie);

    expect(response.status).toBe(200);
    expect(response.body.data.tasks).toHaveLength(1);
    expect(taskService.listTasks).toHaveBeenCalledWith(ownerId, {
      status: 'TODO',
      priority: 'HIGH',
    });
  });

  test('creates a task through the authenticated owner context', async () => {
    const input = {
      title: 'Review release',
      description: 'Check the release notes.',
      status: 'TODO',
      priority: 'HIGH',
    };
    const response = await request(app)
      .post('/api/tasks')
      .set('Cookie', authCookie)
      .send(input);

    expect(response.status).toBe(201);
    expect(taskService.createTask).toHaveBeenCalledWith(ownerId, input);
  });

  test('retrieves, updates, and changes status of an owned task', async () => {
    const detail = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Cookie', authCookie);
    expect(detail.status).toBe(200);
    expect(taskService.getTask).toHaveBeenCalledWith(taskId, ownerId);

    const update = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Cookie', authCookie)
      .send({ title: 'Updated title' });
    expect(update.status).toBe(200);
    expect(taskService.updateTask).toHaveBeenCalledWith(taskId, ownerId, { title: 'Updated title' });

    const status = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Cookie', authCookie)
      .send({ status: 'COMPLETED' });
    expect(status.status).toBe(200);
    expect(status.body.data.task.status).toBe('COMPLETED');
    expect(taskService.updateTaskStatus).toHaveBeenCalledWith(taskId, ownerId, 'COMPLETED');
  });

  test('deletes an owned task', async () => {
    const response = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Cookie', authCookie);

    expect(response.status).toBe(200);
    expect(taskService.deleteTask).toHaveBeenCalledWith(taskId, ownerId);
  });

  test('returns 404 for a task the service cannot find for this owner', async () => {
    taskService.getTask.mockRejectedValue(new ApiError(404, 'Task not found.'));

    const response = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Cookie', authCookie);

    expect(response.status).toBe(404);
    expect(response.body.error.message).toBe('Task not found.');
  });

  test('rejects invalid task filters and payloads before service calls', async () => {
    const invalidFilter = await request(app)
      .get('/api/tasks?status=DONE')
      .set('Cookie', authCookie);
    expect(invalidFilter.status).toBe(400);
    expect(taskService.listTasks).not.toHaveBeenCalled();

    const invalidTask = await request(app)
      .post('/api/tasks')
      .set('Cookie', authCookie)
      .send({ title: '', status: 'DONE' });
    expect(invalidTask.status).toBe(400);
    expect(taskService.createTask).not.toHaveBeenCalled();
  });
});
