import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { AuthProvider } from './auth/AuthContext.jsx';
import './styles.css';

const pages = import.meta.glob('./pages/**/*.jsx', { eager: true });

createInertiaApp({
  title: (title) => title ? `${title} - Task Manager` : 'Task Manager',
  resolve: (name) => pages[`./pages/${name}.jsx`],
  setup({ el, App, props }) {
    createRoot(el).render(
      <AuthProvider>
        <App {...props} />
      </AuthProvider>,
    );
  },
});
