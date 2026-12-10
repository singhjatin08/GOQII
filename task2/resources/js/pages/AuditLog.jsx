import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Layout from '../components/Layout.jsx';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/audit-logs').then((d) => setLogs(d.logs)).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h1>Audit log</h1>
      <p className="muted">Admin actions on other people’s data, newest first.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {logs.length === 0 && !error ? <p className="status">Nothing recorded yet.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{new Date(l.created_at).toLocaleString()}</td>
                  <td>{l.actor_name}<div className="muted">{l.ip_address}</div></td>
                  <td><code>{l.action}</code></td>
                  <td>{l.target_type} #{l.target_id}</td>
                  <td><code className="wrap">{l.details ? JSON.stringify(l.details) : '—'}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

AuditLog.layout = (page) => <Layout adminOnly>{page}</Layout>;
