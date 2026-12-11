const cards = [
  { key: "total", label: "Total issues", color: "slate" },
  { key: "toDo", label: "To Do", color: "blue" },
  { key: "inProgress", label: "In progress", color: "amber" },
  { key: "done", label: "Done", color: "green" },
];

export default function StatsCards({ issues }) {
  const stats = {
    total: issues.length,
    toDo: issues.filter((issue) => issue.status === "To Do").length,
    inProgress: issues.filter((issue) => issue.status === "In Progress").length,
    done: issues.filter((issue) => issue.status === "Done").length,
  };

  return (
    <section className="stats-grid" aria-label="Issue statistics">
      {cards.map((card) => (
        <article className={`stat-card stat-${card.color}`} key={card.key}>
          <p>{card.label}</p>
          <strong>{stats[card.key]}</strong>
        </article>
      ))}
    </section>
  );
}
