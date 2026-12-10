import { Link, router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Layout({ children, adminOnly = false }) {
  const { user, isAdmin, loading, logout } = useAuth();
  const { url } = usePage();

  useEffect(() => {
    if (!loading && !user) router.visit('/login');
    else if (!loading && adminOnly && !isAdmin) router.visit('/');
  }, [adminOnly, isAdmin, loading, user]);

  if (loading || !user || (adminOnly && !isAdmin)) {
    return <main className="page"><p className="status">Loading your session…</p></main>;
  }

  const handleLogout = async () => {
    await logout();
    router.visit('/login');
  };

  return (
    <>
      <header className="topbar">
        <strong className="brand">Task Manager</strong>
        <nav>
          <Link href="/" className={url === '/' ? 'active' : ''}>Tasks</Link>
          {/* Admin-only navigation is not rendered at all for regular users */}
          {isAdmin && <Link href="/admin/users" className={url.startsWith('/admin/users') ? 'active' : ''}>Users</Link>}
          {isAdmin && <Link href="/admin/audit" className={url.startsWith('/admin/audit') ? 'active' : ''}>Audit log</Link>}
        </nav>
        <div className="who">
          <span>{user.name}</span>
          <span className={`badge ${user.role}`}>{user.role}</span>
          <button className="ghost" onClick={handleLogout}>Log out</button>
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
