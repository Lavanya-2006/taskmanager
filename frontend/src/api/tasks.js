import apiClient from './client'

export async function listTasks(filters = {}) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => Boolean(value)),
  )
  const response = await apiClient.get('/tasks', { params })
  return response.data.data.tasks
}

export async function getTask(taskId) {
  const response = await apiClient.get(`/tasks/${taskId}`)
  return response.data.data.task
}

export async function createTask(task) {
  const response = await apiClient.post('/tasks', task)
  return response.data.data.task
}

export async function updateTask(taskId, task) {
  const response = await apiClient.patch(`/tasks/${taskId}`, task)
  return response.data.data.task
}

export async function updateTaskStatus(taskId, status) {
  const response = await apiClient.patch(`/tasks/${taskId}/status`, { status })
  return response.data.data.task
}

export async function deleteTask(taskId) {
  const response = await apiClient.delete(`/tasks/${taskId}`)
  return response.data.data
}
