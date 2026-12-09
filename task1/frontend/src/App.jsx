import { useEffect, useState } from "react";
import { listTasks, createTask, updateTask, deleteTask } from "./api.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskRow from "./components/TaskRow.jsx";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeTask, setActiveTask] = useState(null);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [actionError, setActionError] = useState("");

  async function loadTasks() {
    setLoading(true);
    setLoadError("");

    try {
      setTasks(await listTasks());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function saveTask(formData) {
    if (activeTask === "new") {
      await createTask(formData);
    } else {
      await updateTask(activeTask.id, formData);
    }

    setActiveTask(null);
    await loadTasks();
  }

  async function changeTaskStatus(task, nextStatus) {
    setBusyTaskId(task.id);
    setActionError("");

    try {
      await updateTask(task.id, { status: nextStatus });
      await loadTasks();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyTaskId(null);
    }
  }

  async function removeTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      return;
    }

    setBusyTaskId(task.id);
    setActionError("");

    try {
      await deleteTask(task.id);
      await loadTasks();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <main>
      <header>
        <h1>Tasks</h1>
        <button onClick={() => setActiveTask("new")}>Add task</button>
      </header>

      {activeTask && (
        <div className="overlay" onClick={() => setActiveTask(null)}>
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <TaskForm
              task={activeTask === "new" ? null : activeTask}
              onSave={saveTask}
              onCancel={() => setActiveTask(null)}
            />
          </div>
        </div>
      )}

      {actionError && (
        <p className="banner error" role="alert">
          {actionError}
        </p>
      )}

      {loading && tasks.length === 0 && (
        <p className="state">Loading tasks...</p>
      )}

      {loadError && (
        <div className="banner error" role="alert">
          {loadError}{" "}
          <button className="ghost" onClick={loadTasks}>
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && tasks.length === 0 && (
        <p className="state">No tasks yet.</p>
      )}

      <ul className={`list ${loading ? "refreshing" : ""}`}>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            isBusy={busyTaskId === task.id}
            onStatusChange={changeTaskStatus}
            onEdit={setActiveTask}
            onDelete={removeTask}
          />
        ))}
      </ul>
    </main>
  );
}
