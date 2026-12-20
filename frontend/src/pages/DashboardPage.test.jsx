import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import * as tasksApi from '../api/tasks'
import DashboardPage from './DashboardPage'

vi.mock('../api/tasks', () => ({
  listTasks: vi.fn(),
}))

const task = {
  id: 'task-id',
  title: 'Prepare weekly plan',
  description: 'Choose the next priorities.',
  status: 'TODO',
  priority: 'HIGH',
  dueDate: null,
}

function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  )
}

describe('DashboardPage', () => {
  beforeEach(() => {
    tasksApi.listTasks.mockResolvedValue([task])
  })

  it('loads and displays the user task list', async () => {
    renderDashboard()

    expect(await screen.findByText('Prepare weekly plan')).toBeInTheDocument()
    expect(tasksApi.listTasks).toHaveBeenCalledWith({ status: '', priority: '' })
  })

  it('refetches tasks when a status filter changes', async () => {
    const user = userEvent.setup()
    renderDashboard()

    await screen.findByText('Prepare weekly plan')
    await user.selectOptions(screen.getByLabelText('Status'), 'IN_PROGRESS')

    await waitFor(() => {
      expect(tasksApi.listTasks).toHaveBeenLastCalledWith({
        status: 'IN_PROGRESS',
        priority: '',
      })
    })
  })

  it('shows an empty state and allows clearing filters', async () => {
    const user = userEvent.setup()
    tasksApi.listTasks.mockResolvedValue([])
    renderDashboard()

    expect(await screen.findByText('A fresh start.')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Priority'), 'HIGH')

    const emptyStateHeading = await screen.findByText('No tasks match those filters')
    expect(emptyStateHeading).toBeInTheDocument()
    await user.click(within(emptyStateHeading.parentElement).getByRole('button', { name: 'Clear filters' }))

    await waitFor(() => {
      expect(tasksApi.listTasks).toHaveBeenLastCalledWith({ status: '', priority: '' })
    })
  })

  it('renders a retryable error when the API fails', async () => {
    tasksApi.listTasks.mockRejectedValue(new Error('network unavailable'))
    renderDashboard()

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load your tasks.')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(tasksApi.listTasks).toHaveBeenCalledTimes(2))
  })
})
