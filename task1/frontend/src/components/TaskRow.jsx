import TaskActions from "./TaskActions.jsx";

export default function TaskRow({
  task,
  isBusy,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const today = new Date().toISOString().slice(0, 10);
  const isOverdue =
    task.due_date && task.status !== "done" && task.due_date < today;

  return (
    <li
      className={`task p-${task.priority} ${task.status === "done" ? "is-done" : ""}`}
      aria-busy={isBusy}
    >
      <div className="task-main">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <div className="meta">
          <span>{task.priority} priority</span>
          {task.due_date && (
            <span className={isOverdue ? "overdue" : ""}>
              {isOverdue ? "Overdue: " : "Due "}
              {task.due_date}
            </span>
          )}
        </div>
      </div>

      <TaskActions
        task={task}
        isBusy={isBusy}
        onStatusChange={onStatusChange}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </li>
  );
}
