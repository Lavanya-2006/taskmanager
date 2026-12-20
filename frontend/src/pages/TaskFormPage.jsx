import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import * as tasksApi from '../api/tasks'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import TaskForm from '../components/TaskForm'

export default function TaskFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)
  const [loadedTask, setLoadedTask] = useState(null)
  const [loadError, setLoadError] = useState({ id: '', message: '' })
  const [reloadKey, setReloadKey] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const task = loadedTask?.id === id ? loadedTask.value : null
  const loadErrorMessage = loadError.id === id ? loadError.message : ''
  const isLoading = isEditing && !task && !loadErrorMessage

  useEffect(() => {
    if (!isEditing) return undefined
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
  }, [id, isEditing, reloadKey])

  function retryLoading() {
    setLoadError({ id, message: '' })
    setReloadKey((current) => current + 1)
  }

  async function handleSubmit(values) {
    setIsSubmitting(true)
    setError('')
    try {
      const savedTask = isEditing
        ? await tasksApi.updateTask(id, values)
        : await tasksApi.createTask(values)
      navigate(`/tasks/${savedTask.id}`, { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to save this task.'))
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <Loading label="Loading task…" />
  if (loadErrorMessage && isEditing && !task) {
    return (
      <section className="content-page">
        <Link className="back-link" to="/">← Back to tasks</Link>
        <ErrorMessage message={loadErrorMessage} onRetry={retryLoading} />
      </section>
    )
  }

  return (
    <section className="content-page form-page">
      <Link className="back-link" to={isEditing ? `/tasks/${id}` : '/'}>← Back</Link>
      <div className="form-page-heading">
        <p className="eyebrow">{isEditing ? 'REFINE YOUR PLAN' : 'MAKE A PLAN'}</p>
        <h1>{isEditing ? 'Edit task' : 'Create a task'}</h1>
        <p className="page-subtitle">
          {isEditing ? 'Adjust the details as your work evolves.' : 'Capture the next thing you want to move forward.'}
        </p>
      </div>
      <div className="form-card">
        <TaskForm
          key={isEditing ? id : 'new'}
          initialValues={task}
          onSubmit={handleSubmit}
          submitLabel={isEditing ? 'Save changes' : 'Create task'}
          isSubmitting={isSubmitting}
          error={error}
        />
      </div>
    </section>
  )
}
