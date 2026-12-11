const cards = [
  { key: "total", label: "Total issues", color: "slate" },
  { key: "open", label: "Open", color: "blue" },
  { key: "inProgress", label: "In progress", color: "amber" },
  { key: "resolved", label: "Resolved", color: "green" },
];

export default function StatsCards({ issues }) {
  const stats = {
    total: issues.length,
    open: issues.filter((issue) => issue.status === "Open").length,
    inProgress: issues.filter((issue) => issue.status === "In Progress").length,
    resolved: issues.filter((issue) => issue.status === "Resolved").length,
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
