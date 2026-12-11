import { useEffect, useMemo, useState } from "react";
import { ApiError, apiRequest } from "../api";
import IssueFilters from "./IssueFilters";
import IssueForm from "./IssueForm";
import KanbanBoard from "./KanbanBoard";
import StatsCards from "./StatsCards";

export default function Dashboard({ session, onLogout }) {
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [formIssue, setFormIssue] = useState(undefined);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingStatusIds, setPendingStatusIds] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    apiRequest("/issues", { token: session.token })
      .then(({ issues: nextIssues }) => {
        if (active) {
          setIssues(nextIssues);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (error.status === 401) {
          onLogout();
          return;
        }
        if (active) {
          setLoadError(error.message || "Could not load issues.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session.token, onLogout]);

  const filteredIssues = useMemo(() => {
    const query = search.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesSearch =
        !query ||
        issue.title.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.assignee.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (!statusFilter || issue.status === statusFilter) &&
        (!priorityFilter || issue.priority === priorityFilter)
      );
    });
  }, [issues, search, statusFilter, priorityFilter]);

  async function submitIssue(values) {
    const isEditing = Boolean(formIssue);
    let result;
    try {
      result = await apiRequest(isEditing ? `/issues/${formIssue.id}` : "/issues", {
        token: session.token,
        method: isEditing ? "PUT" : "POST",
        body: values,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        onLogout();
        return;
      }
      throw error;
    }

    if (isEditing) {
      setIssues((current) => current.map((issue) => (issue.id === result.issue.id ? result.issue : issue)));
      setNotice("Issue updated.");
    } else {
      setIssues((current) => [result.issue, ...current]);
      setNotice("Issue created.");
    }
    closeForm();
  }

  async function changeStatus(issue, nextStatus) {
    if (pendingStatusIds.has(issue.id)) return;
    setPendingStatusIds((current) => new Set(current).add(issue.id));
    try {
      const { issue: updatedIssue } = await apiRequest(`/issues/${issue.id}`, {
        token: session.token,
        method: "PUT",
        body: { status: nextStatus },
      });
      setIssues((current) => current.map((item) => (item.id === updatedIssue.id ? updatedIssue : item)));
      setNotice("Issue status updated.");
    } catch (error) {
      handleRequestError(error);
    } finally {
      setPendingStatusIds((current) => {
        const next = new Set(current);
        next.delete(issue.id);
        return next;
      });
    }
  }

  async function deleteIssue(issue) {
    if (!window.confirm(`Delete "${issue.title}"? This cannot be undone.`)) return;
    try {
      await apiRequest(`/issues/${issue.id}`, { token: session.token, method: "DELETE" });
      setIssues((current) => current.filter((item) => item.id !== issue.id));
      setNotice("Issue deleted.");
    } catch (error) {
      handleRequestError(error);
    }
  }

  function handleRequestError(error) {
    if (error instanceof ApiError && error.status === 401) {
      onLogout();
      return;
    }
    setNotice(error.message || "The requested change could not be saved.");
  }

  function openCreateForm() {
    setNotice("");
    setFormIssue(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(issue) {
    setNotice("");
    setFormIssue(issue);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormIssue(undefined);
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
  }

  const firstName = session.user.name.split(" ")[0];

  return (
    <main className="dashboard-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="DevTrack home">
          <span className="brand-mark small" aria-hidden="true">D</span>
          <span>devtrack</span>
        </a>
        <div className="user-menu">
          <span className="user-greeting">Hi, {firstName}</span>
          <button className="button button-secondary button-small" type="button" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">Your workspace</p>
            <h1>Issues at a glance</h1>
            <p className="muted">Keep the important work moving.</p>
          </div>
          <button className="button button-primary" type="button" onClick={openCreateForm}>
            <span aria-hidden="true">＋</span> New issue
          </button>
        </section>

        <StatsCards issues={issues} />

        {notice && <p className="notice" role="status">{notice}</p>}
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
            <button type="button" className="text-button" onClick={() => window.location.reload()}>Reload</button>
          </p>
        )}
        {isFormOpen && <IssueForm issue={formIssue} onSubmit={submitIssue} onCancel={closeForm} />}

        <div className="board-toolbar">
          <div>
            <h2>Issue board</h2>
            <span className="board-count">{filteredIssues.length} {filteredIssues.length === 1 ? "issue" : "issues"}</span>
          </div>
          <IssueFilters
            search={search}
            status={statusFilter}
            priority={priorityFilter}
            onSearchChange={setSearch}
            onStatusChange={setStatusFilter}
            onPriorityChange={setPriorityFilter}
            onClear={clearFilters}
          />
        </div>

        {isLoading ? (
          <div className="empty-panel" aria-live="polite">Loading your issues…</div>
        ) : loadError ? null : issues.length === 0 ? (
          <div className="empty-panel">
            <span className="empty-icon" aria-hidden="true">✦</span>
            <h2>No issues yet</h2>
            <p>Create your first issue to start organizing your work.</p>
            <button className="button button-primary" type="button" onClick={openCreateForm}>Create an issue</button>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="empty-panel compact-empty">
            <h2>No matching issues</h2>
            <p>Try changing your search or filters.</p>
            <button className="text-button" type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        ) : (
          <KanbanBoard
            issues={filteredIssues}
            onEdit={openEditForm}
            onDelete={deleteIssue}
            onStatusChange={changeStatus}
            pendingStatusIds={pendingStatusIds}
          />
        )}
      </div>
    </main>
  );
}
