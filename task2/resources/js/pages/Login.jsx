import { router } from '@inertiajs/react';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
      onSubmit={async (v) => { await login(v.email, v.password); router.visit('/'); }}
      footer={{ text: 'No account yet?', to: '/register', link: 'Create one' }}
    />
  );
}
