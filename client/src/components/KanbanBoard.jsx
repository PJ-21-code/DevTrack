import IssueCard from "./IssueCard";

const columns = [
  { status: "To Do", marker: "blue" },
  { status: "In Progress", marker: "amber" },
  { status: "Done", marker: "green" },
];

export default function KanbanBoard({ issues, onEdit, onDelete, onStatusChange, pendingStatusIds }) {
  return (
    <section className="kanban-board" aria-label="Issues grouped by status">
      {columns.map(({ status, marker }) => {
        const columnIssues = issues.filter((issue) => issue.status === status);
        return (
          <section className="kanban-column" key={status} aria-labelledby={`column-${status.replace(" ", "-")}`}>
            <header className="column-heading">
              <div>
                <span className={`column-marker marker-${marker}`} />
                <h2 id={`column-${status.replace(" ", "-")}`}>{status}</h2>
                <span className="column-count">{columnIssues.length}</span>
              </div>
            </header>
            <div className="column-content">
              {columnIssues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={onStatusChange}
                  isStatusSaving={pendingStatusIds.has(issue.id)}
                />
              ))}
              {columnIssues.length === 0 && <p className="column-empty">No issues here</p>}
            </div>
          </section>
        );
      })}
    </section>
  );
}
