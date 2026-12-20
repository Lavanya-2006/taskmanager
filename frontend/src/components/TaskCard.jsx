import { Link } from 'react-router-dom'

const STATUS_LABELS = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}

export default function TaskCard({ task }) {
  return (
    <Link className="task-card" to={`/tasks/${task.id}`}>
      <div className="task-card-top">
        <span className={`status-badge status-${task.status.toLowerCase()}`}>
          {STATUS_LABELS[task.status] || task.status}
        </span>
        <span className={`priority-label priority-${task.priority.toLowerCase()}`}>
          {task.priority.toLowerCase()} priority
        </span>
      </div>
      <h2>{task.title}</h2>
      <p className="task-card-description">
        {task.description || 'No description provided.'}
      </p>
      <div className="task-card-bottom">
        <span>
          {task.dueDate
            ? `Due ${new Date(task.dueDate).toLocaleDateString(undefined, { timeZone: 'UTC' })}`
            : 'No due date'}
        </span>
        <span aria-hidden="true">View task <span className="arrow">→</span></span>
      </div>
    </Link>
  )
}
