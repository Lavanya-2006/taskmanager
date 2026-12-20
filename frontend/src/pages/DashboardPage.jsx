import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import * as tasksApi from '../api/tasks'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import TaskCard from '../components/TaskCard'
import TaskFilters from '../components/TaskFilters'

export default function DashboardPage() {
  const [filters, setFilters] = useState({ status: '', priority: '' })
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isActive = true
    tasksApi.listTasks(filters)
      .then((result) => {
        if (isActive) setTasks(result)
      })
      .catch((requestError) => {
        if (isActive) setError(getApiErrorMessage(requestError, 'Unable to load your tasks.'))
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [filters, reloadKey])

  function handleFilterChange(nextFilters) {
    setIsLoading(true)
    setError('')
    setFilters(nextFilters)
  }

  function retryLoading() {
    setIsLoading(true)
    setError('')
    setReloadKey((current) => current + 1)
  }

  function clearFilters() {
    handleFilterChange({ status: '', priority: '' })
  }

  return (
    <section className="dashboard-page">
      <div className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Your tasks, in focus.</h1>
          <p className="page-subtitle">A little progress, consistently, adds up.</p>
        </div>
        <Link className="button button-primary" to="/tasks/new">
          <span aria-hidden="true">＋</span> New task
        </Link>
      </div>

      <div className="task-toolbar">
        <div>
          <h2>All tasks</h2>
          <p>{isLoading ? 'Loading your list…' : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}</p>
        </div>
        <TaskFilters filters={filters} onChange={handleFilterChange} onClear={clearFilters} />
      </div>

      <ErrorMessage message={error} onRetry={retryLoading} />
      {isLoading ? (
        <Loading label="Loading your tasks…" />
      ) : error ? null : tasks.length ? (
        <div className="task-grid">
          {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">✓</span>
          <h2>{filters.status || filters.priority ? 'No tasks match those filters' : 'A fresh start.'}</h2>
          <p>
            {filters.status || filters.priority
              ? 'Try changing or clearing the filters.'
              : 'Create your first task and give your day a little direction.'}
          </p>
          {filters.status || filters.priority ? (
            <button className="button button-secondary" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          ) : (
            <Link className="button button-primary" to="/tasks/new">Create a task</Link>
          )}
        </div>
      )}
    </section>
  )
}
