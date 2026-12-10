import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Layout from '../components/Layout.jsx';

const STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

export default function Tasks() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);       // admin only: for the owner filter
  const [ownerFilter, setOwnerFilter] = useState('');
  const [form, setForm] = useState({ title: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const qs = isAdmin && ownerFilter ? `?user_id=${ownerFilter}` : '';
      setTasks((await api.get(`/tasks${qs}`)).tasks);
      setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [isAdmin, ownerFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (isAdmin) api.get('/admin/users').then((d) => setUsers(d.users)).catch(() => {});
  }, [isAdmin]);

  const run = async (fn) => { try { await fn(); await load(); } catch (e) { setError(e.message); } };

  const create = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post('/tasks', { title: form.title, description: form.description || null });
      setForm({ title: '', description: '' });
    });
  };
  const setStatus = (t, status) => run(() => api.put(`/tasks/${t.id}`, { status }));
  const remove = (t) => { if (window.confirm(`Delete "${t.title}"?`)) run(() => api.delete(`/tasks/${t.id}`)); };

  return (
    <>
      <h1>{isAdmin ? 'All tasks' : 'My tasks'}</h1>

      <form className="panel inline-form" onSubmit={create}>
        <input placeholder="What needs doing?" required value={form.title}
               onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Task title" />
        <input placeholder="Notes (optional)" value={form.description}
               onChange={(e) => setForm({ ...form, description: e.target.value })} aria-label="Task notes" />
        <button type="submit">Add task</button>
      </form>

      {isAdmin && (
        <label className="filter">
          Owner
          <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
            <option value="">Everyone</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </select>
        </label>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p className="status">Loading tasks…</p> : tasks.length === 0 ? (
        <p className="status">No tasks yet. Add your first one above.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Task</th>{isAdmin && <th>Owner</th>}<th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.title}</strong>{t.description && <div className="muted">{t.description}</div>}</td>
                  {isAdmin && <td>{t.owner_name}<div className="muted">{t.owner_email}</div></td>}
                  <td>
                    <select value={t.status} onChange={(e) => setStatus(t, e.target.value)} aria-label={`Status of ${t.title}`}>
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </td>
                  <td className="right"><button className="danger" onClick={() => remove(t)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

Tasks.layout = (page) => <Layout>{page}</Layout>;
