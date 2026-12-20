import { useState } from 'react'
import ErrorMessage from './ErrorMessage'

function getInitialValues(task) {
  return {
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'TODO',
    priority: task?.priority || 'MEDIUM',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
  }
}

export default function TaskForm({
  initialValues,
  onSubmit,
  submitLabel,
  isSubmitting,
  error,
}) {
  const [values, setValues] = useState(() => getInitialValues(initialValues))

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    await onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate ? `${values.dueDate}T00:00:00.000Z` : null,
    })
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <ErrorMessage message={error} />
      <label className="form-field">
        <span>Task title <span className="required-mark">*</span></span>
        <input
          autoFocus
          name="title"
          value={values.title}
          onChange={handleChange}
          maxLength={120}
          required
          placeholder="What needs to get done?"
        />
      </label>
      <label className="form-field">
        <span>Description</span>
        <textarea
          name="description"
          value={values.description}
          onChange={handleChange}
          maxLength={2000}
          rows={5}
          placeholder="Add a few helpful details…"
        />
      </label>
      <div className="form-row">
        <label className="form-field">
          <span>Status</span>
          <select name="status" value={values.status} onChange={handleChange}>
            <option value="TODO">To do</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </label>
        <label className="form-field">
          <span>Priority</span>
          <select name="priority" value={values.priority} onChange={handleChange}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
      </div>
      <label className="form-field">
        <span>Due date</span>
        <input
          type="date"
          name="dueDate"
          value={values.dueDate}
          onChange={handleChange}
        />
      </label>
      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
