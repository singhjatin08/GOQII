import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Layout from '../components/Layout.jsx';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/admin/users').then((d) => setUsers(d.users)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const update = async (u, changes) => {
    try { await api.patch(`/admin/users/${u.id}`, changes); setError(''); await load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <>
      <h1>Users</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>User</th><th>Role</th><th>Tasks</th><th>Status</th></tr></thead>
          <tbody>
            {users.map((u) => {
              const self = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong><div className="muted">{u.email}</div></td>
                  <td>
                    <select value={u.role} disabled={self} onChange={(e) => update(u, { role: e.target.value })} aria-label={`Role of ${u.name}`}>
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{u.task_count}</td>
                  <td>
                    <button className={Number(u.is_active) ? 'ghost' : ''} disabled={self}
                            onClick={() => update(u, { is_active: !Number(u.is_active) })}>
                      {Number(u.is_active) ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

AdminUsers.layout = (page) => <Layout adminOnly>{page}</Layout>;
