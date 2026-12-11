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
        <span className="sr-only">Search title or description</span>
        <span aria-hidden="true" className="search-icon">⌕</span>
        <input
          type="search"
          placeholder="Search issues…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <label>
        <span className="sr-only">Filter by status</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All statuses</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
      </label>
      <label>
        <span className="sr-only">Filter by priority</span>
        <select value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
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
