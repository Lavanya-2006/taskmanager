import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import * as tasksApi from '../api/tasks'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'

const STATUS_LABELS = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}

function formatDate(value, isDateOnly = false) {
  if (!value) return 'Not set'
  const options = isDateOnly ? { dateStyle: 'long', timeZone: 'UTC' } : { dateStyle: 'long' }
  return new Intl.DateTimeFormat(undefined, options).format(new Date(value))
}

export default function TaskDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loadedTask, setLoadedTask] = useState(null)
  const [loadError, setLoadError] = useState({ id: '', message: '' })
  const [actionError, setActionError] = useState({ id: '', message: '' })
  const [reloadKey, setReloadKey] = useState(0)
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const task = loadedTask?.id === id ? loadedTask.value : null
  const currentLoadError = loadError.id === id ? loadError.message : ''
  const currentActionError = actionError.id === id ? actionError.message : ''
  const error = currentLoadError || currentActionError
  const isLoading = !task && !currentLoadError

  useEffect(() => {
    let isActive = true
    tasksApi.getTask(id)
      .then((result) => {
        if (isActive) setLoadedTask({ id, value: result })
      })
      .catch((requestError) => {
        if (isActive) {
          setLoadError({ id, message: getApiErrorMessage(requestError, 'Unable to load this task.') })
        }
      })

    return () => {
      isActive = false
    }
  }, [id, reloadKey])

  function retryLoading() {
    setLoadError({ id, message: '' })
    setReloadKey((current) => current + 1)
  }

  async function handleStatusChange(event) {
    const status = event.target.value
    setIsSavingStatus(true)
    setActionError({ id, message: '' })
    try {
      const updatedTask = await tasksApi.updateTaskStatus(id, status)
      setLoadedTask({ id, value: updatedTask })
    } catch (requestError) {
      setActionError({ id, message: getApiErrorMessage(requestError, 'Unable to update the task status.') })
    } finally {
      setIsSavingStatus(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task? This cannot be undone.')) return
    setIsDeleting(true)
    setActionError({ id, message: '' })
    try {
      await tasksApi.deleteTask(id)
      navigate('/', { replace: true })
    } catch (requestError) {
      setActionError({ id, message: getApiErrorMessage(requestError, 'Unable to delete this task.') })
      setIsDeleting(false)
    }
  }

  if (isLoading) return <Loading label="Loading task details…" />
  if (error && !task) {
    return (
      <section className="content-page">
        <Link className="back-link" to="/">← Back to tasks</Link>
        <ErrorMessage message={error} onRetry={retryLoading} />
      </section>
    )
  }
  if (!task) return null

  return (
    <section className="content-page">
      <Link className="back-link" to="/">← Back to tasks</Link>
      <ErrorMessage message={error} />
      <article className="task-detail-card">
        <div className="task-detail-header">
          <div>
            <span className={`status-badge status-${task.status.toLowerCase()}`}>
              {STATUS_LABELS[task.status]}
            </span>
            <p className={`priority-label priority-${task.priority.toLowerCase()}`}>
              {task.priority.toLowerCase()} priority
            </p>
          </div>
          <div className="detail-actions">
            <Link className="button button-secondary" to={`/tasks/${id}/edit`}>Edit task</Link>
            <button
              className="button button-danger"
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
        <h1>{task.title}</h1>
        <p className="task-detail-description">{task.description || 'No description provided.'}</p>
        <div className="task-detail-fields">
          <label className="form-field">
            <span>Update status</span>
            <select value={task.status} onChange={handleStatusChange} disabled={isSavingStatus}>
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </label>
          <div className="detail-field">
            <span>Due date</span>
            <strong>{formatDate(task.dueDate, true)}</strong>
          </div>
          <div className="detail-field">
            <span>Created</span>
            <strong>{formatDate(task.createdAt)}</strong>
          </div>
          <div className="detail-field">
            <span>Last updated</span>
            <strong>{formatDate(task.updatedAt)}</strong>
          </div>
        </div>
      </article>
    </section>
  )
}
