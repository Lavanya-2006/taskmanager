export default function TaskFilters({ filters, onChange, onClear }) {
  return (
    <div className="filters-panel" aria-label="Filter tasks">
      <label className="filter-field">
        <span>Status</span>
        <select
          value={filters.status}
          onChange={(event) => onChange({ ...filters, status: event.target.value })}
        >
          <option value="">All statuses</option>
          <option value="TODO">To do</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Priority</span>
        <select
          value={filters.priority}
          onChange={(event) => onChange({ ...filters, priority: event.target.value })}
        >
          <option value="">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </label>
      {(filters.status || filters.priority) && (
        <button className="button button-text clear-filters" type="button" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  )
}
