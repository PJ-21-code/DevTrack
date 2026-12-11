import { useState } from "react";

const priorities = ["Low", "Medium", "High", "Critical"];
const initialValues = {
  title: "",
  description: "",
  assignee: "",
  priority: "Medium",
  status: "Open",
};

export default function IssueForm({ issue, onSubmit, onCancel }) {
  const [values, setValues] = useState(issue ? { ...issue } : initialValues);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        assignee: values.assignee.trim(),
        priority: values.priority,
        status: values.status,
      });
    } catch (submitError) {
      setError(submitError.message || "Could not save this issue.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="issue-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <p className="eyebrow">{issue ? "Issue details" : "New task"}</p>
          <h2>{issue ? "Edit issue" : "Create an issue"}</h2>
        </div>
        <button className="icon-button" type="button" aria-label="Close form" onClick={onCancel}>Close</button>
      </div>
      <div className="form-grid">
        <label className="form-wide">
          Title
          <input
            name="title"
            value={values.title}
            onChange={updateField}
            maxLength={120}
            placeholder="Describe the issue briefly"
            required
            autoFocus
          />
        </label>
        <label className="form-wide">
          Description
          <textarea
            name="description"
            value={values.description}
            onChange={updateField}
            rows={3}
            maxLength={2000}
            placeholder="Add context or steps to reproduce"
          />
        </label>
        <label>
          Assignee
          <input
            name="assignee"
            value={values.assignee}
            onChange={updateField}
            maxLength={80}
            placeholder="Developer name"
          />
        </label>
        <label>
          Priority
          <select name="priority" value={values.priority} onChange={updateField}>
            {priorities.map((priority) => <option key={priority}>{priority}</option>)}
          </select>
        </label>
        {issue && (
          <label>
            Status
            <select name="status" value={values.status} onChange={updateField}>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>
          </label>
        )}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>Cancel</button>
        <button className="button button-primary" type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : issue ? "Save changes" : "Create issue"}
        </button>
      </div>
    </form>
  );
}
