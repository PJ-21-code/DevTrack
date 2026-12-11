const statuses = ["To Do", "In Progress", "Done"];

export default function IssueCard({ issue, onEdit, onDelete, onStatusChange, isStatusSaving }) {
  return (
    <article className="issue-card">
      <div className="issue-card-topline">
        <span className={`priority-badge priority-${issue.priority.toLowerCase()}`}>
          <span aria-hidden="true" className="priority-dot" />
          {issue.priority}
        </span>
        <div className="issue-actions">
          <button className="icon-button" type="button" aria-label={`Edit ${issue.title}`} onClick={() => onEdit(issue)}>
            Edit
          </button>
          <button className="icon-button danger-text" type="button" aria-label={`Delete ${issue.title}`} onClick={() => onDelete(issue)}>
            Delete
          </button>
        </div>
      </div>
      <h3>{issue.title}</h3>
      {issue.description && <p className="issue-description">{issue.description}</p>}
      <div className="issue-card-footer">
        <span className="assignee">
          <span className="avatar" aria-hidden="true">
            {issue.assignee ? issue.assignee.trim().charAt(0).toUpperCase() : "—"}
          </span>
          {issue.assignee || "Unassigned"}
        </span>
        <label className="status-control">
          <span className="sr-only">Change status for {issue.title}</span>
          <select
            value={issue.status}
            onChange={(event) => onStatusChange(issue, event.target.value)}
            disabled={isStatusSaving}
          >
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
    </article>
  );
}
