export default function IssueFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onClear,
}) {
  return (
    <section className="filter-bar" aria-label="Search and filter issues">
      <label className="search-field">
        <span className="sr-only">Search title, description, or assignee</span>
        <span aria-hidden="true" className="search-icon">⌕</span>
        <input
          type="search"
          placeholder="Search title, description, or assignee…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <label>
        <span className="sr-only">Filter by status</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All statuses</option>
          <option>To Do</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by priority</span>
        <select value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>
      {(search || status || priority) && (
        <button className="text-button clear-filters" type="button" onClick={onClear}>
          Clear filters
        </button>
      )}
    </section>
  );
}
