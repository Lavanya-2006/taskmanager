import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import TaskForm from './TaskForm'

describe('TaskForm', () => {
  it('submits normalized task fields and converts an empty due date to null', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <TaskForm
        initialValues={null}
        onSubmit={onSubmit}
        submitLabel="Create task"
        isSubmitting={false}
        error=""
      />,
    )

    await user.type(screen.getByLabelText(/Task title/), '  Finish report  ')
    await user.type(screen.getByLabelText('Description'), '  Share the final summary.  ')
    await user.selectOptions(screen.getByLabelText('Priority'), 'HIGH')
    fireEvent.change(screen.getByLabelText('Due date'), {
      target: { value: '2030-01-02' },
    })
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Finish report',
      description: 'Share the final summary.',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2030-01-02T00:00:00.000Z',
    })
  })
})
