const STATUSES = [
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export default function TaskActions({
  task,
  isBusy,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className="task-side">
      <select
        aria-label={`Status of ${task.title}`}
        value={task.status}
        disabled={isBusy}
        onChange={(event) => onStatusChange(task, event.target.value)}
      >
        {STATUSES.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>
      <button className="ghost" disabled={isBusy} onClick={() => onEdit(task)}>
        Edit
      </button>
      <button
        className="ghost danger"
        disabled={isBusy}
        onClick={() => onDelete(task)}
      >
        Delete
      </button>
    </div>
  );
}
