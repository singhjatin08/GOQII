import { useState } from "react";

const STATUSES = [
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
];

const PRIORITIES = ["low", "medium", "high"];
const EMPTY_FORM = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  due_date: "",
};

function validateForm(formData) {
  const errors = {};

  if (!formData.title.trim()) {
    errors.title = "Enter a title.";
  } else if (formData.title.trim().length > 255) {
    errors.title = "Title must be 255 characters or fewer.";
  }

  if (formData.description.length > 5000) {
    errors.description = "Description must be 5,000 characters or fewer.";
  }

  return errors;
}

export default function TaskForm({ task, onSave, onCancel }) {
  const [formData, setFormData] = useState(
    task
      ? {
          ...EMPTY_FORM,
          ...task,
          description: task.description ?? "",
          due_date: task.due_date ?? "",
        }
      : EMPTY_FORM
  );
  const [validationErrors, setValidationErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  function updateField(fieldName) {
    return (event) => {
      setFormData((currentForm) => ({
        ...currentForm,
        [fieldName]: event.target.value,
      }));
    };
  }

  async function submitTask(event) {
    event.preventDefault();

    const errors = validateForm(formData);
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    setSaveError("");

    try {
      await onSave({
        ...formData,
        title: formData.title.trim(),
        due_date: formData.due_date || null,
      });
    } catch (error) {
      setValidationErrors(error.errors || {});
      setSaveError(error.message);
      setIsSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submitTask} noValidate>
      <h2>{task ? "Edit task" : "New task"}</h2>

      <label>
        Title
        <input
          value={formData.title}
          onChange={updateField("title")}
          maxLength={255}
          autoFocus
          aria-invalid={!!validationErrors.title}
        />
        {validationErrors.title && (
          <span className="field-error">{validationErrors.title}</span>
        )}
      </label>

      <label>
        Description
        <textarea
          rows={3}
          value={formData.description}
          onChange={updateField("description")}
        />
        {validationErrors.description && (
          <span className="field-error">{validationErrors.description}</span>
        )}
      </label>

      <div className="row">
        <label>
          Status
          <select value={formData.status} onChange={updateField("status")}>
            {STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select value={formData.priority} onChange={updateField("priority")}>
            {PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>

        <label>
          Due date
          <input
            type="date"
            value={formData.due_date}
            onChange={updateField("due_date")}
          />
        </label>
      </div>

      {saveError && (
        <p className="banner error" role="alert">
          {saveError}
        </p>
      )}

      <div className="actions">
        <button type="button" className="ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save task"}
        </button>
      </div>
    </form>
  );
}
