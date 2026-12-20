import apiClient from './client'

export async function register(credentials) {
  const response = await apiClient.post('/auth/register', credentials)
  return response.data.data.user
}

export async function login(credentials) {
  const response = await apiClient.post('/auth/login', credentials)
  return response.data.data.user
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me')
  return response.data.data.user
}

export async function logout() {
  await apiClient.post('/auth/logout')
}
